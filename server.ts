import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'careeros-store.json');

interface StudentProfile {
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

interface ApplicationEntry {
  id: string;
  title: string;
  organization: string;
  type: string;
  status: 'Planning' | 'Applied' | 'Shortlisted' | 'Completed';
  deadline: string;
  notes: string;
  updatedAt: string;
}

interface CertificationEntry {
  id: string;
  title: string;
  provider: string;
  completedDate: string;
  credentialUrl: string;
}

interface PortfolioProject {
  id: string;
  title: string;
  summary: string;
  techStack: string[];
  repoUrl: string;
  status: 'In Progress' | 'Completed';
}

interface CustomRoadmapTask {
  id: string;
  stageKey: string;
  title: string;
  category: string;
  completed: boolean;
}

interface ResumeData {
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

interface StudentWorkspaceState {
  profile: StudentProfile;
  completedRoadmapIds: string[];
  customRoadmapTasks: CustomRoadmapTask[];
  bookmarkedOpportunityIds: string[];
  bookmarkedCareerIds: string[];
  applications: ApplicationEntry[];
  skillLevels: Record<string, 'Not Started' | 'Learning' | 'Practising' | 'Proficient'>;
  certifications: CertificationEntry[];
  portfolioProjects: PortfolioProject[];
  resume: ResumeData;
  updatedAt: string;
}

interface FeedbackSubmission {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

interface StoreDatabase {
  students: Record<string, StudentWorkspaceState>;
  feedback: FeedbackSubmission[];
}

function createDefaultWorkspace(studentId: string): StudentWorkspaceState {
  return {
    profile: {
      id: studentId,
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
    completedRoadmapIds: [
      'ug-y1-1',
      'ug-y1-2',
      'ug-y1-7',
      'ug-y1-8',
    ],
    customRoadmapTasks: [],
    bookmarkedOpportunityIds: ['opp-sih', 'opp-nptel-ml', 'opp-nsp'],
    bookmarkedCareerIds: ['software-dev', 'ai-ml'],
    applications: [
      {
        id: 'app-1',
        title: 'Smart India Hackathon — Team Registration',
        organization: 'Ministry of Education Innovation Cell',
        type: 'Hackathon',
        status: 'Planning',
        deadline: 'Check annual portal cycle (Aug–Sep)',
        notes: 'Form 6-member team with 1 UI/UX designer and 2 backend peers.',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'app-2',
        title: 'NPTEL Python for Data Science',
        organization: 'IIT Madras / SWAYAM',
        type: 'Certification',
        status: 'Applied',
        deadline: 'Jan / Jul semester cycle',
        notes: 'Complete weekly assignments for proctored exam eligibility.',
        updatedAt: new Date().toISOString(),
      },
    ],
    skillLevels: {
      'Python': 'Practising',
      'C': 'Proficient',
      'HTML, CSS & JavaScript': 'Learning',
      'Git & GitHub': 'Practising',
      'Data Structures & Algorithms': 'Learning',
      'Communication': 'Practising',
    },
    certifications: [
      {
        id: 'cert-1',
        title: 'Programming in Python',
        provider: 'NPTEL / SWAYAM',
        completedDate: '2026-04',
        credentialUrl: 'https://nptel.ac.in',
      },
    ],
    portfolioProjects: [
      {
        id: 'proj-1',
        title: 'Campus Study Resource Tracker',
        summary: 'Organized semester notes and previous year question papers with subject tags.',
        techStack: ['React', 'TypeScript', 'Tailwind CSS'],
        repoUrl: 'https://github.com',
        status: 'Completed',
      },
    ],
    resume: {
      fullName: 'Aarav Sharma',
      headline: '2nd Year B.Tech CSE Student | Python, DSA & Full-Stack Builder',
      email: 'aarav.student@example.edu',
      phone: '+91 98765 43210',
      location: 'Hyderabad, India',
      linkedin: 'linkedin.com/in/aarav-sharma-dev',
      github: 'github.com/aarav-sharma-dev',
      summary:
        'Second-year Computer Science undergraduate passionate about building reliable web applications and applying machine learning to solve student and civic problems.',
      education: 'B.Tech in Computer Science & Engineering (2025–2029) · CGPA: 8.6/10',
      skillsText: 'Python, C, JavaScript, TypeScript, React, SQL, Git & GitHub, Data Structures',
      projectsText:
        'Campus Study Resource Tracker — Built a searchable repository of semester notes and PYQs used by 120+ classmates.',
      experienceText:
        'Technical Club Member — Organized introductory Python and Git workshops for 60 first-year students.',
    },
    updatedAt: new Date().toISOString(),
  };
}

function readDb(): StoreDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial: StoreDatabase = {
        students: {
          'default-student': createDefaultWorkspace('default-student'),
        },
        feedback: [],
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoreDatabase;
    if (!parsed.students) parsed.students = {};
    if (!parsed.feedback) parsed.feedback = [];
    return parsed;
  } catch {
    return {
      students: {
        'default-student': createDefaultWorkspace('default-student'),
      },
      feedback: [],
    };
  }
}

function writeDb(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err || 'AI request failed.');
  try {
    const parsed = JSON.parse(raw) as { error?: { code?: number; message?: string; status?: string } };
    if (parsed?.error) {
      const code = parsed.error.code || 500;
      if (code === 429 || parsed.error.status === 'RESOURCE_EXHAUSTED') {
        return {
          status: 429,
          message: 'AI quota or rate limit reached for the attached API key. Check quota or billing in Settings > Secrets, or try again shortly.',
        };
      }
      if (code === 503 || parsed.error.status === 'UNAVAILABLE') {
        return {
          status: 503,
          message: 'The AI model is experiencing temporary high demand. Please retry in a few moments.',
        };
      }
      if (code === 400 || code === 403) {
        return {
          status: code,
          message: parsed.error.message || 'Check your GEMINI_API_KEY in Settings > Secrets.',
        };
      }
      return { status: code >= 400 && code < 600 ? code : 500, message: parsed.error.message || raw };
    }
  } catch {
    // not JSON
  }
  return { status: 500, message: raw };
}

async function withGeminiRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : '';
      const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 700 * attempt));
    }
  }
  throw lastError;
}

function getStudentId(req: express.Request): string {
  const raw = req.header('x-student-id') || (typeof req.query.studentId === 'string' ? req.query.studentId : '');
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || 'default-student';
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/student', (req, res) => {
    const studentId = getStudentId(req);
    const db = readDb();
    if (!db.students[studentId]) {
      db.students[studentId] = createDefaultWorkspace(studentId);
      writeDb(db);
    }
    res.json(db.students[studentId]);
  });

  app.put('/api/student/state', (req, res) => {
    const studentId = getStudentId(req);
    const body = req.body as Partial<StudentWorkspaceState>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid workspace payload.' });
      return;
    }
    const db = readDb();
    const existing = db.students[studentId] || createDefaultWorkspace(studentId);
    const updated: StudentWorkspaceState = {
      ...existing,
      ...body,
      profile: body.profile ? { ...existing.profile, ...body.profile, id: studentId } : existing.profile,
      resume: body.resume ? { ...existing.resume, ...body.resume } : existing.resume,
      updatedAt: new Date().toISOString(),
    };
    db.students[studentId] = updated;
    writeDb(db);
    res.json(updated);
  });

  app.post('/api/feedback', (req, res) => {
    const { name, email, topic, message } = req.body as {
      name?: string;
      email?: string;
      topic?: string;
      message?: string;
    };
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    const db = readDb();
    const entry: FeedbackSubmission = {
      id: `fb-${Date.now()}`,
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 160),
      topic: (topic || 'General Guidance').trim().slice(0, 80),
      message: message.trim().slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    db.feedback.unshift(entry);
    writeDb(db);
    res.status(201).json({ ok: true, id: entry.id, createdAt: entry.createdAt });
  });

  // 1. CareerOS AI Mentor — Conversational Guidance
  app.post('/api/ai/mentor', async (req, res) => {
    try {
      const { message, history, profile } = req.body as {
        message?: string;
        history?: Array<{ role: 'user' | 'model'; text: string }>;
        profile?: Partial<StudentProfile>;
      };

      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please enter a question for the CareerOS AI Mentor.' });
        return;
      }

      const ai = getAiClient();

      const profileSummary = profile
        ? `Student Context:
- Education Level: ${profile.educationLevel || 'Not specified'}
- Class / Year: ${profile.classOrYear || 'Not specified'}
- Degree / Stream / Branch: ${profile.degreeOrStream || 'Not specified'}
- Enjoyed Subjects: ${(profile.enjoyedSubjects || []).join(', ') || 'Not specified'}
- Interests: ${(profile.interests || []).join(', ') || 'Not specified'}
- Current Skills: ${(profile.skills || []).join(', ') || 'Not specified'}
- Primary Goal: ${profile.primaryGoal || 'Not specified'}`
        : 'No student profile context provided yet.';

      const systemInstruction = `You are CareerOS AI Mentor, an accurate, encouraging, and structured academic and career advisor for students in India (from Class 10 through Class 11-12, Undergraduate degrees like B.Tech/B.Sc/B.Com/BBA/BCA/BA/MBBS, Postgraduate M.Tech/MBA/M.Sc/MCA, and PhD/Research).

Rules:
1. Tailor every recommendation directly to the student's current education level, subjects, skills, and stated goal.
2. Clearly explain *why* each stream, course, skill, exam, or opportunity fits their profile.
3. Never guarantee placements, salaries, exam ranks, or admission outcomes, and never make decisions on the student's behalf—present clear options and trade-offs.
4. Never fabricate active internship deadlines, stipend amounts, or fake registration URLs. Only cite well-known official portals (such as nptel.ac.in, swayam.gov.in, sih.gov.in, scholarships.gov.in, summerofcode.withgoogle.com, jeemain.nta.nic.in, neet.nta.nic.in) and advise checking the official site for current-cycle dates.
5. Keep formatting crisp and scannable using short headings, bullet points, and concrete next steps for this week/month.

${profileSummary}`;

      const contents = [
        ...(Array.isArray(history)
          ? history.slice(-10).map((turn) => ({
              role: turn.role === 'model' ? 'model' : 'user',
              parts: [{ text: String(turn.text || '').slice(0, 4000) }],
            }))
          : []),
        {
          role: 'user',
          parts: [{ text: message.trim().slice(0, 4000) }],
        },
      ];

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction,
          },
        })
      );

      const reply = response.text;
      if (!reply) {
        res.status(502).json({ error: 'The AI Mentor returned an empty response. Please try again.' });
        return;
      }

      res.json({
        reply,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. AI Career Advisor — Structured 8-Question Assessment
  app.post('/api/ai/recommend', async (req, res) => {
    try {
      const answers = req.body as {
        educationLevel?: string;
        classOrYear?: string;
        degreeBranch?: string;
        enjoyedSubjects?: string;
        interests?: string;
        currentSkills?: string;
        careerFields?: string;
        preference?: string;
      };

      if (!answers || !answers.educationLevel) {
        res.status(400).json({ error: 'Please complete the assessment questions first.' });
        return;
      }

      const ai = getAiClient();

      const prompt = `Analyze this student's 8-point profile and produce a personalized, realistic academic and career recommendation plan for India. Do not guarantee outcomes or invent fake active event deadlines. Explain clearly why each recommendation matches their responses.

1. Current education level: ${answers.educationLevel}
2. Class or UG year: ${answers.classOrYear || 'Not specified'}
3. Degree and branch / stream: ${answers.degreeBranch || 'Not specified'}
4. Subjects enjoyed: ${answers.enjoyedSubjects || 'Not specified'}
5. Interests: ${answers.interests || 'Not specified'}
6. Current skills: ${answers.currentSkills || 'Not specified'}
7. Career fields of interest: ${answers.careerFields || 'Not specified'}
8. Preference (employment, research, entrepreneurship, or higher education): ${answers.preference || 'Not specified'}`;

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
          systemInstruction:
            'You are CareerOS AI Career Advisor for Indian students. Return strictly factual, encouraging, non-deterministic guidance aligned with Indian academic pathways (CBSE/State/MPC/BiPC/CEC/MEC/HEC, JEE/NEET/CUET/CLAT/GATE/CAT, NPTEL/SWAYAM, SIH, GSoC). Never promise job or rank outcomes.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: '2-3 sentence synthesis of the student profile and guiding philosophy without guarantees.',
              },
              academicStreams: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    whyItFits: { type: Type.STRING },
                  },
                },
              },
              recommendedCourses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    platformOrDegree: { type: Type.STRING },
                    whyItFits: { type: Type.STRING },
                  },
                },
              },
              careerOptions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    sector: { type: Type.STRING },
                    whyItFits: { type: Type.STRING },
                    nextStep: { type: Type.STRING },
                  },
                },
              },
              skillRoadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phase: { type: Type.STRING },
                    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    practiceAction: { type: Type.STRING },
                  },
                },
              },
              entranceExams: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    exam: { type: Type.STRING },
                    purpose: { type: Type.STRING },
                    relevance: { type: Type.STRING },
                  },
                },
              },
              internshipsAndWorkshops: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    whyItFits: { type: Type.STRING },
                  },
                },
              },
              higherEducationPaths: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    pathway: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
        })
      );

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);
      res.json({
        recommendation: parsed,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Live Opportunity Finder — Google Search Grounded Discovery
  app.post('/api/opportunities/live-search', async (req, res) => {
    try {
      const { query, category, educationLevel } = req.body as {
        query?: string;
        category?: string;
        educationLevel?: string;
      };

      if (!query || !query.trim()) {
        res.status(400).json({ error: 'Please enter keywords to search live opportunities.' });
        return;
      }

      const ai = getAiClient();
      const searchPrompt = `Search for genuine, official student opportunities in India (or global remote open to Indian students) matching:
Query: "${query.trim()}"
Category preference: ${category || 'Any (Hackathons, Internships, Workshops, Scholarships, Courses, Research)'}
Education Level: ${educationLevel || 'Undergraduate / High School'}

List up to 6 real, verifiable opportunities or official portals found via search. For each item include:
- Title & Organizing Body
- Category & Eligibility (including UG year or Class)
- Current registration / application status (if found in search results, state exact dates; if seasonal/not currently open, state "Check official portal for current cycle dates" — NEVER invent deadlines or stipends)
- Key skills or requirements
- Direct official URL`;

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: searchPrompt,
          config: {
            tools: [{ googleSearch: {} }],
          },
        })
      );

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: Array<{ title: string; url: string }> = [];
      const seenUrls = new Set<string>();

      for (const chunk of chunks) {
        const web = (chunk as { web?: { uri?: string; title?: string } }).web;
        if (web?.uri && !seenUrls.has(web.uri)) {
          seenUrls.add(web.uri);
          sources.push({
            title: web.title || web.uri,
            url: web.uri,
          });
        }
      }

      res.json({
        summary: response.text || 'No grounded results were returned for this query.',
        sources,
        lastVerifiedAt: new Date().toISOString(),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. Placement & Resume Assistant
  app.post('/api/ai/resume-assist', async (req, res) => {
    try {
      const { mode, targetRole, content } = req.body as {
        mode?: 'resume-bullets' | 'linkedin-summary' | 'mock-interview';
        targetRole?: string;
        content?: string;
      };

      if (!content?.trim()) {
        res.status(400).json({ error: 'Please provide details or your answer to review.' });
        return;
      }

      const ai = getAiClient();
      const instructionMap: Record<string, string> = {
        'resume-bullets': `Rewrite the student's project/experience notes into 3–4 crisp, truthful, action-verb ATS resume bullet points tailored for "${targetRole || 'Software / Entry-Level Role'}". Do not invent fake metrics; where metrics are missing, show "[add measurable impact, e.g. response time / users]" as an explicit bracketed placeholder.`,
        'linkedin-summary': `Craft a clear, authentic LinkedIn Headline + 3-sentence About section for an Indian student targeting "${targetRole || 'Technology & Product Roles'}" based strictly on the facts provided.`,
        'mock-interview': `Act as a constructive technical & HR interviewer for "${targetRole || 'Entry-Level Graduate Role'}". Evaluate the student's answer on clarity, structure (STAR/problem-solving), and technical depth, give 2 concrete improvements, and ask 1 follow-up question.`,
      };

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: content.trim().slice(0, 4000),
          config: {
            systemInstruction: instructionMap[mode || 'resume-bullets'] || instructionMap['resume-bullets'],
          },
        })
      );

      res.json({
        result: response.text || '',
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Mount Vite middleware in dev or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createServerMiddleware();
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

async function createServerMiddleware() {
  const { createServer } = await import('vite');
  return createServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
