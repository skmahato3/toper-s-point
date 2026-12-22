import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, LogOut, Moon, Sun, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PortalAuth } from './PortalAuth';

const REVENUE_SERIES = [
  { month: 'Aug', revenue: 142000 },
  { month: 'Sep', revenue: 189000 },
  { month: 'Oct', revenue: 215000 },
  { month: 'Nov', revenue: 268000 },
  { month: 'Dec', revenue: 312000 },
];

const ENROLL_SERIES = [
  { track: 'AI', count: 184 },
  { track: 'SSC', count: 412 },
  { track: 'Web', count: 239 },
  { track: 'Board', count: 315 },
  { track: 'Tally', count: 289 },
];

interface AdminData {
  metrics: {
    totalStudents: number;
    totalTeachers: number;
    totalCourses: number;
    totalAdmissions: number;
    totalRevenue: number;
    certificatesIssued: number;
    pendingInquiries: number;
  };
  students: { id: string; rollNumber: string; name: string; email: string; courseTitle: string; batch: string; attendancePercent: number; feesPaid: number; feesTotal: number }[];
  teachers: { id: string; name: string; email: string; subject: string; classesPerWeek: number; rating: number }[];
  courses: { id: string; title: string; category: string; fees: number; duration: string; studentsCount: number }[];
  admissions: { id: string; applicationNo: string; studentName: string; courseTitle: string; amountPaid: number; status: string; submittedAt: string }[];
  results: { id: string; rollNumber: string; studentName: string; courseTitle: string; percentage: number; status: string }[];
  certificates: { id: string; certificateNumber: string; studentName: string; courseTitle: string; grade: string; issueDate: string }[];
  inquiries: { id: string; type: string; name: string; email: string; course?: string; createdAt: string }[];
  notifications: { id: string; channel: string; recipient: string; title: string; message: string; sentAt: string }[];
  users: { id: string; username: string; name: string; email: string; role: string }[];
  settings: { instituteName: string; tagline: string; phone: string; whatsapp: string; email: string; address: string; academicSession: string; scholarshipBanner: string };
}

export function AdminDashboard() {
  const { user, setUser, authFetch, logout, refreshData, theme, toggleTheme, notify } = useApp();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState<AdminData | null>(null);

  // Forms
  const [studentForm, setStudentForm] = useState({ name: '', email: '', phone: '', batch: 'Morning A1' });
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', subject: '' });
  const [courseForm, setCourseForm] = useState({ title: '', category: 'Skill Development', fees: 9999, duration: '4 Months' });
  const [certForm, setCertForm] = useState({ studentName: '', courseTitle: 'Applied AI & Machine Learning Mastery', grade: 'Grade A+ with Distinction' });
  const [resultForm, setResultForm] = useState({ rollNumber: '', studentName: '', courseTitle: 'Applied AI & Machine Learning Mastery', percentage: 90, rank: 1 });
  const [notifForm, setNotifForm] = useState({ channel: 'Email', recipient: 'All Active Learners', title: '', message: '' });
  const [credForm, setCredForm] = useState({ newUsername: '', currentPassword: '', newPassword: '' });

  const authorized = user?.role === 'admin';

  const load = async () => {
    const res = await authFetch('/api/admin/overview');
    if (res.ok) setOverview(await res.json());
  };

  useEffect(() => {
    if (authorized) load();
  }, [authorized]);

  if (!authorized) {
    return <PortalAuth expectedRole="admin" />;
  }

  const addStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/students', { method: 'POST', body: JSON.stringify(studentForm) });
    if (res.ok) {
      setStudentForm({ name: '', email: '', phone: '', batch: 'Morning A1' });
      notify('Student record added.', 'success');
      load();
    }
  };

  const removeStudent = async (id: string) => {
    const res = await authFetch(`/api/admin/students/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Student removed.', 'info');
      load();
    }
  };

  const addTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/teachers', { method: 'POST', body: JSON.stringify(teacherForm) });
    if (res.ok) {
      setTeacherForm({ name: '', email: '', subject: '' });
      notify('Faculty member added.', 'success');
      load();
    }
  };

  const addCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/courses', { method: 'POST', body: JSON.stringify(courseForm) });
    if (res.ok) {
      setCourseForm({ title: '', category: 'Skill Development', fees: 9999, duration: '4 Months' });
      notify('Course published to catalog.', 'success');
      load();
      refreshData();
    }
  };

  const updateAdmission = async (id: string, status: string) => {
    const res = await authFetch(`/api/admin/admissions/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    if (res.ok) {
      notify(`Admission marked ${status}.`, 'success');
      load();
    }
  };

  const issueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/certificates', { method: 'POST', body: JSON.stringify(certForm) });
    if (res.ok) {
      const json = await res.json();
      setCertForm({ ...certForm, studentName: '' });
      notify(`Issued ${json.certificate.certificateNumber}`, 'success');
      load();
    }
  };

  const publishResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/results', { method: 'POST', body: JSON.stringify(resultForm) });
    if (res.ok) {
      setResultForm({ ...resultForm, rollNumber: '', studentName: '' });
      notify('Result published and searchable.', 'success');
      load();
    }
  };

  const sendNotif = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/notifications', { method: 'POST', body: JSON.stringify(notifForm) });
    if (res.ok) {
      setNotifForm({ ...notifForm, title: '', message: '' });
      notify(`${notifForm.channel} notification logged.`, 'success');
      load();
    }
  };

  const updateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/auth/change-credentials', { method: 'POST', body: JSON.stringify(credForm) });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || 'Unable to update credentials.', 'error');
      return;
    }
    setUser({ ...user, username: json.username, mustChangePassword: false });
    setCredForm({ newUsername: '', currentPassword: '', newPassword: '' });
    notify('Admin credentials updated securely.', 'success');
  };

  const downloadBackup = async () => {
    const res = await authFetch('/api/admin/backup');
    if (!res.ok) {
      notify('Backup failed.', 'error');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toppers-point-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Database JSON backup downloaded.', 'success');
  };

  const tabs = [
    ['overview', 'Analytics'],
    ['students', 'Students'],
    ['teachers', 'Teachers'],
    ['courses', 'Courses'],
    ['admissions', 'Admissions'],
    ['results', 'Results'],
    ['certificates', 'Certificates'],
    ['notifications', 'Notifications'],
    ['roles', 'Roles & Inquiries'],
    ['settings', 'Settings & Security'],
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F8FAFC] dark:bg-[#0B1120]">
      <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div>
            <p className="text-xs text-slate-500">Admin Console</p>
            <p className="font-display font-bold text-lg mt-0.5 truncate">{user.username}</p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === id
                    ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={downloadBackup} className="flex items-center gap-2 text-xs text-[#2563EB] cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Backup Database
          </button>
          <button type="button" onClick={toggleTheme} className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />} Toggle Theme
          </button>
          <button type="button" onClick={logout} className="flex items-center gap-2 text-xs text-[#EF4444] cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 p-6 lg:p-10 space-y-6 overflow-x-hidden">
        {user.mustChangePassword && (
          <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-amber-900 dark:text-amber-200">
              You are signed in with the default admin password. Update your credentials for production use.
            </span>
            <button
              type="button"
              onClick={() => setTab('settings')}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0F172A] text-white cursor-pointer"
            >
              Change Now
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{tabs.find(([id]) => id === tab)?.[1]}</h1>
          <button type="button" onClick={downloadBackup} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export JSON Backup
          </button>
        </div>

        {tab === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Revenue', `₹${overview.metrics.totalRevenue.toLocaleString('en-IN')}`],
                ['Students', overview.metrics.totalStudents],
                ['Admissions', overview.metrics.totalAdmissions],
                ['Certificates', overview.metrics.certificatesIssued],
              ].map(([label, val]) => (
                <div key={String(label)} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="font-display text-2xl font-bold mt-1 tabular-nums">{val}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-base font-bold mb-4">Monthly Tuition Revenue</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={REVENUE_SERIES}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#94a3b822" />
                      <XAxis dataKey="month" fontSize={12} stroke="#94a3b8" />
                      <YAxis fontSize={12} stroke="#94a3b8" />
                      <Tooltip />
                      <Line type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-base font-bold mb-4">Enrollments by Track</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ENROLL_SERIES}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#94a3b822" />
                      <XAxis dataKey="track" fontSize={12} stroke="#94a3b8" />
                      <YAxis fontSize={12} stroke="#94a3b8" />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0F172A" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'students' && overview && (
          <div className="space-y-6">
            <form onSubmit={addStudent} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3">
              <input required value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} placeholder="Student name" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input required type="email" value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} placeholder="Email" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input value={studentForm.batch} onChange={(e) => setStudentForm({ ...studentForm, batch: e.target.value })} placeholder="Batch" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Add Student</button>
            </form>
            <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="p-4 font-medium">Student</th><th className="p-4 font-medium">Roll</th><th className="p-4 text-right font-medium">Fees Paid</th><th className="p-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {overview.students.map((s) => (
                    <tr key={s.id}>
                      <td className="p-4"><p className="font-medium">{s.name}</p><p className="text-xs text-slate-500">{s.email}</p></td>
                      <td className="p-4 font-mono text-xs">{s.rollNumber}</td>
                      <td className="p-4 text-right tabular-nums">₹{s.feesPaid.toLocaleString('en-IN')} / ₹{s.feesTotal.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-right">
                        <button type="button" onClick={() => removeStudent(s.id)} className="text-[#EF4444] p-1 cursor-pointer" aria-label="Delete student"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'teachers' && overview && (
          <div className="space-y-6">
            <form onSubmit={addTeacher} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3">
              <input required value={teacherForm.name} onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })} placeholder="Faculty name" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input required value={teacherForm.subject} onChange={(e) => setTeacherForm({ ...teacherForm, subject: e.target.value })} placeholder="Specialization" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input value={teacherForm.email} onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })} placeholder="Email" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Add Teacher</button>
            </form>
            <div className="grid md:grid-cols-2 gap-4">
              {overview.teachers.map((t) => (
                <div key={t.id} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                  <p className="font-display font-bold">{t.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{t.subject} · {t.classesPerWeek} classes/week · {t.rating} ★</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'courses' && overview && (
          <div className="space-y-6">
            <form onSubmit={addCourse} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3">
              <input required value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} placeholder="Course title" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <select value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900">
                <option>AI</option><option>Programming</option><option>Government Exams</option><option>Computer Courses</option><option>School Courses</option><option>Skill Development</option><option>Digital Marketing</option>
              </select>
              <input type="number" value={courseForm.fees} onChange={(e) => setCourseForm({ ...courseForm, fees: Number(e.target.value) })} placeholder="Fees INR" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Publish Course</button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
              {overview.courses.map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                  <div><p className="font-semibold">{c.title}</p><p className="text-xs text-slate-500">{c.category} · {c.duration}</p></div>
                  <span className="font-semibold tabular-nums">₹{c.fees.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'admissions' && overview && (
          <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="p-4 font-medium">Applicant</th><th className="p-4 font-medium">Course</th><th className="p-4 text-right font-medium">Paid</th><th className="p-4 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {overview.admissions.map((a) => (
                  <tr key={a.id}>
                    <td className="p-4"><p className="font-medium">{a.studentName}</p><p className="font-mono text-xs text-slate-500">{a.applicationNo}</p></td>
                    <td className="p-4 text-xs">{a.courseTitle}</td>
                    <td className="p-4 text-right tabular-nums">₹{a.amountPaid.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <span className="text-xs font-medium mr-2">{a.status}</span>
                      <button type="button" onClick={() => updateAdmission(a.id, 'Approved')} className="px-2.5 py-1 rounded text-xs bg-[#10B981]/15 text-[#10B981] cursor-pointer">Approve</button>
                      <button type="button" onClick={() => updateAdmission(a.id, 'Waitlisted')} className="px-2.5 py-1 rounded text-xs bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 cursor-pointer">Waitlist</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'results' && overview && (
          <div className="space-y-6">
            <form onSubmit={publishResult} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3">
              <input required value={resultForm.rollNumber} onChange={(e) => setResultForm({ ...resultForm, rollNumber: e.target.value })} placeholder="Roll e.g. TP-2026-109" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 uppercase font-mono" />
              <input required value={resultForm.studentName} onChange={(e) => setResultForm({ ...resultForm, studentName: e.target.value })} placeholder="Student name" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input type="number" value={resultForm.percentage} onChange={(e) => setResultForm({ ...resultForm, percentage: Number(e.target.value) })} placeholder="%" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Publish Result</button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
              {overview.results.map((r) => (
                <div key={r.id} className="p-4 flex justify-between text-sm">
                  <div><p className="font-semibold">{r.studentName} <span className="font-mono text-xs text-slate-400 ml-2">{r.rollNumber}</span></p><p className="text-xs text-slate-500">{r.courseTitle}</p></div>
                  <span className="font-semibold tabular-nums text-[#2563EB]">{r.percentage}% · {r.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'certificates' && overview && (
          <div className="space-y-6">
            <form onSubmit={issueCertificate} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3">
              <input required value={certForm.studentName} onChange={(e) => setCertForm({ ...certForm, studentName: e.target.value })} placeholder="Graduate name" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input required value={certForm.courseTitle} onChange={(e) => setCertForm({ ...certForm, courseTitle: e.target.value })} placeholder="Course title" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input value={certForm.grade} onChange={(e) => setCertForm({ ...certForm, grade: e.target.value })} placeholder="Grade standing" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Issue Certificate</button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
              {overview.certificates.map((c) => (
                <div key={c.id} className="p-4 flex justify-between text-sm">
                  <div><p className="font-semibold">{c.studentName}</p><p className="text-xs text-slate-500">{c.courseTitle} · {c.grade}</p></div>
                  <span className="font-mono text-xs text-[#10B981]">{c.certificateNumber}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'notifications' && overview && (
          <div className="space-y-6">
            <form onSubmit={sendNotif} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="grid sm:grid-cols-3 gap-3">
                <select value={notifForm.channel} onChange={(e) => setNotifForm({ ...notifForm, channel: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900">
                  <option>Email</option><option>SMS</option><option>Push</option>
                </select>
                <input required value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} placeholder="Subject / Headline" className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              </div>
              <textarea required rows={2} value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} placeholder="Notification body..." className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Dispatch Alert</button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
              {overview.notifications.map((n) => (
                <div key={n.id} className="p-4 text-sm">
                  <p className="text-xs text-slate-500">{n.channel} · {n.recipient} · {n.sentAt}</p>
                  <p className="font-semibold mt-0.5">{n.title}</p>
                  <p className="text-xs text-slate-500">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'roles' && overview && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-6">
              <h2 className="font-display font-bold mb-4">Role Access Matrix</h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {overview.users.map((u) => (
                  <div key={u.id} className="py-3 flex justify-between">
                    <div><p className="font-medium">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></div>
                    <span className="font-mono text-xs uppercase text-[#2563EB]">{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-6">
              <h2 className="font-display font-bold mb-4">Recent Inquiries &amp; Leads</h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {overview.inquiries.slice(0, 8).map((inq) => (
                  <div key={inq.id} className="py-3">
                    <p className="font-medium">{inq.name} <span className="text-xs font-normal text-slate-400">· {inq.type} · {inq.createdAt}</span></p>
                    <p className="text-xs text-slate-500">{inq.email}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <form onSubmit={updateCredentials} className="max-w-lg p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-xl font-bold">Update Admin Login Credentials</h2>
            <p className="text-xs text-slate-500">
              Replace the default admin login with a strong personal username and password (hashed with scrypt on the server).
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">New Username (optional)</label>
              <input value={credForm.newUsername} onChange={(e) => setCredForm({ ...credForm, newUsername: e.target.value })} placeholder={user.username} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Current Password *</label>
              <input required type="password" value={credForm.currentPassword} onChange={(e) => setCredForm({ ...credForm, currentPassword: e.target.value })} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">New Password (min 6 characters) *</label>
              <input required minLength={6} type="password" value={credForm.newPassword} onChange={(e) => setCredForm({ ...credForm, newPassword: e.target.value })} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer">
              Save New Credentials
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
