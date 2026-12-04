import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  GitCompare,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Map,
  Menu,
  School,
  Search,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import {
  ApplicationEntry,
  CertificationEntry,
  CustomRoadmapTask,
  NavModuleId,
  PortfolioProject,
  ResumeData,
  SkillProficiency,
  StudentProfile,
  StudentWorkspaceState,
} from './types';
import { DashboardHome } from './components/DashboardHome';
import {
  AfterClass10View,
  Class1112PlannerView,
  PgPhdRoadmapView,
  UgExplorerView,
} from './components/AcademicPathways';
import { PersonalRoadmap } from './components/PersonalRoadmap';
import { OpportunitiesHub } from './components/OpportunitiesHub';
import { AiCareerMentor } from './components/AiCareerMentor';
import {
  CareerComparisonView,
  CareerLibraryView,
  SkillsCentreView,
} from './components/CareersAndSkills';
import { PlacementPrepView } from './components/PlacementPrep';
import { StudentWorkspaceView } from './components/StudentWorkspace';
import { AboutSupportView } from './components/AboutSupport';

const FALLBACK_STATE: StudentWorkspaceState = {
  profile: {
    id: 'default-student',
    name: 'Aarav Sharma',
    email: 'aarav.student@example.edu',
    educationLevel: 'Undergraduate (UG)',
    classOrYear: '2nd Year',
    degreeOrStream: 'B.Tech Computer Science & Engineering',
    institution: 'National Institute of Technology',
    cityState: 'Hyderabad, Telangana',
    enjoyedSubjects: ['Data Structures', 'Mathematics', 'Problem Solving'],
    interests: ['Artificial Intelligence', 'Web Systems', 'Open Source'],
    skills: ['Python', 'C', 'Git & GitHub', 'HTML/CSS/JS'],
    primaryGoal: 'Employment & Industry Internships',
  },
  completedRoadmapIds: ['ug-y1-1', 'ug-y1-2', 'ug-y1-7', 'ug-y1-8'],
  customRoadmapTasks: [],
  bookmarkedOpportunityIds: ['opp-sih', 'opp-nptel-ml', 'opp-nsp'],
  bookmarkedCareerIds: ['software-dev', 'ai-ml'],
  applications: [],
  skillLevels: {},
  certifications: [],
  portfolioProjects: [],
  resume: {
    fullName: 'Aarav Sharma',
    headline: '2nd Year B.Tech CSE Student',
    email: 'aarav.student@example.edu',
    phone: '+91 98765 43210',
    location: 'Hyderabad, India',
    linkedin: '',
    github: '',
    summary: '',
    education: '',
    skillsText: '',
    projectsText: '',
    experienceText: '',
  },
  updatedAt: new Date().toISOString(),
};

interface NavItem {
  id: NavModuleId;
  label: string;
  icon: React.ReactNode;
}

const NAV_GROUPS: Array<{ group: string; items: NavItem[] }> = [
  {
    group: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'workspace', label: 'My Workspace', icon: <User className="w-4 h-4" /> },
    ],
  },
  {
    group: 'Academic Pathways',
    items: [
      { id: 'after-10', label: 'After Class 10', icon: <School className="w-4 h-4" /> },
      { id: 'class-11-12', label: 'Class 11 & 12 Planner', icon: <BookOpen className="w-4 h-4" /> },
      { id: 'ug-explorer', label: 'UG Explorer', icon: <GraduationCap className="w-4 h-4" /> },
      { id: 'pg-phd', label: 'PG & PhD Roadmap', icon: <GraduationCap className="w-4 h-4" /> },
    ],
  },
  {
    group: 'Career & Roadmap',
    items: [
      { id: 'roadmap', label: 'Personal Roadmap', icon: <Map className="w-4 h-4" /> },
      { id: 'careers', label: 'Career Library', icon: <Compass className="w-4 h-4" /> },
      { id: 'compare', label: 'Compare Careers', icon: <GitCompare className="w-4 h-4" /> },
    ],
  },
  {
    group: 'Opportunities & Growth',
    items: [
      { id: 'opportunities', label: 'UG Opportunities Hub', icon: <Sparkles className="w-4 h-4" /> },
      { id: 'skills', label: 'Skills Centre', icon: <Wrench className="w-4 h-4" /> },
      { id: 'placement', label: 'Placement Prep', icon: <Briefcase className="w-4 h-4" /> },
    ],
  },
  {
    group: 'Guidance',
    items: [
      { id: 'ai-mentor', label: 'AI Career Mentor', icon: <Bot className="w-4 h-4" /> },
      { id: 'support', label: 'About & Support', icon: <HelpCircle className="w-4 h-4" /> },
    ],
  },
];

const MODULE_TITLES: Record<NavModuleId, string> = {
  dashboard: 'Dashboard',
  workspace: 'Student Workspace',
  'after-10': 'After Class 10 Pathways',
  'class-11-12': 'Class 11 & 12 Planner',
  'ug-explorer': 'Undergraduate Explorer',
  'pg-phd': 'Postgraduate & PhD Roadmap',
  roadmap: 'Personal Career Roadmap',
  careers: 'Career Library (20 Fields)',
  compare: 'Career Comparison',
  opportunities: 'UG Opportunities Hub',
  skills: 'Skills Development Centre',
  placement: 'Placement & Job Preparation',
  'ai-mentor': 'AI Career Mentor',
  support: 'About & Support',
};

export default function App() {
  const [activeModule, setActiveModule] = useState<NavModuleId>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [studentId, setStudentId] = useState<string>(() => {
    try {
      return localStorage.getItem('careeros_student_id') || 'default-student';
    } catch {
      return 'default-student';
    }
  });
  const [workspace, setWorkspace] = useState<StudentWorkspaceState>(FALLBACK_STATE);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>(['software-dev', 'ai-ml', 'data-science']);

  useEffect(() => {
    let active = true;
    setLoadingWorkspace(true);

    fetch('/api/student', {
      headers: { 'x-student-id': studentId },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load workspace');
        return res.json();
      })
      .then((data: StudentWorkspaceState) => {
        if (!active) return;
        // Pre-seed sensible stage defaults when switching to preset profiles if untouched
        if (studentId === 'class10-profile' && data.profile.educationLevel === 'Undergraduate (UG)') {
          const preset: StudentWorkspaceState = {
            ...data,
            profile: {
              ...data.profile,
              name: 'Diya Nair',
              educationLevel: 'Class 10',
              classOrYear: 'Class 10',
              degreeOrStream: 'CBSE Secondary (Exploring MPC / BiPC / MEC)',
              institution: 'Kendriya Vidyalaya',
              cityState: 'Kochi, Kerala',
              enjoyedSubjects: ['Mathematics', 'Science', 'Economics'],
              interests: ['Biotechnology', 'Data Science'],
              skills: ['Python Basics', 'Communication'],
              primaryGoal: 'Choose the right Class 11–12 stream',
            },
            completedRoadmapIds: ['c10-1'],
          };
          setWorkspace(preset);
          persistWorkspace(preset, studentId);
        } else if (studentId === 'final-year-profile' && data.profile.classOrYear === '2nd Year') {
          const preset: StudentWorkspaceState = {
            ...data,
            profile: {
              ...data.profile,
              name: 'Rohan Verma',
              educationLevel: 'Undergraduate (UG)',
              classOrYear: '4th Year',
              degreeOrStream: 'B.Tech Electronics & Communication',
              institution: 'State Engineering College',
              cityState: 'Pune, Maharashtra',
              enjoyedSubjects: ['VLSI', 'Embedded Systems', 'DSA'],
              interests: ['Semiconductors', 'GATE Prep', 'Core Placement'],
              skills: ['C', 'Verilog', 'Python', 'Git & GitHub'],
              primaryGoal: 'Campus Placements & GATE ECE',
            },
            completedRoadmapIds: ['ug-y1-1', 'ug-y2-1', 'ug-y3-1', 'ug-y4-1'],
          };
          setWorkspace(preset);
          persistWorkspace(preset, studentId);
        } else {
          setWorkspace(data);
        }
      })
      .catch(() => {
        // Fallback to localStorage cache if server unavailable
        try {
          const cached = localStorage.getItem(`careeros_ws_${studentId}`);
          if (cached && active) setWorkspace(JSON.parse(cached));
        } catch {
          // ignore
        }
      })
      .finally(() => {
        if (active) setLoadingWorkspace(false);
      });

    return () => {
      active = false;
    };
  }, [studentId]);

  const persistWorkspace = (next: StudentWorkspaceState, targetId = studentId) => {
    setWorkspace(next);
    try {
      localStorage.setItem(`careeros_ws_${targetId}`, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    fetch('/api/student/state', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-student-id': targetId,
      },
      body: JSON.stringify(next),
    }).catch(() => {
      // silent retry/fallback already saved locally
    });
  };

  const handleSwitchStudentProfile = (nextId: string) => {
    setStudentId(nextId);
    try {
      localStorage.setItem('careeros_student_id', nextId);
    } catch {
      // ignore
    }
  };

  const handleNavigate = (mod: NavModuleId) => {
    setActiveModule(mod);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    handleNavigate('opportunities');
  };

  const handleToggleMilestone = (id: string) => {
    const exists = workspace.completedRoadmapIds.includes(id);
    const nextIds = exists
      ? workspace.completedRoadmapIds.filter((item) => item !== id)
      : [...workspace.completedRoadmapIds, id];
    persistWorkspace({ ...workspace, completedRoadmapIds: nextIds });
  };

  const handleAddCustomTask = (task: CustomRoadmapTask) => {
    persistWorkspace({
      ...workspace,
      customRoadmapTasks: [...workspace.customRoadmapTasks, task],
    });
  };

  const handleToggleCustomTask = (id: string) => {
    persistWorkspace({
      ...workspace,
      customRoadmapTasks: workspace.customRoadmapTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    });
  };

  const handleDeleteCustomTask = (id: string) => {
    persistWorkspace({
      ...workspace,
      customRoadmapTasks: workspace.customRoadmapTasks.filter((t) => t.id !== id),
    });
  };

  const handleToggleOpportunityBookmark = (oppId: string) => {
    const exists = workspace.bookmarkedOpportunityIds.includes(oppId);
    const next = exists
      ? workspace.bookmarkedOpportunityIds.filter((id) => id !== oppId)
      : [...workspace.bookmarkedOpportunityIds, oppId];
    persistWorkspace({ ...workspace, bookmarkedOpportunityIds: next });
  };

  const handleToggleCareerBookmark = (careerId: string) => {
    const exists = workspace.bookmarkedCareerIds.includes(careerId);
    const next = exists
      ? workspace.bookmarkedCareerIds.filter((id) => id !== careerId)
      : [...workspace.bookmarkedCareerIds, careerId];
    persistWorkspace({ ...workspace, bookmarkedCareerIds: next });
  };

  const handleAddApplication = (entry: ApplicationEntry) => {
    persistWorkspace({
      ...workspace,
      applications: [entry, ...workspace.applications],
    });
  };

  const handleUpdateApplicationStatus = (id: string, status: ApplicationEntry['status']) => {
    persistWorkspace({
      ...workspace,
      applications: workspace.applications.map((a) =>
        a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a
      ),
    });
  };

  const handleDeleteApplication = (id: string) => {
    persistWorkspace({
      ...workspace,
      applications: workspace.applications.filter((a) => a.id !== id),
    });
  };

  const handleUpdateSkillLevel = (skillName: string, level: SkillProficiency) => {
    persistWorkspace({
      ...workspace,
      skillLevels: {
        ...workspace.skillLevels,
        [skillName]: level,
      },
    });
  };

  const handleUpdateProfile = (profile: StudentProfile) => {
    persistWorkspace({ ...workspace, profile });
  };

  const handleUpdateResume = (resume: ResumeData) => {
    persistWorkspace({ ...workspace, resume });
  };

  const handleAddCertification = (cert: CertificationEntry) => {
    persistWorkspace({
      ...workspace,
      certifications: [cert, ...workspace.certifications],
    });
  };

  const handleDeleteCertification = (id: string) => {
    persistWorkspace({
      ...workspace,
      certifications: workspace.certifications.filter((c) => c.id !== id),
    });
  };

  const handleAddProject = (project: PortfolioProject) => {
    persistWorkspace({
      ...workspace,
      portfolioProjects: [project, ...workspace.portfolioProjects],
    });
  };

  const handleDeleteProject = (id: string) => {
    persistWorkspace({
      ...workspace,
      portfolioProjects: workspace.portfolioProjects.filter((p) => p.id !== id),
    });
  };

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-blue-900 text-white flex items-center justify-center font-display text-sm font-bold">
            C
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
            CareerOS
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Primary Sidebar Navigation">
        {NAV_GROUPS.map((grp) => (
          <div key={grp.group} className="space-y-1">
            <div className="px-2.5 text-[11px] font-semibold text-slate-400 tracking-wide">
              {grp.group}
            </div>
            {grp.items.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className={isActive ? 'text-blue-900' : 'text-slate-400'}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200">
        <button
          type="button"
          onClick={() => handleNavigate('workspace')}
          className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
        >
          <div className="text-xs font-semibold text-slate-900 truncate">{workspace.profile.name}</div>
          <div className="text-[11px] text-slate-500 truncate mt-0.5">
            {workspace.profile.classOrYear} · {workspace.profile.educationLevel}
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-slate-200 h-full z-10">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 1-Row Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">CareerOS</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {MODULE_TITLES[activeModule]}
              </span>
            </div>
          </div>

          <form onSubmit={handleGlobalSearchSubmit} className="hidden md:flex items-center flex-1 max-w-md relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search opportunities, hackathons, internships..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </form>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('ai-mentor')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              AI Mentor
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {loadingWorkspace ? (
            <div className="space-y-4">
              <div className="h-40 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
                <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
                <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
              </div>
            </div>
          ) : (
            <>
              {activeModule === 'dashboard' && (
                <DashboardHome workspace={workspace} onNavigate={handleNavigate} />
              )}
              {activeModule === 'workspace' && (
                <StudentWorkspaceView
                  workspace={workspace}
                  activeStudentId={studentId}
                  onSwitchStudentProfile={handleSwitchStudentProfile}
                  onUpdateProfile={handleUpdateProfile}
                  onAddApplication={handleAddApplication}
                  onUpdateApplicationStatus={handleUpdateApplicationStatus}
                  onDeleteApplication={handleDeleteApplication}
                  onAddCertification={handleAddCertification}
                  onDeleteCertification={handleDeleteCertification}
                  onAddProject={handleAddProject}
                  onDeleteProject={handleDeleteProject}
                  onToggleBookmark={handleToggleOpportunityBookmark}
                  onNavigate={handleNavigate}
                />
              )}
              {activeModule === 'after-10' && <AfterClass10View onNavigate={handleNavigate} />}
              {activeModule === 'class-11-12' && <Class1112PlannerView onNavigate={handleNavigate} />}
              {activeModule === 'ug-explorer' && <UgExplorerView onNavigate={handleNavigate} />}
              {activeModule === 'pg-phd' && <PgPhdRoadmapView onNavigate={handleNavigate} />}
              {activeModule === 'roadmap' && (
                <PersonalRoadmap
                  workspace={workspace}
                  onToggleMilestone={handleToggleMilestone}
                  onAddCustomTask={handleAddCustomTask}
                  onToggleCustomTask={handleToggleCustomTask}
                  onDeleteCustomTask={handleDeleteCustomTask}
                  onNavigate={handleNavigate}
                />
              )}
              {activeModule === 'careers' && (
                <CareerLibraryView
                  workspace={workspace}
                  onToggleCareerBookmark={handleToggleCareerBookmark}
                  onSelectForCompare={setCompareIds}
                  onNavigate={handleNavigate}
                />
              )}
              {activeModule === 'compare' && <CareerComparisonView initialIds={compareIds} />}
              {activeModule === 'opportunities' && (
                <OpportunitiesHub
                  workspace={workspace}
                  globalQuery={globalSearch}
                  onToggleBookmark={handleToggleOpportunityBookmark}
                  onTrackApplication={handleAddApplication}
                />
              )}
              {activeModule === 'skills' && (
                <SkillsCentreView workspace={workspace} onUpdateSkillLevel={handleUpdateSkillLevel} />
              )}
              {activeModule === 'placement' && (
                <PlacementPrepView workspace={workspace} onUpdateResume={handleUpdateResume} />
              )}
              {activeModule === 'ai-mentor' && <AiCareerMentor workspace={workspace} />}
              {activeModule === 'support' && <AboutSupportView />}
            </>
          )}
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>CareerOS — Student Career Guidance & Opportunity Ecosystem (India · Class 10 to PhD)</span>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => handleNavigate('support')} className="hover:text-slate-900 cursor-pointer">
                Terms & Privacy
              </button>
              <button type="button" onClick={() => handleNavigate('support')} className="hover:text-slate-900 cursor-pointer">
                Contact & Support
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
