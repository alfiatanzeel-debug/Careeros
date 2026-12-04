import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import {
  CLASS_10_PATHWAYS,
  ENTRANCE_EXAMS,
  PG_PHD_PROGRAMMES,
  UG_DEGREES,
  UG_PG_PHD_BRIDGE,
} from '../data/educationData';
import { NavModuleId } from '../types';

interface AcademicNavProps {
  onNavigate: (module: NavModuleId) => void;
}

/* MODULE 2: AFTER CLASS 10 */
export const AfterClass10View: React.FC<AcademicNavProps> = ({ onNavigate }) => {
  const [groupFilter, setGroupFilter] = useState<'All' | 'Intermediate Streams' | 'Other Pathways'>('All');
  const [selectedId, setSelectedId] = useState<string>(CLASS_10_PATHWAYS[0].id);

  const visible = CLASS_10_PATHWAYS.filter((p) => groupFilter === 'All' || p.group === groupFilter);
  const active = CLASS_10_PATHWAYS.find((p) => p.id === selectedId) || visible[0];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Career Guidance After Class 10</h1>
          <p className="text-sm text-slate-600 mt-1">
            Compare Intermediate streams (MPC, BiPC, CEC, MEC, HEC) alongside Polytechnic, ITI, Vocational, and NIOS pathways.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(['All', 'Intermediate Streams', 'Other Pathways'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setGroupFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupFilter === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          {visible.map((pathway) => {
            const isSelected = pathway.id === active.id;
            return (
              <button
                key={pathway.id}
                type="button"
                onClick={() => setSelectedId(pathway.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50/60 border-blue-800'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs text-slate-500">
                  {pathway.group} · {pathway.duration}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {pathway.code} — {pathway.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500">
                {active.group} · Duration: {active.duration}
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                {active.code}: {active.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ai-mentor')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask AI Mentor about {active.code} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Eligibility</h3>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{active.eligibility}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Future Scope</h3>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{active.futureScope}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Core Subjects</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {active.subjects.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Skills Required</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {active.skillsRequired.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Courses After Class 12</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {active.coursesAfter12.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Career Opportunities</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {active.careerOpportunities.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">Alternative & Flexible Pathways</h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-700 list-disc pl-4">
              {active.alternativePathways.map((alt) => (
                <li key={alt}>{alt}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

/* MODULE 3: CLASS 11 & 12 CAREER PLANNER */
export const Class1112PlannerView: React.FC<AcademicNavProps> = ({ onNavigate }) => {
  const [streamFilter, setStreamFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const streams = ['All', 'MPC', 'BiPC', 'CEC', 'MEC', 'HEC'];
  const filteredExams = ENTRANCE_EXAMS.filter((ex) => {
    const matchStream = streamFilter === 'All' || ex.targetStreams.some((s) => s.includes(streamFilter));
    const matchText =
      !search.trim() ||
      ex.name.toLowerCase().includes(search.toLowerCase()) ||
      ex.purpose.toLowerCase().includes(search.toLowerCase());
    return matchStream && matchText;
  });

  const planningPillars = [
    {
      title: '01. Stream & Subject Selection',
      body: 'Choose optional subjects thoughtfully (e.g., Mathematics with Commerce in MEC, or Computer Science / Psychology with Science) to keep multiple UG entrance routes open.',
    },
    {
      title: '02. Competitive Exam Balance',
      body: 'Anchor 70% of Class 11–12 study in NCERT/board conceptual clarity—JEE, NEET, and CUET UG test deep textbook understanding alongside speed.',
    },
    {
      title: '03. Smart College Shortlisting',
      body: 'Evaluate colleges on accreditation (NAAC/NBA/NIRF), faculty depth, lab access, fee-to-outcome ratio, and city ecosystem—not marketing alone.',
    },
    {
      title: '04. Scholarship & Financial Readiness',
      body: 'Register early on National Scholarship Portal (NSP), check DST INSPIRE (top 1% Class 12 Science), and explore state fee-reimbursement schemes.',
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Class 11 & 12 Career Planner</h1>
          <p className="text-sm text-slate-600 mt-1">
            Stream alignment, national & state entrance examinations, college shortlisting, and scholarship planning.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('ug-explorer')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          Explore UG Degrees <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {planningPillars.map((pillar) => (
          <div key={pillar.title} className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900">{pillar.title}</h2>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">{pillar.body}</p>
          </div>
        ))}
      </div>

      {/* Entrance Exams Directory */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Entrance Examinations Guide</h2>
            <p className="text-xs text-slate-500 mt-0.5">Filter by intermediate stream or search exam purpose.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exam..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {streams.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStreamFilter(st)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    streamFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Examination</th>
                <th className="py-3 px-4">Purpose</th>
                <th className="py-3 px-4">Eligibility</th>
                <th className="py-3 px-4">Subjects</th>
                <th className="py-3 px-4 text-right">Official Portal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredExams.map((exam) => (
                <tr key={exam.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-semibold text-slate-900">{exam.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {exam.level} · {exam.targetStreams.join(', ')}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 align-top text-xs text-slate-700 max-w-xs leading-relaxed">
                    {exam.purpose}
                  </td>
                  <td className="py-3.5 px-4 align-top text-xs text-slate-600 max-w-xs leading-relaxed">
                    {exam.eligibility}
                  </td>
                  <td className="py-3.5 px-4 align-top text-xs text-slate-600 max-w-[200px]">
                    {exam.subjects.join(', ')}
                  </td>
                  <td className="py-3.5 px-4 align-top text-right">
                    <a
                      href={exam.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
                    >
                      Official Site <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredExams.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">
              No entrance examinations matched your current filter.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

/* MODULE 4: UNDERGRADUATE EDUCATION EXPLORER */
export const UgExplorerView: React.FC<AcademicNavProps> = ({ onNavigate }) => {
  const categories = [
    'All',
    'Engineering & Technology',
    'Science',
    'Medical & Healthcare',
    'Commerce & Business',
    'Computer Applications',
    'Arts & Humanities',
  ] as const;
  const [cat, setCat] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(UG_DEGREES[0].id);

  const visible = UG_DEGREES.filter((d) => cat === 'All' || d.category === cat);
  const active = visible.find((d) => d.id === selectedId) || visible[0];

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Undergraduate Education Explorer</h1>
            <p className="text-sm text-slate-600 mt-1">
              Explore Indian undergraduate degree structures, entrance exams, skills developed, and career sectors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open UG Opportunities Hub <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cat === c ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          {visible.map((deg) => (
            <button
              key={deg.id}
              type="button"
              onClick={() => setSelectedId(deg.id)}
              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                active.id === deg.id
                  ? 'bg-blue-50/60 border-blue-800'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="text-xs text-slate-500">
                {deg.category} · {deg.duration}
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-1">{deg.name}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <div className="text-xs text-slate-500">
              {active.category} · Duration: {active.duration}
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">{active.name}</h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{active.overview}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Eligibility</h3>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{active.eligibility}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Entrance Examinations</h3>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{active.entranceExams.join(' · ')}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Key Specialisations</h3>
              <ul className="mt-2 space-y-1 text-sm text-slate-700 list-disc pl-4">
                {active.specialisations.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Skills Students Develop</h3>
              <ul className="mt-2 space-y-1 text-sm text-slate-700 list-disc pl-4">
                {active.skillsDeveloped.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Career Opportunities</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-700 list-disc pl-4">
                {active.careerOpportunities.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Higher Education Options</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-700 list-disc pl-4">
                {active.higherEducationOptions.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Employment Sectors</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-700 list-disc pl-4">
                {active.employmentSectors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* MODULE 5: POSTGRADUATE & PHD ROADMAP */
export const PgPhdRoadmapView: React.FC<AcademicNavProps> = ({ onNavigate }) => {
  const [tier, setTier] = useState<'All' | 'Postgraduate (PG)' | 'Doctoral & Research (PhD)'>('All');
  const visible = PG_PHD_PROGRAMMES.filter((p) => tier === 'All' || p.tier === tier);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Postgraduate & PhD Roadmap</h1>
          <p className="text-sm text-slate-600 mt-1">
            Advance from undergraduate study into M.Tech, MBA, MCA, M.Sc, MD/MS, doctoral fellowships, and research careers.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(['All', 'Postgraduate (PG)', 'Doctoral & Research (PhD)'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tier === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* UG -> PG -> PhD Progression */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">How to Progress: UG → PG → PhD</h2>
            <p className="text-xs text-slate-500">Structured academic and research transition milestones in India.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ai-mentor')}
            className="text-xs font-medium text-blue-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Discuss research goals with AI Mentor
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
          {UG_PG_PHD_BRIDGE.map((item) => (
            <div key={item.step} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-xs font-semibold text-blue-900">{item.step}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Programmes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visible.map((prog) => (
          <article key={prog.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <div className="text-xs text-slate-500">
                {prog.tier} · Duration: {prog.duration}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mt-1">{prog.name}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{prog.overview}</p>
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
              <div>
                <span className="font-semibold text-slate-800">Eligibility: </span>
                <span className="text-slate-600">{prog.eligibility}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-800">Entrance Exams: </span>
                <span className="text-slate-600">{prog.entranceExams.join(' · ')}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-800">Specialisations: </span>
                <span className="text-slate-600">{prog.specialisations.join(', ')}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-800">Career Outcomes: </span>
                <span className="text-slate-600">{prog.careerOutcomes.join(', ')}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
