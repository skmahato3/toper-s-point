import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Search,
  Sun,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANG_LABELS, type LangCode } from '../data/i18n';

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    path,
    navigate,
    theme,
    toggleTheme,
    lang,
    setLang,
    t,
    data,
    setSearchOpen,
    setDemoOpen,
    notify,
    loading,
  } = useApp();

  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cookieAccepted, setCookieAccepted] = useState(() => {
    try {
      return localStorage.getItem('tp_cookie_ok') === '1';
    } catch {
      return false;
    }
  });
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [bootVisible, setBootVisible] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBootVisible(false), 380);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const go = (to: string) => {
    setExploreOpen(false);
    setMobileOpen(false);
    navigate(to);
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      notify('Please enter a valid email address.', 'error');
      return;
    }
    setNewsletterBusy(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      if (!res.ok) throw new Error('Subscription failed');
      setNewsletterEmail('');
      notify('Subscribed to Topper’s Point updates.', 'success');
    } catch {
      notify('Could not subscribe right now. Please try again.', 'error');
    } finally {
      setNewsletterBusy(false);
    }
  };

  const acceptCookies = () => {
    setCookieAccepted(true);
    try {
      localStorage.setItem('tp_cookie_ok', '1');
    } catch {
      // ignore
    }
  };

  const navLinkClass = (target: string) =>
    `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
      path === target || (target !== '/' && path.startsWith(target))
        ? 'text-[#2563EB] dark:text-blue-400'
        : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
    }`;

  const isDashboard =
    path.startsWith('/student') || path.startsWith('/teacher') || path.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      {/* Crisp Minimal Boot Screen */}
      {bootVisible && loading && (
        <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0F172A] text-white no-print">
          <p className="font-display text-2xl font-bold tracking-tight">Topper&apos;s Point</p>
          <p className="text-xs text-slate-400 mt-2 tracking-wide">Learn Today. Lead Tomorrow.</p>
          <div className="w-40 h-0.5 bg-slate-800 mt-6 overflow-hidden rounded-full">
            <div className="h-full w-2/3 bg-[#2563EB] animate-pulse" />
          </div>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-50 glass-surface border-b border-slate-200/80 dark:border-slate-800/80 no-print">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => go('/')}
            className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Topper&apos;s Point
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
            <button type="button" onClick={() => go('/courses')} className={navLinkClass('/courses')}>
              {t('nav_courses')}
            </button>
            <button type="button" onClick={() => go('/about')} className={navLinkClass('/about')}>
              {t('nav_about')}
            </button>
            <button type="button" onClick={() => go('/faculty')} className={navLinkClass('/faculty')}>
              {t('nav_faculty')}
            </button>
            <button type="button" onClick={() => go('/results')} className={navLinkClass('/results')}>
              {t('nav_results')}
            </button>
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setExploreOpen((prev) => !prev)}
                aria-expanded={exploreOpen}
                className="inline-flex items-center gap-1 py-1 text-sm font-medium text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {t('nav_more')}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exploreOpen ? 'rotate-180' : ''}`} />
              </button>

              {exploreOpen && (
                <div className="absolute right-0 mt-3 w-[540px] rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-3">Academics</p>
                    <div className="flex flex-col gap-2 text-sm">
                      {[
                        ['Admission', '/admission'],
                        ['Certificates', '/certificates'],
                        ['Mock Tests', '/mock-tests'],
                        ['Downloads', '/downloads'],
                        ['Careers & Resume', '/careers'],
                        ['Community', '/community'],
                      ].map(([label, route]) => (
                        <button
                          key={route}
                          type="button"
                          onClick={() => go(route)}
                          className="text-left text-slate-700 hover:text-[#2563EB] dark:text-slate-300 dark:hover:text-blue-400 py-0.5 transition-colors cursor-pointer"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-3">Campus</p>
                    <div className="flex flex-col gap-2 text-sm">
                      {[
                        ['Gallery', '/gallery'],
                        ['Events', '/events'],
                        ['Testimonials', '/testimonials'],
                        ['Blog', '/blog'],
                        ['FAQ (100+)', '/faq'],
                        ['Contact', '/contact'],
                      ].map(([label, route]) => (
                        <button
                          key={route}
                          type="button"
                          onClick={() => go(route)}
                          className="text-left text-slate-700 hover:text-[#2563EB] dark:text-slate-300 dark:hover:text-blue-400 py-0.5 transition-colors cursor-pointer"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-3">Portals</p>
                      <div className="flex flex-col gap-2 text-sm">
                        {[
                          ['Student Portal', '/student'],
                          ['Teacher Portal', '/teacher'],
                          ['Parent Portal', '/parent'],
                          ['Admin Console', '/admin'],
                        ].map(([label, route]) => (
                          <button
                            key={route}
                            type="button"
                            onClick={() => go(route)}
                            className="text-left text-slate-700 hover:text-[#2563EB] dark:text-slate-300 dark:hover:text-blue-400 py-0.5 transition-colors cursor-pointer"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setExploreOpen(false);
                          setSearchOpen(true);
                        }}
                        className="flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        Search &amp; Voice (⌘K)
                      </button>
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                      >
                        {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                        {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                      </button>
                      <div className="flex items-center gap-2 pt-1">
                        <Globe className="w-3.5 h-3.5 text-slate-400" />
                        {(['en', 'hi', 'bn'] as LangCode[]).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setLang(code)}
                            className={`text-xs cursor-pointer ${
                              lang === code
                                ? 'font-semibold text-[#2563EB]'
                                : 'text-slate-500 hover:text-[#0F172A] dark:hover:text-white'
                            }`}
                          >
                            {code.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: 1 Primary Action (+ mobile menu trigger on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => go('/admission')}
              className="hidden md:inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-[#0F172A] text-white hover:bg-[#2563EB] dark:bg-[#2563EB] dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('nav_enroll')}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] max-h-[82vh] overflow-y-auto px-4 py-5 space-y-5">
            <div className="grid grid-cols-2 gap-2.5 text-sm font-medium">
              {[
                ['Home', '/'],
                ['Courses', '/courses'],
                ['About', '/about'],
                ['Faculty', '/faculty'],
                ['Admission', '/admission'],
                ['Results', '/results'],
                ['Certificates', '/certificates'],
                ['Mock Tests', '/mock-tests'],
                ['Careers', '/careers'],
                ['Gallery', '/gallery'],
                ['Events', '/events'],
                ['Testimonials', '/testimonials'],
                ['Blog', '/blog'],
                ['FAQ (100+)', '/faq'],
                ['Downloads', '/downloads'],
                ['Community', '/community'],
                ['Contact', '/contact'],
              ].map(([label, route]) => (
                <button
                  key={route}
                  type="button"
                  onClick={() => go(route)}
                  className={`text-left px-3 py-2.5 rounded-lg border ${
                    path === route
                      ? 'border-[#2563EB] text-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
              <p className="text-xs font-semibold text-slate-400 mb-2">Role Portals</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[
                  ['Student Portal', '/student'],
                  ['Teacher Portal', '/teacher'],
                  ['Parent Portal', '/parent'],
                  ['Admin Console', '/admin'],
                ].map(([label, route]) => (
                  <button
                    key={route}
                    type="button"
                    onClick={() => go(route)}
                    className="text-left px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-sm text-[#2563EB]"
              >
                <Search className="w-4 h-4" /> Search
              </button>
            </div>
            <div className="flex items-center gap-2">
              {(['en', 'hi', 'bn'] as LangCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                    lang === code
                      ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {LANG_LABELS[code]}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Luxury Footer */}
      {!isDashboard && (
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D18] no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-4">
                <p className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                  Topper&apos;s Point
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
                  Learn Today. Lead Tomorrow. Premier mentorship institute in Kolkata for competitive exams, AI, software engineering, and school academics.
                </p>
                <div className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                  <p>{data?.settings.address ?? '42 Knowledge Park Avenue, Sector 5, Salt Lake, Kolkata 700091'}</p>
                  <p className="tabular-nums">{data?.settings.phone ?? '+91 98765 43210'} · {data?.settings.email ?? 'admissions@topperspoint.edu'}</p>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                  </button>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <div className="flex items-center gap-2">
                    {(['en', 'hi', 'bn'] as LangCode[]).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLang(code)}
                        className={`text-xs cursor-pointer ${
                          lang === code
                            ? 'font-semibold text-[#2563EB] dark:text-blue-400'
                            : 'text-slate-500 hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        {LANG_LABELS[code]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Quick Links</p>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {[
                    ['Courses', '/courses'],
                    ['Online Admission', '/admission'],
                    ['Results Portal', '/results'],
                    ['Verify Certificate', '/certificates'],
                    ['Mock Tests', '/mock-tests'],
                    ['Gallery', '/gallery'],
                  ].map(([label, route]) => (
                    <li key={route}>
                      <button
                        type="button"
                        onClick={() => go(route)}
                        className="hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Portals &amp; Support</p>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {[
                    ['Student Login', '/student'],
                    ['Teacher Login', '/teacher'],
                    ['Parent Login', '/parent'],
                    ['Admin Panel', '/admin'],
                    ['Placements & Resume', '/careers'],
                    ['Book Free Demo', 'demo'],
                  ].map(([label, route]) => (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() => (route === 'demo' ? setDemoOpen(true) : go(route))}
                        className="inline-flex items-center gap-1 hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors cursor-pointer"
                      >
                        {label}
                        {route !== 'demo' && <ArrowUpRight className="w-3 h-3 opacity-50" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Academic Dispatch</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Receive exam dates, scholarship test alerts, and new batch openings.
                </p>
                <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#0F172A] dark:text-white placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={newsletterBusy}
                    className="px-4 py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white hover:bg-[#2563EB] dark:bg-[#2563EB] dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {newsletterBusy ? 'Saving...' : 'Subscribe'}
                  </button>
                </form>
                <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-500 dark:text-slate-400">
                  <button type="button" onClick={() => go('/faq')} className="hover:text-[#0F172A] dark:hover:text-white cursor-pointer">FAQ</button>
                  <span aria-hidden="true">·</span>
                  <button type="button" onClick={() => go('/privacy')} className="hover:text-[#0F172A] dark:hover:text-white cursor-pointer">Privacy Policy</button>
                  <span aria-hidden="true">·</span>
                  <button type="button" onClick={() => go('/refund')} className="hover:text-[#0F172A] dark:hover:text-white cursor-pointer">Refund Policy</button>
                  <span aria-hidden="true">·</span>
                  <button type="button" onClick={() => go('/terms')} className="hover:text-[#0F172A] dark:hover:text-white cursor-pointer">Terms</button>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <p>© {new Date().getFullYear()} Topper&apos;s Point Academic Institute. All rights reserved.</p>
              <div className="flex items-center gap-4">
                <a href="/sitemap.xml" className="hover:text-[#0F172A] dark:hover:text-white">Sitemap</a>
                <a href="/robots.txt" className="hover:text-[#0F172A] dark:hover:text-white">Robots.txt</a>
                <button type="button" onClick={() => go('/contact')} className="hover:text-[#0F172A] dark:hover:text-white cursor-pointer">Support</button>
              </div>
            </div>
          </div>
        </footer>
      )}

      {/* Quiet Cookie Consent Bar */}
      {!cookieAccepted && (
        <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[80] bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-4 flex items-center justify-between gap-4 no-print">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            We store essential preferences like theme and language to improve your learning experience.
          </p>
          <button
            type="button"
            onClick={acceptCookies}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Accept
          </button>
        </div>
      )}
    </div>
  );
}
