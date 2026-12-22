import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Download,
  Play,
  Search,
  Star,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { SmartImage } from '../components/SmartImage';

function AnimatedCounter({ target, suffix = '', decimals = 0 }: { target: number; suffix?: string; decimals?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-IN');
  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

const CATEGORIES = [
  'All',
  'AI',
  'Programming',
  'Government Exams',
  'Computer Courses',
  'School Courses',
  'Digital Marketing',
  'Skill Development',
];

const WHY_CHOOSE = [
  { num: '01', title: 'Expert Faculty', desc: 'Mentors from IIT Kharagpur, IISc Bangalore, and IIM Calcutta.' },
  { num: '02', title: 'Smart Classes', desc: 'Interactive 4K boards, structured slides, and sunlit studio ergonomics.' },
  { num: '03', title: 'Recorded Archives', desc: 'Every live lecture indexed in HD for 24-month flexible revision.' },
  { num: '04', title: 'Live Classes', desc: 'Daily Zoom and Google Meet streams synced to your learner calendar.' },
  { num: '05', title: 'Curated Material', desc: 'Crisp printed handbooks and updated PDF question banks.' },
  { num: '06', title: 'Weekly Mock Tests', desc: 'Timed CBT evaluations with negative marking and error logs.' },
  { num: '07', title: 'AI Learning Support', desc: '24/7 academic advisor answering syllabus, course, and strategy questions.' },
  { num: '08', title: 'Career Guidance', desc: 'Dedicated placement cell, resume builder, and internship board.' },
  { num: '09', title: 'Doubt Clinics', desc: 'Weekend 1-on-1 problem-solving desks and faculty community replies.' },
  { num: '10', title: 'Performance Analytics', desc: 'Visual accuracy trends, rank tracking, and monthly parent reports.' },
  { num: '11', title: 'Mobile PWA App', desc: 'Offline-ready reading, QR ID card, and instant schedule notifications.' },
  { num: '12', title: 'Transparent Fees', desc: 'Zero hidden charges, scholarship waivers, and flexible installments.' },
];

export function HomePage() {
  const {
    data,
    navigate,
    t,
    setDemoOpen,
    setFilmOpen,
    setSearchOpen,
    downloadBrochure,
    setSelectedCourseForAdmission,
  } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');

  const courses = useMemo(() => {
    const list = data?.courses ?? [];
    if (activeCategory === 'All') return list.slice(0, 6);
    return list.filter((c) => c.category === activeCategory);
  }, [data, activeCategory]);

  const stats = data?.stats ?? {
    students: 15244,
    successRate: 98,
    selections: 512,
    faculty: 52,
    years: 12,
    rating: 4.9,
  };

  return (
    <div>
      {/* Hero Section: Architectural, Calm, High-Impact */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div className="absolute inset-0 bg-[#0F172A]">
          <SmartImage
            src="/src/assets/images/hero_campus_1797653288422.jpg"
            alt="Topper's Point sunlit modern campus atrium"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/78 to-[#0F172A]/38" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-sm font-medium text-[#F59E0B] tracking-wide mb-4">
              {t('hero_eyebrow')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-tight leading-[1.08] text-white">
              {t('hero_title')}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              {t('hero_subtitle')}
            </p>

            {/* Primary CTA + quiet secondary links */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/admission')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-500 transition-colors cursor-pointer"
              >
                {t('cta_enroll')}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="px-5 py-3 rounded-lg text-sm font-medium bg-white/10 text-white border border-white/25 hover:bg-white/20 transition-colors cursor-pointer"
              >
                {t('cta_demo')}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
              <button
                type="button"
                onClick={downloadBrochure}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t('cta_brochure')}
              </button>
              <button
                type="button"
                onClick={() => setFilmOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {t('cta_watch')}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                Search &amp; Voice
              </button>
            </div>
          </motion.div>

          {/* Grounded floating editorial card on wide screens */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="hidden lg:block absolute right-8 bottom-12 w-72 rounded-xl bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 p-5 shadow-xl animate-subtle-float"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Next Scholarship Test</p>
            <p className="font-display text-base font-semibold text-[#0F172A] dark:text-white mt-1">
              10 January 2027 · Up to 100% Waiver
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
              Use code <span className="font-mono font-semibold text-[#2563EB]">TOPPER15</span> for early-bird admission.
            </p>
            <button
              type="button"
              onClick={() => navigate('/mock-tests')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Try Free Mock Test
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Full-Width 6-Metric Stats Strip */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0D1424]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            <div>
              <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-white">
                <AnimatedCounter target={15000} suffix="+" />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('stats_students')}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-white">
                <AnimatedCounter target={stats.successRate} suffix="%" />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('stats_success')}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-white">
                <AnimatedCounter target={500} suffix="+" />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('stats_selections')}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-white">
                <AnimatedCounter target={50} suffix="+" />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('stats_faculty')}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-white">
                <AnimatedCounter target={stats.years} suffix="+" />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('stats_years')}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-white inline-flex items-center gap-1.5">
                <AnimatedCounter target={stats.rating} decimals={1} />
                <Star className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B]" />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('stats_rating')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Programs with Interactive Filter Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {t('courses_title')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              {t('courses_subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all programs
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Filter Segmented Control */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                  : 'bg-[#F8FAFC] text-slate-600 hover:text-[#0F172A] dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white border border-slate-200 dark:border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {courses.map((course) => (
            <article
              key={course.id}
              className="group flex flex-col rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 overflow-hidden transition-transform duration-200 hover:-translate-y-1"
            >
              <button
                type="button"
                onClick={() => navigate(`/courses/${course.slug}`)}
                className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
              >
                <SmartImage
                  src={course.image}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>
              <div className="flex-1 flex flex-col p-6">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {course.category} · {course.duration} · {course.mode}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white mt-2 leading-snug">
                  <button
                    type="button"
                    onClick={() => navigate(`/courses/${course.slug}`)}
                    className="text-left hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {course.title}
                  </button>
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 flex-1">
                  {course.summary}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{course.trainer}</span>
                  <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                    {course.rating} ★ · {course.studentsCount.toLocaleString('en-IN')} students
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="tabular-nums">
                    <span className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                      ₹{course.fees.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-slate-400 line-through ml-2">
                      ₹{course.originalFees.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseForAdmission(course.id);
                      navigate('/admission');
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F172A] text-white hover:bg-[#2563EB] dark:bg-[#2563EB] dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Enroll Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why Choose Us — Editorial Numbered Capabilities Grid */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0D1424]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {t('why_title')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3">
              Every classroom ritual, software tool, and assessment loop is built around consistent daily progress.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-slate-200 dark:border-slate-800">
            {WHY_CHOOSE.map((item) => (
              <div
                key={item.num}
                className="p-6 border-r border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#0F172A]/60"
              >
                <p className="font-mono text-xs text-[#2563EB] dark:text-blue-400 mb-3">{item.num}</p>
                <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Outcomes, Notice Board & Student App QR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Student & Parent Proof */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                Verified Outcomes
              </h2>
              <button
                type="button"
                onClick={() => navigate('/testimonials')}
                className="text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                Read all reviews
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {(data?.testimonials ?? []).slice(0, 2).map((tm) => (
                <div
                  key={tm.id}
                  className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex flex-col justify-between"
                >
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;{tm.quote}&rdquo;
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <p className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                      {tm.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tm.role} · {tm.outcome}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Upcoming Events Strip */}
            <div className="pt-4">
              <div className="flex items-end justify-between mb-4">
                <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                  Upcoming Seminars &amp; Tests
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/events')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Full calendar
                </button>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {(data?.events ?? []).slice(0, 3).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => navigate('/events')}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] dark:hover:bg-slate-900/50 px-2 transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{ev.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{ev.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ev.venue}</span>
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#2563EB] whitespace-nowrap shrink-0 tabular-nums">
                      {ev.seatsLeft} seats
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Notice Board + Student App QR */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white mb-4">
                Notice Board
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {(data?.notices ?? []).slice(0, 3).map((n) => (
                  <div key={n.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs text-slate-500">{n.date} · {n.priority}</p>
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">{n.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0F172A] text-white flex items-center justify-between gap-6">
              <div>
                <p className="text-xs text-[#F59E0B] font-medium">Mobile Learning App</p>
                <h3 className="font-display text-lg font-bold mt-1">Study Anywhere</h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Scan to launch Topper&apos;s Point PWA for offline notes, live classes, and QR attendance.
                </p>
                <div className="flex items-center gap-4 mt-4 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => navigate('/results')}
                    className="text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    Check Results
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/certificates')}
                    className="text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    Verify Certificate
                  </button>
                </div>
              </div>
              <div className="p-2.5 bg-white rounded-lg shrink-0">
                <QRCodeSVG value="https://topperspoint.edu/student" size={86} fgColor="#0F172A" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold tracking-tight">
              Begin your Spring 2027 cohort with merit guidance.
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              Complete admission online in minutes, verify with OTP, and access your live dashboard immediately.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/admission')}
              className="px-6 py-3 rounded-lg text-sm font-semibold bg-[#2563EB] hover:bg-blue-500 text-white transition-colors cursor-pointer"
            >
              Start Online Admission
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-5 py-3 rounded-lg text-sm font-medium border border-slate-600 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Speak to Counselor
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
