import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Globe,
  Loader2,
  PlusCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { VERIFIED_OPPORTUNITIES } from '../data/opportunitiesData';
import { ApplicationEntry, OpportunityItem, OpportunityTrack, StudentWorkspaceState } from '../types';
import { MarkdownView } from './MarkdownView';

interface OpportunitiesHubProps {
  workspace: StudentWorkspaceState;
  globalQuery?: string;
  onToggleBookmark: (opportunityId: string) => void;
  onTrackApplication: (entry: ApplicationEntry) => void;
}

const TRACKS: Array<'All' | OpportunityTrack> = [
  'All',
  'Hackathons & Ideathons',
  'Workshops & Technical Events',
  'Internships',
  'Courses & Certifications',
  'Coding Platforms',
  'Open-Source',
  'Research',
  'Entrepreneurship',
  'Scholarships & Fellowships',
  'Leadership & Extracurriculars',
];

export const OpportunitiesHub: React.FC<OpportunitiesHubProps> = ({
  workspace,
  globalQuery = '',
  onToggleBookmark,
  onTrackApplication,
}) => {
  // Curated Directory Filters
  const [searchText, setSearchText] = useState(globalQuery);

  React.useEffect(() => {
    if (globalQuery) {
      setSearchText(globalQuery);
    }
  }, [globalQuery]);
  const [track, setTrack] = useState<'All' | OpportunityTrack>('All');
  const [eduLevel, setEduLevel] = useState('All');
  const [ugYear, setUgYear] = useState('All');
  const [mode, setMode] = useState('All');
  const [costFilter, setCostFilter] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [regStatus, setRegStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'relevance' | 'title' | 'status'>('relevance');
  const [trackedFeedback, setTrackedFeedback] = useState<string | null>(null);

  // Live Opportunity Finder (Google Search Grounding via Gemini)
  const [liveQuery, setLiveQuery] = useState('');
  const [liveCategory, setLiveCategory] = useState('Hackathons & Internships');
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<{
    summary: string;
    sources: Array<{ title: string; url: string }>;
    lastVerifiedAt: string;
  } | null>(null);

  const handleLiveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveQuery.trim()) return;
    setLiveLoading(true);
    setLiveError(null);
    try {
      const res = await fetch('/api/opportunities/live-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: liveQuery.trim(),
          category: liveCategory,
          educationLevel: `${workspace.profile.educationLevel} (${workspace.profile.classOrYear})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to run live opportunity search.');
      }
      setLiveResult(data);
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Live opportunity search failed.');
    } finally {
      setLiveLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = VERIFIED_OPPORTUNITIES.filter((item) => {
      if (track !== 'All' && item.track !== track) return false;
      if (eduLevel !== 'All' && !item.educationLevels.includes(eduLevel)) return false;
      if (ugYear !== 'All' && !item.ugYears.includes(ugYear)) return false;
      if (mode !== 'All' && item.mode !== mode) return false;
      if (costFilter !== 'All' && item.paidStatus !== costFilter) return false;
      if (difficulty !== 'All' && item.difficulty !== difficulty) return false;
      if (regStatus !== 'All' && item.registrationStatus !== regStatus) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.careerCategory.toLowerCase().includes(q) ||
        item.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
        item.branches.some((b) => b.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'status') return a.registrationStatus.localeCompare(b.registrationStatus);
      const aMatch = a.ugYears.includes(workspace.profile.classOrYear) ? 1 : 0;
      const bMatch = b.ugYears.includes(workspace.profile.classOrYear) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [
    searchText,
    track,
    eduLevel,
    ugYear,
    mode,
    costFilter,
    difficulty,
    regStatus,
    sortBy,
    workspace.profile.classOrYear,
  ]);

  const handleQuickTrack = (item: OpportunityItem) => {
    onTrackApplication({
      id: `app-${Date.now()}`,
      title: item.title,
      organization: item.organization,
      type: item.track,
      status: 'Planning',
      deadline: item.deadlineNote,
      notes: `Source: ${item.officialUrl}`,
      updatedAt: new Date().toISOString(),
    });
    setTrackedFeedback(`Added "${item.title}" to your Application Tracker.`);
    setTimeout(() => setTrackedFeedback(null), 3500);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          UG Opportunities Hub & Live Opportunity Finder
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Discover verified official portals across all 10 student growth tracks, or search the live web via Google Search grounding for active cycles and deadlines.
        </p>
      </header>

      {/* Live Opportunity Finder (Gemini + Google Search Grounding) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-800" />
            <h2 className="text-base font-semibold text-slate-900">Live Web Opportunity Finder</h2>
          </div>
          <span className="text-xs text-slate-500">Powered by Google Search Grounding · Returns verified source URLs</span>
        </div>

        <form onSubmit={handleLiveSearch} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={liveQuery}
              onChange={(e) => setLiveQuery(e.target.value)}
              placeholder="e.g., AI hackathons in India 2026, IIT summer research internships, B.Tech scholarships..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>
          <select
            value={liveCategory}
            onChange={(e) => setLiveCategory(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
          >
            <option value="Hackathons & Internships">Hackathons & Internships</option>
            <option value="Workshops & Technical Events">Workshops & Technical Events</option>
            <option value="Scholarships & Fellowships">Scholarships & Fellowships</option>
            <option value="Research Internships">Research Internships</option>
            <option value="Courses & Certifications">Courses & Certifications</option>
          </select>
          <button
            type="submit"
            disabled={liveLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {liveLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {liveLoading ? 'Searching Web...' : 'Search Live Web'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Try:</span>
          {[
            'Smart India Hackathon official schedule',
            'AICTE virtual internships for 2nd year B.Tech',
            'Government scholarships for UG engineering India',
            'IIT summer research internship programmes',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setLiveQuery(preset)}
              className="text-blue-700 hover:underline cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        {liveError && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {liveError}
          </div>
        )}

        {liveResult && (
          <div className="border-t border-slate-200 pt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Live Grounded Results</span>
              <span className="font-mono tabular-nums">
                Last verified: {new Date(liveResult.lastVerifiedAt).toLocaleString()}
              </span>
            </div>

            <MarkdownView content={liveResult.summary} />

            {liveResult.sources.length > 0 && (
              <div className="border-t border-slate-200 pt-3">
                <div className="text-xs font-semibold text-slate-700 mb-2">Verified Source Links</div>
                <div className="flex flex-wrap gap-3">
                  {liveResult.sources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-blue-700 hover:text-blue-900 underline underline-offset-2"
                    >
                      <span className="truncate max-w-xs">{src.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Track Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {TRACKS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTrack(t)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              track === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Multi-Facet Search & Filter Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter curated opportunities by keyword, skill, branch, or organization..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <select
            value={eduLevel}
            onChange={(e) => setEduLevel(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="All">Education Level: All</option>
            <option value="Class 10">Class 10</option>
            <option value="Class 11 & 12">Class 11 & 12</option>
            <option value="Undergraduate (UG)">Undergraduate (UG)</option>
            <option value="Postgraduate (PG)">Postgraduate (PG)</option>
            <option value="PhD & Research">PhD & Research</option>
          </select>

          <select
            value={ugYear}
            onChange={(e) => setUgYear(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="All">UG Year: All</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="All">Mode: All</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          <select
            value={costFilter}
            onChange={(e) => setCostFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="All">Fee / Stipend: All</option>
            <option value="Free">Free</option>
            <option value="Freemium">Freemium</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Grant / Prize">Grant / Prize</option>
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="All">Level: All</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={regStatus}
            onChange={(e) => setRegStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="All">Status: All</option>
            <option value="Always Open">Always Open</option>
            <option value="Seasonal / Check Portal">Seasonal / Check Portal</option>
            <option value="Semester Cycle">Semester Cycle</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'relevance' | 'title' | 'status')}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="relevance">Sort: Profile Relevance</option>
            <option value="status">Sort: Registration Status</option>
            <option value="title">Sort: Alphabetical</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchText('');
              setTrack('All');
              setEduLevel('All');
              setUgYear('All');
              setMode('All');
              setCostFilter('All');
              setDifficulty('All');
              setRegStatus('All');
            }}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span className="tabular-nums">
            Showing {filtered.length} of {VERIFIED_OPPORTUNITIES.length} verified official portals
          </span>
          {trackedFeedback && <span className="text-blue-800 font-medium">{trackedFeedback}</span>}
        </div>
      </section>

      {/* Verified Listings Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">No curated listings matched your active filters.</p>
          <p className="text-xs text-slate-500">
            Try resetting a filter above or running a Live Web Search at the top of this page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isBookmarked = workspace.bookmarkedOpportunityIds.includes(item.id);
            return (
              <article key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-slate-500">
                      {item.track} · {item.mode} · {item.difficulty}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark opportunity'}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                        isBookmarked
                          ? 'bg-blue-50 border-blue-200 text-blue-800'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{item.organization}</div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

                  <div className="border-t border-slate-200 pt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                    <div>
                      <span className="text-slate-500">Eligibility: </span>
                      <span className="text-slate-800">{item.ugYears.length > 0 ? item.ugYears.join(', ') : item.educationLevels.join(', ')}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Duration: </span>
                      <span className="text-slate-800">{item.duration}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Status: </span>
                      <span className="text-slate-800">{item.registrationStatus}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Support: </span>
                      <span className="text-slate-800">{item.paidStatus}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Cycle / Deadline: </span>
                      <span className="text-slate-800">{item.deadlineNote}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Skills: </span>
                      <span className="text-slate-800">{item.requiredSkills.join(', ')}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                    Source: {item.sourceName} · Verified {item.lastVerified}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickTrack(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Track
                    </button>
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg whitespace-nowrap"
                    >
                      Official Link <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
