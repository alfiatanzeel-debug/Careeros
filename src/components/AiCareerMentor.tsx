import React, { useState } from 'react';
import { Bot, ClipboardList, Loader2, MessageSquare, Send } from 'lucide-react';
import { StudentWorkspaceState } from '../types';
import { MarkdownView } from './MarkdownView';

interface AiCareerMentorProps {
  workspace: StudentWorkspaceState;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

interface StructuredRecommendation {
  summary: string;
  academicStreams?: Array<{ name: string; whyItFits: string }>;
  recommendedCourses?: Array<{ title: string; platformOrDegree: string; whyItFits: string }>;
  careerOptions?: Array<{ role: string; sector: string; whyItFits: string; nextStep: string }>;
  skillRoadmap?: Array<{ phase: string; skills: string[]; practiceAction: string }>;
  entranceExams?: Array<{ exam: string; purpose: string; relevance: string }>;
  internshipsAndWorkshops?: Array<{ title: string; category: string; whyItFits: string }>;
  higherEducationPaths?: Array<{ pathway: string; description: string }>;
}

export const AiCareerMentor: React.FC<AiCareerMentorProps> = ({ workspace }) => {
  const [activeTab, setActiveTab] = useState<'mentor' | 'advisor'>('mentor');

  // Conversational Mentor state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: `Hello ${workspace.profile.name.split(' ')[0]}! I am your **CareerOS AI Mentor**.\n\nI can see you are currently in **${workspace.profile.classOrYear} (${workspace.profile.educationLevel})** studying **${workspace.profile.degreeOrStream}**, with interests in **${workspace.profile.interests.join(', ') || 'exploring pathways'}**.\n\nAsk me anything about what to study next, internships, projects, entrance exams, or career trade-offs.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // 8-Question Structured AI Career Advisor state
  const [answers, setAnswers] = useState({
    educationLevel: workspace.profile.educationLevel || 'Undergraduate (UG)',
    classOrYear: workspace.profile.classOrYear || '2nd Year',
    degreeBranch: workspace.profile.degreeOrStream || 'B.Tech Computer Science',
    enjoyedSubjects: workspace.profile.enjoyedSubjects.join(', ') || 'Mathematics, Programming',
    interests: workspace.profile.interests.join(', ') || 'Artificial Intelligence, Problem Solving',
    currentSkills: workspace.profile.skills.join(', ') || 'Python, C, Git',
    careerFields: 'Software Development, AI & Machine Learning, Data Science',
    preference: workspace.profile.primaryGoal || 'Employment & Industry Internships',
  });
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<StructuredRecommendation | null>(null);

  const sendMentorMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || chatLoading) return;

    const updatedHistory: ChatMessage[] = [...messages, { role: 'user', text: query }];
    setMessages(updatedHistory);
    if (!textOverride) setInput('');
    setChatLoading(true);
    setChatError(null);

    try {
      const res = await fetch('/api/ai/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages,
          profile: workspace.profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'CareerOS AI Mentor could not generate a response.');
      }
      setMessages([...updatedHistory, { role: 'model', text: data.reply }]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI Mentor.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleRunAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdvisorLoading(true);
    setAdvisorError(null);
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate career assessment.');
      }
      setRecommendation(data.recommendation);
    } catch (err) {
      setAdvisorError(err instanceof Error ? err.message : 'Assessment request failed.');
    } finally {
      setAdvisorLoading(false);
    }
  };

  const starterQuestions = [
    'Based on my current year and skills, what should I focus on over the next 90 days?',
    'Compare preparing for GATE/M.Tech vs targeting industry software internships right now.',
    'What beginner open-source projects or hackathons fit my background?',
    'I am finishing Class 10 and like Math and Biology—how do I decide between MPC and BiPC?',
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">CareerOS AI Mentor & Advisor</h1>
          <p className="text-sm text-slate-600 mt-1">
            Interactive guidance tailored to your education stage, subjects, skills, and goals—without guarantees or guesswork.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setActiveTab('mentor')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'mentor' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            AI Mentor Chat
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('advisor')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'advisor' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            8-Point Career Assessment
          </button>
        </div>
      </header>

      {activeTab === 'mentor' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[540px]">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-blue-900" />
                <span className="text-sm font-semibold text-slate-900">Mentorship Session</span>
              </div>
              <span className="text-xs text-slate-500">
                Context: {workspace.profile.classOrYear} · {workspace.profile.degreeOrStream}
              </span>
            </div>

            <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[480px]">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-blue-900 text-white text-sm'
                        : 'bg-slate-50 border border-slate-200 text-slate-800'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <MarkdownView content={msg.text} />
                    )}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 p-3 bg-slate-50 border border-slate-200 rounded-xl w-fit">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-800" />
                  Analyzing your profile and preparing tailored guidance...
                </div>
              )}

              {chatError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {chatError}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMentorMessage();
              }}
              className="p-4 border-t border-slate-200 flex gap-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about streams, UG degrees, internships, hackathons, or skill gaps..."
                className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
              <button
                type="submit"
                disabled={chatLoading || !input.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                Ask
              </button>
            </form>
          </section>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900">Suggested Questions</h2>
              <div className="space-y-2">
                {starterQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMentorMessage(q)}
                    className="w-full text-left p-3 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer leading-relaxed"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <h3 className="text-xs font-semibold text-slate-900">Guidance Principles</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                CareerOS AI Mentor explains trade-offs and suggests actionable steps based on your profile. Final academic and career choices always remain yours, and outcomes depend on consistent effort.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 8-Question Structured Assessment Form */}
          <form onSubmit={handleRunAssessment} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">Personalized Career Assessment (8 Questions)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Answer honestly to receive tailored streams, courses, career paths, exams, and opportunities with clear explanations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  1. What is your current education level?
                </label>
                <select
                  value={answers.educationLevel}
                  onChange={(e) => setAnswers({ ...answers, educationLevel: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11 & 12">Class 11 & 12 (Intermediate)</option>
                  <option value="Polytechnic / Diploma">Polytechnic / Diploma</option>
                  <option value="Undergraduate (UG)">Undergraduate (UG)</option>
                  <option value="Postgraduate (PG)">Postgraduate (PG)</option>
                  <option value="PhD & Research">PhD & Research</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  2. Which class or UG/PG year are you studying?
                </label>
                <input
                  type="text"
                  value={answers.classOrYear}
                  onChange={(e) => setAnswers({ ...answers, classOrYear: e.target.value })}
                  placeholder="e.g., Class 10, Class 12, 2nd Year UG"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  3. What is your degree and branch / stream?
                </label>
                <input
                  type="text"
                  value={answers.degreeBranch}
                  onChange={(e) => setAnswers({ ...answers, degreeBranch: e.target.value })}
                  placeholder="e.g., B.Tech CSE, MPC, BiPC, B.Com, BA Psychology"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  4. Which subjects do you enjoy?
                </label>
                <input
                  type="text"
                  value={answers.enjoyedSubjects}
                  onChange={(e) => setAnswers({ ...answers, enjoyedSubjects: e.target.value })}
                  placeholder="e.g., Mathematics, Biology, Economics, Computer Science"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  5. What are your interests?
                </label>
                <input
                  type="text"
                  value={answers.interests}
                  onChange={(e) => setAnswers({ ...answers, interests: e.target.value })}
                  placeholder="e.g., Building apps, AI, medical research, finance, public policy"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  6. What skills do you currently have?
                </label>
                <input
                  type="text"
                  value={answers.currentSkills}
                  onChange={(e) => setAnswers({ ...answers, currentSkills: e.target.value })}
                  placeholder="e.g., Python, Excel, Public Speaking, Writing, SQL"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  7. What career fields interest you?
                </label>
                <input
                  type="text"
                  value={answers.careerFields}
                  onChange={(e) => setAnswers({ ...answers, careerFields: e.target.value })}
                  placeholder="e.g., Software, AI/ML, Healthcare, Civil Services, Design"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  8. Do you prefer employment, research, entrepreneurship, or higher education?
                </label>
                <select
                  value={answers.preference}
                  onChange={(e) => setAnswers({ ...answers, preference: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Employment & Industry Internships">Employment & Industry Internships</option>
                  <option value="Higher Education (M.Tech / MBA / MS / MD)">Higher Education</option>
                  <option value="Scientific or Academic Research (PhD)">Research</option>
                  <option value="Entrepreneurship & Startups">Entrepreneurship</option>
                  <option value="Balanced: Employment + Higher Education options">Balanced (Open to multiple)</option>
                </select>
              </div>
            </div>

            {advisorError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">{advisorError}</div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-slate-500">
                Recommendations are advisory explanations—verify official exam and admission rules before deciding.
              </p>
              <button
                type="submit"
                disabled={advisorLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
              >
                {advisorLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {advisorLoading ? 'Generating Recommendations...' : 'Generate Personalized Plan'}
              </button>
            </div>
          </form>

          {/* Structured Recommendations Output */}
          {recommendation && (
            <div className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                <div className="text-xs font-semibold text-blue-800">Profile Synthesis</div>
                <p className="text-sm text-slate-800 leading-relaxed">{recommendation.summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {recommendation.academicStreams && recommendation.academicStreams.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Suitable Academic Streams & Pathways</h3>
                    <div className="divide-y divide-slate-200">
                      {recommendation.academicStreams.map((st, i) => (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="text-sm font-medium text-slate-900">{st.name}</div>
                          <p className="text-xs text-slate-600 mt-1">{st.whyItFits}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendation.recommendedCourses && recommendation.recommendedCourses.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Recommended Courses & Degrees</h3>
                    <div className="divide-y divide-slate-200">
                      {recommendation.recommendedCourses.map((c, i) => (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="text-sm font-medium text-slate-900">{c.title}</div>
                          <div className="text-[11px] text-slate-500">{c.platformOrDegree}</div>
                          <p className="text-xs text-slate-600 mt-1">{c.whyItFits}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendation.careerOptions && recommendation.careerOptions.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Matched Career Options</h3>
                    <div className="divide-y divide-slate-200">
                      {recommendation.careerOptions.map((c, i) => (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                          <div className="text-sm font-medium text-slate-900">
                            {c.role} <span className="text-xs font-normal text-slate-500">· {c.sector}</span>
                          </div>
                          <p className="text-xs text-slate-600">{c.whyItFits}</p>
                          <p className="text-xs text-blue-800">Next step: {c.nextStep}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendation.skillRoadmap && recommendation.skillRoadmap.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Skill Development Roadmap</h3>
                    <div className="divide-y divide-slate-200">
                      {recommendation.skillRoadmap.map((s, i) => (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                          <div className="text-sm font-medium text-slate-900">{s.phase}</div>
                          <div className="text-xs text-slate-700">{s.skills.join(' · ')}</div>
                          <p className="text-xs text-slate-500">{s.practiceAction}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendation.entranceExams && recommendation.entranceExams.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Relevant Entrance Examinations</h3>
                    <div className="divide-y divide-slate-200">
                      {recommendation.entranceExams.map((ex, i) => (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="text-sm font-medium text-slate-900">{ex.exam}</div>
                          <div className="text-xs text-slate-600 mt-0.5">{ex.purpose}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{ex.relevance}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendation.internshipsAndWorkshops && recommendation.internshipsAndWorkshops.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Suggested Internships, Hackathons & Workshops</h3>
                    <div className="divide-y divide-slate-200">
                      {recommendation.internshipsAndWorkshops.map((op, i) => (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="text-sm font-medium text-slate-900">
                            {op.title} <span className="text-xs font-normal text-slate-500">· {op.category}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{op.whyItFits}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {recommendation.higherEducationPaths && recommendation.higherEducationPaths.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">Higher Education Opportunities</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendation.higherEducationPaths.map((he, i) => (
                      <div key={i} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="text-sm font-medium text-slate-900">{he.pathway}</div>
                        <p className="text-xs text-slate-600 mt-1">{he.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
