import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ExternalLink, LogOut, Moon, Printer, Sun } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { PortalAuth } from './PortalAuth';

const SCORE_TREND = [
  { week: 'W1', score: 68 },
  { week: 'W2', score: 74 },
  { week: 'W3', score: 79 },
  { week: 'W4', score: 85 },
  { week: 'W5', score: 89 },
  { week: 'W6', score: 94 },
];

const SUBJECT_BAR = [
  { subject: 'Python', score: 94 },
  { subject: 'ML', score: 91 },
  { subject: 'GenAI', score: 96 },
  { subject: 'Capstone', score: 93 },
];

interface StudentPayload {
  student: {
    id: string;
    rollNumber: string;
    name: string;
    email: string;
    phone: string;
    courseTitle: string;
    batch: string;
    attendancePercent: number;
    feesPaid: number;
    feesTotal: number;
    status: string;
    joinedDate: string;
    guardianName: string;
    referralCode: string;
  };
  assignments: { id: string; title: string; courseTitle: string; dueDate: string; status: string; score?: string }[];
  liveClasses: { id: string; title: string; courseTitle: string; instructor: string; dateTime: string; platform: string; joinUrl: string; status: string }[];
  notices: { id: string; title: string; date: string; body: string }[];
  certificates: { id: string; certificateNumber: string; courseTitle: string; grade: string; issueDate: string }[];
}

export function StudentDashboard({ mode = 'student' }: { mode?: 'student' | 'parent' }) {
  const { user, authFetch, logout, navigate, theme, toggleTheme, notify } = useApp();
  const [tab, setTab] = useState('overview');
  const [payload, setPayload] = useState<StudentPayload | null>(null);

  const authorized = user && (user.role === 'student' || user.role === 'parent' || user.role === 'admin');

  const load = async () => {
    const res = await authFetch('/api/student/data');
    if (res.ok) {
      setPayload(await res.json());
    }
  };

  useEffect(() => {
    if (authorized) load();
  }, [authorized]);

  if (!authorized) {
    return <PortalAuth expectedRole={mode} />;
  }

  const submitAssignment = async (id: string) => {
    const res = await authFetch(`/api/student/assignments/${id}/submit`, { method: 'POST' });
    if (res.ok) {
      notify('Assignment submitted for faculty review.', 'success');
      load();
    }
  };

  const st = payload?.student;
  const tabs = [
    ['overview', 'Overview'],
    ['classes', 'Live & Recorded'],
    ['assignments', 'Assignments'],
    ['attendance', 'Attendance & QR'],
    ['fees', 'Fees & Invoices'],
    ['idcard', 'Digital ID Card'],
    ['certificates', 'Certificates'],
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Sidebar */}
      <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 flex flex-col justify-between no-print">
        <div className="space-y-6">
          <div>
            <p className="text-xs text-slate-500">{mode === 'parent' ? 'Parent Portal' : 'Student Portal'}</p>
            <p className="font-display font-bold text-lg mt-0.5 truncate">{user.name}</p>
            <p className="text-xs font-mono text-slate-400">{st?.rollNumber ?? 'Loading...'}</p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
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
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            Toggle Theme
          </button>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 text-xs text-[#EF4444] hover:underline cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-6 lg:p-10 space-y-8 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {tabs.find(([id]) => id === tab)?.[1]}
            </h1>
            <p className="text-xs text-slate-500 mt-1">{st?.courseTitle} · Batch {st?.batch}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/mock-tests')}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white cursor-pointer"
          >
            Take Mock Test
          </button>
        </div>

        {tab === 'overview' && st && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Attendance', `${st.attendancePercent}%`, 'Above target'],
                ['Fees Paid', `₹${st.feesPaid.toLocaleString('en-IN')}`, `of ₹${st.feesTotal.toLocaleString('en-IN')}`],
                ['Latest Mock', '94%', 'Rank #2 in batch'],
                ['Referral Code', st.referralCode, 'Share for credits'],
              ].map(([label, val, sub]) => (
                <div key={label} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="font-display text-2xl font-bold mt-1 tabular-nums">{val}</p>
                  <p className="text-xs text-slate-400 mt-1">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-base font-bold mb-4">Weekly Performance Trend</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={SCORE_TREND}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#94a3b822" />
                      <XAxis dataKey="week" fontSize={12} stroke="#94a3b8" />
                      <YAxis domain={[50, 100]} fontSize={12} stroke="#94a3b8" />
                      <Tooltip />
                      <Area type="monotone" dataKey="score" stroke="#2563EB" fill="#2563EB22" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-base font-bold mb-4">Module Mastery</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SUBJECT_BAR}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#94a3b822" />
                      <XAxis dataKey="subject" fontSize={12} stroke="#94a3b8" />
                      <YAxis domain={[0, 100]} fontSize={12} stroke="#94a3b8" />
                      <Tooltip />
                      <Bar dataKey="score" fill="#0F172A" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold mb-3">Recent Notices</h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {(payload?.notices ?? []).map((n) => (
                  <div key={n.id} className="py-3 text-sm">
                    <p className="font-semibold">{n.title} <span className="text-xs font-normal text-slate-400">· {n.date}</span></p>
                    <p className="text-xs text-slate-500 mt-0.5">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'classes' && (
          <div className="grid md:grid-cols-2 gap-5">
            {(payload?.liveClasses ?? []).map((lc) => (
              <div key={lc.id} className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs text-slate-500">{lc.status} · {lc.platform} · {lc.dateTime}</p>
                <h2 className="font-display text-lg font-bold">{lc.title}</h2>
                <p className="text-xs text-slate-500">{lc.courseTitle} · {lc.instructor}</p>
                <a
                  href={lc.joinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Open {lc.platform} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}

        {tab === 'assignments' && (
          <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="p-4 font-medium">Assignment</th>
                  <th className="p-4 font-medium">Due Date</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(payload?.assignments ?? []).map((a) => (
                  <tr key={a.id}>
                    <td className="p-4">
                      <p className="font-medium">{a.title}</p>
                      <p className="text-xs text-slate-500">{a.courseTitle}</p>
                    </td>
                    <td className="p-4 text-xs text-slate-500 tabular-nums">{a.dueDate}</td>
                    <td className="p-4 text-xs font-medium">{a.score ? `${a.status} (${a.score})` : a.status}</td>
                    <td className="p-4 text-right">
                      {a.status === 'Pending' && mode === 'student' ? (
                        <button
                          type="button"
                          onClick={() => submitAssignment(a.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white cursor-pointer"
                        >
                          Submit
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Done</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'attendance' && st && (
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs text-slate-500">Current Attendance Rate</p>
              <p className="font-display text-4xl font-bold tabular-nums text-[#10B981]">{st.attendancePercent}%</p>
              <p className="text-xs text-slate-500">Eligible for Distinction certificate honors (minimum 80% required).</p>
            </div>
            <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center space-y-3">
              <p className="font-display font-semibold">QR Attendance Pass</p>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <QRCodeSVG value={`TP-ATTEND:${st.rollNumber}`} size={132} fgColor="#0F172A" />
              </div>
              <p className="font-mono text-xs text-slate-500">{st.rollNumber}</p>
            </div>
          </div>
        )}

        {tab === 'fees' && st && (
          <div className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="grid sm:grid-cols-3 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div><p className="text-xs text-slate-500">Total Tuition</p><p className="font-display text-xl font-bold tabular-nums">₹{st.feesTotal.toLocaleString('en-IN')}</p></div>
              <div><p className="text-xs text-slate-500">Paid</p><p className="font-display text-xl font-bold tabular-nums text-[#10B981]">₹{st.feesPaid.toLocaleString('en-IN')}</p></div>
              <div><p className="text-xs text-slate-500">Balance</p><p className="font-display text-xl font-bold tabular-nums">₹{Math.max(0, st.feesTotal - st.feesPaid).toLocaleString('en-IN')}</p></div>
            </div>
            <button type="button" onClick={() => navigate('/downloads')} className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer">
              Open Study Material &amp; Download Center
            </button>
          </div>
        )}

        {tab === 'idcard' && st && (
          <div className="space-y-4">
            <div className="print-surface max-w-sm rounded-2xl bg-[#0F172A] text-white p-6 space-y-5 shadow-lg">
              <div className="flex items-center justify-between">
                <p className="font-display font-bold text-lg">Topper&apos;s Point</p>
                <span className="text-[11px] text-[#F59E0B]">Student ID</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white rounded-lg shrink-0">
                  <QRCodeSVG value={`https://topperspoint.edu/verify/${st.rollNumber}`} size={76} fgColor="#0F172A" />
                </div>
                <div className="text-sm space-y-0.5">
                  <p className="font-display text-lg font-bold">{st.name}</p>
                  <p className="font-mono text-xs text-blue-300">{st.rollNumber}</p>
                  <p className="text-xs text-slate-300">{st.batch}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-700 text-xs text-slate-300 space-y-1">
                <p>{st.courseTitle}</p>
                <p>Guardian: {st.guardianName} · Valid 2026–27</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer no-print"
            >
              <Printer className="w-3.5 h-3.5" /> Print ID Card
            </button>
          </div>
        )}

        {tab === 'certificates' && (
          <div className="space-y-4">
            {(payload?.certificates ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">Certificates appear here once your cohort completes final assessment.</p>
            ) : (
              (payload?.certificates ?? []).map((c) => (
                <div key={c.id} className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[#2563EB]">{c.certificateNumber}</p>
                    <p className="font-display font-bold mt-1">{c.courseTitle}</p>
                    <p className="text-xs text-slate-500">{c.grade} · Issued {c.issueDate}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/certificates')}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
                  >
                    Verify &amp; Print
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
