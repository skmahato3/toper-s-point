import React, { useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  Search,
  Send,
  X,
  ArrowRight,
  Play,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_FAQS } from '../data/faqs';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const QUICK_ROUTES = [
  { label: 'All Courses', desc: 'Explore AI, Programming, SSC, School & Computer tracks', route: '/courses' },
  { label: 'Online Admission', desc: 'Apply online with OTP verification and instant receipt', route: '/admission' },
  { label: 'Results Search', desc: 'Search marksheet by roll number (e.g. TP-2026-101)', route: '/results' },
  { label: 'Certificate Verification', desc: 'Verify authenticity via serial number or QR code', route: '/certificates' },
  { label: 'Mock Tests & Scholarship', desc: 'Take timed quizzes and climb the leaderboard', route: '/mock-tests' },
  { label: 'Careers & Resume Builder', desc: 'Internships, jobs, and printable resume creator', route: '/careers' },
  { label: 'Faculty Directory', desc: 'Meet our IIT, IISc, and IIM educators', route: '/faculty' },
  { label: 'FAQ Center (108 Questions)', desc: 'Answers on admissions, fees, classes, and portals', route: '/faq' },
  { label: 'Student Portal', desc: 'Attendance, live classes, mock analytics & ID card', route: '/student' },
  { label: 'Teacher Portal', desc: 'Manage attendance, homework, notices & marks', route: '/teacher' },
  { label: 'Admin Console', desc: 'Analytics, students, courses, results & backup', route: '/admin' },
  { label: 'Contact & Campus Map', desc: 'Address, phone, WhatsApp & inquiry form', route: '/contact' },
];

export function FloatingWidgets() {
  const {
    data,
    navigate,
    searchOpen,
    setSearchOpen,
    chatOpen,
    setChatOpen,
    demoOpen,
    setDemoOpen,
    filmOpen,
    setFilmOpen,
    notify,
  } = useApp();

  // Search & Voice Search state
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);

  // AI Chatbot state
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hello! I am the Topper's Point Academic Advisor. Ask me about courses, fees, scholarships, batch schedules, or exam preparation.",
    },
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Demo booking modal state
  const [demoForm, setDemoForm] = useState({ name: '', email: '', phone: '', course: '' });
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        pages: QUICK_ROUTES.slice(0, 6),
        courses: (data?.courses ?? []).slice(0, 4),
        faqs: ALL_FAQS.slice(0, 3),
      };
    }
    return {
      pages: QUICK_ROUTES.filter(
        (p) => p.label.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
      ).slice(0, 5),
      courses: (data?.courses ?? [])
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            c.trainer.toLowerCase().includes(q)
        )
        .slice(0, 5),
      faqs: ALL_FAQS.filter(
        (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [query, data]);

  const startVoiceSearch = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      notify('Voice search is not supported in this browser. Type to search.', 'info');
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) setQuery(transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = chatInput.trim();
    if (!prompt || chatBusy) return;
    setChatInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: prompt }]);
    setChatBusy(true);
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: json?.error || 'Unable to connect to the advisor right now.',
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: json.reply },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: 'assistant', text: 'Network error while reaching the advisor. Please try again.' },
      ]);
    } finally {
      setChatBusy(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  };

  const submitDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoForm.name.trim() || !demoForm.email.includes('@')) {
      notify('Please enter your name and a valid email.', 'error');
      return;
    }
    setDemoBusy(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'Demo',
          name: demoForm.name,
          email: demoForm.email,
          phone: demoForm.phone,
          course: demoForm.course || data?.courses[0]?.title || 'General Counseling',
          message: 'Requested free demo session from website.',
        }),
      });
      if (!res.ok) throw new Error('Request failed');
      setDemoSubmitted(true);
      notify('Free demo booked. Our counselor will reach out shortly.', 'success');
    } catch {
      notify('Could not submit request. Please try again.', 'error');
    } finally {
      setDemoBusy(false);
    }
  };

  const waHref = `https://wa.me/${data?.settings.whatsapp ?? '919876543210'}?text=${encodeURIComponent(
    "Hello Topper's Point, I would like information about courses and admissions."
  )}`;
  const telHref = `tel:${(data?.settings.phone ?? '+919876543210').replace(/\s+/g, '')}`;

  return (
    <>
      {/* Subtle Bottom-Right Quick Dock: Call, WhatsApp, AI Advisor */}
      <div className="fixed bottom-4 right-4 z-[70] flex items-center gap-2 no-print">
        <a
          href={telHref}
          aria-label="Call admissions"
          className="w-11 h-11 rounded-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-[#0F172A] dark:text-slate-100 shadow-lg flex items-center justify-center hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
        >
          <Phone className="w-4 h-4" />
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Message on WhatsApp"
          className="w-11 h-11 rounded-full bg-[#10B981] text-white shadow-lg flex items-center justify-center hover:bg-emerald-600 transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
        </a>
        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          className="h-11 px-4 rounded-full bg-[#0F172A] dark:bg-[#2563EB] text-white text-sm font-medium shadow-lg hover:bg-[#2563EB] dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {chatOpen ? 'Close Advisor' : 'AI Advisor'}
        </button>
      </div>

      {/* Live AI Academic Advisor Drawer */}
      {chatOpen && (
        <div className="fixed bottom-20 right-4 w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[72vh] z-[75] rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden no-print">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <p className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                Topper&apos;s Point AI Advisor
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Courses, fees, scholarships &amp; exam guidance
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close AI Advisor"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F8FAFC] dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {chatBusy && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-3.5 py-2.5 text-xs text-slate-500 bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={sendChat} className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about AI courses, fees, or SSC..."
              className="flex-1 px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#0F172A] dark:text-white"
            />
            <button
              type="submit"
              disabled={chatBusy}
              aria-label="Send message"
              className="w-9 h-9 rounded-lg bg-[#0F172A] dark:bg-[#2563EB] text-white flex items-center justify-center hover:bg-[#2563EB] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Global Search & Voice Search Command Palette */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4 no-print"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search courses, pages, faculty, or 100+ FAQs..."
                className="flex-1 bg-transparent text-sm text-[#0F172A] dark:text-white outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={startVoiceSearch}
                aria-label="Voice search"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  listening
                    ? 'bg-[#EF4444] text-white'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
              {searchResults.courses.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 px-2 mb-2">Courses</p>
                  <div className="space-y-1">
                    {searchResults.courses.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/courses/${c.slug}`);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#0F172A] dark:text-white">{c.title}</p>
                          <p className="text-xs text-slate-500">{c.category} · {c.duration} · ₹{c.fees.toLocaleString('en-IN')}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.pages.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 px-2 mb-2">Pages &amp; Portals</p>
                  <div className="grid sm:grid-cols-2 gap-1">
                    {searchResults.pages.map((p) => (
                      <button
                        key={p.route}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(p.route);
                        }}
                        className="text-left px-3 py-2 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <p className="text-sm font-medium text-[#0F172A] dark:text-white">{p.label}</p>
                        <p className="text-xs text-slate-500 truncate">{p.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.faqs.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 px-2 mb-2">FAQs</p>
                  <div className="space-y-1">
                    {searchResults.faqs.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('/faq');
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <p className="text-sm font-medium text-[#0F172A] dark:text-white">{f.question}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{f.answer}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Book Free Demo Modal */}
      {demoOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => {
            setDemoOpen(false);
            setDemoSubmitted(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                  Book a Free Demo Class
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Experience our smart classrooms live online or at Salt Lake campus.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDemoOpen(false);
                  setDemoSubmitted(false);
                }}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {demoSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#10B981] mx-auto" />
                <p className="font-display font-semibold text-lg">Demo Request Confirmed</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Our academic coordinator will send your session link and schedule shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDemoOpen(false);
                    setDemoSubmitted(false);
                  }}
                  className="mt-2 px-5 py-2 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submitDemo} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
                  <input
                    required
                    value={demoForm.name}
                    onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={demoForm.email}
                      onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Phone</label>
                    <input
                      value={demoForm.phone}
                      onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                      placeholder="+91 98765 00000"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Preferred Program</label>
                  <select
                    value={demoForm.course}
                    onChange={(e) => setDemoForm({ ...demoForm, course: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
                  >
                    {(data?.courses ?? []).map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={demoBusy}
                  className="w-full py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white hover:bg-[#2563EB] dark:bg-[#2563EB] dark:hover:bg-blue-500 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {demoBusy ? 'Scheduling...' : 'Confirm Free Demo'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Campus Film Interactive Modal */}
      {filmOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => setFilmOpen(false)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#0F172A] border border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 text-white">
              <span className="font-display text-sm font-semibold">Inside Topper&apos;s Point — Campus Tour</span>
              <button
                type="button"
                onClick={() => setFilmOpen(false)}
                aria-label="Close campus film"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-video bg-slate-900 overflow-hidden">
              <img
                src="/src/assets/images/campus_auditorium_1797653288506.jpg"
                alt="Topper's Point seminar auditorium and keynote"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-8 text-white">
                <div className="inline-flex items-center gap-2 text-xs text-slate-200 mb-2">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Campus Walkthrough · 2:45 Highlight Reel</span>
                </div>
                <p className="font-display text-2xl font-bold max-w-xl">
                  Sunlit lecture studios, AI labs, and quiet competitive exam reading lounges.
                </p>
                <div className="flex items-center gap-3 mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setFilmOpen(false);
                      navigate('/gallery');
                    }}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                  >
                    Explore Campus Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFilmOpen(false);
                      setDemoOpen(true);
                    }}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-white/40 text-white hover:bg-white/10 cursor-pointer"
                  >
                    Visit in Person
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
