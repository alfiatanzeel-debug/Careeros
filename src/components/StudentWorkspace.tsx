import React, { useState } from 'react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { CAREERS_LIBRARY, ROADMAP_STAGES, SKILLS_CATALOG } from '../data/careersAndSkillsData';
import { VERIFIED_OPPORTUNITIES } from '../data/opportunitiesData';
import {
  ApplicationEntry,
  CertificationEntry,
  NavModuleId,
  PortfolioProject,
  StudentProfile,
  StudentWorkspaceState,
} from '../types';

interface StudentWorkspaceProps {
  workspace: StudentWorkspaceState;
  activeStudentId: string;
  onSwitchStudentProfile: (studentId: string) => void;
  onUpdateProfile: (profile: StudentProfile) => void;
  onAddApplication: (entry: ApplicationEntry) => void;
  onUpdateApplicationStatus: (id: string, status: ApplicationEntry['status']) => void;
  onDeleteApplication: (id: string) => void;
  onAddCertification: (cert: CertificationEntry) => void;
  onDeleteCertification: (id: string) => void;
  onAddProject: (project: PortfolioProject) => void;
  onDeleteProject: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onNavigate: (module: NavModuleId) => void;
}

export const StudentWorkspaceView: React.FC<StudentWorkspaceProps> = ({
  workspace,
  activeStudentId,
  onSwitchStudentProfile,
  onUpdateProfile,
  onAddApplication,
  onUpdateApplicationStatus,
  onDeleteApplication,
  onAddCertification,
  onDeleteCertification,
  onAddProject,
  onDeleteProject,
  onToggleBookmark,
  onNavigate,
}) => {
  const [profileForm, setProfileForm] = useState<StudentProfile>(workspace.profile);
  const [subjectsInput, setSubjectsInput] = useState(workspace.profile.enjoyedSubjects.join(', '));
  const [interestsInput, setInterestsInput] = useState(workspace.profile.interests.join(', '));
  const [skillsInput, setSkillsInput] = useState(workspace.profile.skills.join(', '));
  const [profileSaved, setProfileSaved] = useState(false);

  // Sync local form when switching student profile
  React.useEffect(() => {
    setProfileForm(workspace.profile);
    setSubjectsInput(workspace.profile.enjoyedSubjects.join(', '));
    setInterestsInput(workspace.profile.interests.join(', '));
    setSkillsInput(workspace.profile.skills.join(', '));
  }, [workspace.profile]);

  const [newApp, setNewApp] = useState({
    title: '',
    organization: '',
    type: 'Internship',
    deadline: '',
  });

  const [newCert, setNewCert] = useState({
    title: '',
    provider: '',
    completedDate: '2026-12',
    credentialUrl: '',
  });

  const [newProj, setNewProj] = useState({
    title: '',
    summary: '',
    techStack: '',
    repoUrl: '',
  });

  const savedOpportunities = VERIFIED_OPPORTUNITIES.filter((o) =>
    workspace.bookmarkedOpportunityIds.includes(o.id)
  );
  const savedCareers = CAREERS_LIBRARY.filter((c) => workspace.bookmarkedCareerIds.includes(c.id));

  const totalMilestones =
    ROADMAP_STAGES.reduce((sum, s) => sum + s.milestones.length, 0) + workspace.customRoadmapTasks.length;
  const doneMilestones =
    workspace.completedRoadmapIds.length + workspace.customRoadmapTasks.filter((t) => t.completed).length;

  const activeSkillsCount = SKILLS_CATALOG.filter(
    (s) => workspace.skillLevels[s.name] && workspace.skillLevels[s.name] !== 'Not Started'
  ).length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profileForm,
      enjoyedSubjects: subjectsInput.split(',').map((s) => s.trim()).filter(Boolean),
      interests: interestsInput.split(',').map((s) => s.trim()).filter(Boolean),
      skills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Student Workspace</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your education profile, saved opportunities, application tracker, certifications, and project portfolio.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs">
          <span className="text-slate-500">Profile Workspace:</span>
          <select
            aria-label="Switch Student Profile"
            value={activeStudentId}
            onChange={(e) => onSwitchStudentProfile(e.target.value)}
            className="font-medium text-slate-900 bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="default-student">Aarav Sharma (2nd Year B.Tech)</option>
            <option value="class10-profile">Diya Nair (Class 10 Explorer)</option>
            <option value="final-year-profile">Rohan Verma (4th Year Placement)</option>
          </select>
        </div>
      </header>

      {/* Progress Overview */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Roadmap Completion</div>
          <div className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
            {doneMilestones} / {totalMilestones}
          </div>
          <button type="button" onClick={() => onNavigate('roadmap')} className="text-xs text-blue-700 hover:underline mt-1 cursor-pointer">
            Open Roadmap
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Tracked Applications</div>
          <div className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
            {workspace.applications.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Internships, hackathons & courses</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Active Skills</div>
          <div className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
            {activeSkillsCount} / {SKILLS_CATALOG.length}
          </div>
          <button type="button" onClick={() => onNavigate('skills')} className="text-xs text-blue-700 hover:underline mt-1 cursor-pointer">
            Update Skills
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Portfolio & Certs</div>
          <div className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
            {workspace.portfolioProjects.length} projects · {workspace.certifications.length} certs
          </div>
          <button type="button" onClick={() => onNavigate('placement')} className="text-xs text-blue-700 hover:underline mt-1 cursor-pointer">
            Open Resume Builder
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Education Profile Editor */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Education Profile</h2>
            <div className="flex items-center gap-2">
              {profileSaved && <span className="text-xs text-green-700 font-medium">Saved</span>}
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Student Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Education Level</label>
              <select
                value={profileForm.educationLevel}
                onChange={(e) => setProfileForm({ ...profileForm, educationLevel: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="Class 10">Class 10</option>
                <option value="Class 11 & 12">Class 11 & 12</option>
                <option value="Polytechnic / Diploma">Polytechnic / Diploma</option>
                <option value="Undergraduate (UG)">Undergraduate (UG)</option>
                <option value="Postgraduate (PG)">Postgraduate (PG)</option>
                <option value="PhD & Research">PhD & Research</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Class or UG/PG Year</label>
              <input
                type="text"
                value={profileForm.classOrYear}
                onChange={(e) => setProfileForm({ ...profileForm, classOrYear: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Degree / Stream / Branch</label>
              <input
                type="text"
                value={profileForm.degreeOrStream}
                onChange={(e) => setProfileForm({ ...profileForm, degreeOrStream: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Institution</label>
              <input
                type="text"
                value={profileForm.institution}
                onChange={(e) => setProfileForm({ ...profileForm, institution: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">City & State</label>
              <input
                type="text"
                value={profileForm.cityState}
                onChange={(e) => setProfileForm({ ...profileForm, cityState: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Enjoyed Subjects (comma-separated)</label>
              <input
                type="text"
                value={subjectsInput}
                onChange={(e) => setSubjectsInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Interests (comma-separated)</label>
              <input
                type="text"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Current Skills (comma-separated)</label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Primary Goal</label>
              <input
                type="text"
                value={profileForm.primaryGoal}
                onChange={(e) => setProfileForm({ ...profileForm, primaryGoal: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>
        </form>

        {/* Application Tracker + Saved Bookmarks */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">Application & Deadline Tracker</h2>
              <span className="text-xs text-slate-500 tabular-nums">{workspace.applications.length} entries</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Opportunity</th>
                    <th className="py-2 px-3 font-medium">Type</th>
                    <th className="py-2 px-3 font-medium">Deadline / Cycle</th>
                    <th className="py-2 px-3 font-medium">Status</th>
                    <th className="py-2 pl-2 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {workspace.applications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-slate-900">{app.title}</div>
                        <div className="text-[11px] text-slate-500">{app.organization}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{app.type}</td>
                      <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">{app.deadline || 'Verify portal'}</td>
                      <td className="py-2.5 px-3">
                        <select
                          aria-label={`Status for ${app.title}`}
                          value={app.status}
                          onChange={(e) =>
                            onUpdateApplicationStatus(app.id, e.target.value as ApplicationEntry['status'])
                          }
                          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                        >
                          <option value="Planning">Planning</option>
                          <option value="Applied">Applied</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteApplication(app.id)}
                          aria-label="Delete application"
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {workspace.applications.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500">
                  No applications tracked yet. Add one below or click Track in Opportunities Hub.
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newApp.title.trim()) return;
                onAddApplication({
                  id: `app-${Date.now()}`,
                  title: newApp.title.trim(),
                  organization: newApp.organization.trim() || 'Self-tracked',
                  type: newApp.type,
                  status: 'Planning',
                  deadline: newApp.deadline.trim() || 'Check portal',
                  notes: '',
                  updatedAt: new Date().toISOString(),
                });
                setNewApp({ title: '', organization: '', type: 'Internship', deadline: '' });
              }}
              className="border-t border-slate-200 pt-3 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
            >
              <input
                type="text"
                value={newApp.title}
                onChange={(e) => setNewApp({ ...newApp, title: e.target.value })}
                placeholder="Title (e.g., Summer Intern)"
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                value={newApp.organization}
                onChange={(e) => setNewApp({ ...newApp, organization: e.target.value })}
                placeholder="Organization"
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                value={newApp.deadline}
                onChange={(e) => setNewApp({ ...newApp, deadline: e.target.value })}
                placeholder="Deadline note"
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>
          </section>

          {/* Saved Opportunities & Careers */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">Saved Opportunities & Careers</h2>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="text-xs text-blue-700 hover:underline cursor-pointer"
              >
                Browse more
              </button>
            </div>

            <div className="space-y-2.5">
              {savedOpportunities.map((opp) => (
                <div key={opp.id} className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{opp.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {opp.track} · {opp.deadlineNote}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-700 hover:underline inline-flex items-center gap-1"
                    >
                      Portal <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(opp.id)}
                      className="text-xs text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              {savedCareers.length > 0 && (
                <div className="pt-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Saved Careers: </span>
                  {savedCareers.map((c) => c.title).join(' · ')}
                </div>
              )}

              {savedOpportunities.length === 0 && savedCareers.length === 0 && (
                <p className="text-xs text-slate-500">
                  Bookmark opportunities or careers to keep them handy here.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Certifications & Project Portfolio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Completed Certifications
          </h2>
          <div className="divide-y divide-slate-200">
            {workspace.certifications.map((cert) => (
              <div key={cert.id} className="py-2.5 first:pt-0 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{cert.title}</div>
                  <div className="text-slate-500">
                    {cert.provider} · {cert.completedDate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCertification(cert.id)}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCert.title.trim()) return;
              onAddCertification({
                id: `cert-${Date.now()}`,
                title: newCert.title.trim(),
                provider: newCert.provider.trim() || 'Online Platform',
                completedDate: newCert.completedDate,
                credentialUrl: newCert.credentialUrl.trim(),
              });
              setNewCert({ title: '', provider: '', completedDate: '2026-12', credentialUrl: '' });
            }}
            className="border-t border-slate-200 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"
          >
            <input
              type="text"
              value={newCert.title}
              onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
              placeholder="Certificate title"
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
            <input
              type="text"
              value={newCert.provider}
              onChange={(e) => setNewCert({ ...newCert, provider: e.target.value })}
              placeholder="Provider (NPTEL, Google...)"
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Cert
            </button>
          </form>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Project Portfolio
          </h2>
          <div className="divide-y divide-slate-200">
            {workspace.portfolioProjects.map((proj) => (
              <div key={proj.id} className="py-2.5 first:pt-0 flex items-start justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{proj.title}</div>
                  <p className="text-slate-600 mt-0.5">{proj.summary}</p>
                  <div className="text-slate-500 mt-0.5">{proj.techStack.join(' · ')}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteProject(proj.id)}
                  className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newProj.title.trim()) return;
              onAddProject({
                id: `proj-${Date.now()}`,
                title: newProj.title.trim(),
                summary: newProj.summary.trim() || 'Student build project',
                techStack: newProj.techStack.split(',').map((s) => s.trim()).filter(Boolean),
                repoUrl: newProj.repoUrl.trim(),
                status: 'Completed',
              });
              setNewProj({ title: '', summary: '', techStack: '', repoUrl: '' });
            }}
            className="border-t border-slate-200 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"
          >
            <input
              type="text"
              value={newProj.title}
              onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
              placeholder="Project title"
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
            <input
              type="text"
              value={newProj.techStack}
              onChange={(e) => setNewProj({ ...newProj, techStack: e.target.value })}
              placeholder="Tools (Python, React...)"
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Project
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
