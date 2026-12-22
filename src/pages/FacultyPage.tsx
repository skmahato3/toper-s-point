import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SmartImage } from '../components/SmartImage';

export function FacultyPage() {
  const { data } = useApp();
  const [dept, setDept] = useState('All');

  const departments = useMemo(() => {
    const unique = new Set((data?.faculty ?? []).map((f) => f.department));
    return ['All', ...Array.from(unique)];
  }, [data]);

  const faculty = useMemo(() => {
    const list = data?.faculty ?? [];
    if (dept === 'All') return list;
    return list.filter((f) => f.department === dept);
  }, [data, dept]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Faculty Directory</p>
        <h1 className="font-display text-4xl font-bold tracking-tight mt-2">
          Learn directly from researchers, engineers, and rank mentors.
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3">
          Over 50 subject specialists guiding our classrooms across competitive exams, technology, and communication.
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-200 dark:border-slate-800">
        {departments.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDept(d)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              dept === d
                ? 'bg-[#0F172A] text-white dark:bg-[#2563EB]'
                : 'bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {faculty.map((member) => (
          <article
            key={member.id}
            className="flex flex-col sm:flex-row gap-6 p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800"
          >
            {member.image ? (
              <SmartImage
                src={member.image}
                alt={member.name}
                className="w-full sm:w-40 h-56 sm:h-52 rounded-xl object-cover shrink-0"
              />
            ) : (
              <div className="w-full sm:w-40 h-44 sm:h-52 rounded-xl bg-gradient-to-br from-[#0F172A] to-blue-900 text-white flex flex-col items-center justify-center shrink-0">
                <span className="font-display text-3xl font-bold tracking-tight">{member.initials}</span>
                <span className="text-xs text-blue-200 mt-1">{member.department}</span>
              </div>
            )}

            <div className="flex-1 flex flex-col">
              <p className="text-xs text-slate-500">{member.department} · {member.experience}</p>
              <h2 className="font-display text-xl font-bold mt-1">{member.name}</h2>
              <p className="text-sm font-medium text-[#2563EB] dark:text-blue-400">{member.role}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">{member.qualification}</p>
              <p className="text-xs text-slate-500 mt-2">
                <span className="font-medium text-slate-700 dark:text-slate-300">Focus:</span> {member.specialization}
              </p>
              <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-400 flex-1">
                {member.achievements.map((a) => (
                  <li key={a}>· {a}</li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#2563EB]">
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
                <a href={member.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#2563EB]">
                  Facebook <ExternalLink className="w-3 h-3" />
                </a>
                <a href={member.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#2563EB]">
                  Instagram <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
