import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  salt: string;
  mustChangePassword?: boolean;
  linkedStudentId?: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Computer Courses'
    | 'Government Exams'
    | 'School Courses'
    | 'Skill Development'
    | 'Programming'
    | 'AI'
    | 'Digital Marketing';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  mode: 'Hybrid' | 'Live Online' | 'Offline Campus';
  duration: string;
  trainer: string;
  trainerRole: string;
  rating: number;
  studentsCount: number;
  fees: number;
  originalFees: number;
  batchStart: string;
  image: string;
  summary: string;
  syllabus: { module: string; topics: string[] }[];
  outcomes: string[];
  faqs: { q: string; a: string }[];
  featured?: boolean;
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  department: string;
  qualification: string;
  experience: string;
  specialization: string;
  achievements: string[];
  image?: string;
  initials: string;
  linkedin: string;
  facebook: string;
  instagram: string;
}

export interface StudentRecord {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  phone: string;
  courseId: string;
  courseTitle: string;
  batch: string;
  attendancePercent: number;
  feesPaid: number;
  feesTotal: number;
  status: 'Active' | 'Completed' | 'Scholarship';
  joinedDate: string;
  guardianName: string;
  referralCode: string;
}

export interface TeacherRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  classesPerWeek: number;
  studentsAssigned: number;
  rating: number;
  status: 'Active' | 'On Leave';
}

export interface ResultRecord {
  id: string;
  rollNumber: string;
  studentName: string;
  courseTitle: string;
  examName: string;
  session: string;
  subjects: { name: string; maxMarks: number; obtained: number; grade: string }[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
  rank: number;
  status: 'Distinction' | 'First Division' | 'Qualified';
  publishedDate: string;
}

export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  studentName: string;
  courseTitle: string;
  issueDate: string;
  grade: string;
  duration: string;
  verified: boolean;
  issuer: string;
}

export interface AdmissionRecord {
  id: string;
  applicationNo: string;
  studentName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  courseId: string;
  courseTitle: string;
  couponCode?: string;
  amountPaid: number;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending';
  verificationStatus: 'Verified' | 'Under Review';
  status: 'Approved' | 'Pending' | 'Waitlisted';
  submittedAt: string;
}

export interface EventRecord {
  id: string;
  title: string;
  category: 'Seminar' | 'Competition' | 'Admission Open' | 'Workshop';
  date: string;
  time: string;
  venue: string;
  seatsLeft: number;
  description: string;
  image?: string;
  registrations: number;
}

export interface TestimonialRecord {
  id: string;
  name: string;
  role: string;
  category: 'Student' | 'Parent' | 'Video' | 'Google';
  rating: number;
  course: string;
  outcome: string;
  quote: string;
  date: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Career'
    | 'Technology'
    | 'Government Exams'
    | 'Computer Courses'
    | 'AI'
    | 'Programming';
  author: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string[];
  image?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category:
    | 'Campus'
    | 'Lab'
    | 'Classroom'
    | 'Seminar'
    | 'Events'
    | 'Workshops'
    | 'Annual Function'
    | 'Industrial Visit';
  caption: string;
  image: string;
  date: string;
}

export interface NoticeRecord {
  id: string;
  title: string;
  audience: 'All' | 'Students' | 'Teachers' | 'Parents';
  date: string;
  body: string;
  priority: 'Important' | 'Regular';
}

export interface InquiryRecord {
  id: string;
  type: 'Contact' | 'Demo' | 'Scholarship' | 'Newsletter';
  name: string;
  email: string;
  phone?: string;
  course?: string;
  message?: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  author: string;
  role: string;
  category: string;
  title: string;
  body: string;
  likes: number;
  createdAt: string;
  replies: { id: string; author: string; body: string; createdAt: string }[];
}

export interface AssignmentItem {
  id: string;
  title: string;
  courseTitle: string;
  dueDate: string;
  status: 'Submitted' | 'Pending' | 'Graded';
  score?: string;
}

export interface LiveClassItem {
  id: string;
  title: string;
  courseTitle: string;
  instructor: string;
  dateTime: string;
  platform: 'Zoom' | 'Google Meet';
  joinUrl: string;
  status: 'Upcoming' | 'Live' | 'Recorded';
}

export interface NotificationLog {
  id: string;
  channel: 'Push' | 'Email' | 'SMS';
  recipient: string;
  title: string;
  message: string;
  sentAt: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  course: string;
  score: number;
  accuracy: number;
  date: string;
}

export interface AppDatabase {
  users: AuthUser[];
  courses: Course[];
  faculty: FacultyMember[];
  students: StudentRecord[];
  teachers: TeacherRecord[];
  results: ResultRecord[];
  certificates: CertificateRecord[];
  admissions: AdmissionRecord[];
  events: EventRecord[];
  testimonials: TestimonialRecord[];
  blog: BlogPost[];
  gallery: GalleryItem[];
  notices: NoticeRecord[];
  inquiries: InquiryRecord[];
  forum: ForumPost[];
  assignments: AssignmentItem[];
  liveClasses: LiveClassItem[];
  notifications: NotificationLog[];
  leaderboard: LeaderboardEntry[];
  settings: {
    instituteName: string;
    tagline: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    academicSession: string;
    scholarshipBanner: string;
  };
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

const IMG_HERO = '/src/assets/images/hero_campus_1797653288422.jpg';
const IMG_AI_LAB = '/src/assets/images/course_ai_lab_1797653288915.jpg';
const IMG_LIBRARY = '/src/assets/images/course_exam_library_1797653289466.jpg';
const IMG_FACULTY_M = '/src/assets/images/faculty_director_male_1797653289402.jpg';
const IMG_FACULTY_F = '/src/assets/images/faculty_professor_female_1797653288999.jpg';
const IMG_AUDITORIUM = '/src/assets/images/campus_auditorium_1797653288506.jpg';

function buildSeedData(): AppDatabase {
  const envAdminUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
  const initialAdminPass = envAdminPass || 'admin123';
  const adminHashed = hashPassword(initialAdminPass);
  const studentHashed = hashPassword('student123');
  const teacherHashed = hashPassword('teacher123');
  const parentHashed = hashPassword('parent123');

  return {
    users: [
      {
        id: 'u-admin',
        username: envAdminUser,
        name: 'System Administrator',
        email: 'admin@topperspoint.edu',
        role: 'admin',
        passwordHash: adminHashed.hash,
        salt: adminHashed.salt,
        mustChangePassword: !envAdminPass,
      },
      {
        id: 'u-student',
        username: 'student',
        name: 'Aarav Sharma',
        email: 'student@topperspoint.edu',
        role: 'student',
        passwordHash: studentHashed.hash,
        salt: studentHashed.salt,
        linkedStudentId: 'st-101',
      },
      {
        id: 'u-teacher',
        username: 'teacher',
        name: 'Dr. Ananya Sen',
        email: 'teacher@topperspoint.edu',
        role: 'teacher',
        passwordHash: teacherHashed.hash,
        salt: teacherHashed.salt,
      },
      {
        id: 'u-parent',
        username: 'parent',
        name: 'Rajesh Sharma',
        email: 'parent@topperspoint.edu',
        role: 'parent',
        passwordHash: parentHashed.hash,
        salt: parentHashed.salt,
        linkedStudentId: 'st-101',
      },
    ],
    courses: [
      {
        id: 'c-1',
        slug: 'applied-ai-machine-learning',
        title: 'Applied AI & Machine Learning Mastery',
        category: 'AI',
        level: 'Intermediate',
        mode: 'Hybrid',
        duration: '6 Months',
        trainer: 'Dr. Ananya Sen',
        trainerRole: 'Head of AI & Computing',
        rating: 4.9,
        studentsCount: 1840,
        fees: 24999,
        originalFees: 38000,
        batchStart: '12 Jan 2027',
        image: IMG_AI_LAB,
        summary: 'Build production Python models, LLM workflows, computer vision apps, and data pipelines with live studio mentorship.',
        featured: true,
        syllabus: [
          { module: '01. Python & Mathematical Foundations', topics: ['NumPy & Pandas', 'Linear Algebra Intuition', 'Probability & Statistics'] },
          { module: '02. Machine Learning Engineering', topics: ['Supervised & Unsupervised Models', 'Feature Engineering', 'Model Evaluation'] },
          { module: '03. Deep Learning & Generative AI', topics: ['Neural Networks', 'Transformer Architecture', 'Prompting & RAG Systems'] },
          { module: '04. Capstone Deployment', topics: ['API Serving', 'Portfolio Review', 'Mock Technical Interviews'] },
        ],
        outcomes: ['Deploy 4 portfolio-ready AI applications', 'Verified industry completion certificate', 'Dedicated placement cell access'],
        faqs: [
          { q: 'Do I need prior coding experience?', a: 'Basic logic helps, and we begin with a guided 2-week Python accelerator.' },
          { q: 'Are recorded sessions included?', a: 'Yes, every live lab is recorded in HD and available for 24 months.' },
        ],
      },
      {
        id: 'c-2',
        slug: 'ssc-banking-foundation-pro',
        title: 'SSC CGL, CHSL & Banking Integrated Pro',
        category: 'Government Exams',
        level: 'Beginner',
        mode: 'Hybrid',
        duration: '9 Months',
        trainer: 'Prof. Vikramaditya Roy',
        trainerRole: 'Academic Director',
        rating: 4.9,
        studentsCount: 4120,
        fees: 14999,
        originalFees: 22000,
        batchStart: '06 Jan 2027',
        image: IMG_LIBRARY,
        summary: 'Structured daily drills, speed math shortcuts, full-length CBT mock tests, and personalized rank tracking for central exams.',
        featured: true,
        syllabus: [
          { module: '01. Quantitative Aptitude Mastery', topics: ['Arithmetic Speed Hacks', 'Algebra & Geometry', 'Data Interpretation'] },
          { module: '02. Logical Reasoning & Puzzles', topics: ['Analytical Syllogisms', 'Seating Arrangements', 'Non-Verbal Patterns'] },
          { module: '03. English Comprehension & Grammar', topics: ['Editorial Vocabulary', 'Error Spotting', 'Cloze Tests'] },
          { module: '04. General Awareness & Current Affairs', topics: ['Static GK', 'Indian Polity & Economy', 'Monthly Current Digests'] },
        ],
        outcomes: ['120+ full-length computer-based mock tests', 'Bi-weekly 1:1 mentor performance review', 'Printed & digital study handbooks'],
        faqs: [
          { q: 'Is bilingual medium available?', a: 'Yes, notes and lectures are available in both English and Hindi.' },
          { q: 'How many mock tests are included?', a: '120 full tests plus 300+ topic-wise speed quizzes.' },
        ],
      },
      {
        id: 'c-3',
        slug: 'full-stack-web-engineering',
        title: 'Full-Stack Web & TypeScript Engineering',
        category: 'Programming',
        level: 'Beginner',
        mode: 'Live Online',
        duration: '6 Months',
        trainer: 'Dr. Ananya Sen',
        trainerRole: 'Head of AI & Computing',
        rating: 4.8,
        studentsCount: 2390,
        fees: 21999,
        originalFees: 32000,
        batchStart: '18 Jan 2027',
        image: IMG_AI_LAB,
        summary: 'Master modern React, TypeScript, Node.js, databases, REST APIs, and cloud deployment through real client projects.',
        featured: true,
        syllabus: [
          { module: '01. Modern Frontend Architecture', topics: ['Semantic HTML & Tailwind CSS', 'TypeScript Deep Dive', 'React Hooks & State'] },
          { module: '02. Backend API Engineering', topics: ['Node.js & Express', 'Authentication & Security', 'Database Modeling'] },
          { module: '03. Testing & Deployment', topics: ['Performance Optimization', 'CI/CD Basics', 'Cloud Hosting'] },
        ],
        outcomes: ['Ship 3 live full-stack web applications', 'GitHub portfolio audit & resume workshop', 'Direct internship referrals'],
        faqs: [
          { q: 'Will I build real projects?', a: 'Every module culminates in a graded real-world project.' },
        ],
      },
      {
        id: 'c-4',
        slug: 'class-11-12-science-excellence',
        title: 'Class 11–12 Science Boards & Foundation',
        category: 'School Courses',
        level: 'Intermediate',
        mode: 'Offline Campus',
        duration: '12 Months',
        trainer: 'Prof. Vikramaditya Roy',
        trainerRole: 'Academic Director',
        rating: 4.9,
        studentsCount: 3150,
        fees: 18500,
        originalFees: 26000,
        batchStart: '04 Feb 2027',
        image: IMG_LIBRARY,
        summary: 'Concept-first Physics, Chemistry, and Mathematics mentoring designed to excel in Board exams and entrance qualifiers.',
        featured: true,
        syllabus: [
          { module: '01. Physics Mechanics & Electromagnetism', topics: ['Kinematics', 'Optics', 'Modern Physics'] },
          { module: '02. Chemistry Foundations', topics: ['Physical Chemistry', 'Organic Mechanisms', 'Inorganic Trends'] },
          { module: '03. Mathematics & Calculus', topics: ['Vectors & 3D', 'Differential Calculus', 'Probability'] },
        ],
        outcomes: ['Weekly chapter assessments & parent updates', 'Dedicated doubt-clearing studio', 'Previous 15 years solved archive'],
        faqs: [
          { q: 'Do parents receive progress reports?', a: 'Yes, automated monthly analytics and attendance alerts go to the Parent Portal.' },
        ],
      },
      {
        id: 'c-5',
        slug: 'advanced-computer-diploma',
        title: 'Diploma in Office Automation & Tally Prime',
        category: 'Computer Courses',
        level: 'Beginner',
        mode: 'Offline Campus',
        duration: '4 Months',
        trainer: 'Rohan Mukherjee',
        trainerRole: 'Senior Lab Instructor',
        rating: 4.8,
        studentsCount: 2890,
        fees: 7999,
        originalFees: 12000,
        batchStart: '10 Jan 2027',
        image: IMG_HERO,
        summary: 'Practical mastery in Excel modeling, Tally Prime with GST, presentation design, cloud collaboration, and typing fluency.',
        featured: true,
        syllabus: [
          { module: '01. Advanced Excel & Sheets', topics: ['Lookup Formulas', 'Pivot Dashboards', 'Data Cleaning'] },
          { module: '02. Tally Prime & Accounting', topics: ['GST Returns', 'Inventory Control', 'Payroll Management'] },
          { module: '03. Digital Productivity', topics: ['Executive Presentations', 'Cloud Security', 'Email Etiquette'] },
        ],
        outcomes: ['ISO-recognized verified diploma certificate', 'Hands-on lab workstation for every learner', 'Job-ready accounting templates'],
        faqs: [
          { q: 'Is the certificate valid for government jobs?', a: 'Yes, our ISO-certified diploma is accepted across public and private employers.' },
        ],
      },
      {
        id: 'c-6',
        slug: 'digital-marketing-growth-studio',
        title: 'Performance & Digital Marketing Studio',
        category: 'Digital Marketing',
        level: 'Beginner',
        mode: 'Hybrid',
        duration: '4 Months',
        trainer: 'Meera Chatterjee',
        trainerRole: 'Growth Lead Mentor',
        rating: 4.8,
        studentsCount: 1520,
        fees: 13999,
        originalFees: 21000,
        batchStart: '15 Jan 2027',
        image: IMG_AUDITORIUM,
        summary: 'Learn SEO architecture, paid search, social media funnels, analytics dashboards, and AI-assisted campaign creation.',
        featured: true,
        syllabus: [
          { module: '01. Search Engine Optimization', topics: ['Technical SEO', 'Schema Markup', 'Content Strategy'] },
          { module: '02. Paid Acquisition & Analytics', topics: ['Search & Social Ads', 'Conversion Tracking', 'Attribution'] },
          { module: '03. Brand Growth & Freelancing', topics: ['Funnel Copywriting', 'Client Pitching', 'Live Campaign Lab'] },
        ],
        outcomes: ['Manage a simulated live ad campaign budget', 'Complete SEO audit capstone', 'Freelance & agency career guidance'],
        faqs: [
          { q: 'Does it cover Google Analytics 4?', a: 'Yes, hands-on GA4 event tracking and reporting are core modules.' },
        ],
      },
      {
        id: 'c-7',
        slug: 'executive-communication-skills',
        title: 'Spoken English & Career Leadership',
        category: 'Skill Development',
        level: 'Beginner',
        mode: 'Hybrid',
        duration: '3 Months',
        trainer: 'Meera Chatterjee',
        trainerRole: 'Growth Lead Mentor',
        rating: 4.9,
        studentsCount: 1960,
        fees: 6999,
        originalFees: 10500,
        batchStart: '08 Jan 2027',
        image: IMG_AUDITORIUM,
        summary: 'Build articulate speaking confidence, interview poise, group discussion strategy, and executive presentation craft.',
        syllabus: [
          { module: '01. Fluency & Voice Clarity', topics: ['Accent Neutralization', 'Structured Thinking', 'Everyday Dialogue'] },
          { module: '02. Interview & GD Readiness', topics: ['HR & Panel Drills', 'Case Discussions', 'Personal Branding'] },
        ],
        outcomes: ['12 recorded mock interviews with feedback', 'Stage presentation showcase', 'Confidence scorecard progression'],
        faqs: [
          { q: 'Are batches small?', a: 'Every speaking batch is capped at 16 students for ample stage time.' },
        ],
      },
      {
        id: 'c-8',
        slug: 'python-data-analytics-track',
        title: 'Python & Business Data Analytics',
        category: 'Programming',
        level: 'Intermediate',
        mode: 'Live Online',
        duration: '5 Months',
        trainer: 'Rohan Mukherjee',
        trainerRole: 'Senior Lab Instructor',
        rating: 4.8,
        studentsCount: 1210,
        fees: 16999,
        originalFees: 24000,
        batchStart: '22 Jan 2027',
        image: IMG_AI_LAB,
        summary: 'Turn raw datasets into executive decisions using SQL, Python, exploratory analysis, and interactive BI dashboards.',
        syllabus: [
          { module: '01. SQL & Data Modeling', topics: ['Joins & CTEs', 'Window Functions', 'KPI Definitions'] },
          { module: '02. Python Analytics & Visualization', topics: ['Data Wrangling', 'Statistical Testing', 'Executive Dashboards'] },
        ],
        outcomes: ['5 business case studies from finance & retail', 'Verified SQL & Python credential'],
        faqs: [
          { q: 'Is SQL covered from scratch?', a: 'Yes, we start with relational fundamentals and advance to complex queries.' },
        ],
      },
    ],
    faculty: [
      {
        id: 'f-1',
        name: 'Prof. Vikramaditya Roy',
        role: 'Founder & Academic Director',
        department: 'Competitive Exams',
        qualification: 'M.Sc. Physics (IIT Kharagpur), Ph.D. Scholar',
        experience: '18+ Years',
        specialization: 'Quantitative Aptitude, Physics & Exam Strategy',
        achievements: ['Mentored 1,200+ selected officers', 'Author of 6 bestselling exam workbooks', 'National EdTech Excellence Award 2025'],
        image: IMG_FACULTY_M,
        initials: 'VR',
        linkedin: 'https://linkedin.com',
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
      },
      {
        id: 'f-2',
        name: 'Dr. Ananya Sen',
        role: 'Head of AI & Computer Science',
        department: 'AI & Programming',
        qualification: 'Ph.D. Machine Learning (IISc Bangalore)',
        experience: '11+ Years',
        specialization: 'Applied AI, Full-Stack Systems & Algorithms',
        achievements: ['14 peer-reviewed AI research publications', 'Former Staff ML Engineer', 'Trained 4,000+ software engineers'],
        image: IMG_FACULTY_F,
        initials: 'AS',
        linkedin: 'https://linkedin.com',
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
      },
      {
        id: 'f-3',
        name: 'Rohan Mukherjee',
        role: 'Senior Lab & Analytics Mentor',
        department: 'Computer Courses',
        qualification: 'MCA, Certified Data Architect',
        experience: '9+ Years',
        specialization: 'SQL, Python Analytics, Tally Prime & Excel',
        achievements: ['Led 180+ corporate upskilling labs', '98% student certification pass rate'],
        initials: 'RM',
        linkedin: 'https://linkedin.com',
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
      },
      {
        id: 'f-4',
        name: 'Meera Chatterjee',
        role: 'Lead Mentor, Growth & Communication',
        department: 'Digital Marketing',
        qualification: 'MBA Marketing (IIM Calcutta)',
        experience: '10+ Years',
        specialization: 'Performance Marketing, SEO & Executive Speaking',
        achievements: ['Scaled 30+ student-led digital portfolios', 'Keynote speaker at EduLead Summit'],
        initials: 'MC',
        linkedin: 'https://linkedin.com',
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
      },
    ],
    students: [
      { id: 'st-101', rollNumber: 'TP-2026-101', name: 'Aarav Sharma', email: 'student@topperspoint.edu', phone: '+91 98300 11223', courseId: 'c-1', courseTitle: 'Applied AI & Machine Learning Mastery', batch: 'Morning A1', attendancePercent: 94, feesPaid: 24999, feesTotal: 24999, status: 'Active', joinedDate: '2026-08-14', guardianName: 'Rajesh Sharma', referralCode: 'AARAV25' },
      { id: 'st-102', rollNumber: 'TP-2026-102', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 98300 22334', courseId: 'c-2', courseTitle: 'SSC CGL, CHSL & Banking Integrated Pro', batch: 'Evening B2', attendancePercent: 97, feesPaid: 14999, feesTotal: 14999, status: 'Scholarship', joinedDate: '2026-07-02', guardianName: 'Suresh Nair', referralCode: 'PRIYA25' },
      { id: 'st-103', rollNumber: 'TP-2026-103', name: 'Siddharth Verma', email: 'sid.verma@example.com', phone: '+91 98300 33445', courseId: 'c-3', courseTitle: 'Full-Stack Web & TypeScript Engineering', batch: 'Weekend W1', attendancePercent: 89, feesPaid: 15000, feesTotal: 21999, status: 'Active', joinedDate: '2026-09-10', guardianName: 'Anil Verma', referralCode: 'SIDD25' },
      { id: 'st-104', rollNumber: 'TP-2026-104', name: 'Ishita Banerjee', email: 'ishita.b@example.com', phone: '+91 98300 44556', courseId: 'c-4', courseTitle: 'Class 11–12 Science Boards & Foundation', batch: 'Morning A2', attendancePercent: 96, feesPaid: 18500, feesTotal: 18500, status: 'Completed', joinedDate: '2026-04-12', guardianName: 'Subrata Banerjee', referralCode: 'ISHITA25' },
    ],
    teachers: [
      { id: 't-1', name: 'Dr. Ananya Sen', email: 'ananya@topperspoint.edu', subject: 'AI & Full-Stack Engineering', classesPerWeek: 14, studentsAssigned: 128, rating: 4.9, status: 'Active' },
      { id: 't-2', name: 'Prof. Vikramaditya Roy', email: 'vikram@topperspoint.edu', subject: 'Quantitative Aptitude & Physics', classesPerWeek: 16, studentsAssigned: 210, rating: 4.9, status: 'Active' },
      { id: 't-3', name: 'Rohan Mukherjee', email: 'rohan@topperspoint.edu', subject: 'Data Analytics & Tally Prime', classesPerWeek: 12, studentsAssigned: 94, rating: 4.8, status: 'Active' },
      { id: 't-4', name: 'Meera Chatterjee', email: 'meera@topperspoint.edu', subject: 'Digital Marketing & Speaking', classesPerWeek: 10, studentsAssigned: 76, rating: 4.8, status: 'Active' },
    ],
    results: [
      {
        id: 'res-1',
        rollNumber: 'TP-2026-101',
        studentName: 'Aarav Sharma',
        courseTitle: 'Applied AI & Machine Learning Mastery',
        examName: 'Grand Final Assessment',
        session: '2026–27',
        subjects: [
          { name: 'Python & Statistics', maxMarks: 100, obtained: 94, grade: 'A+' },
          { name: 'Machine Learning Systems', maxMarks: 100, obtained: 91, grade: 'A+' },
          { name: 'Deep Learning & GenAI', maxMarks: 100, obtained: 96, grade: 'O' },
          { name: 'Capstone Deployment', maxMarks: 100, obtained: 93, grade: 'A+' },
        ],
        totalObtained: 374,
        totalMax: 400,
        percentage: 93.5,
        grade: 'O (Outstanding)',
        rank: 2,
        status: 'Distinction',
        publishedDate: '2026-12-01',
      },
      {
        id: 'res-2',
        rollNumber: 'TP-2026-102',
        studentName: 'Priya Nair',
        courseTitle: 'SSC CGL, CHSL & Banking Integrated Pro',
        examName: 'All-India CBT Mock Series',
        session: '2026–27',
        subjects: [
          { name: 'Quantitative Aptitude', maxMarks: 100, obtained: 95, grade: 'O' },
          { name: 'Logical Reasoning', maxMarks: 100, obtained: 97, grade: 'O' },
          { name: 'English Comprehension', maxMarks: 100, obtained: 92, grade: 'A+' },
          { name: 'General Awareness', maxMarks: 100, obtained: 88, grade: 'A+' },
        ],
        totalObtained: 372,
        totalMax: 400,
        percentage: 93.0,
        grade: 'O (Outstanding)',
        rank: 1,
        status: 'Distinction',
        publishedDate: '2026-12-03',
      },
      {
        id: 'res-3',
        rollNumber: 'TP-2026-104',
        studentName: 'Ishita Banerjee',
        courseTitle: 'Class 11–12 Science Boards & Foundation',
        examName: 'Pre-Board Honors Evaluation',
        session: '2026–27',
        subjects: [
          { name: 'Physics', maxMarks: 100, obtained: 96, grade: 'O' },
          { name: 'Chemistry', maxMarks: 100, obtained: 94, grade: 'A+' },
          { name: 'Mathematics', maxMarks: 100, obtained: 98, grade: 'O' },
          { name: 'English Core', maxMarks: 100, obtained: 91, grade: 'A+' },
        ],
        totalObtained: 379,
        totalMax: 400,
        percentage: 94.75,
        grade: 'O (Outstanding)',
        rank: 1,
        status: 'Distinction',
        publishedDate: '2026-12-05',
      },
    ],
    certificates: [
      {
        id: 'cert-1',
        certificateNumber: 'TP-CERT-2026-8841',
        studentName: 'Aarav Sharma',
        courseTitle: 'Applied AI & Machine Learning Mastery',
        issueDate: '2026-12-10',
        grade: 'Grade A+ with Distinction',
        duration: '6 Months (320 Guided Hours)',
        verified: true,
        issuer: "Topper's Point Academic Council",
      },
      {
        id: 'cert-2',
        certificateNumber: 'TP-CERT-2026-9012',
        studentName: 'Priya Nair',
        courseTitle: 'SSC CGL, CHSL & Banking Integrated Pro',
        issueDate: '2026-12-12',
        grade: 'Honors Merit Rank 1',
        duration: '9 Months (480 Guided Hours)',
        verified: true,
        issuer: "Topper's Point Academic Council",
      },
    ],
    admissions: [
      {
        id: 'adm-1',
        applicationNo: 'APP-2026-4401',
        studentName: 'Karan Malhotra',
        email: 'karan.m@example.com',
        phone: '+91 98111 45678',
        dob: '2004-05-19',
        gender: 'Male',
        address: 'Sector 2, Salt Lake, Kolkata',
        guardianName: 'Deepak Malhotra',
        guardianPhone: '+91 98111 11122',
        courseId: 'c-1',
        courseTitle: 'Applied AI & Machine Learning Mastery',
        amountPaid: 24999,
        paymentMethod: 'UPI / Razorpay',
        paymentStatus: 'Paid',
        verificationStatus: 'Verified',
        status: 'Approved',
        submittedAt: '2026-12-15',
      },
      {
        id: 'adm-2',
        applicationNo: 'APP-2026-4408',
        studentName: 'Sneha Das',
        email: 'sneha.d@example.com',
        phone: '+91 98305 66778',
        dob: '2006-11-03',
        gender: 'Female',
        address: 'Lake Town, Block B, Kolkata',
        guardianName: 'Biplab Das',
        guardianPhone: '+91 98305 00099',
        courseId: 'c-2',
        courseTitle: 'SSC CGL, CHSL & Banking Integrated Pro',
        amountPaid: 13499,
        paymentMethod: 'Card / Razorpay',
        paymentStatus: 'Paid',
        verificationStatus: 'Verified',
        status: 'Pending',
        submittedAt: '2026-12-17',
      },
    ],
    events: [
      {
        id: 'ev-1',
        title: 'National Scholarship Aptitude Test 2027',
        category: 'Competition',
        date: '10 Jan 2027',
        time: '10:00 AM – 12:00 PM',
        venue: 'Main Auditorium & Online CBT Portal',
        seatsLeft: 42,
        description: 'Compete for up to 100% tuition waivers across AI, Programming, Board Foundation, and Government Exam batches.',
        image: IMG_AUDITORIUM,
        registrations: 618,
      },
      {
        id: 'ev-2',
        title: 'Building Production AI Agents Workshop',
        category: 'Workshop',
        date: '17 Jan 2027',
        time: '02:00 PM – 05:00 PM',
        venue: 'Studio AI Lab, Floor 3',
        seatsLeft: 18,
        description: 'Hands-on afternoon studio led by Dr. Ananya Sen covering tool-using assistants, evaluation, and deployment.',
        image: IMG_AI_LAB,
        registrations: 142,
      },
      {
        id: 'ev-3',
        title: 'Spring 2027 Admission Open House',
        category: 'Admission Open',
        date: '24 Jan 2027',
        time: '11:00 AM – 04:00 PM',
        venue: 'Campus Atrium, Sector 5',
        seatsLeft: 75,
        description: 'Tour smart classrooms, meet department heads, review past rank sheets, and attend a live mock lecture.',
        image: IMG_HERO,
        registrations: 289,
      },
      {
        id: 'ev-4',
        title: 'Cracking SSC & Banking in First Attempt',
        category: 'Seminar',
        date: '31 Jan 2027',
        time: '11:30 AM – 01:30 PM',
        venue: 'Seminar Hall B & Live Stream',
        seatsLeft: 54,
        description: 'Former Topper’s Point selections share daily revision calendars, time allocation blueprints, and mock analysis tips.',
        image: IMG_LIBRARY,
        registrations: 391,
      },
    ],
    testimonials: [
      {
        id: 'tm-1',
        name: 'Priya Nair',
        role: 'Selected, SSC CGL Inspector',
        category: 'Student',
        rating: 5,
        course: 'SSC & Banking Integrated Pro',
        outcome: 'AIR 84 in 2026 attempt',
        quote: 'Before joining, my mock scores stalled around 118. Weekly error logs and Professor Roy’s speed math drills lifted me to 164 within five months.',
        date: 'Nov 2026',
      },
      {
        id: 'tm-2',
        name: 'Rajesh Sharma',
        role: 'Parent of Aarav Sharma',
        category: 'Parent',
        rating: 5,
        course: 'Applied AI & Machine Learning',
        outcome: 'Placed as Junior ML Engineer',
        quote: 'The monthly attendance summary and direct faculty feedback gave us complete peace of mind. Aarav moved from theory to shipping real projects.',
        date: 'Dec 2026',
      },
      {
        id: 'tm-3',
        name: 'Arjun Ghosh',
        role: 'Software Developer, FinEdge Systems',
        category: 'Google',
        rating: 5,
        course: 'Full-Stack Web Engineering',
        outcome: 'Campus placement in 4th month',
        quote: 'Zero fluff and remarkably calm mentorship. Every Saturday code review felt like working inside an actual product engineering team.',
        date: 'Oct 2026',
      },
      {
        id: 'tm-4',
        name: 'Nandini Kulkarni',
        role: 'Class 12 Science Topper',
        category: 'Video',
        rating: 5,
        course: 'Class 11–12 Science Foundation',
        outcome: '97.4% Board Aggregate',
        quote: 'Recorded lectures made revision before pre-boards effortless, and the quiet study lounge became my favorite place to focus.',
        date: 'Dec 2026',
      },
    ],
    blog: [
      {
        id: 'b-1',
        slug: 'structured-90-day-plan-for-ssc-and-banking',
        title: 'A Calm, Realistic 90-Day Revision Blueprint for SSC & Banking',
        category: 'Government Exams',
        author: 'Prof. Vikramaditya Roy',
        date: '14 Dec 2026',
        readTime: '6 min read',
        image: IMG_LIBRARY,
        excerpt: 'Why disciplined error analysis and timed sectional drills outperform 12-hour unfocused marathon study sessions.',
        content: [
          'Most aspirants underestimate the compounding power of a well-maintained mistake notebook. Instead of chasing five new question banks in the final quarter, audit the exact question types that cost you speed during your last six mock tests.',
          'Divide every day into three focused blocks: 90 minutes of quantitative speed practice in the morning, 60 minutes of editorial reading and vocabulary at midday, and a single timed mock analysis window each evening.',
          'At Topper’s Point, our top rankers spend more time dissecting wrong answers than taking additional tests—turning recurring traps into automatic scoring opportunities.',
        ],
      },
      {
        id: 'b-2',
        slug: 'how-ai-fluency-reshapes-entry-level-tech-careers',
        title: 'How Practical AI Fluency Reshapes Entry-Level Careers in 2027',
        category: 'AI',
        author: 'Dr. Ananya Sen',
        date: '09 Dec 2026',
        readTime: '5 min read',
        image: IMG_AI_LAB,
        excerpt: 'Employers now look past buzzwords for graduates who can evaluate, ground, and ship reliable software systems.',
        content: [
          'Recruiters are no longer impressed by surface-level prompt demos. What sets junior engineers apart today is clear system thinking: validating outputs, writing clean TypeScript and Python APIs, and measuring latency and accuracy rigorously.',
          'Start with one focused problem in your local domain, build a clean end-to-end tool with real user feedback, and document the engineering trade-offs clearly in your portfolio.',
        ],
      },
      {
        id: 'b-3',
        slug: 'choosing-the-right-computer-course-after-school',
        title: 'Choosing the Right Computer Course After Class 12',
        category: 'Computer Courses',
        author: 'Rohan Mukherjee',
        date: '02 Dec 2026',
        readTime: '4 min read',
        image: IMG_HERO,
        excerpt: 'Compare accounting automation, data analytics, and full-stack software tracks based on your strengths and timeline.',
        content: [
          'Selecting a diploma should align directly with the work you want to perform daily. Students drawn to structured business operations thrive in Tally Prime, GST compliance, and Excel dashboard modeling.',
          'If you enjoy visual logic and building interactive products, begin with HTML, CSS, TypeScript, and database fundamentals before specializing in cloud or AI.',
        ],
      },
      {
        id: 'b-4',
        slug: 'building-a-high-signal-fresher-resume',
        title: 'Building a High-Signal Fresher Resume Recruiters Read in 15 Seconds',
        category: 'Career',
        author: 'Meera Chatterjee',
        date: '25 Nov 2026',
        readTime: '4 min read',
        image: IMG_AUDITORIUM,
        excerpt: 'Keep layout calm, quantify project outcomes, and remove filler adjectives to stand out immediately.',
        content: [
          'A single crisp page beats a dense two-page list of hobbies. Lead with two or three concrete projects stating what you built, the tools used, and the measurable result achieved.',
          'You can draft and export a clean recruiter-ready resume directly inside our Placement & Resume Builder page.',
        ],
      },
    ],
    gallery: [
      { id: 'g-1', title: 'Sunlit Main Atrium', category: 'Campus', caption: 'Central learning atrium with collaborative oak terraces.', image: IMG_HERO, date: 'Nov 2026' },
      { id: 'g-2', title: 'AI & Systems Lab', category: 'Lab', caption: 'Ultrawide workstations configured for Python, ML, and web engineering.', image: IMG_AI_LAB, date: 'Dec 2026' },
      { id: 'g-3', title: 'Silent Reading Lounge', category: 'Classroom', caption: 'Dedicated competitive exam study studio with natural daylight.', image: IMG_LIBRARY, date: 'Dec 2026' },
      { id: 'g-4', title: 'Keynote Auditorium', category: 'Seminar', caption: 'Annual strategy workshop hosted for 300+ graduating learners.', image: IMG_AUDITORIUM, date: 'Oct 2026' },
      { id: 'g-5', title: 'Faculty Mentorship Desk', category: 'Workshops', caption: 'Small-group project review and interview coaching session.', image: IMG_FACULTY_F, date: 'Nov 2026' },
      { id: 'g-6', title: 'Directors Convocation Address', category: 'Annual Function', caption: 'Celebrating rank holders and scholarship awardees.', image: IMG_FACULTY_M, date: 'Sep 2026' },
    ],
    notices: [
      { id: 'n-1', title: 'Spring 2027 Admissions Now Open', audience: 'All', date: '15 Dec 2026', priority: 'Important', body: 'Early-bird tuition scholarship of 15% applies with code TOPPER15 before 10 January 2027.' },
      { id: 'n-2', title: 'National Scholarship Test Admit Cards Live', audience: 'Students', date: '12 Dec 2026', priority: 'Important', body: 'Registered candidates can verify their roll numbers inside the Student Portal and Mock Test Center.' },
      { id: 'n-3', title: 'Monthly Faculty Curriculum Review', audience: 'Teachers', date: '10 Dec 2026', priority: 'Regular', body: 'All department mentors are requested to upload Week 12 mock test answer keys by Friday 5:00 PM.' },
    ],
    inquiries: [
      { id: 'inq-1', type: 'Demo', name: 'Aniket Bose', email: 'aniket.bose@example.com', phone: '+91 98301 55443', course: 'Applied AI & Machine Learning Mastery', message: 'Interested in the evening hybrid batch.', createdAt: '2026-12-16' },
    ],
    forum: [
      {
        id: 'fp-1',
        author: 'Priya Nair',
        role: 'Rank Holder',
        category: 'Government Exams',
        title: 'Best order to attempt Quantitative Aptitude in 60-minute mocks?',
        body: 'I start with Simplification and DI to lock easy marks first, leaving lengthy Arithmetic word problems for the final 10 minutes. What works best for everyone else?',
        likes: 18,
        createdAt: '2026-12-16',
        replies: [
          { id: 'fr-1', author: 'Prof. Vikramaditya Roy', body: 'Solid sequence, Priya. Never invest more than 75 seconds on any single question during Round 1.', createdAt: '2026-12-16' },
        ],
      },
      {
        id: 'fp-2',
        author: 'Aarav Sharma',
        role: 'AI Track Learner',
        category: 'AI & Programming',
        title: 'Resources for mastering TypeScript generics cleanly?',
        body: 'Looking for practical exercises beyond textbook examples before our capstone API sprint next week.',
        likes: 11,
        createdAt: '2026-12-17',
        replies: [],
      },
    ],
    assignments: [
      { id: 'as-1', title: 'Linear Regression & Feature Scaling Notebook', courseTitle: 'Applied AI & Machine Learning Mastery', dueDate: '22 Dec 2026', status: 'Pending' },
      { id: 'as-2', title: 'Quantitative Drill Set 14 (Time & Work)', courseTitle: 'SSC CGL & Banking Integrated Pro', dueDate: '19 Dec 2026', status: 'Submitted' },
      { id: 'as-3', title: 'REST API Auth & Validation Lab', courseTitle: 'Full-Stack Web Engineering', dueDate: '12 Dec 2026', status: 'Graded', score: '96 / 100' },
    ],
    liveClasses: [
      { id: 'lc-1', title: 'Transformers & Attention Intuition', courseTitle: 'Applied AI & Machine Learning Mastery', instructor: 'Dr. Ananya Sen', dateTime: 'Tomorrow, 07:00 PM', platform: 'Zoom', joinUrl: 'https://zoom.us', status: 'Upcoming' },
      { id: 'lc-2', title: 'Data Interpretation Speed Clinic', courseTitle: 'SSC CGL & Banking Integrated Pro', instructor: 'Prof. Vikramaditya Roy', dateTime: 'Today, 06:30 PM', platform: 'Google Meet', joinUrl: 'https://meet.google.com', status: 'Live' },
      { id: 'lc-3', title: 'TypeScript Patterns in Production', courseTitle: 'Full-Stack Web Engineering', instructor: 'Dr. Ananya Sen', dateTime: 'Recorded · 1h 42m', platform: 'Zoom', joinUrl: 'https://zoom.us', status: 'Recorded' },
    ],
    notifications: [
      { id: 'nt-1', channel: 'Email', recipient: 'All Spring 2027 Applicants', title: 'Scholarship Test Schedule', message: 'Your admit card and hall instructions are ready.', sentAt: '2026-12-17 09:30' },
      { id: 'nt-2', channel: 'SMS', recipient: 'Batch Morning A1', title: 'Live Lab Reminder', message: 'Transformers session begins at 7:00 PM IST.', sentAt: '2026-12-16 17:00' },
    ],
    leaderboard: [
      { id: 'lb-1', name: 'Priya Nair', course: 'SSC & Banking Pro', score: 96, accuracy: 98, date: '17 Dec 2026' },
      { id: 'lb-2', name: 'Ishita Banerjee', course: 'Science Foundation', score: 94, accuracy: 96, date: '16 Dec 2026' },
      { id: 'lb-3', name: 'Aarav Sharma', course: 'Applied AI Mastery', score: 92, accuracy: 94, date: '16 Dec 2026' },
      { id: 'lb-4', name: 'Rohan Das', course: 'Full-Stack Engineering', score: 89, accuracy: 91, date: '15 Dec 2026' },
    ],
    settings: {
      instituteName: "Topper's Point",
      tagline: 'Learn Today. Lead Tomorrow.',
      phone: '+91 98765 43210',
      whatsapp: '919876543210',
      email: 'admissions@topperspoint.edu',
      address: '42 Knowledge Park Avenue, Sector 5, Salt Lake, Kolkata 700091',
      academicSession: '2026–2027',
      scholarshipBanner: 'Spring 2027 admissions open — apply code TOPPER15 for 15% merit waiver.',
    },
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

class DataStore {
  public db: AppDatabase;

  constructor() {
    this.db = this.load();
  }

  private load(): AppDatabase {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw) as AppDatabase;
        // Always ensure env override for admin applies cleanly if provided
        if (process.env.ADMIN_PASSWORD?.trim()) {
          const admin = parsed.users.find((u) => u.role === 'admin');
          if (admin) {
            const { hash, salt } = hashPassword(process.env.ADMIN_PASSWORD.trim());
            admin.passwordHash = hash;
            admin.salt = salt;
            admin.mustChangePassword = false;
            if (process.env.ADMIN_USERNAME?.trim()) {
              admin.username = process.env.ADMIN_USERNAME.trim();
            }
          }
        }
        return parsed;
      }
    } catch {
      // Fallback to fresh seed if file corrupted
    }
    const seeded = buildSeedData();
    this.persist(seeded);
    return seeded;
  }

  public save() {
    this.persist(this.db);
  }

  private persist(data: AppDatabase) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (!DB_FILE.startsWith(DATA_DIR + path.sep)) return;
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch {
      // Keep running in memory if disk is read-only
    }
  }
}

export const store = new DataStore();
