import React, { useState } from 'react';
import { ArrowRight, Bookmark, ExternalLink, Search } from 'lucide-react';
import { CAREERS_LIBRARY, SKILLS_CATALOG } from '../data/careersAndSkillsData';
import { NavModuleId, SkillProficiency, StudentWorkspaceState } from '../types';

/* MODULE 6: CAREER OPPORTUNITIES EXPLORER (20 CATEGORIES) */
interface CareerLibraryProps {
  workspace: StudentWorkspaceState;
  onToggleCareerBookmark: (careerId: string) => void;
  onSelectForCompare: (careerIds: string[]) => void;
  onNavigate: (module: NavModuleId) => void;
}

export const CareerLibraryView: React.FC<CareerLibraryProps> = ({
  workspace,
  onToggleCareerBookmark,
  onSelectForCompare,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('All');
  const [selectedId, setSelectedId] = useState(CAREERS_LIBRARY[0].id);

  const sectors = ['All', ...Array.from(new Set(CAREERS_LIBRARY.map((c) => c.sectorGroup)))];
  const filtered = CAREERS_LIBRARY.filter((c) => {
    const matchSector = sector === 'All' || c.sectorGroup === sector;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.essentialSkills.some((s) => s.toLowerCase().includes(q)) ||
      c.jobRoles.some((r) => r.toLowerCase().includes(q));
    return matchSector && matchQuery;
  });

  const active = filtered.find((c) => c.id === selectedId) || filtered[0] || CAREERS_LIBRARY[0];
  const isBookmarked = workspace.bookmarkedCareerIds.includes(active.id);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Career Opportunities Explorer</h1>
          <p className="text-sm text-slate-600 mt-1">
            Comprehensive 20-category library detailing qualifications, skills, beginner roadmaps, entrance exams, and future outlook.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onSelectForCompare([active.id, CAREERS_LIBRARY.find((c) => c.id !== active.id)?.id || 'ai-ml']);
            onNavigate('compare');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          Compare Careers <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </header>

      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 20 careers by title, skill, or job role..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
          />
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
          {sectors.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSector(sec)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sector === sec ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pr-1">
          {filtered.map((career, idx) => (
            <button
              key={career.id}
              type="button"
              onClick={() => setSelectedId(career.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                active.id === career.id
                  ? 'bg-blue-50/70 border-blue-800'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="text-[11px] text-slate-500 tabular-nums">
                {String(idx + 1).padStart(2, '0')} · {career.sectorGroup}
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">{career.title}</div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
              No careers matched your search.
            </div>
          )}
        </div>

        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">
                {active.sectorGroup} · Duration: {active.typicalDuration} · Difficulty: {active.learningDifficulty}
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{active.title}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{active.description}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleCareerBookmark(active.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              {isBookmarked ? 'Saved' : 'Save Career'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Educational Qualifications</h3>
              <p className="text-slate-700 mt-1.5">{active.requiredEducation}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Relevant Subjects</h3>
              <p className="text-slate-700 mt-1.5">{active.relevantSubjects.join(' · ')}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Essential Skills</h3>
              <p className="text-slate-700 mt-1.5">{active.essentialSkills.join(' · ')}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Entrance Examinations</h3>
              <p className="text-slate-700 mt-1.5">{active.entranceExams.join(' · ')}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h3 className="text-sm font-semibold text-slate-900">Beginner Learning Roadmap</h3>
            <ol className="mt-2.5 space-y-1.5 list-decimal pl-5 text-sm text-slate-700">
              {active.beginnerRoadmap.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="border-t border-slate-200 pt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Job Roles</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-700 list-disc pl-4">
                {active.jobRoles.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Employment Sectors</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-700 list-disc pl-4">
                {active.employmentSectors.map((s) => (
                  <li key={s}>{s}</li>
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
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">Future Developments</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{active.futureDevelopments}</p>
          </div>
        </article>
      </div>
    </div>
  );
};

/* MODULE 11: CAREER COMPARISON TOOL */
interface CareerComparisonProps {
  initialIds: string[];
}

export const CareerComparisonView: React.FC<CareerComparisonProps> = ({ initialIds }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialIds.length >= 2 ? initialIds.slice(0, 3) : ['software-dev', 'ai-ml', 'data-science']
  );

  const handleSelectChange = (slotIdx: number, newId: string) => {
    const next = [...selectedIds];
    next[slotIdx] = newId;
    setSelectedIds(next);
  };

  const addSlot = () => {
    if (selectedIds.length >= 3) return;
    const candidate = CAREERS_LIBRARY.find((c) => !selectedIds.includes(c.id))?.id || CAREERS_LIBRARY[0].id;
    setSelectedIds([...selectedIds, candidate]);
  };

  const removeSlot = (idx: number) => {
    if (selectedIds.length <= 2) return;
    setSelectedIds(selectedIds.filter((_, i) => i !== idx));
  };

  const careers = selectedIds
    .map((id) => CAREERS_LIBRARY.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const rows: Array<{ label: string; render: (c: (typeof CAREERS_LIBRARY)[number]) => string }> = [
    { label: 'Required Education', render: (c) => c.requiredEducation },
    { label: 'Eligibility', render: (c) => c.eligibility },
    { label: 'Course Duration', render: (c) => c.typicalDuration },
    { label: 'Entrance Examinations', render: (c) => c.entranceExams.join(', ') },
    { label: 'Important Skills', render: (c) => c.essentialSkills.join(', ') },
    { label: 'Learning Difficulty', render: (c) => c.learningDifficulty },
    { label: 'Career Opportunities / Roles', render: (c) => c.jobRoles.join(', ') },
    { label: 'Higher Education Pathways', render: (c) => c.higherEducationOptions.join(', ') },
    { label: 'Employment Sectors', render: (c) => c.employmentSectors.join(', ') },
    { label: 'Indicative Education Cost (India)', render: (c) => c.indicativeCostIndia },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Career Comparison Tool</h1>
          <p className="text-sm text-slate-600 mt-1">
            Compare two or three career trajectories side by side across eligibility, duration, skills, sectors, and indicative India costs.
          </p>
        </div>
        {selectedIds.length < 3 && (
          <button
            type="button"
            onClick={addSlot}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            + Add 3rd Career to Compare
          </button>
        )}
      </header>

      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {selectedIds.map((id, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-500">Career Option {idx + 1}</label>
              {selectedIds.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeSlot(idx)}
                  className="text-xs text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            <select
              value={id}
              onChange={(e) => handleSelectChange(idx, e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
            >
              {CAREERS_LIBRARY.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="py-3.5 px-4 text-xs font-semibold text-slate-600 w-52">Comparison Dimension</th>
              {careers.map((c) => (
                <th key={c.id} className="py-3.5 px-4 text-sm font-semibold text-slate-900 min-w-[220px]">
                  {c.title}
                  <div className="text-xs font-normal text-slate-500 mt-0.5">{c.sectorGroup}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-slate-50/70">
                <td className="py-3.5 px-4 font-semibold text-slate-700 align-top bg-slate-50/40">{row.label}</td>
                {careers.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-slate-700 align-top leading-relaxed">
                    {row.render(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* MODULE 9: SKILLS DEVELOPMENT CENTRE */
interface SkillsCentreProps {
  workspace: StudentWorkspaceState;
  onUpdateSkillLevel: (skillName: string, level: SkillProficiency) => void;
}

const LEVELS: SkillProficiency[] = ['Not Started', 'Learning', 'Practising', 'Proficient'];

export const SkillsCentreView: React.FC<SkillsCentreProps> = ({ workspace, onUpdateSkillLevel }) => {
  const [group, setGroup] = useState<'All' | 'Technical Skills' | 'Professional Skills'>('All');
  const visible = SKILLS_CATALOG.filter((s) => group === 'All' || s.group === group);

  const proficientCount = SKILLS_CATALOG.filter(
    (s) => workspace.skillLevels[s.name] === 'Proficient'
  ).length;
  const activeCount = SKILLS_CATALOG.filter(
    (s) => workspace.skillLevels[s.name] && workspace.skillLevels[s.name] !== 'Not Started'
  ).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Skills Development Centre</h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured learning paths, official resources, and hands-on exercises across 11 technical and 8 professional skills.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs shrink-0">
          <div>
            <span className="text-slate-500">Active: </span>
            <span className="font-semibold text-slate-900 tabular-nums font-mono">
              {activeCount}/{SKILLS_CATALOG.length}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-200" />
          <div>
            <span className="text-slate-500">Proficient: </span>
            <span className="font-semibold text-blue-900 tabular-nums font-mono">{proficientCount}</span>
          </div>
        </div>
      </header>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(['All', 'Technical Skills', 'Professional Skills'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setGroup(tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              group === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {visible.map((skill) => {
          const currentLevel: SkillProficiency = workspace.skillLevels[skill.name] || 'Not Started';
          return (
            <article key={skill.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">{skill.group}</div>
                  <h2 className="text-base font-semibold text-slate-900 mt-0.5">{skill.name}</h2>
                  <p className="text-xs text-slate-600 mt-1">{skill.summary}</p>
                </div>
                <select
                  aria-label={`Proficiency for ${skill.name}`}
                  value={currentLevel}
                  onChange={(e) => onUpdateSkillLevel(skill.name, e.target.value as SkillProficiency)}
                  className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg shrink-0"
                >
                  {LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-slate-200 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="font-semibold text-slate-800">Learning Path</div>
                  <ol className="mt-1.5 space-y-1 list-decimal pl-4 text-slate-600">
                    {skill.learningPath.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <div className="font-semibold text-slate-800">Practical Exercises</div>
                  <ul className="mt-1.5 space-y-1 list-disc pl-4 text-slate-600">
                    {skill.practicalExercises.map((ex) => (
                      <li key={ex}>{ex}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 flex flex-wrap items-center gap-3 text-xs">
                <span className="text-slate-500 font-medium">Resources:</span>
                {skill.recommendedResources.map((res) => (
                  <a
                    key={res.title}
                    href={res.url.startsWith('#') ? undefined : res.url}
                    target={res.url.startsWith('#') ? undefined : '_blank'}
                    rel={res.url.startsWith('#') ? undefined : 'noopener noreferrer'}
                    className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                  >
                    {res.title} ({res.provider})
                    {!res.url.startsWith('#') && <ExternalLink className="w-3 h-3" />}
                  </a>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
