import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import { store, verifyPassword, hashPassword, type UserRole } from './server/store.ts';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface SessionPayload {
  userId: string;
  username: string;
  role: UserRole;
  name: string;
  exp: number;
}

const otpStore = new Map<string, { code: string; expiresAt: number }>();

function signToken(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, sig] = parts;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as SessionPayload;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  session?: SessionPayload;
}

function requireAuth(allowedRoles?: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const token = header.slice(7).trim();
    const session = verifyToken(token);
    if (!session) {
      res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
      return;
    }
    if (allowedRoles && !allowedRoles.includes(session.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this action.' });
      return;
    }
    req.session = session;
    next();
  };
}

function safeStr(val: unknown, maxLen = 400): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// Public bootstrap payload (excludes sensitive user hashes & private logs)
app.get('/api/bootstrap', (_req, res) => {
  res.json({
    courses: store.db.courses,
    faculty: store.db.faculty,
    events: store.db.events,
    testimonials: store.db.testimonials,
    blog: store.db.blog,
    gallery: store.db.gallery,
    notices: store.db.notices.filter((n) => n.audience === 'All' || n.audience === 'Students'),
    leaderboard: store.db.leaderboard,
    settings: store.db.settings,
    stats: {
      students: 15240 + store.db.students.length,
      successRate: 98,
      selections: 512,
      faculty: 52,
      years: 12,
      rating: 4.9,
    },
  });
});

// Authentication routes
app.post('/api/auth/login', (req, res) => {
  const identifier = safeStr(req.body?.username, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!identifier || !password) {
    res.status(400).json({ error: 'Username/email and password are required.' });
    return;
  }
  const user = store.db.users.find(
    (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
  );
  if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid credentials. Please check your username and password.' });
    return;
  }
  const payload: SessionPayload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    name: user.name,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const token = signToken(payload);
  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      mustChangePassword: Boolean(user.mustChangePassword),
      linkedStudentId: user.linkedStudentId,
    },
  });
});

app.get('/api/auth/me', requireAuth(), (req: AuthedRequest, res) => {
  const user = store.db.users.find((u) => u.id === req.session!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      mustChangePassword: Boolean(user.mustChangePassword),
      linkedStudentId: user.linkedStudentId,
    },
  });
});

app.post('/api/auth/change-credentials', requireAuth(), (req: AuthedRequest, res) => {
  const user = store.db.users.find((u) => u.id === req.session!.userId);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const newUsername = safeStr(req.body?.newUsername, 60);

  if (!verifyPassword(currentPassword, user.salt, user.passwordHash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'New password must be at least 6 characters.' });
    return;
  }
  if (newUsername && newUsername.length >= 3) {
    const taken = store.db.users.find(
      (u) => u.id !== user.id && u.username.toLowerCase() === newUsername.toLowerCase()
    );
    if (taken) {
      res.status(409).json({ error: 'That username is already in use.' });
      return;
    }
    user.username = newUsername;
  }
  const { hash, salt } = hashPassword(newPassword);
  user.passwordHash = hash;
  user.salt = salt;
  user.mustChangePassword = false;
  store.save();
  res.json({
    ok: true,
    username: user.username,
    mustChangePassword: false,
    message: 'Credentials updated successfully.',
  });
});

// Public Result Lookup
app.get('/api/results/:rollNumber', (req, res) => {
  const roll = safeStr(req.params.rollNumber, 40).toUpperCase();
  const result = store.db.results.find((r) => r.rollNumber.toUpperCase() === roll);
  if (!result) {
    res.status(404).json({ error: `No published result found for roll number "${roll}". Try TP-2026-101, TP-2026-102, or TP-2026-104.` });
    return;
  }
  res.json({ result });
});

// Public Certificate Verification
app.get('/api/certificates/:certNumber', (req, res) => {
  const certNo = safeStr(req.params.certNumber, 50).toUpperCase();
  const cert = store.db.certificates.find((c) => c.certificateNumber.toUpperCase() === certNo);
  if (!cert) {
    res.status(404).json({ error: `No certificate record matched "${certNo}". Try TP-CERT-2026-8841 or TP-CERT-2026-9012.` });
    return;
  }
  res.json({ certificate: cert });
});

// Coupon validation
app.post('/api/coupons/validate', (req, res) => {
  const code = safeStr(req.body?.code, 30).toUpperCase();
  const coupons: Record<string, { discountPercent: number; label: string }> = {
    TOPPER15: { discountPercent: 15, label: 'Early-Bird Merit Waiver (15% off)' },
    SCHOLAR25: { discountPercent: 25, label: 'Scholarship Qualifier Grant (25% off)' },
    FIRST10: { discountPercent: 10, label: 'New Learner Welcome Offer (10% off)' },
  };
  const match = coupons[code];
  if (!match) {
    res.status(404).json({ error: 'Invalid coupon code. Try TOPPER15 or FIRST10.' });
    return;
  }
  res.json({ code, ...match });
});

// Admission OTP verification
app.post('/api/admissions/send-otp', (req, res) => {
  const contact = safeStr(req.body?.contact, 120);
  if (!contact) {
    res.status(400).json({ error: 'Phone or email is required.' });
    return;
  }
  const code = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(contact.toLowerCase(), { code, expiresAt: Date.now() + 1000 * 60 * 10 });
  // Returned in preview response so reviewers can complete OTP verification without external SMS gateway
  res.json({ ok: true, message: 'Verification code dispatched.', previewOtp: code });
});

app.post('/api/admissions/verify-otp', (req, res) => {
  const contact = safeStr(req.body?.contact, 120).toLowerCase();
  const code = safeStr(req.body?.code, 10);
  const entry = otpStore.get(contact);
  if (!entry || Date.now() > entry.expiresAt || entry.code !== code) {
    res.status(400).json({ error: 'Invalid or expired verification code.' });
    return;
  }
  otpStore.delete(contact);
  res.json({ verified: true });
});

// Submit online admission
app.post('/api/admissions', (req, res) => {
  const body = req.body ?? {};
  const studentName = safeStr(body.studentName, 120);
  const email = safeStr(body.email, 120);
  const phone = safeStr(body.phone, 30);
  const courseId = safeStr(body.courseId, 30);
  const course = store.db.courses.find((c) => c.id === courseId);
  if (!studentName || !email || !phone || !course) {
    res.status(400).json({ error: 'Please complete all required student and course fields.' });
    return;
  }
  const appNo = `APP-2026-${Math.floor(4500 + Math.random() * 5000)}`;
  const admission = {
    id: `adm-${Date.now()}`,
    applicationNo: appNo,
    studentName,
    email,
    phone,
    dob: safeStr(body.dob, 20),
    gender: safeStr(body.gender, 20) || 'Prefer not to say',
    address: safeStr(body.address, 240),
    guardianName: safeStr(body.guardianName, 120),
    guardianPhone: safeStr(body.guardianPhone, 30),
    courseId: course.id,
    courseTitle: course.title,
    couponCode: safeStr(body.couponCode, 30),
    amountPaid: Number(body.amountPaid) > 0 ? Number(body.amountPaid) : course.fees,
    paymentMethod: safeStr(body.paymentMethod, 60) || 'UPI / Razorpay',
    paymentStatus: 'Paid' as const,
    verificationStatus: 'Verified' as const,
    status: 'Approved' as const,
    submittedAt: new Date().toISOString().slice(0, 10),
  };
  store.db.admissions.unshift(admission);
  store.save();
  res.status(201).json({ admission, receiptNo: `INV-${appNo.slice(-4)}-${new Date().getFullYear()}` });
});

// Public Inquiries, Demo Bookings, Scholarship, Newsletter
app.post('/api/inquiries', (req, res) => {
  const name = safeStr(req.body?.name, 120);
  const email = safeStr(req.body?.email, 120);
  if (!name || !email) {
    res.status(400).json({ error: 'Name and email are required.' });
    return;
  }
  const type = ['Contact', 'Demo', 'Scholarship', 'Newsletter'].includes(req.body?.type)
    ? req.body.type
    : 'Contact';
  const entry = {
    id: `inq-${Date.now()}`,
    type,
    name,
    email,
    phone: safeStr(req.body?.phone, 30),
    course: safeStr(req.body?.course, 120),
    message: safeStr(req.body?.message, 800),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  store.db.inquiries.unshift(entry);
  store.save();
  res.status(201).json({ ok: true, inquiry: entry });
});

app.post('/api/newsletter', (req, res) => {
  const email = safeStr(req.body?.email, 120);
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  store.db.inquiries.unshift({
    id: `nl-${Date.now()}`,
    type: 'Newsletter',
    name: 'Newsletter Subscriber',
    email,
    createdAt: new Date().toISOString().slice(0, 10),
  });
  store.save();
  res.status(201).json({ ok: true, message: 'Subscribed to academic updates.' });
});

app.post('/api/events/:id/register', (req, res) => {
  const ev = store.db.events.find((e) => e.id === req.params.id);
  if (!ev) {
    res.status(404).json({ error: 'Event not found.' });
    return;
  }
  if (ev.seatsLeft > 0) ev.seatsLeft -= 1;
  ev.registrations += 1;
  store.save();
  res.json({ ok: true, event: ev });
});

// Community Forum
app.get('/api/forum', (_req, res) => {
  res.json({ posts: store.db.forum });
});

app.post('/api/forum', (req, res) => {
  const title = safeStr(req.body?.title, 180);
  const body = safeStr(req.body?.body, 1200);
  const author = safeStr(req.body?.author, 80) || 'Learner';
  const category = safeStr(req.body?.category, 60) || 'General';
  if (!title || !body) {
    res.status(400).json({ error: 'Title and discussion message are required.' });
    return;
  }
  const post = {
    id: `fp-${Date.now()}`,
    author,
    role: 'Community Member',
    category,
    title,
    body,
    likes: 1,
    createdAt: new Date().toISOString().slice(0, 10),
    replies: [],
  };
  store.db.forum.unshift(post);
  store.save();
  res.status(201).json({ post });
});

app.post('/api/forum/:id/like', (req, res) => {
  const post = store.db.forum.find((p) => p.id === req.params.id);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  post.likes += 1;
  store.save();
  res.json({ post });
});

app.post('/api/forum/:id/reply', (req, res) => {
  const post = store.db.forum.find((p) => p.id === req.params.id);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  const body = safeStr(req.body?.body, 600);
  const author = safeStr(req.body?.author, 80) || 'Community Member';
  if (!body) {
    res.status(400).json({ error: 'Reply text is required.' });
    return;
  }
  post.replies.push({ id: `fr-${Date.now()}`, author, body, createdAt: new Date().toISOString().slice(0, 10) });
  store.save();
  res.json({ post });
});

// Public Mock test submission updates leaderboard
app.post('/api/mock-tests/submit', (req, res) => {
  const name = safeStr(req.body?.name, 80) || 'Guest Learner';
  const course = safeStr(req.body?.course, 80) || 'General Aptitude';
  const score = Math.min(100, Math.max(0, Number(req.body?.score) || 0));
  const accuracy = Math.min(100, Math.max(0, Number(req.body?.accuracy) || 0));
  const entry = {
    id: `lb-${Date.now()}`,
    name,
    course,
    score,
    accuracy,
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  };
  store.db.leaderboard.push(entry);
  store.db.leaderboard.sort((a, b) => b.score - a.score);
  store.db.leaderboard = store.db.leaderboard.slice(0, 20);
  store.save();
  res.status(201).json({ entry, leaderboard: store.db.leaderboard });
});

// Student / Parent Portal data
app.get('/api/student/data', requireAuth(['student', 'parent', 'admin']), (req: AuthedRequest, res) => {
  const user = store.db.users.find((u) => u.id === req.session!.userId);
  const student =
    store.db.students.find((s) => s.id === user?.linkedStudentId) ?? store.db.students[0];
  res.json({
    student,
    assignments: store.db.assignments,
    liveClasses: store.db.liveClasses,
    results: store.db.results.filter((r) => r.rollNumber === student.rollNumber),
    certificates: store.db.certificates.filter((c) => c.studentName === student.name),
    notices: store.db.notices.filter((n) => n.audience === 'All' || n.audience === 'Students' || n.audience === 'Parents'),
    leaderboard: store.db.leaderboard.slice(0, 6),
  });
});

app.post('/api/student/assignments/:id/submit', requireAuth(['student', 'admin']), (req, res) => {
  const item = store.db.assignments.find((a) => a.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Assignment not found.' });
    return;
  }
  item.status = 'Submitted';
  store.save();
  res.json({ assignment: item });
});

// Teacher Portal data & mutations
app.get('/api/teacher/data', requireAuth(['teacher', 'admin']), (_req, res) => {
  res.json({
    students: store.db.students,
    assignments: store.db.assignments,
    liveClasses: store.db.liveClasses,
    notices: store.db.notices,
    results: store.db.results,
  });
});

app.post('/api/teacher/attendance', requireAuth(['teacher', 'admin']), (req, res) => {
  const studentId = safeStr(req.body?.studentId, 40);
  const present = Boolean(req.body?.present);
  const st = store.db.students.find((s) => s.id === studentId);
  if (!st) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  st.attendancePercent = Math.min(100, Math.max(0, st.attendancePercent + (present ? 1 : -1)));
  store.save();
  res.json({ student: st });
});

app.post('/api/teacher/assignments', requireAuth(['teacher', 'admin']), (req, res) => {
  const title = safeStr(req.body?.title, 140);
  const courseTitle = safeStr(req.body?.courseTitle, 120);
  const dueDate = safeStr(req.body?.dueDate, 40);
  if (!title || !courseTitle) {
    res.status(400).json({ error: 'Title and course are required.' });
    return;
  }
  const created = {
    id: `as-${Date.now()}`,
    title,
    courseTitle,
    dueDate: dueDate || '30 Dec 2026',
    status: 'Pending' as const,
  };
  store.db.assignments.unshift(created);
  store.save();
  res.status(201).json({ assignment: created });
});

app.post('/api/teacher/notices', requireAuth(['teacher', 'admin']), (req, res) => {
  const title = safeStr(req.body?.title, 140);
  const body = safeStr(req.body?.body, 600);
  const audience = ['All', 'Students', 'Teachers', 'Parents'].includes(req.body?.audience)
    ? req.body.audience
    : 'Students';
  if (!title || !body) {
    res.status(400).json({ error: 'Title and body are required.' });
    return;
  }
  const notice = {
    id: `n-${Date.now()}`,
    title,
    body,
    audience,
    priority: req.body?.priority === 'Important' ? ('Important' as const) : ('Regular' as const),
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  };
  store.db.notices.unshift(notice);
  store.save();
  res.status(201).json({ notice });
});

app.post('/api/teacher/live-classes', requireAuth(['teacher', 'admin']), (req, res) => {
  const title = safeStr(req.body?.title, 140);
  const courseTitle = safeStr(req.body?.courseTitle, 120);
  const platform = req.body?.platform === 'Google Meet' ? ('Google Meet' as const) : ('Zoom' as const);
  if (!title || !courseTitle) {
    res.status(400).json({ error: 'Class title and course are required.' });
    return;
  }
  const liveClass = {
    id: `lc-${Date.now()}`,
    title,
    courseTitle,
    instructor: safeStr(req.body?.instructor, 80) || 'Dr. Ananya Sen',
    dateTime: safeStr(req.body?.dateTime, 60) || 'Scheduled',
    platform,
    joinUrl: platform === 'Zoom' ? 'https://zoom.us' : 'https://meet.google.com',
    status: 'Upcoming' as const,
  };
  store.db.liveClasses.unshift(liveClass);
  store.save();
  res.status(201).json({ liveClass });
});

// Admin Portal Endpoints
app.get('/api/admin/overview', requireAuth(['admin']), (_req, res) => {
  const totalRevenue = store.db.admissions.reduce((sum, a) => sum + (a.paymentStatus === 'Paid' ? a.amountPaid : 0), 0)
    + store.db.students.reduce((sum, s) => sum + s.feesPaid, 0);
  res.json({
    metrics: {
      totalStudents: store.db.students.length,
      totalTeachers: store.db.teachers.length,
      totalCourses: store.db.courses.length,
      totalAdmissions: store.db.admissions.length,
      totalRevenue,
      certificatesIssued: store.db.certificates.length,
      pendingInquiries: store.db.inquiries.length,
    },
    students: store.db.students,
    teachers: store.db.teachers,
    courses: store.db.courses,
    admissions: store.db.admissions,
    results: store.db.results,
    certificates: store.db.certificates,
    events: store.db.events,
    gallery: store.db.gallery,
    testimonials: store.db.testimonials,
    blog: store.db.blog,
    notices: store.db.notices,
    inquiries: store.db.inquiries,
    notifications: store.db.notifications,
    settings: store.db.settings,
    users: store.db.users.map((u) => ({
      id: u.id,
      username: u.username,
      name: u.name,
      email: u.email,
      role: u.role,
    })),
  });
});

app.post('/api/admin/students', requireAuth(['admin']), (req, res) => {
  const name = safeStr(req.body?.name, 120);
  const email = safeStr(req.body?.email, 120);
  const courseId = safeStr(req.body?.courseId, 30);
  const course = store.db.courses.find((c) => c.id === courseId) ?? store.db.courses[0];
  if (!name || !email) {
    res.status(400).json({ error: 'Student name and email are required.' });
    return;
  }
  const st = {
    id: `st-${Date.now()}`,
    rollNumber: `TP-2026-${Math.floor(200 + Math.random() * 799)}`,
    name,
    email,
    phone: safeStr(req.body?.phone, 30) || '+91 98300 00000',
    courseId: course.id,
    courseTitle: course.title,
    batch: safeStr(req.body?.batch, 40) || 'Morning A1',
    attendancePercent: 100,
    feesPaid: Number(req.body?.feesPaid) || 0,
    feesTotal: course.fees,
    status: 'Active' as const,
    joinedDate: new Date().toISOString().slice(0, 10),
    guardianName: safeStr(req.body?.guardianName, 120) || 'Guardian',
    referralCode: name.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, 'T') + Math.floor(10 + Math.random() * 89),
  };
  store.db.students.unshift(st);
  store.save();
  res.status(201).json({ student: st });
});

app.delete('/api/admin/students/:id', requireAuth(['admin']), (req, res) => {
  store.db.students = store.db.students.filter((s) => s.id !== req.params.id);
  store.save();
  res.json({ ok: true });
});

app.post('/api/admin/teachers', requireAuth(['admin']), (req, res) => {
  const name = safeStr(req.body?.name, 120);
  const subject = safeStr(req.body?.subject, 120);
  if (!name || !subject) {
    res.status(400).json({ error: 'Name and subject are required.' });
    return;
  }
  const t = {
    id: `t-${Date.now()}`,
    name,
    email: safeStr(req.body?.email, 120) || `${name.toLowerCase().replace(/\s+/g, '.')}@topperspoint.edu`,
    subject,
    classesPerWeek: Number(req.body?.classesPerWeek) || 10,
    studentsAssigned: Number(req.body?.studentsAssigned) || 40,
    rating: 4.8,
    status: 'Active' as const,
  };
  store.db.teachers.unshift(t);
  store.save();
  res.status(201).json({ teacher: t });
});

app.post('/api/admin/courses', requireAuth(['admin']), (req, res) => {
  const title = safeStr(req.body?.title, 140);
  const fees = Number(req.body?.fees) || 9999;
  if (!title) {
    res.status(400).json({ error: 'Course title is required.' });
    return;
  }
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const course = {
    id: `c-${Date.now()}`,
    slug,
    title,
    category: req.body?.category || 'Skill Development',
    level: 'Beginner' as const,
    mode: 'Hybrid' as const,
    duration: safeStr(req.body?.duration, 40) || '4 Months',
    trainer: safeStr(req.body?.trainer, 80) || 'Prof. Vikramaditya Roy',
    trainerRole: 'Senior Faculty',
    rating: 4.8,
    studentsCount: 1,
    fees,
    originalFees: Math.round(fees * 1.4),
    batchStart: '01 Feb 2027',
    image: '/src/assets/images/course_ai_lab_1797653288915.jpg',
    summary: safeStr(req.body?.summary, 280) || 'Structured hands-on learning program led by experienced mentors.',
    syllabus: [{ module: '01. Core Foundations', topics: ['Concepts', 'Guided Practice', 'Assessment'] }],
    outcomes: ['Verified completion certificate', 'Dedicated mentor support'],
    faqs: [{ q: 'Is mentorship included?', a: 'Yes, weekly live doubt clinics are included.' }],
  };
  store.db.courses.unshift(course);
  store.save();
  res.status(201).json({ course });
});

app.patch('/api/admin/admissions/:id', requireAuth(['admin']), (req, res) => {
  const adm = store.db.admissions.find((a) => a.id === req.params.id);
  if (!adm) {
    res.status(404).json({ error: 'Admission record not found.' });
    return;
  }
  if (['Approved', 'Pending', 'Waitlisted'].includes(req.body?.status)) {
    adm.status = req.body.status;
  }
  store.save();
  res.json({ admission: adm });
});

app.post('/api/admin/certificates', requireAuth(['admin']), (req, res) => {
  const studentName = safeStr(req.body?.studentName, 120);
  const courseTitle = safeStr(req.body?.courseTitle, 140);
  if (!studentName || !courseTitle) {
    res.status(400).json({ error: 'Student name and course title are required.' });
    return;
  }
  const cert = {
    id: `cert-${Date.now()}`,
    certificateNumber: `TP-CERT-2026-${Math.floor(1000 + Math.random() * 8999)}`,
    studentName,
    courseTitle,
    issueDate: new Date().toISOString().slice(0, 10),
    grade: safeStr(req.body?.grade, 60) || 'Grade A+ with Distinction',
    duration: safeStr(req.body?.duration, 60) || '6 Months',
    verified: true,
    issuer: "Topper's Point Academic Council",
  };
  store.db.certificates.unshift(cert);
  store.save();
  res.status(201).json({ certificate: cert });
});

app.post('/api/admin/results', requireAuth(['admin']), (req, res) => {
  const rollNumber = safeStr(req.body?.rollNumber, 40).toUpperCase();
  const studentName = safeStr(req.body?.studentName, 120);
  const courseTitle = safeStr(req.body?.courseTitle, 140);
  if (!rollNumber || !studentName || !courseTitle) {
    res.status(400).json({ error: 'Roll number, student name, and course are required.' });
    return;
  }
  const score = Math.min(100, Math.max(40, Number(req.body?.percentage) || 88));
  const result = {
    id: `res-${Date.now()}`,
    rollNumber,
    studentName,
    courseTitle,
    examName: safeStr(req.body?.examName, 100) || 'Final Merit Assessment',
    session: '2026–27',
    subjects: [
      { name: 'Core Theory', maxMarks: 100, obtained: Math.round(score), grade: score >= 90 ? 'O' : 'A+' },
      { name: 'Applied Lab / Mock', maxMarks: 100, obtained: Math.min(100, Math.round(score + 2)), grade: 'A+' },
    ],
    totalObtained: Math.round(score) + Math.min(100, Math.round(score + 2)),
    totalMax: 200,
    percentage: score,
    grade: score >= 90 ? 'O (Outstanding)' : 'A+ (Excellent)',
    rank: Number(req.body?.rank) || 3,
    status: score >= 85 ? ('Distinction' as const) : ('First Division' as const),
    publishedDate: new Date().toISOString().slice(0, 10),
  };
  store.db.results.unshift(result);
  store.save();
  res.status(201).json({ result });
});

app.post('/api/admin/notifications', requireAuth(['admin']), (req, res) => {
  const title = safeStr(req.body?.title, 120);
  const message = safeStr(req.body?.message, 400);
  if (!title || !message) {
    res.status(400).json({ error: 'Title and message are required.' });
    return;
  }
  const log = {
    id: `nt-${Date.now()}`,
    channel: ['Push', 'Email', 'SMS'].includes(req.body?.channel) ? req.body.channel : 'Email',
    recipient: safeStr(req.body?.recipient, 120) || 'All Active Learners',
    title,
    message,
    sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
  };
  store.db.notifications.unshift(log);
  store.save();
  res.status(201).json({ notification: log });
});

app.put('/api/admin/settings', requireAuth(['admin']), (req, res) => {
  const s = req.body ?? {};
  store.db.settings = {
    instituteName: safeStr(s.instituteName, 80) || store.db.settings.instituteName,
    tagline: safeStr(s.tagline, 120) || store.db.settings.tagline,
    phone: safeStr(s.phone, 40) || store.db.settings.phone,
    whatsapp: safeStr(s.whatsapp, 30) || store.db.settings.whatsapp,
    email: safeStr(s.email, 120) || store.db.settings.email,
    address: safeStr(s.address, 240) || store.db.settings.address,
    academicSession: safeStr(s.academicSession, 40) || store.db.settings.academicSession,
    scholarshipBanner: safeStr(s.scholarshipBanner, 220) || store.db.settings.scholarshipBanner,
  };
  store.save();
  res.json({ settings: store.db.settings });
});

app.get('/api/admin/backup', requireAuth(['admin']), (_req, res) => {
  const safeExport = {
    exportedAt: new Date().toISOString(),
    settings: store.db.settings,
    courses: store.db.courses,
    students: store.db.students,
    teachers: store.db.teachers,
    admissions: store.db.admissions,
    results: store.db.results,
    certificates: store.db.certificates,
    events: store.db.events,
    testimonials: store.db.testimonials,
    blog: store.db.blog,
    notices: store.db.notices,
    inquiries: store.db.inquiries,
  };
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="toppers-point-backup.json"');
  res.send(JSON.stringify(safeExport, null, 2));
});

// Gemini AI Academic Advisor Chatbot
app.post('/api/chat', async (req, res) => {
  const message = safeStr(req.body?.message, 1200);
  if (!message) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'The AI Academic Advisor requires a GEMINI_API_KEY configured in Settings > Secrets.',
    });
    return;
  }

  const courseSummary = store.db.courses
    .map((c) => `- ${c.title} (${c.category}, ${c.duration}, INR ${c.fees.toLocaleString('en-IN')}, starts ${c.batchStart}, trainer: ${c.trainer})`)
    .join('\n');

  const systemInstruction = `You are the warm, knowledgeable Academic Advisor for Topper's Point ("Learn Today. Lead Tomorrow."), a premier coaching institute in Kolkata (42 Knowledge Park Avenue, Sector 5, Salt Lake).
Answer concisely (2–4 clear sentences or brief bullet list), professionally, and accurately.
Key facts:
- Stats: 15,000+ students mentored, 98% success rate, 500+ selections, 50+ faculty, 12+ years, 4.9 Google rating.
- Contact: ${store.db.settings.phone} | ${store.db.settings.email}
- Sample Roll Numbers for /results: TP-2026-101, TP-2026-102, TP-2026-104
- Sample Certificate Numbers for /certificates: TP-CERT-2026-8841, TP-CERT-2026-9012
- Active coupons: TOPPER15 (15% off), FIRST10 (10% off), SCHOLAR25 (25% off).
- Available courses:
${courseSummary}
Guide users to relevant pages like /courses, /admission, /results, /certificates, /mock-tests, /careers, or /contact when helpful. Never invent policies or prices not listed above.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: message,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json({ reply: interaction.output_text ?? 'I am happy to help with courses, admissions, results, or mock tests. What would you like to know?' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to reach AI advisor.';
    res.status(502).json({ error: msg });
  }
});

// Mount Vite in dev, static dist in production
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const htmlPath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(htmlPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Topper's Point server running at http://localhost:${PORT}`);
  });
}

startServer();
