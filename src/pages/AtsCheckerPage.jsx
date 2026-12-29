import React, { useState, useMemo } from 'react';
import { Check, AlertTriangle, Sparkles } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { candidateToResumeText, runAtsAnalysis } from '../lib/engine.js';

const SAMPLE_JD = `We are hiring a Junior AI Automation Engineer in Hyderabad.\nRequirements: Python, Docker, Agentic Workflows, REST APIs, Playwright, SQL, Automated Testing, Linux.\nBonus: TensorFlow, SHAP, Streamlit, React.js, Git.`;

export function AtsCheckerPage() {
  const { candidate } = useApp();
  const [resumeText, setResumeText] = useState(() => candidateToResumeText(candidate));
  const [jdText, setJdText] = useState(SAMPLE_JD);
  const report = useMemo(() => runAtsAnalysis(resumeText, jdText), [resumeText, jdText]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
        <div><h1 className="font-editorial text-3xl sm:text-4xl">Free ATS resume checker</h1><p className="mt-1.5 text-sm text-ink-secondary">Deterministic keyword &amp; section audit running locally in your browser.</p></div>
        <button type="button" onClick={() => setResumeText(candidateToResumeText(candidate))} className="min-h-[40px] px-4 rounded-md border border-line bg-surface text-sm font-medium inline-flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-pine" />Load {candidate.preferredName}&apos;s profile</button>
      </div>
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-surface border border-line rounded-xl p-5"><label htmlFor="ats-r" className="block text-sm font-semibold mb-2">Resume text</label><textarea id="ats-r" rows={10} value={resumeText} onChange={(e) => setResumeText(e.target.value)} className="w-full p-3 rounded-md border border-line bg-canvas text-xs leading-relaxed" /></div>
          <div className="bg-surface border border-line rounded-xl p-5"><label htmlFor="ats-j" className="block text-sm font-semibold mb-2">Target job description</label><textarea id="ats-j" rows={6} value={jdText} onChange={(e) => setJdText(e.target.value)} className="w-full p-3 rounded-md border border-line bg-canvas text-xs leading-relaxed" /></div>
        </div>
        <div className="lg:col-span-5 bg-surface border border-line rounded-xl p-6 space-y-5 sticky top-24">
          <div className="flex items-end justify-between border-b border-line pb-4"><div><p className="text-xs text-ink-tertiary">ATS match score</p><p className="font-editorial text-5xl text-pine font-metric mt-1">{report.score}<span className="text-2xl text-ink-tertiary">/100</span></p></div><span className="px-2.5 py-1 rounded bg-verified-tint text-verified text-xs font-medium">{report.score >= 75 ? 'Strong fit' : 'Needs tuning'}</span></div>
          <div><h2 className="text-sm font-semibold mb-2">Sections ({report.detectedSections.length}/6)</h2><div className="flex flex-wrap gap-1.5">{report.detectedSections.map((s) => <span key={s} className="px-2 py-0.5 rounded bg-verified-tint text-verified text-xs inline-flex items-center gap-1"><Check className="w-3 h-3" />{s}</span>)}{report.missingSections.map((s) => <span key={s} className="px-2 py-0.5 rounded bg-crimson-tint text-crimson text-xs inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{s}</span>)}</div></div>
          <div><h2 className="text-sm font-semibold mb-2">Matched ({report.matchedKeywords.length})</h2><div className="flex flex-wrap gap-1.5">{report.matchedKeywords.map((k) => <span key={k} className="px-2 py-0.5 rounded border border-pine-border bg-pine-tint text-pine text-xs">{k}</span>)}</div></div>
          {report.missingKeywords.length > 0 && <div><h2 className="text-sm font-semibold mb-2">Missing ({report.missingKeywords.length})</h2><div className="flex flex-wrap gap-1.5">{report.missingKeywords.map((k) => <span key={k} className="px-2 py-0.5 rounded border border-line bg-canvas text-ink-secondary text-xs">{k}</span>)}</div></div>}
        </div>
      </div>
    </div>
  );
}
