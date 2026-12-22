import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

const ROLE_META: Record<UserRole, { title: string; subtitle: string; sampleUser: string; samplePass: string }> = {
  student: {
    title: 'Student Portal Sign In',
    subtitle: 'Access live classes, recorded lectures, mock analytics, and your QR ID card.',
    sampleUser: 'student',
    samplePass: 'student123',
  },
  parent: {
    title: 'Parent Portal Sign In',
    subtitle: 'Monitor attendance consistency, exam results, fee status, and faculty notices.',
    sampleUser: 'parent',
    samplePass: 'parent123',
  },
  teacher: {
    title: 'Faculty Dashboard Sign In',
    subtitle: 'Mark attendance, assign homework, publish notices, and schedule live classes.',
    sampleUser: 'teacher',
    samplePass: 'teacher123',
  },
  admin: {
    title: 'Admin Console Sign In',
    subtitle: 'Manage students, faculty, courses, admissions, results, certificates, and backups.',
    sampleUser: 'admin',
    samplePass: 'admin123',
  },
};

export function PortalAuth({ expectedRole }: { expectedRole: UserRole }) {
  const { login, notify } = useApp();
  const meta = ROLE_META[expectedRole];
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(username, password);
      notify(`Welcome back, ${user.name}.`, 'success');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="w-10 h-10 rounded-lg bg-[#0F172A] dark:bg-[#2563EB] text-white flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <h1 className="font-display text-2xl font-bold">{meta.title}</h1>
          <p className="text-xs text-slate-500 leading-relaxed">{meta.subtitle}</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Username or Email</label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={meta.sampleUser}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#0F172A] text-white hover:bg-[#2563EB] dark:bg-[#2563EB] dark:hover:bg-blue-500 transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between gap-2">
          <span>
            Default: <span className="font-mono text-[#0F172A] dark:text-slate-200">{meta.sampleUser}</span> /{' '}
            <span className="font-mono text-[#0F172A] dark:text-slate-200">{meta.samplePass}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setUsername(meta.sampleUser);
              setPassword(meta.samplePass);
            }}
            className="font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Autofill
          </button>
        </div>
      </div>
    </div>
  );
}
