import React, { useEffect, useState } from 'react';
import { LogOut, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PortalAuth } from './PortalAuth';

interface TeacherPayload {
  students: { id: string; rollNumber: string; name: string; courseTitle: string; batch: string; attendancePercent: number }[];
  assignments: { id: string; title: string; courseTitle: string; dueDate: string; status: string }[];
  liveClasses: { id: string; title: string; courseTitle: string; platform: string; dateTime: string; status: string }[];
  notices: { id: string; title: string; audience: string; date: string; body: string }[];
}

export function TeacherDashboard() {
  const { user, authFetch, logout, theme, toggleTheme, notify } = useApp();
  const [tab, setTab] = useState('attendance');
  const [payload, setPayload] = useState<TeacherPayload | null>(null);
  const [hwForm, setHwForm] = useState({ title: '', courseTitle: 'Applied AI & Machine Learning Mastery', dueDate: '28 Dec 2026' });
  const [noticeForm, setNoticeForm] = useState({ title: '', audience: 'Students', body: '' });
  const [classForm, setClassForm] = useState({ title: '', courseTitle: 'Applied AI & Machine Learning Mastery', platform: 'Zoom', dateTime: 'Friday, 06:30 PM' });

  const authorized = user && (user.role === 'teacher' || user.role === 'admin');

  const load = async () => {
    const res = await authFetch('/api/teacher/data');
    if (res.ok) setPayload(await res.json());
  };

  useEffect(() => {
    if (authorized) load();
  }, [authorized]);

  if (!authorized) {
    return <PortalAuth expectedRole="teacher" />;
  }

  const markAttendance = async (studentId: string, present: boolean) => {
    const res = await authFetch('/api/teacher/attendance', {
      method: 'POST',
      body: JSON.stringify({ studentId, present }),
    });
    if (res.ok) {
      notify('Attendance updated.', 'success');
      load();
    }
  };

  const addHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/teacher/assignments', {
      method: 'POST',
      body: JSON.stringify(hwForm),
    });
    if (res.ok) {
      setHwForm({ ...hwForm, title: '' });
      notify('Assignment published.', 'success');
      load();
    }
  };

  const addNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/teacher/notices', {
      method: 'POST',
      body: JSON.stringify({ ...noticeForm, priority: 'Important' }),
    });
    if (res.ok) {
      setNoticeForm({ title: '', audience: 'Students', body: '' });
      notify('Notice published to portal.', 'success');
      load();
    }
  };

  const addLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/teacher/live-classes', {
      method: 'POST',
      body: JSON.stringify(classForm),
    });
    if (res.ok) {
      setClassForm({ ...classForm, title: '' });
      notify('Live class scheduled.', 'success');
      load();
    }
  };

  const tabs = [
    ['attendance', 'Attendance & Students'],
    ['homework', 'Assignments'],
    ['notices', 'Notices'],
    ['live', 'Live Classes'],
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F8FAFC] dark:bg-[#0B1120]">
      <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div>
            <p className="text-xs text-slate-500">Faculty Dashboard</p>
            <p className="font-display font-bold text-lg mt-0.5 truncate">{user.name}</p>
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
          <button type="button" onClick={toggleTheme} className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />} Toggle Theme
          </button>
          <button type="button" onClick={logout} className="flex items-center gap-2 text-xs text-[#EF4444] cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 p-6 lg:p-10 space-y-6 overflow-x-hidden">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">{tabs.find(([id]) => id === tab)?.[1]}</h1>

        {tab === 'attendance' && (
          <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="p-4 font-medium">Student</th>
                  <th className="p-4 font-medium">Roll No.</th>
                  <th className="p-4 text-right font-medium">Attendance</th>
                  <th className="p-4 text-right font-medium">Mark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(payload?.students ?? []).map((s) => (
                  <tr key={s.id}>
                    <td className="p-4"><p className="font-medium">{s.name}</p><p className="text-xs text-slate-500">{s.batch}</p></td>
                    <td className="p-4 font-mono text-xs">{s.rollNumber}</td>
                    <td className="p-4 text-right tabular-nums font-semibold">{s.attendancePercent}%</td>
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <button type="button" onClick={() => markAttendance(s.id, true)} className="px-2.5 py-1 rounded text-xs font-medium bg-[#10B981]/15 text-[#10B981] cursor-pointer">Present</button>
                      <button type="button" onClick={() => markAttendance(s.id, false)} className="px-2.5 py-1 rounded text-xs font-medium bg-[#EF4444]/15 text-[#EF4444] cursor-pointer">Absent</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'homework' && (
          <div className="space-y-6">
            <form onSubmit={addHomework} className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3">
              <input required value={hwForm.title} onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })} placeholder="Assignment title" className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <input value={hwForm.dueDate} onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })} placeholder="Due date" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Publish</button>
            </form>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
              {(payload?.assignments ?? []).map((a) => (
                <div key={a.id} className="p-4 flex justify-between gap-4 text-sm">
                  <div><p className="font-semibold">{a.title}</p><p className="text-xs text-slate-500">{a.courseTitle} · Due {a.dueDate}</p></div>
                  <span className="text-xs font-medium text-slate-500">{a.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'notices' && (
          <div className="space-y-6">
            <form onSubmit={addNotice} className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="grid sm:grid-cols-3 gap-3">
                <input required value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} placeholder="Notice headline" className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
                <select value={noticeForm.audience} onChange={(e) => setNoticeForm({ ...noticeForm, audience: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900">
                  <option>Students</option><option>Parents</option><option>All</option>
                </select>
              </div>
              <textarea required rows={2} value={noticeForm.body} onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })} placeholder="Notice details..." className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Post Notice</button>
            </form>
            <div className="space-y-3">
              {(payload?.notices ?? []).map((n) => (
                <div key={n.id} className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">{n.audience} · {n.date}</p>
                  <p className="font-semibold text-sm mt-0.5">{n.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'live' && (
          <div className="space-y-6">
            <form onSubmit={addLiveClass} className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3">
              <input required value={classForm.title} onChange={(e) => setClassForm({ ...classForm, title: e.target.value })} placeholder="Session title" className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
              <select value={classForm.platform} onChange={(e) => setClassForm({ ...classForm, platform: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900">
                <option>Zoom</option><option>Google Meet</option>
              </select>
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">Schedule</button>
            </form>
            <div className="grid md:grid-cols-2 gap-4">
              {(payload?.liveClasses ?? []).map((lc) => (
                <div key={lc.id} className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">{lc.platform} · {lc.status} · {lc.dateTime}</p>
                  <p className="font-display font-bold mt-1">{lc.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{lc.courseTitle}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
