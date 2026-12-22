import { useApp } from '../context/AppContext';
import { SmartImage } from '../components/SmartImage';

const TIMELINE = [
  { year: '2014', title: 'Founding Campus in Salt Lake', desc: 'Started with 45 ambitious students preparing for central government and board exams.' },
  { year: '2017', title: '100th Officer Selection Milestone', desc: 'Expanded into full-scale CBT mock testing labs and printed handbook publishing.' },
  { year: '2020', title: 'Hybrid Live & Recorded Studio', desc: 'Transitioned seamlessly to dual online-offline instruction with HD recorded archives.' },
  { year: '2023', title: 'AI, Programming & Analytics Wing', desc: 'Launched applied engineering labs mentored by Ph.D. researchers and software leads.' },
  { year: '2026', title: '15,000+ Alumni & 4.9 Google Rating', desc: 'Awarded Regional Academic Excellence with QR-verified certification across 8 tracks.' },
];

const VALUES = [
  { num: '01', title: 'Clarity Over Cramming', desc: 'Every topic begins from first principles before building exam speed.' },
  { num: '02', title: 'Radical Transparency', desc: 'Honest mock scorecards, verifiable results, and zero inflated claims.' },
  { num: '03', title: 'Calm Discipline', desc: 'Quiet study spaces, small batches, and consistent weekly accountability.' },
  { num: '04', title: 'Outcome Stewardship', desc: 'From admission counseling to resume building and placement referrals.' },
];

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div>
      <section className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0D1424]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">About Topper&apos;s Point</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
              Twelve years of disciplined mentorship and measurable student outcomes.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Founded in 2014, Topper&apos;s Point bridges classic academic rigor with modern AI-assisted computing labs. Our mission is simple: replace chaotic coaching noise with calm structure, attentive faculty, and verified results.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/admission')}
                className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] hover:opacity-90 cursor-pointer"
              >
                Join Spring 2027
              </button>
              <button
                type="button"
                onClick={() => navigate('/faculty')}
                className="px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 hover:border-[#2563EB] cursor-pointer"
              >
                Meet Our Faculty
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[16/10]">
            <SmartImage
              src="/src/assets/images/campus_auditorium_1797653288506.jpg"
              alt="Topper's Point seminar auditorium"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-10 pb-16 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-slate-400 mb-2">Mission</p>
            <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
              Make elite mentorship accessible, structured, and verifiable.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              We equip school learners, government exam aspirants, and emerging software engineers with focused instruction, weekly testing feedback, and real career tools at honest tuition fees.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 mb-2">Vision</p>
            <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
              Build India&apos;s most trusted multi-disciplinary learning campus.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              A serene, technology-enabled institute where learners graduate not just with certificates and high ranks, but with analytical judgment and lifelong adaptability.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-14">
          {VALUES.map((v) => (
            <div key={v.num}>
              <p className="font-mono text-xs text-[#2563EB] dark:text-blue-400">{v.num}</p>
              <h3 className="font-display text-lg font-semibold mt-2">{v.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership Messages */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0D1424]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-10">
          <div className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-6">
            <SmartImage
              src="/src/assets/images/faculty_director_male_1797653289402.jpg"
              alt="Prof. Vikramaditya Roy"
              className="w-28 h-36 rounded-xl object-cover shrink-0"
            />
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">Chairman &amp; Founder&apos;s Message</p>
              <h3 className="font-display text-xl font-bold mt-1">Prof. Vikramaditya Roy</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                &ldquo;Great ranks are rarely accidental. When students trade frantic multitasking for calm daily revision and honest error analysis, extraordinary outcomes follow naturally.&rdquo;
              </p>
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-6">
            <SmartImage
              src="/src/assets/images/faculty_professor_female_1797653288999.jpg"
              alt="Dr. Ananya Sen"
              className="w-28 h-36 rounded-xl object-cover shrink-0"
            />
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">Director of Technology &amp; AI</p>
              <h3 className="font-display text-xl font-bold mt-1">Dr. Ananya Sen</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                &ldquo;Whether you are preparing for civil services or building machine learning systems, structured thinking and verifiable proof of work are what set leaders apart.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline & Infrastructure */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold mb-8">Milestone Timeline</h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {TIMELINE.map((t) => (
                <div key={t.year} className="py-5 grid grid-cols-12 gap-4">
                  <span className="col-span-3 sm:col-span-2 font-mono text-sm font-semibold text-[#2563EB] dark:text-blue-400 tabular-nums">
                    {t.year}
                  </span>
                  <div className="col-span-9 sm:col-span-10">
                    <h3 className="font-display text-base font-semibold">{t.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display text-3xl font-bold">Infrastructure &amp; Recognition</h2>
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3]">
              <SmartImage
                src="/src/assets/images/course_ai_lab_1797653288915.jpg"
                alt="Topper's Point AI Lab"
                className="w-full h-full object-cover"
              />
            </div>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li>ISO 9001:2015 Certified Academic Quality Systems</li>
              <li>4K Interactive Smart Classrooms &amp; Acoustic Recording Studio</li>
              <li>60-Seat High-Speed CBT Mock Test &amp; Computing Lab</li>
              <li>Silent Daylight Reading Lounge with 4,000+ Reference Titles</li>
              <li>National EdTech Excellence Award Recipient (2025)</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
