import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

const FAQS = [
  {
    q: 'How does CareerOS personalize my roadmap and recommendations?',
    a: 'CareerOS reads your saved education stage (Class 10, Class 11–12, UG Year 1–4, PG, or PhD), subjects, skills, and goals from your Student Workspace to tailor your roadmap view and AI Mentor context.',
  },
  {
    q: 'Are deadlines and internship listings on CareerOS real?',
    a: 'Every curated entry in the UG Opportunities Hub links to genuine official portals (such as sih.gov.in, swayam.gov.in, internship.aicte-india.org, scholarships.gov.in, and summerofcode.withgoogle.com) with its last-verified date. The Live Web Opportunity Finder uses Google Search grounding to retrieve current cycles and official links.',
  },
  {
    q: 'Does the AI Career Advisor guarantee admissions or job placements?',
    a: 'No. CareerOS provides transparent trade-offs, explanations, and structured next steps to support your decision-making. Final academic and career choices always remain yours.',
  },
  {
    q: 'How is my student profile data handled?',
    a: 'Only the academic profile, roadmap checkboxes, bookmarks, and applications you enter are stored in your workspace so your progress persists across sessions.',
  },
];

export const AboutSupportView: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Guidance',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit feedback.');
      setStatusMsg({ type: 'ok', text: 'Thank you. Your feedback has been recorded for the CareerOS team.' });
      setForm({ name: '', email: '', topic: 'General Guidance', message: '' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">About, Support & Guidance</h1>
        <p className="text-sm text-slate-600 mt-1">
          Our mission, how CareerOS guides students from Class 10 to PhD, FAQs, feedback, and privacy commitments.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-semibold text-slate-900">Mission & Vision</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            No student in India should feel lost about what to study after Class 10, which entrance exams fit their strengths, or how to turn college years into meaningful skills, research, and employment.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-semibold text-slate-900">How CareerOS Works</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            1) Set your academic stage in Student Workspace. 2) Follow and customize your stage roadmap. 3) Discover verified opportunities & run Live Web Searches. 4) Consult the AI Mentor for personalized clarity.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-semibold text-slate-900">Terms & Privacy-by-Design</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            CareerOS never sells student data, never fabricates deadlines or placements, and clearly labels official source portals and verification dates across every listing.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* FAQ */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900 pb-2 border-b border-slate-200">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-900 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact & Feedback */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Student Support & Feedback</h2>
            <p className="text-xs text-slate-500 mt-0.5">Report an outdated portal link, suggest a degree track, or ask for support.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-medium text-slate-700 mb-1">Topic</label>
            <select
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
            >
              <option value="General Guidance">General Guidance</option>
              <option value="Suggest Official Opportunity / Portal">Suggest Official Opportunity / Portal</option>
              <option value="Report Outdated Link">Report Outdated Link</option>
              <option value="Platform Feedback">Platform Feedback</option>
            </select>
          </div>

          <div className="text-xs">
            <label className="block font-medium text-slate-700 mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share how we can help..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded-lg text-xs border ${
                statusMsg.type === 'ok'
                  ? 'bg-green-50 border-green-200 text-green-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Submit Feedback
          </button>
        </form>
      </div>
    </div>
  );
};
