import { useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SmartImage } from '../components/SmartImage';

const COURSE_CATEGORIES = [
  'All',
  'AI',
  'Programming',
  'Government Exams',
  'Computer Courses',
  'School Courses',
  'Digital Marketing',
  'Skill Development',
];

export function CoursesPage({ slug }: { slug?: string }) {
  const { data, navigate, setSelectedCourseForAdmission, setDemoOpen } = useApp();
  const [category, setCategory] = useState('All');
  const [mode, setMode] = useState('All');
  const [query, setQuery] = useState('');
  const [openModule, setOpenModule] = useState<number>(0);

  const selectedCourse = useMemo(() => {
    if (!slug) return null;
    return (data?.courses ?? []).find((c) => c.slug === slug) ?? null;
  }, [data, slug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.courses ?? []).filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (mode !== 'All' && c.mode !== mode) return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.category.toLowerCase().includes(q) &&
        !c.trainer.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, category, mode, query]);

  if (slug && selectedCourse) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          type="button"
          onClick={() => navigate('/courses')}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#0F172A] dark:hover:text-white mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all courses
        </button>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-10">
            <div>
              <p className="text-xs text-slate-500">
                {selectedCourse.category} · {selectedCourse.level} · {selectedCourse.mode}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
                {selectedCourse.title}
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
                {selectedCourse.summary}
              </p>
              <div className="mt-4 text-sm text-slate-500 tabular-nums">
                {selectedCourse.rating} ★ rating · {selectedCourse.studentsCount.toLocaleString('en-IN')} enrolled · Next batch {selectedCourse.batchStart}
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[16/9]">
              <SmartImage
                src={selectedCourse.image}
                alt={selectedCourse.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Syllabus Accordion */}
            <div>
              <h2 className="font-display text-2xl font-bold mb-4">Curriculum &amp; Syllabus</h2>
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                {selectedCourse.syllabus.map((mod, idx) => (
                  <div key={mod.module} className="bg-white dark:bg-[#0F172A]">
                    <button
                      type="button"
                      onClick={() => setOpenModule(openModule === idx ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left font-display text-sm font-semibold cursor-pointer"
                    >
                      <span>{mod.module}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openModule === idx ? 'rotate-180' : ''}`} />
                    </button>
                    {openModule === idx && (
                      <ul className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 space-y-1.5 list-disc list-inside">
                        {mod.topics.map((topic) => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Outcomes & FAQs */}
            <div className="grid sm:grid-cols-2 gap-8">
              <div>
                <h2 className="font-display text-xl font-bold mb-3">Key Outcomes</h2>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {selectedCourse.outcomes.map((o) => (
                    <li key={o} className="pb-2 border-b border-slate-100 dark:border-slate-800">
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold mb-3">Course FAQs</h2>
                <div className="space-y-3">
                  {selectedCourse.faqs.map((f) => (
                    <div key={f.q} className="pb-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-semibold">{f.q}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Enrollment Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 p-6 rounded-2xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-5">
            <div>
              <p className="text-xs text-slate-500">Program Tuition</p>
              <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                <span className="font-display text-3xl font-bold">
                  ₹{selectedCourse.fees.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-slate-400 line-through">
                  ₹{selectedCourse.originalFees.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs text-[#10B981] font-medium mt-1">
                Apply TOPPER15 at checkout for an extra 15% waiver
              </p>
            </div>
            <div className="space-y-2 text-sm border-y border-slate-200 dark:border-slate-800 py-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Duration</span>
                <span className="font-medium">{selectedCourse.duration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lead Trainer</span>
                <span className="font-medium">{selectedCourse.trainer}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Delivery Mode</span>
                <span className="font-medium">{selectedCourse.mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Batch Starts</span>
                <span className="font-medium">{selectedCourse.batchStart}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCourseForAdmission(selectedCourse.id);
                navigate('/admission');
              }}
              className="w-full py-3 rounded-lg text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-500 transition-colors cursor-pointer"
            >
              Enroll Now
            </button>
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="w-full py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 hover:border-[#2563EB] transition-colors cursor-pointer"
            >
              Book Free Demo Class
            </button>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Course Catalog</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">
          Programs built for clarity, mastery, and career readiness.
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3">
          Filter by discipline, delivery format, or keyword to find your ideal batch.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-8">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {COURSE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                  : 'bg-[#F8FAFC] dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            aria-label="Filter by delivery mode"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="All">All Modes</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Live Online">Live Online</option>
            <option value="Offline Campus">Offline Campus</option>
          </select>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search programs..."
              className="pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 w-48"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-500">
          <p className="text-sm">No courses match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setMode('All');
              setQuery('');
            }}
            className="mt-3 text-sm font-semibold text-[#2563EB] cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((course) => (
            <article
              key={course.id}
              className="flex flex-col rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => navigate(`/courses/${course.slug}`)}
                className="aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
              >
                <SmartImage
                  src={course.image}
                  alt={course.title}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </button>
              <div className="flex-1 flex flex-col p-6">
                <p className="text-xs text-slate-500">
                  {course.category} · {course.duration} · {course.mode}
                </p>
                <h2 className="font-display text-lg font-semibold mt-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/courses/${course.slug}`)}
                    className="text-left hover:text-[#2563EB] cursor-pointer"
                  >
                    {course.title}
                  </button>
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 flex-1">
                  {course.summary}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>{course.trainer}</span>
                  <span className="tabular-nums">{course.rating} ★ · {course.studentsCount.toLocaleString('en-IN')}</span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="font-display text-xl font-bold tabular-nums">
                    ₹{course.fees.toLocaleString('en-IN')}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/courses/${course.slug}`)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] cursor-pointer"
                    >
                      Syllabus
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseForAdmission(course.id);
                        navigate('/admission');
                      }}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
                    >
                      Enroll
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
