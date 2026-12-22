import React, { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, MessageSquare, Phone, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOCK_TESTS, type MockTestPaper } from '../data/mockTests';

export function MockTestsPage() {
  const { data, refreshData, notify } = useApp();
  const [activeTest, setActiveTest] = useState<MockTestPaper | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState<{ score: number; accuracy: number; correct: number } | null>(null);
  const [candidateName, setCandidateName] = useState('');
  const [scholarshipForm, setScholarshipForm] = useState({ name: '', email: '', phone: '', course: 'Applied AI & Machine Learning Mastery' });

  useEffect(() => {
    if (!activeTest || submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTest, submitted]);

  const startTest = (paper: MockTestPaper) => {
    setActiveTest(paper);
    setAnswers({});
    setSubmitted(null);
    setSecondsLeft(paper.durationMinutes * 60);
  };

  const finishTest = async () => {
    if (!activeTest) return;
    const total = activeTest.questions.length;
    const attempted = Object.keys(answers).length;
    const correct = activeTest.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const score = Math.round((correct / total) * 100);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    setSubmitted({ score, accuracy, correct });
    await fetch('/api/mock-tests/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: candidateName.trim() || 'Guest Scholar',
        course: activeTest.title,
        score,
        accuracy,
      }),
    });
    await refreshData();
    notify(`Test graded: ${score}% — added to Leaderboard.`, 'success');
  };

  const registerScholarship = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'Scholarship', ...scholarshipForm }),
    });
    if (res.ok) {
      setScholarshipForm({ name: '', email: '', phone: '', course: 'Applied AI & Machine Learning Mastery' });
      notify('Registered for National Scholarship Aptitude Test.', 'success');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div>
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Online Mock Test &amp; Scholarship Center</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Test Speed, Accuracy &amp; Rank</h1>
      </div>

      {activeTest ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold">{activeTest.title}</h2>
              <p className="text-xs text-slate-500">{activeTest.category} · {activeTest.questions.length} Questions</p>
            </div>
            <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold tabular-nums text-[#2563EB]">
              <Clock className="w-4 h-4" />
              {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </div>
          </div>

          {!submitted && (
            <input
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="Your name for Leaderboard (optional)"
              className="w-full sm:w-80 px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
            />
          )}

          <div className="space-y-6">
            {activeTest.questions.map((q, idx) => (
              <div key={q.id} className="pb-5 border-b border-slate-100 dark:border-slate-800 space-y-3">
                <p className="text-sm font-semibold">
                  {idx + 1}. {q.question}
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    const isCorrect = submitted && optIdx === q.correctIndex;
                    const isWrong = submitted && selected && optIdx !== q.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(submitted)}
                        onClick={() => setAnswers({ ...answers, [q.id]: optIdx })}
                        className={`text-left px-4 py-2.5 rounded-lg text-sm border transition-colors cursor-pointer ${
                          isCorrect
                            ? 'border-[#10B981] bg-[#10B981]/10 text-[#10B981]'
                            : isWrong
                            ? 'border-[#EF4444] bg-[#EF4444]/10 text-[#EF4444]'
                            : selected
                            ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/40 text-[#2563EB]'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                    Explanation: {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          {submitted ? (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="text-sm">
                <span className="font-display text-2xl font-bold tabular-nums text-[#10B981] mr-3">
                  {submitted.score}%
                </span>
                {submitted.correct}/{activeTest.questions.length} correct · {submitted.accuracy}% accuracy
              </div>
              <button
                type="button"
                onClick={() => setActiveTest(null)}
                className="px-5 py-2 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
              >
                Back to Tests
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={finishTest}
                className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer"
              >
                Submit &amp; Grade
              </button>
              <button
                type="button"
                onClick={() => setActiveTest(null)}
                className="px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 cursor-pointer"
              >
                Exit
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl font-bold">Practice Quizzes</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              {MOCK_TESTS.map((paper) => (
                <div key={paper.id} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{paper.category} · {paper.durationMinutes} mins</p>
                    <h3 className="font-display text-lg font-bold mt-2">{paper.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{paper.questions.length} timed MCQs with explanations</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startTest(paper)}
                    className="mt-5 w-full py-2.5 rounded-lg text-xs font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
                  >
                    Start Timed Test
                  </button>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0F172A]">
              <h2 className="font-display text-xl font-bold mb-1">Scholarship Aptitude Test Registration</h2>
              <p className="text-xs text-slate-500 mb-4">Next exam: 10 Jan 2027 · Win up to 100% tuition waiver.</p>
              <form onSubmit={registerScholarship} className="grid sm:grid-cols-2 gap-3">
                <input required value={scholarshipForm.name} onChange={(e) => setScholarshipForm({ ...scholarshipForm, name: e.target.value })} placeholder="Full name" className="px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
                <input type="email" required value={scholarshipForm.email} onChange={(e) => setScholarshipForm({ ...scholarshipForm, email: e.target.value })} placeholder="Email address" className="px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
                <input required value={scholarshipForm.phone} onChange={(e) => setScholarshipForm({ ...scholarshipForm, phone: e.target.value })} placeholder="Mobile number" className="px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
                <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer">
                  Register Free
                </button>
              </form>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
              <h2 className="font-display text-xl font-bold mb-4">Live Leaderboard</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 font-medium">Rank</th>
                    <th className="py-2 font-medium">Learner</th>
                    <th className="py-2 text-right font-medium">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(data?.leaderboard ?? []).slice(0, 8).map((entry, idx) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 font-mono text-xs text-slate-500">#{idx + 1}</td>
                      <td className="py-2.5">
                        <p className="font-medium text-sm">{entry.name}</p>
                        <p className="text-xs text-slate-500">{entry.course}</p>
                      </td>
                      <td className="py-2.5 text-right font-semibold tabular-nums text-[#2563EB]">
                        {entry.score}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

const OPEN_ROLES = [
  { id: 'j1', title: 'Junior Python & ML Intern', company: 'DataPulse Labs', type: 'Internship', location: 'Kolkata / Hybrid', pay: '₹15,000 / mo' },
  { id: 'j2', title: 'Frontend React Engineer', company: 'FinEdge Systems', type: 'Full-Time', location: 'Remote / Hybrid', pay: '₹5.2 LPA' },
  { id: 'j3', title: 'SEO & Growth Associate', company: 'BrightBrand Digital', type: 'Full-Time', location: 'Salt Lake Sector 5', pay: '₹3.8 LPA' },
  { id: 'j4', title: 'Accounts & Tally Executive', company: 'Eastern Logistics', type: 'Full-Time', location: 'Kolkata', pay: '₹3.2 LPA' },
];

export function CareersPage() {
  const { notify } = useApp();
  const [applied, setApplied] = useState<string[]>([]);
  const [resume, setResume] = useState({
    name: 'Aarav Sharma',
    title: 'Aspiring Machine Learning & Web Engineer',
    email: 'aarav.sharma@example.com',
    phone: '+91 98300 11223',
    summary: 'Detail-oriented learner skilled in Python, TypeScript, React, and REST APIs with verified project delivery at Topper’s Point.',
    skills: 'Python, TypeScript, React, SQL, Machine Learning, Git',
    education: 'B.Tech Computer Science · Topper’s Point Applied AI Diploma (93.5%)',
    project: 'Smart Attendance & Analytics Portal — Built responsive web interface with QR verification and live charts.',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="max-w-2xl no-print">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Placement Cell</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">
          Jobs, Internships &amp; Interactive Resume Builder
        </h1>
      </div>

      {/* Job & Internship Board */}
      <section className="no-print">
        <h2 className="font-display text-2xl font-bold mb-5">Active Openings</h2>
        <div className="grid md:grid-cols-2 gap-5">
          {OPEN_ROLES.map((role) => {
            const done = applied.includes(role.id);
            return (
              <div key={role.id} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">{role.type} · {role.location}</p>
                  <h3 className="font-display text-lg font-bold mt-1">{role.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{role.company} · <span className="tabular-nums font-medium">{role.pay}</span></p>
                </div>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => {
                    setApplied((p) => [...p, role.id]);
                    notify(`Application submitted to ${role.company}.`, 'success');
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    done ? 'bg-[#10B981]/15 text-[#10B981]' : 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                  }`}
                >
                  {done ? 'Applied' : 'Apply'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Resume Builder */}
      <section className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4 no-print">
          <h2 className="font-display text-2xl font-bold">Resume Builder</h2>
          <p className="text-xs text-slate-500">Edit fields to preview live and export cleanly to PDF.</p>
          {[
            ['Full Name', 'name'],
            ['Headline Role', 'title'],
            ['Email', 'email'],
            ['Phone', 'phone'],
            ['Skills', 'skills'],
            ['Education', 'education'],
          ].map(([label, key]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
              <input
                value={resume[key as keyof typeof resume]}
                onChange={(e) => setResume({ ...resume, [key]: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A]"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Summary</label>
            <textarea rows={2} value={resume.summary} onChange={(e) => setResume({ ...resume, summary: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Featured Project</label>
            <textarea rows={2} value={resume.project} onChange={(e) => setResume({ ...resume, project: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A]" />
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#2563EB] text-white cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Export PDF / Print Resume
          </button>
        </div>

        <div className="lg:col-span-7 print-surface rounded-2xl border border-slate-200 dark:border-slate-700 bg-white text-[#0F172A] p-8 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-display text-3xl font-bold">{resume.name}</h3>
            <p className="text-sm font-medium text-[#2563EB] mt-1">{resume.title}</p>
            <p className="text-xs text-slate-500 mt-2">{resume.email} · {resume.phone}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Summary</p>
            <p className="text-sm text-slate-700 leading-relaxed">{resume.summary}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Technical Skills</p>
            <p className="text-sm text-slate-700">{resume.skills}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Education</p>
            <p className="text-sm text-slate-700">{resume.education}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Key Project</p>
            <p className="text-sm text-slate-700 leading-relaxed">{resume.project}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { data, notify } = useApp();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'Contact', ...form }),
    });
    if (res.ok) {
      setSent(true);
      setForm({ name: '', email: '', phone: '', message: '' });
      notify('Message received. We will reply shortly.', 'success');
    }
  };

  const s = data?.settings;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Contact Us</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">Visit our campus or write to admissions.</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-4 text-sm">
            <div className="flex gap-3">
              <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">Main Campus</p>
                <p className="text-slate-600 dark:text-slate-400">{s?.address ?? '42 Knowledge Park Avenue, Sector 5, Salt Lake, Kolkata 700091'}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Phone className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">Phone</p>
                <p className="text-slate-600 dark:text-slate-400 tabular-nums">{s?.phone ?? '+91 98765 43210'}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Mail className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">Email</p>
                <p className="text-slate-600 dark:text-slate-400">{s?.email ?? 'admissions@topperspoint.edu'}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <MessageSquare className="w-4 h-4 text-[#10B981] shrink-0 mt-1" />
              <div>
                <p className="font-semibold">WhatsApp Counseling</p>
                <a
                  href={`https://wa.me/${s?.whatsapp ?? '919876543210'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#10B981] hover:underline"
                >
                  Start instant chat
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-64">
            <iframe
              title="Topper's Point Campus Map"
              src="https://maps.google.com/maps?q=Salt%20Lake%20Sector%205%20Kolkata&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <form onSubmit={submit} className="lg:col-span-7 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] space-y-5">
          <h2 className="font-display text-2xl font-bold">Send an Inquiry</h2>
          {sent && <p className="text-sm font-medium text-[#10B981]">Thank you. Your inquiry has been logged in our admissions desk.</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Full Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Email *</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Message *</label>
            <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900" />
          </div>
          <button type="submit" className="px-6 py-3 rounded-lg text-sm font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer">
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' | 'refund' }) {
  const titles = {
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    refund: 'Refund & Cancellation Policy',
  };
  const body = {
    privacy: [
      "Topper's Point collects only the student, guardian, and contact details required for admission processing, academic records, certificate verification, and portal access.",
      'Passwords are stored strictly as salted cryptographic hashes on the server. Session tokens remain in memory and are never shared with third-party advertisers.',
      'Essential browser storage is limited to light/dark theme choice, language preference, and cookie notice acknowledgment.',
    ],
    terms: [
      'Enrollment grants individual learner access to scheduled live classes, recorded lectures, mock tests, and downloadable notes for the published course duration.',
      'Sharing login credentials or redistributing proprietary study material outside personal preparation is prohibited.',
      'Certificates are awarded solely upon meeting minimum attendance and assessment thresholds set by the Academic Council.',
    ],
    refund: [
      'Learners may request a tuition refund within 7 calendar days of enrollment if fewer than two live classes have been attended and bulk downloadable archives have not been exported.',
      'Approved refunds are processed back to the original payment method within 7–10 business days, minus applicable gateway processing fees.',
      'Scholarship waiver seats and one-time crash workshops are non-refundable once the batch commences.',
    ],
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
      <p className="text-xs font-semibold text-[#2563EB]">Legal Notice · Updated Dec 2026</p>
      <h1 className="font-display text-4xl font-bold">{titles[kind]}</h1>
      <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        {body[kind].map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const { navigate } = useApp();
  return (
    <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-5">
      <p className="font-mono text-sm text-[#2563EB]">404</p>
      <h1 className="font-display text-4xl font-bold">Page not found</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        The link you followed may have moved or does not exist.
      </p>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
      >
        Return Home
      </button>
    </div>
  );
}
