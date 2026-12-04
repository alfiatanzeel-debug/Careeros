import React, { useState } from 'react';
import { Copy, ExternalLink, FileText, Loader2, Mic, Sparkles } from 'lucide-react';
import { PLACEMENT_PREP_BANK } from '../data/opportunitiesData';
import { ResumeData, StudentWorkspaceState } from '../types';
import { MarkdownView } from './MarkdownView';

interface PlacementPrepProps {
  workspace: StudentWorkspaceState;
  onUpdateResume: (resume: ResumeData) => void;
}

export const PlacementPrepView: React.FC<PlacementPrepProps> = ({ workspace, onUpdateResume }) => {
  const [tab, setTab] = useState<'resume' | 'linkedin-portfolio' | 'interviews' | 'aptitude-gd'>('resume');
  const [resume, setResume] = useState<ResumeData>(workspace.resume);
  const [savedNotice, setSavedNotice] = useState(false);

  // AI Resume & Interview Assist
  const [targetRole, setTargetRole] = useState('Software Development Engineer / Intern');
  const [aiDraftInput, setAiDraftInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiOutput, setAiOutput] = useState<string | null>(null);

  // Mock Interview state
  const [mockQuestion, setMockQuestion] = useState(PLACEMENT_PREP_BANK.hrQuestions[0].question);
  const [mockAnswer, setMockAnswer] = useState('');
  const [mockFeedback, setMockFeedback] = useState<string | null>(null);
  const [mockLoading, setMockLoading] = useState(false);
  const [mockError, setMockError] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});

  const handleSaveResume = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateResume(resume);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const runAiAssist = async (mode: 'resume-bullets' | 'linkedin-summary') => {
    const content =
      aiDraftInput.trim() ||
      `${resume.projectsText}\n${resume.experienceText}\nSkills: ${resume.skillsText}`;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/resume-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, targetRole, content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI assist failed.');
      setAiOutput(data.result);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  const runMockInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockAnswer.trim()) return;
    setMockLoading(true);
    setMockError(null);
    try {
      const res = await fetch('/api/ai/resume-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'mock-interview',
          targetRole,
          content: `Question: ${mockQuestion}\n\nCandidate Answer: ${mockAnswer}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Mock interview evaluation failed.');
      setMockFeedback(data.result);
    } catch (err) {
      setMockError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setMockLoading(false);
    }
  };

  const copyResumeText = () => {
    const text = `${resume.fullName}\n${resume.headline}\n${resume.email} | ${resume.phone} | ${resume.location}\nLinkedIn: ${resume.linkedin} | GitHub: ${resume.github}\n\nSUMMARY\n${resume.summary}\n\nEDUCATION\n${resume.education}\n\nSKILLS\n${resume.skillsText}\n\nPROJECTS\n${resume.projectsText}\n\nEXPERIENCE & LEADERSHIP\n${resume.experienceText}`;
    navigator.clipboard?.writeText(text);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Placement & Job Preparation</h1>
          <p className="text-sm text-slate-600 mt-1">
            AI-assisted resume builder, LinkedIn & portfolio guides, technical/HR questions, GD topics, and mock interview feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {[
            { id: 'resume', label: 'Resume Builder' },
            { id: 'linkedin-portfolio', label: 'LinkedIn & Portfolio' },
            { id: 'interviews', label: 'Tech, HR & Mock AI' },
            { id: 'aptitude-gd', label: 'Aptitude, GD & Companies' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {tab === 'resume' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Editable Form + AI Helper */}
          <div className="lg:col-span-6 space-y-5">
            <form onSubmit={handleSaveResume} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-sm font-semibold text-slate-900">Resume Details</h2>
                <div className="flex items-center gap-2">
                  {savedNotice && <span className="text-xs text-green-700 font-medium">Saved</span>}
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg cursor-pointer"
                  >
                    Save Resume
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={resume.fullName}
                    onChange={(e) => setResume({ ...resume, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Headline / Role Focus</label>
                  <input
                    type="text"
                    value={resume.headline}
                    onChange={(e) => setResume({ ...resume, headline: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={resume.email}
                    onChange={(e) => setResume({ ...resume, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={resume.location}
                    onChange={(e) => setResume({ ...resume, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">LinkedIn</label>
                  <input
                    type="text"
                    value={resume.linkedin}
                    onChange={(e) => setResume({ ...resume, linkedin: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">GitHub / Portfolio</label>
                  <input
                    type="text"
                    value={resume.github}
                    onChange={(e) => setResume({ ...resume, github: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Career Summary</label>
                  <textarea
                    rows={2}
                    value={resume.summary}
                    onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Education</label>
                  <textarea
                    rows={2}
                    value={resume.education}
                    onChange={(e) => setResume({ ...resume, education: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Technical & Professional Skills</label>
                  <textarea
                    rows={2}
                    value={resume.skillsText}
                    onChange={(e) => setResume({ ...resume, skillsText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Projects</label>
                  <textarea
                    rows={3}
                    value={resume.projectsText}
                    onChange={(e) => setResume({ ...resume, projectsText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Internships, Clubs & Leadership</label>
                  <textarea
                    rows={2}
                    value={resume.experienceText}
                    onChange={(e) => setResume({ ...resume, experienceText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </form>

            {/* AI Bullet Assistant */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Sparkles className="w-4 h-4 text-blue-800" />
                AI-Assisted Resume Bullet Improver
              </div>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Target role (e.g., Data Analyst Intern)"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
              />
              <textarea
                rows={2}
                value={aiDraftInput}
                onChange={(e) => setAiDraftInput(e.target.value)}
                placeholder="Paste rough project notes (or leave blank to improve your current resume Projects/Experience above)..."
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiAssist('resume-bullets')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                {aiLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Refine ATS Bullet Points
              </button>
              {aiError && <div className="text-xs text-red-700">{aiError}</div>}
              {aiOutput && (
                <div className="border-t border-slate-200 pt-3">
                  <MarkdownView content={aiOutput} />
                </div>
              )}
            </div>
          </div>

          {/* Live Clean Resume Preview */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <FileText className="w-3.5 h-3.5" />
                Live ATS Resume Preview
              </div>
              <button
                type="button"
                onClick={copyResumeText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Text
              </button>
            </div>

            <div className="space-y-4 text-slate-800">
              <div className="border-b border-slate-300 pb-3">
                <h3 className="text-xl font-bold text-slate-900">{resume.fullName || 'Your Name'}</h3>
                <div className="text-xs font-medium text-blue-900 mt-0.5">{resume.headline}</div>
                <div className="text-xs text-slate-600 mt-1.5">
                  {[resume.email, resume.phone, resume.location, resume.linkedin, resume.github]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Summary</h4>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">{resume.summary}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Education</h4>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">{resume.education}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Skills</h4>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">{resume.skillsText}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Projects</h4>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">{resume.projectsText}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Experience & Leadership</h4>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">{resume.experienceText}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'linkedin-portfolio' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">LinkedIn Profile Guidance</h2>
            <ul className="space-y-2.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
              <li>
                <strong>Clear Headline:</strong> Avoid generic &ldquo;Student at XYZ&rdquo;. State degree, focus area, and core skills (e.g., &ldquo;B.Tech ECE Undergraduate | Embedded Systems, C &amp; IoT Builder&rdquo;).
              </li>
              <li>
                <strong>Featured Section:</strong> Pin 2–3 best GitHub repositories, live demos, or case study PDFs right below your About summary.
              </li>
              <li>
                <strong>Project Posts:</strong> Share brief 4-line reflections showing what problem you built for, what broke, and what you learned.
              </li>
              <li>
                <strong>Alumni Outreach:</strong> Send concise 3-sentence connection notes referencing shared college/interest when requesting guidance.
              </li>
            </ul>

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <div className="text-xs font-semibold text-slate-900">Generate Tailored LinkedIn Headline & About</div>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiAssist('linkedin-summary')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                {aiLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Draft from My Resume Profile
              </button>
              {aiError && <div className="text-xs text-red-700">{aiError}</div>}
              {aiOutput && <MarkdownView content={aiOutput} />}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Student Portfolio Builder Checklist</h2>
            <div className="divide-y divide-slate-200 text-xs">
              {[
                { title: '1. Clean GitHub Profile README', desc: 'List your current focus, top 3 pinned repositories, and contact email.' },
                { title: '2. Project Documentation Standards', desc: 'Every project needs: Problem statement, Architecture/Tech stack, Setup steps, and Screenshots.' },
                { title: '3. Live Working Demos', desc: 'Host web apps or record 60-second walkthrough videos so recruiters can verify without compiling locally.' },
                { title: '4. Non-Tech Portfolios (Design / Management / Law / Research)', desc: 'Compile PDF case studies, moot memorials, policy briefs, or Kaggle notebooks cleanly in Notion or GitHub Pages.' },
              ].map((item) => (
                <div key={item.title} className="py-3 first:pt-0 last:pb-0">
                  <div className="font-semibold text-slate-900">{item.title}</div>
                  <p className="text-slate-600 mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'interviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Technical Interview Questions</h2>
              <div className="divide-y divide-slate-200">
                {PLACEMENT_PREP_BANK.technicalQuestions.map((item, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="text-[11px] text-slate-500">{item.area}</div>
                    <div className="text-xs font-semibold text-slate-900">{item.question}</div>
                    {revealedHints[idx] ? (
                      <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                        {item.hint}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealedHints({ ...revealedHints, [idx]: true })}
                        className="text-xs text-blue-700 hover:underline cursor-pointer"
                      >
                        Show evaluation points
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-base font-semibold text-slate-900">HR Interview Guide</h2>
              <div className="divide-y divide-slate-200">
                {PLACEMENT_PREP_BANK.hrQuestions.map((hr) => (
                  <div key={hr.question} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-xs font-semibold text-slate-900">{hr.question}</div>
                    <p className="text-xs text-slate-600 mt-1">{hr.tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive AI Mock Interview */}
          <form onSubmit={runMockInterview} className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-blue-800" />
              <h2 className="text-base font-semibold text-slate-900">AI Mock Interview Practice</h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Target Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Select Interview Question</label>
                <select
                  value={mockQuestion}
                  onChange={(e) => setMockQuestion(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {[
                    ...PLACEMENT_PREP_BANK.hrQuestions.map((h) => h.question),
                    ...PLACEMENT_PREP_BANK.technicalQuestions.map((t) => t.question),
                  ].map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Your Practice Answer</label>
                <textarea
                  rows={5}
                  value={mockAnswer}
                  onChange={(e) => setMockAnswer(e.target.value)}
                  placeholder="Write how you would answer this in an interview (aim for STAR structure or clear technical trade-offs)..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>
            </div>

            {mockError && <div className="text-xs text-red-700">{mockError}</div>}

            <button
              type="submit"
              disabled={mockLoading || !mockAnswer.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
            >
              {mockLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Evaluate Answer & Get Follow-Up
            </button>

            {mockFeedback && (
              <div className="border-t border-slate-200 pt-4">
                <MarkdownView content={mockFeedback} />
              </div>
            )}
          </form>
        </div>
      )}

      {tab === 'aptitude-gd' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Aptitude Preparation</h2>
            <div className="divide-y divide-slate-200">
              {PLACEMENT_PREP_BANK.aptitudeTopics.map((ap) => (
                <div key={ap.topic} className="py-3 first:pt-0 last:pb-0 text-xs space-y-1">
                  <div className="font-semibold text-slate-900">{ap.topic}</div>
                  <div className="text-slate-600">{ap.focus}</div>
                  <div className="text-blue-800">Target: {ap.practiceGoal}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Group Discussion (GD) Practice Topics</h2>
            <ul className="space-y-2.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
              {PLACEMENT_PREP_BANK.gdTopics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
            <p className="text-[11px] text-slate-500 border-t border-slate-200 pt-3">
              Tip: Structure points using PESTEL (Political, Economic, Social, Technological, Environmental, Legal) and summarize calmly.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Company & Job Prep Portals</h2>
            <div className="divide-y divide-slate-200">
              {PLACEMENT_PREP_BANK.companyResources.map((res) => (
                <div key={res.name} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{res.name}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{res.focus}</div>
                  </div>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline shrink-0"
                  >
                    Open <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
