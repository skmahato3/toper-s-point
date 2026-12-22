import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AuthUser, BootstrapPayload } from '../types';
import { TRANSLATIONS, type LangCode } from '../data/i18n';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  path: string;
  navigate: (to: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  lang: LangCode;
  setLang: (code: LangCode) => void;
  t: (key: string) => string;
  data: BootstrapPayload | null;
  loading: boolean;
  refreshData: () => Promise<void>;
  user: AuthUser | null;
  token: string | null;
  login: (username: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  setUser: (u: AuthUser | null) => void;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  chatOpen: boolean;
  setChatOpen: (v: boolean) => void;
  demoOpen: boolean;
  setDemoOpen: (v: boolean) => void;
  filmOpen: boolean;
  setFilmOpen: (v: boolean) => void;
  selectedCourseForAdmission: string;
  setSelectedCourseForAdmission: (id: string) => void;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  downloadBrochure: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );
  const [lang, setLangState] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem('tp_lang');
      if (saved === 'hi' || saved === 'bn' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  // Session token kept strictly in React memory (never persisted to localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const [selectedCourseForAdmission, setSelectedCourseForAdmission] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname) {
      window.history.pushState({}, '', to);
    }
    setPath(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setDemoOpen(false);
        setFilmOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('tp_theme', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setLang = useCallback((code: LangCode) => {
    setLangState(code);
    try {
      localStorage.setItem('tp_lang', code);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback(
    (key: string) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key,
    [lang]
  );

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const payload = (await res.json()) as BootstrapPayload;
        setData(payload);
      }
    } catch {
      // ignore transient errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, [refreshData]);

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) headers.set('Authorization', `Bearer ${token}`);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...init, headers });
    },
    [token]
  );

  const login = useCallback(async (username: string, password: string): Promise<AuthUser> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.error || 'Unable to sign in.');
    }
    setToken(json.token);
    setUser(json.user);
    return json.user as AuthUser;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    notify('Signed out safely.', 'info');
  }, [notify]);

  const downloadBrochure = useCallback(() => {
    const courses = data?.courses ?? [];
    const lines = [
      "TOPPER'S POINT — ACADEMIC BROCHURE (2026–2027)",
      'Tagline: Learn Today. Lead Tomorrow.',
      '------------------------------------------------------------',
      `Phone: ${data?.settings.phone ?? '+91 98765 43210'}`,
      `Email: ${data?.settings.email ?? 'admissions@topperspoint.edu'}`,
      `Campus: ${data?.settings.address ?? '42 Knowledge Park Avenue, Sector 5, Salt Lake, Kolkata 700091'}`,
      '',
      'KEY HIGHLIGHTS:',
      '- 15,000+ Students Mentored | 98% Success Rate | 500+ Selections',
      '- 50+ Senior Faculty | 12+ Years | 4.9 Google Rating',
      '- Smart Classrooms, Live + Recorded Lectures, Weekly Mock Tests',
      '- QR Verified Certificates & Dedicated Placement Cell',
      '',
      'PROGRAMS & TUITION:',
      ...courses.map(
        (c) =>
          `• ${c.title} (${c.category})\n  Duration: ${c.duration} | Mode: ${c.mode} | Fees: INR ${c.fees.toLocaleString('en-IN')} | Batch: ${c.batchStart}`
      ),
      '',
      'SCHOLARSHIP & PROMO CODES:',
      '- TOPPER15: 15% Early-Bird Merit Waiver',
      '- FIRST10: 10% New Learner Offer',
      '- SCHOLAR25: 25% Scholarship Qualifier Waiver',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Toppers-Point-Brochure-2027.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Institute brochure downloaded.', 'success');
  }, [data, notify]);

  return (
    <AppContext.Provider
      value={{
        path,
        navigate,
        theme,
        toggleTheme,
        lang,
        setLang,
        t,
        data,
        loading,
        refreshData,
        user,
        token,
        login,
        logout,
        setUser,
        authFetch,
        searchOpen,
        setSearchOpen,
        chatOpen,
        setChatOpen,
        demoOpen,
        setDemoOpen,
        filmOpen,
        setFilmOpen,
        selectedCourseForAdmission,
        setSelectedCourseForAdmission,
        notify,
        downloadBrochure,
      }}
    >
      {children}
      {/* Subtle toast stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[90] flex flex-col gap-2 no-print pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg border pointer-events-auto whitespace-nowrap ${
                toast.tone === 'success'
                  ? 'bg-[#0F172A] text-white border-[#10B981]/50 dark:bg-slate-900'
                  : toast.tone === 'error'
                  ? 'bg-[#EF4444] text-white border-[#EF4444]'
                  : 'bg-[#0F172A] text-white border-slate-700'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
