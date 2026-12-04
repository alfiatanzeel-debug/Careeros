import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Compass,
  ExternalLink,
  GraduationCap,
  Map,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { NavModuleId, StudentWorkspaceState } from '../types';
import { CAREERS_LIBRARY, ROADMAP_STAGES } from '../data/careersAndSkillsData';
import { VERIFIED_OPPORTUNITIES } from '../data/opportunitiesData';

interface DashboardHomeProps {
  workspace: StudentWorkspaceState;
  onNavigate: (module: NavModuleId) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_careeros_pathway_1796365835824.jpg';

export const DashboardHome: React.FC<DashboardHomeProps> = ({ workspace, onNavigate }) => {
  const [imgError, setImgError] = useState(false);

  const totalMilestones = ROADMAP_STAGES.reduce((sum, s) => sum + s.milestones.length, 0) + workspace.customRoadmapTasks.length;
  const completedCount =
    workspace.completedRoadmapIds.length + workspace.customRoadmapTasks.filter((t) => t.completed).length;
  const roadmapPct = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;

  const proficientSkills = Object.values(workspace.skillLevels).filter(
    (level) => level === 'Proficient' || level === 'Practising'
  ).length;

  const recommendedCareers = CAREERS_LIBRARY.filter((career) => {
    const interestsText = [...workspace.profile.interests, ...workspace.profile.enjoyedSubjects, ...workspace.profile.skills]
      .join(' ')
      .toLowerCase();
    if (!interestsText.trim()) return true;
    return (
      interestsText.includes('ai') && career.id === 'ai-ml' ||
      interestsText.includes('web') && career.id === 'web-app-dev' ||
      interestsText.includes('python') && (career.id === 'software-dev' || career.id === 'data-science') ||
      interestsText.includes('bio') && career.id === 'medical-healthcare' ||
      interestsText.includes('econ') && career.id === 'banking-finance'
    );
  }).slice(0, 3);

  const displayCareers = recommendedCareers.length >= 2 ? recommendedCareers : CAREERS_LIBRARY.slice(0, 3);

  const featuredOpportunities = VERIFIED_OPPORTUNITIES.slice(0, 4);

  const quickActions: Array<{
    title: string;
    subtitle: string;
    module: NavModuleId;
    icon: React.ReactNode;
  }> = [
    {
      title: 'AI Career Advisor',
      subtitle: 'Get tailored streams, skills & next steps from your profile.',
      module: 'ai-mentor',
      icon: <Bot className="w-4 h-4 text-blue-800" />,
    },
    {
      title: 'Explore Career Paths',
      subtitle: 'Browse 20 career tracks with roadmaps and future scope.',
      module: 'careers',
      icon: <Compass className="w-4 h-4 text-blue-800" />,
    },
    {
      title: 'Explore UG Opportunities',
      subtitle: 'Discover verified hackathons, internships, and live web calls.',
      module: 'opportunities',
      icon: <Sparkles className="w-4 h-4 text-blue-800" />,
    },
    {
      title: 'Education Roadmap',
      subtitle: 'Interactive milestones from Class 10 through UG & PhD.',
      module: 'roadmap',
      icon: <Map className="w-4 h-4 text-blue-800" />,
    },
    {
      title: 'Scholarships & Internships',
      subtitle: 'Official portals including NSP, INSPIRE, and AICTE.',
      module: 'opportunities',
      icon: <Award className="w-4 h-4 text-blue-800" />,
    },
    {
      title: 'Skills & Certifications',
      subtitle: 'Track technical and professional readiness across 19 skills.',
      module: 'skills',
      icon: <Wrench className="w-4 h-4 text-blue-800" />,
    },
  ];

  const upcomingUpdates = [
    {
      title: 'Smart India Hackathon (SIH) — College SPOC Cycle',
      detail: 'Verify internal hackathon schedule with your institution innovation cell.',
      meta: 'Hackathon · National · sih.gov.in',
      module: 'opportunities' as NavModuleId,
    },
    {
      title: 'NPTEL / SWAYAM Semester Enrollment',
      detail: 'Free university-grade engineering, science, and humanities courses.',
      meta: 'Certification · Jan & Jul Cycles · swayam.gov.in',
      module: 'opportunities' as NavModuleId,
    },
    {
      title: 'National Scholarship Portal (NSP) Verification',
      detail: 'Keep academic marksheets and institutional verification documents ready.',
      meta: 'Scholarship · Central & State · scholarships.gov.in',
      module: 'opportunities' as NavModuleId,
    },
    {
      title: 'Entrance Exam Planning Window (JEE / NEET / CUET / CLAT)',
      detail: 'Review eligibility subjects and official NTA/consortium portals.',
      meta: 'Class 11–12 · National · Official Links',
      module: 'class-11-12' as NavModuleId,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-blue-800 tracking-wide">
                CareerOS India · Class 10 to PhD Guidance Platform
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
                Your Career. Your Journey. Your Future.
              </h1>
              <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                Discover your potential. Explore opportunities. Build your future with structured Indian academic
                pathways, verified opportunities, and personalized AI mentorship.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('ai-mentor')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                Open AI Career Mentor
              </button>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Map className="w-4 h-4 text-slate-600" />
                Personal Career Roadmap
              </button>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Live Opportunity Finder
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 flex items-center justify-center p-4 lg:p-6">
            {!imgError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Minimal architectural pathway illustration connecting books, technology, and graduation"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-56 lg:h-full max-h-72 object-contain rounded-lg bg-white border border-slate-200"
              />
            ) : (
              <div className="w-full h-56 lg:h-64 rounded-lg bg-white border border-slate-200 flex flex-col items-center justify-center p-6 text-center space-y-2">
                <GraduationCap className="w-8 h-8 text-blue-900" />
                <p className="text-sm font-medium text-slate-800">Class 10 to PhD Career Architecture</p>
                <p className="text-xs text-slate-500">Academic Streams · UG Opportunities · Placement Readiness</p>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Student Snapshot Strip */}
        <div className="border-t border-slate-200 bg-slate-50/70 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Active Student Profile</div>
            <div className="mt-1 text-sm font-semibold text-slate-900 truncate">{workspace.profile.name}</div>
            <div className="mt-0.5 text-xs text-slate-600 truncate">
              {workspace.profile.classOrYear} · {workspace.profile.educationLevel}
            </div>
          </div>
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Roadmap Progress</div>
            <div className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
              {completedCount} / {totalMilestones} <span className="text-xs font-normal text-slate-500">({roadmapPct}%)</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-800 transition-all" style={{ width: `${roadmapPct}%` }} />
            </div>
          </div>
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Skills in Progress / Proficient</div>
            <div className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
              {proficientSkills} <span className="text-xs font-normal text-slate-500">tracked skills</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="mt-0.5 text-xs text-blue-700 hover:underline cursor-pointer"
            >
              Update skill progress
            </button>
          </div>
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Saved & Tracked Items</div>
            <div className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
              {workspace.bookmarkedOpportunityIds.length} saved · {workspace.applications.length} tracked
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="mt-0.5 text-xs text-blue-700 hover:underline cursor-pointer"
            >
              Open My Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Quick-Access Modules */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Quick-Access Navigation</h2>
            <p className="text-sm text-slate-500">Jump directly into guidance, planning, and verified opportunity tools.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('after-10')}
            className="text-xs font-medium text-blue-800 hover:text-blue-950 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start at Class 10 Pathways <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onNavigate(item.module)}
              className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 transition-colors group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-800 transition-colors" />
              </div>
              <h3 className="mt-3.5 text-sm font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Featured Opportunities + Career Recommendations & Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Featured Verified Opportunities */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Featured Verified Opportunities</h2>
              <p className="text-xs text-slate-500 mt-0.5">Official Indian and global portals for students.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-xs font-medium text-blue-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all {VERIFIED_OPPORTUNITIES.length} portals
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {featuredOpportunities.map((opp) => (
              <div key={opp.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500">
                    {opp.track} · {opp.mode} · {opp.paidStatus}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 truncate">{opp.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-1">{opp.organization} — {opp.deadlineNote}</p>
                </div>
                <a
                  href={opp.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  Portal <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Career Recommendations + Upcoming Updates */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recommended For Your Profile</h2>
              <p className="text-xs text-slate-500 mt-0.5">Aligned with {workspace.profile.degreeOrStream || 'your interests'}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="text-xs font-medium text-blue-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              All 20 careers
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {displayCareers.map((career) => (
              <div key={career.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">{career.sectorGroup} · {career.typicalDuration}</div>
                  <div className="text-sm font-semibold text-slate-900">{career.title}</div>
                  <p className="text-xs text-slate-600 line-clamp-2">{career.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 pt-1 cursor-pointer"
                >
                  Explore
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <BookOpen className="w-3.5 h-3.5 text-blue-800" />
              Upcoming Cycles & Updates
            </div>
            <div className="space-y-2.5">
              {upcomingUpdates.map((upd) => (
                <button
                  key={upd.title}
                  type="button"
                  onClick={() => onNavigate(upd.module)}
                  className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-900">{upd.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{upd.meta}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
