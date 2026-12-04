export type NavModuleId =
  | 'dashboard'
  | 'workspace'
  | 'after-10'
  | 'class-11-12'
  | 'ug-explorer'
  | 'pg-phd'
  | 'roadmap'
  | 'careers'
  | 'compare'
  | 'opportunities'
  | 'skills'
  | 'placement'
  | 'ai-mentor'
  | 'support';

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  educationLevel: string;
  classOrYear: string;
  degreeOrStream: string;
  institution: string;
  cityState: string;
  enjoyedSubjects: string[];
  interests: string[];
  skills: string[];
  primaryGoal: string;
}

export interface ApplicationEntry {
  id: string;
  title: string;
  organization: string;
  type: string;
  status: 'Planning' | 'Applied' | 'Shortlisted' | 'Completed';
  deadline: string;
  notes: string;
  updatedAt: string;
}

export interface CertificationEntry {
  id: string;
  title: string;
  provider: string;
  completedDate: string;
  credentialUrl: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  summary: string;
  techStack: string[];
  repoUrl: string;
  status: 'In Progress' | 'Completed';
}

export interface CustomRoadmapTask {
  id: string;
  stageKey: string;
  title: string;
  category: string;
  completed: boolean;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  summary: string;
  education: string;
  skillsText: string;
  projectsText: string;
  experienceText: string;
}

export type SkillProficiency = 'Not Started' | 'Learning' | 'Practising' | 'Proficient';

export interface StudentWorkspaceState {
  profile: StudentProfile;
  completedRoadmapIds: string[];
  customRoadmapTasks: CustomRoadmapTask[];
  bookmarkedOpportunityIds: string[];
  bookmarkedCareerIds: string[];
  applications: ApplicationEntry[];
  skillLevels: Record<string, SkillProficiency>;
  certifications: CertificationEntry[];
  portfolioProjects: PortfolioProject[];
  resume: ResumeData;
  updatedAt: string;
}

export interface Class10Pathway {
  id: string;
  code: string;
  name: string;
  group: 'Intermediate Streams' | 'Other Pathways';
  duration: string;
  eligibility: string;
  subjects: string[];
  skillsRequired: string[];
  coursesAfter12: string[];
  careerOpportunities: string[];
  futureScope: string;
  alternativePathways: string[];
}

export interface EntranceExam {
  id: string;
  name: string;
  level: 'National' | 'State';
  targetStreams: string[];
  purpose: string;
  eligibility: string;
  subjects: string[];
  conductingBody: string;
  officialUrl: string;
}

export interface UgDegree {
  id: string;
  name: string;
  category:
    | 'Engineering & Technology'
    | 'Science'
    | 'Medical & Healthcare'
    | 'Commerce & Business'
    | 'Computer Applications'
    | 'Arts & Humanities';
  overview: string;
  eligibility: string;
  duration: string;
  entranceExams: string[];
  specialisations: string[];
  skillsDeveloped: string[];
  careerOpportunities: string[];
  higherEducationOptions: string[];
  employmentSectors: string[];
}

export interface PgPhdProgramme {
  id: string;
  name: string;
  tier: 'Postgraduate (PG)' | 'Doctoral & Research (PhD)';
  eligibility: string;
  duration: string;
  entranceExams: string[];
  specialisations: string[];
  careerOutcomes: string[];
  overview: string;
}

export interface CareerProfile {
  id: string;
  title: string;
  sectorGroup: string;
  description: string;
  requiredEducation: string;
  eligibility: string;
  typicalDuration: string;
  relevantSubjects: string[];
  essentialSkills: string[];
  beginnerRoadmap: string[];
  entranceExams: string[];
  jobRoles: string[];
  employmentSectors: string[];
  higherEducationOptions: string[];
  futureDevelopments: string;
  learningDifficulty: 'Moderate' | 'High' | 'Very High';
  indicativeCostIndia: string;
}

export type OpportunityTrack =
  | 'Hackathons & Ideathons'
  | 'Workshops & Technical Events'
  | 'Internships'
  | 'Courses & Certifications'
  | 'Coding Platforms'
  | 'Open-Source'
  | 'Research'
  | 'Entrepreneurship'
  | 'Scholarships & Fellowships'
  | 'Leadership & Extracurriculars';

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  track: OpportunityTrack;
  opportunityType: string;
  description: string;
  educationLevels: string[];
  branches: string[];
  ugYears: string[];
  careerCategory: string;
  requiredSkills: string[];
  eligibility: string;
  duration: string;
  stipendOrBenefit: string;
  paidStatus: 'Paid' | 'Unpaid' | 'Free' | 'Freemium' | 'Grant / Prize';
  mode: 'Online' | 'Offline' | 'Hybrid';
  location: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  registrationStatus: 'Always Open' | 'Seasonal / Check Portal' | 'Semester Cycle';
  deadlineNote: string;
  teamSizeOrFormat?: string;
  officialUrl: string;
  sourceName: string;
  lastVerified: string;
  isOfficialPortal: boolean;
}

export interface RoadmapMilestone {
  id: string;
  stageKey: string;
  title: string;
  description: string;
  category: 'Academics' | 'Skills' | 'Projects' | 'Opportunities' | 'Career Prep';
  actionLinkModule?: NavModuleId;
}

export interface RoadmapStage {
  key: string;
  label: string;
  subtitle: string;
  focusSummary: string;
  milestones: RoadmapMilestone[];
}

export interface SkillModule {
  id: string;
  name: string;
  group: 'Technical Skills' | 'Professional Skills';
  summary: string;
  learningPath: string[];
  recommendedResources: Array<{ title: string; provider: string; url: string }>;
  practicalExercises: string[];
}
