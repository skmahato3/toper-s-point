import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Download, Heart, Search, X, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SmartImage } from '../components/SmartImage';
import { ALL_FAQS, FAQ_CATEGORIES } from '../data/faqs';
import type { BlogPost, GalleryItem } from '../types';

export function GalleryPage() {
  const { data } = useApp();
  const [cat, setCat] = useState('All');
  const [active, setActive] = useState<GalleryItem | null>(null);

  const cats = ['All', 'Campus', 'Lab', 'Classroom', 'Seminar', 'Events', 'Workshops', 'Annual Function', 'Industrial Visit'];
  const items = useMemo(() => {
    const list = data?.gallery ?? [];
    return cat === 'All' ? list : list.filter((g) => g.category === cat);
  }, [data, cat]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Campus Gallery</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Spaces designed for focus.</h1>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 border-b border-slate-200 dark:border-slate-800">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              cat === c
                ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                : 'bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="py-12 text-sm text-slate-500">No photos in this category yet. Select &ldquo;All&rdquo; to browse our full campus collection.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item)}
              className="group text-left rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SmartImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-500">{item.category} · {item.date}</p>
                <p className="font-display font-semibold mt-1">{item.title}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4" onClick={() => setActive(null)}>
          <div className="max-w-4xl w-full bg-[#0F172A] rounded-2xl overflow-hidden border border-slate-700" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 text-white border-b border-slate-800">
              <span className="font-display text-sm font-semibold">{active.title}</span>
              <button type="button" onClick={() => setActive(null)} aria-label="Close lightbox" className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <SmartImage src={active.image} alt={active.title} className="w-full max-h-[65vh] object-contain bg-black" />
            <p className="p-4 text-sm text-slate-300">{active.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function EventsPage() {
  const { data, refreshData, notify } = useApp();
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);

  const register = async (id: string) => {
    const res = await fetch(`/api/events/${id}/register`, { method: 'POST' });
    if (res.ok) {
      setRegisteredIds((prev) => [...prev, id]);
      await refreshData();
      notify('Event seat confirmed.', 'success');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Events &amp; Seminars</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Upcoming Academic Calendar</h1>
      </div>
      <div className="grid md:grid-cols-2 gap-7">
        {(data?.events ?? []).map((ev) => {
          const done = registeredIds.includes(ev.id);
          return (
            <article key={ev.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden flex flex-col">
              <div className="aspect-[16/9] overflow-hidden">
                <SmartImage src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs text-slate-500">{ev.category} · {ev.date} · {ev.time}</p>
                <h2 className="font-display text-xl font-bold mt-2">{ev.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 flex-1">{ev.description}</p>
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 tabular-nums">
                    {ev.venue} · {ev.seatsLeft} seats left
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => register(ev.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      done
                        ? 'bg-[#10B981]/15 text-[#10B981]'
                        : 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                    }`}
                  >
                    {done ? 'Registered' : 'Reserve Seat'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function TestimonialsPage() {
  const { data } = useApp();
  const [tab, setTab] = useState('All');
  const [videoOpen, setVideoOpen] = useState<string | null>(null);

  const list = useMemo(() => {
    const all = data?.testimonials ?? [];
    return tab === 'All' ? all : all.filter((t) => t.category === tab);
  }, [data, tab]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Testimonials</p>
          <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Student, Parent &amp; Alumni Stories</h1>
        </div>
        <div className="text-left md:text-right">
          <p className="font-display text-3xl font-bold tabular-nums">4.9 / 5.0</p>
          <p className="text-xs text-slate-500">Across 2,840 verified Google Reviews</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
        {['All', 'Student', 'Parent', 'Video', 'Google'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
              tab === t
                ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                : 'bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {list.map((tm) => (
          <div key={tm.id} className="p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex flex-col justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-3">
                {tm.category} Review · {tm.course} · {tm.rating}.0 ★
              </p>
              <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                &ldquo;{tm.quote}&rdquo;
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-display font-semibold">{tm.name}</p>
                <p className="text-xs text-slate-500">{tm.role} · {tm.outcome}</p>
              </div>
              {tm.category === 'Video' && (
                <button
                  type="button"
                  onClick={() => setVideoOpen(tm.name)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Play Story
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {videoOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4" onClick={() => setVideoOpen(null)}>
          <div className="max-w-2xl w-full rounded-2xl bg-[#0F172A] border border-slate-700 overflow-hidden text-white" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3 flex justify-between border-b border-slate-800">
              <span className="text-sm font-semibold">Student Video Reflection — {videoOpen}</span>
              <button type="button" onClick={() => setVideoOpen(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="aspect-video relative">
              <SmartImage src="/src/assets/images/course_exam_library_1797653289466.jpg" alt={videoOpen} className="w-full h-full object-cover opacity-70" />
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-black/40">
                <p className="font-display text-xl font-semibold max-w-md">
                  Recorded story highlight featuring study routines, weekly test feedback, and exam day poise.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BlogPage() {
  const { data } = useApp();
  const [cat, setCat] = useState('All');
  const [active, setActive] = useState<BlogPost | null>(null);

  const cats = ['All', 'Government Exams', 'AI', 'Programming', 'Computer Courses', 'Career', 'Technology'];
  const posts = useMemo(() => {
    const all = data?.blog ?? [];
    return cat === 'All' ? all : all.filter((b) => b.category === cat);
  }, [data, cat]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Editorial Journal</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Guides on exams, AI, and careers.</h1>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 border-b border-slate-200 dark:border-slate-800">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              cat === c
                ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                : 'bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {posts.map((post) => (
          <article key={post.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden flex flex-col">
            <div className="aspect-[16/9] overflow-hidden">
              <SmartImage src={post.image} alt={post.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-slate-500">{post.category} · {post.date} · {post.readTime}</p>
              <h2 className="font-display text-xl font-bold mt-2 leading-snug">{post.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 flex-1">{post.excerpt}</p>
              <div className="mt-5 flex items-center justify-between text-xs">
                <span className="text-slate-500">{post.author}</span>
                <button
                  type="button"
                  onClick={() => setActive(post)}
                  className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Read Article
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setActive(null)}>
          <article
            className="max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">{active.category} · {active.date} · {active.readTime}</p>
                <h2 className="font-display text-2xl font-bold mt-1">{active.title}</h2>
                <p className="text-xs text-slate-500 mt-1">By {active.author}</p>
              </div>
              <button type="button" onClick={() => setActive(null)} className="p-1 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <SmartImage src={active.image} alt={active.title} className="w-full h-56 object-cover rounded-xl" />
            <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {active.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

export function FaqPage() {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<number | null>(1);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ALL_FAQS.filter((f) => {
      if (cat !== 'All' && f.category !== cat) return false;
      if (term && !f.question.toLowerCase().includes(term) && !f.answer.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [cat, q]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Help Center</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">
          Frequently Asked Questions ({ALL_FAQS.length})
        </h1>
        <div className="relative max-w-md mt-5">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 108 answers..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A]"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
        {FAQ_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              cat === c
                ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                : 'bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-500 mb-4 tabular-nums">Showing {filtered.length} questions</p>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
        {filtered.map((item) => (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(openId === item.id ? null : item.id)}
              className="w-full py-4 flex items-start justify-between gap-4 text-left cursor-pointer"
            >
              <div>
                <span className="font-mono text-[11px] text-slate-400 mr-2 tabular-nums">
                  {String(item.id).padStart(3, '0')}
                </span>
                <span className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  {item.question}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 shrink-0 mt-0.5 transition-transform ${
                  openId === item.id ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openId === item.id && (
              <p className="pb-4 pl-8 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.answer}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DownloadsPage() {
  const { downloadBrochure, notify } = useApp();

  const resources = [
    { title: "Topper's Point 2026–27 Prospectus", category: 'Brochure', size: 'Guide', action: downloadBrochure },
    { title: 'SSC CGL & Banking Quantitative Formula Sheet', category: 'Study Material', size: 'Summary', content: 'Speed Math Identities, Percentage Equivalents, Time-Speed-Distance Shortcuts, Compound Interest Ratios.' },
    { title: 'Applied AI & Python Syllabus Handbook', category: 'Syllabus', size: '2027 Track', content: 'Module 1: Python & Linear Algebra\nModule 2: ML Pipelines\nModule 3: Deep Learning & RAG\nModule 4: Production Deployment' },
    { title: 'Academic Calendar & Mock Test Schedule', category: 'Calendar', size: 'Spring 2027', content: '10 Jan: Scholarship Aptitude Test\n17 Jan: AI Agents Workshop\n24 Jan: Admission Open House\n31 Jan: SSC Strategy Seminar' },
    { title: 'Class 11–12 Physics & Calculus Revision Checklist', category: 'Board Prep', size: 'Checklist', content: 'Kinematics, Electrostatics, Optics, Modern Physics, Limits, Integration, Differential Equations, Probability.' },
  ];

  const downloadText = (name: string, body: string) => {
    const blob = new Blob([`${name}\nTopper's Point — Learn Today. Lead Tomorrow.\n\n${body}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Downloaded ${name}.`, 'success');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-10">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Download Center</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Prospectus, Syllabi &amp; Study Sheets</h1>
      </div>
      <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
        {resources.map((r) => (
          <div key={r.title} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">{r.category} · {r.size}</p>
              <p className="font-display font-semibold mt-0.5">{r.title}</p>
            </div>
            <button
              type="button"
              onClick={() => (r.action ? r.action() : downloadText(r.title, r.content || ''))}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] w-fit cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ForumItem {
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

export function CommunityPage() {
  const { notify } = useApp();
  const [posts, setPosts] = useState<ForumItem[]>([]);
  const [form, setForm] = useState({ author: '', category: 'Government Exams', title: '', body: '' });
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const load = async () => {
    const res = await fetch('/api/forum');
    if (res.ok) {
      const json = await res.json();
      setPosts(json.posts || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    const res = await fetch('/api/forum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ author: '', category: 'Government Exams', title: '', body: '' });
      notify('Discussion posted.', 'success');
      load();
    }
  };

  const like = async (id: string) => {
    await fetch(`/api/forum/${id}/like`, { method: 'POST' });
    load();
  };

  const reply = async (id: string) => {
    const body = replyText[id]?.trim();
    if (!body) return;
    await fetch(`/api/forum/${id}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: form.author || 'Learner', body }),
    });
    setReplyText((prev) => ({ ...prev, [id]: '' }));
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div>
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Community Forum</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Peer &amp; Faculty Discussion Board</h1>
      </div>

      <form onSubmit={createPost} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0F172A] space-y-3">
        <p className="text-sm font-semibold">Start a Discussion</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            placeholder="Your name"
            className="px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option>Government Exams</option>
            <option>AI &amp; Programming</option>
            <option>School Boards</option>
            <option>Careers</option>
          </select>
        </div>
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Question or topic title"
          className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        />
        <textarea
          required
          rows={2}
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          placeholder="Share context or your question..."
          className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        />
        <button type="submit" className="px-5 py-2 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer">
          Publish Post
        </button>
      </form>

      <div className="space-y-6">
        {posts.map((post) => (
          <article key={post.id} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] space-y-3">
            <p className="text-xs text-slate-500">{post.category} · {post.author} · {post.createdAt}</p>
            <h2 className="font-display text-lg font-bold">{post.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{post.body}</p>
            <button
              type="button"
              onClick={() => like(post.id)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#2563EB] cursor-pointer tabular-nums"
            >
              <Heart className="w-3.5 h-3.5" /> {post.likes} Helpful
            </button>
            {post.replies.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {post.replies.map((r) => (
                  <div key={r.id} className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-[#0F172A] dark:text-white">{r.author}:</span> {r.body}
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <input
                value={replyText[post.id] || ''}
                onChange={(e) => setReplyText({ ...replyText, [post.id]: e.target.value })}
                placeholder="Write a reply..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => reply(post.id)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 cursor-pointer"
              >
                Reply
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
