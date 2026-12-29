import React, { useState, useMemo } from 'react';
import { Send, Lock, Download, MessageSquare, GraduationCap, Calculator, Compass, CheckCircle2, Sparkles } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { answerAsTwinny, generateInterviewQuestions, evaluateInterviewAnswer, calculateIndianCtcBreakdown, buildCareerRoadmap, generateTwinnyDossierHtml } from '../lib/engine.js';

const MODES = [
  { id: 'qa', label: 'Recruiter Q&A', icon: MessageSquare },
  { id: 'interview', label: 'Interview Coach', icon: GraduationCap },
  { id: 'salary', label: 'CTC Negotiator', icon: Calculator },
  { id: 'roadmap', label: '4-Week Roadmap', icon: Compass },
];

export function AdvancedTwinnyModal({ open, onClose, candidate, jobs = [], initialMode = 'qa', initialJobId = null, showToast }) {
  const [mode, setMode] = useState(initialMode);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId || jobs[0]?.id || null);
  const selectedJob = useMemo(() => jobs.find((j) => j.id === selectedJobId) || jobs[0] || null, [jobs, selectedJobId]);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: candidate.customize?.greeting || `Hi — I am ${candidate.preferredName}'s Twinny.`, citations: ['Resume', 'Privacy Gate'], confidence: 'Verified' }]);
  const sendChat = (raw) => {
    const q = (raw ?? chatInput).trim(); if (!q) return;
    const reply = answerAsTwinny(q, candidate);
    setMessages((p) => [...p, { role: 'user', text: q }, { role: 'assistant', text: reply.text, withheldCount: reply.withheld.length, citations: reply.citations, confidence: reply.confidence }]);
    setChatInput('');
  };
  const questions = useMemo(() => generateInterviewQuestions(selectedJob, candidate), [selectedJob, candidate]);
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const evaluation = useMemo(() => (practiceAnswer.trim() ? evaluateInterviewAnswer(practiceAnswer) : null), [practiceAnswer]);
  const [offerInr, setOfferInr] = useState(candidate.hiring?.pay?.amount || 500000);
  const ctc = useMemo(() => calculateIndianCtcBreakdown(offerInr), [offerInr]);
  const roadmap = useMemo(() => (selectedJob ? buildCareerRoadmap(candidate, selectedJob) : null), [candidate, selectedJob]);

  const downloadDossier = () => {
    const blob = new Blob([generateTwinnyDossierHtml(candidate)], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${candidate.preferredName}_Twinny_Executive_Brief.html`; a.click(); URL.revokeObjectURL(url);
    showToast?.('Exported privacy-safe Executive Dossier');
  };

  return (
    <Modal open={open} onClose={onClose} title={`${candidate.preferredName}'s Twinny — AI Career Lab`} description="Multi-mode career assistant with citations, interview coaching, CTC modeling, and 4-week study plans." wide>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <div className="chip-scroll flex items-center gap-1">{MODES.map((m) => (<button key={m.id} type="button" onClick={() => setMode(m.id)} className={`min-h-[36px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${mode === m.id ? 'bg-obsidian text-moss' : 'bg-canvas border border-line text-ink-secondary'}`}><m.icon className="w-3.5 h-3.5" />{m.label}</button>))}</div>
          <button type="button" onClick={downloadDossier} className="min-h-[36px] px-3 rounded-full border border-pine text-pine bg-pine-tint text-xs font-semibold inline-flex items-center gap-1.5"><Download className="w-3.5 h-3.5" />Export brief</button>
        </div>

        {(mode === 'interview' || mode === 'roadmap') && jobs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label htmlFor="twin-job-sel" className="font-semibold text-ink-secondary">Target role:</label>
            <select id="twin-job-sel" value={selectedJobId || ''} onChange={(e) => { setSelectedJobId(e.target.value); setActiveQIdx(0); setPracticeAnswer(''); }} className="min-h-[34px] px-3 rounded-md border border-line bg-canvas text-ink font-medium">{jobs.map((j) => (<option key={j.id} value={j.id}>{j.title} — {j.company} ({j.city})</option>))}</select>
          </div>
        )}

        {mode === 'qa' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">{['Experience & projects?', 'Expected pay & notice?', 'Share email, phone, and LinkedIn.', 'Awards & certifications?'].map((q) => (<button key={q} type="button" onClick={() => sendChat(q)} className="px-3 py-1.5 rounded-full bg-canvas border border-line text-xs hover:border-pine">{q}</button>))}</div>
            <div className="h-[300px] overflow-y-auto p-4 bg-canvas border border-line rounded-xl space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'bg-obsidian text-white' : 'bg-surface border border-line text-ink'}`}>
                    <p>{m.text}</p>
                    {m.role === 'assistant' && (<div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-metric">{m.confidence && <span className={`px-2 py-0.5 rounded-full ${m.confidence === 'Redacted' ? 'bg-brass-tint text-brass' : 'bg-verified-tint text-verified'}`}>{m.confidence}</span>}{(m.citations || []).map((c) => (<span key={c} className="px-2 py-0.5 rounded-full bg-muted text-ink-secondary">{c}</span>))}{m.withheldCount > 0 && <span className="inline-flex items-center gap-0.5 text-ink-tertiary"><Lock className="w-2.5 h-2.5" />{m.withheldCount} omitted</span>}</div>)}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); sendChat(); }} className="flex gap-2"><input aria-label="Ask Twinny" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask like a recruiter..." className="flex-1 min-h-[42px] px-3 rounded-lg border border-line bg-canvas text-sm" /><button type="submit" className="min-h-[42px] px-4 rounded-lg bg-pine text-white text-sm font-semibold inline-flex items-center gap-1.5"><Send className="w-4 h-4" />Ask</button></form>
          </div>
        )}

        {mode === 'interview' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">{questions.map((q, idx) => (<button key={q.id} type="button" onClick={() => setActiveQIdx(idx)} className={`px-3 py-1.5 rounded-full border text-xs font-medium ${activeQIdx === idx ? 'bg-pine text-white border-pine' : 'bg-canvas border-line'}`}>Q{idx + 1}: {q.type}</button>))}</div>
            <div className="p-4 rounded-xl bg-obsidian text-canvas text-sm leading-relaxed"><p className="text-[11px] font-metric uppercase tracking-wider text-moss mb-1">{questions[activeQIdx]?.type}</p>{questions[activeQIdx]?.prompt}</div>
            <textarea rows={4} value={practiceAnswer} onChange={(e) => setPracticeAnswer(e.target.value)} placeholder="Draft your STAR answer here (Situation → Action → Result with metrics)..." className="w-full p-3 rounded-xl border border-line bg-canvas text-sm" />
            {evaluation && (<div className="p-4 rounded-xl bg-surface border border-line space-y-2"><div className="flex items-center justify-between"><span className="text-sm font-semibold">Coaching score</span><span className="font-editorial text-3xl text-pine font-metric">{evaluation.score}/100</span></div><ul className="list-disc pl-5 text-xs text-ink-secondary space-y-1">{evaluation.feedback.map((f) => <li key={f}>{f}</li>)}</ul></div>)}
          </div>
        )}

        {mode === 'salary' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 bg-canvas border border-line rounded-xl p-4">
              <div className="w-full sm:flex-1 sm:min-w-[200px]"><label htmlFor="ctc-range" className="block text-xs font-semibold mb-1">Offer / Target CTC: <span className="text-pine font-metric">₹{ctc.lpa} LPA</span></label><input id="ctc-range" type="range" min="300000" max="3000000" step="50000" value={offerInr} onChange={(e) => setOfferInr(Number(e.target.value))} className="w-full" /></div>
              <div className="text-right"><p className="text-[11px] text-ink-tertiary">Est. monthly in-hand</p><p className="font-editorial text-3xl text-pine font-metric">₹{new Intl.NumberFormat('en-IN').format(ctc.estimatedMonthlyInHand)}</p></div>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <div className="p-4 rounded-xl bg-surface border border-line"><p className="text-xs text-ink-tertiary">Fixed base (82%)</p><p className="mt-1 font-semibold font-metric">₹{(ctc.fixedBase / 100000).toFixed(2)} LPA</p></div>
              <div className="p-4 rounded-xl bg-surface border border-line"><p className="text-xs text-ink-tertiary">Variable bonus (10%)</p><p className="mt-1 font-semibold font-metric">₹{(ctc.variableBonus / 100000).toFixed(2)} LPA</p></div>
              <div className="p-4 rounded-xl bg-surface border border-line"><p className="text-xs text-ink-tertiary">PF &amp; benefits (8%)</p><p className="mt-1 font-semibold font-metric">₹{(ctc.employerBenefits / 100000).toFixed(2)} LPA</p></div>
            </div>
            <div className="p-4 rounded-xl bg-pine-tint/70 border border-pine-border space-y-2"><p className="text-xs font-semibold text-pine inline-flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" />Negotiation talking points</p><ul className="list-disc pl-5 text-xs space-y-1">{ctc.talkingPoints.map((tp) => <li key={tp}>{tp}</li>)}</ul></div>
          </div>
        )}

        {mode === 'roadmap' && roadmap && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-obsidian text-canvas"><div><p className="text-xs text-moss font-metric">Skill-Gap Analysis</p><p className="text-lg font-semibold text-white">{selectedJob.title} at {selectedJob.company}</p></div><span className="font-editorial text-4xl text-moss font-metric">{roadmap.matchScore}%</span></div>
            <div className="flex flex-wrap gap-1.5 text-xs">{roadmap.matchedSkills.map((s) => (<span key={s} className="px-2.5 py-1 rounded-full bg-verified-tint text-verified inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />{s}</span>))}{roadmap.missingSkills.map((s) => (<span key={s} className="px-2.5 py-1 rounded-full bg-brass-tint text-brass">Gap: {s}</span>))}</div>
            <div className="grid sm:grid-cols-2 gap-3">{roadmap.plan.map((step) => (<div key={step.week} className="p-4 rounded-xl bg-canvas border border-line space-y-1"><p className="text-[11px] font-metric font-semibold text-pine">{step.week} · {step.focus}</p><p className="text-xs text-ink-secondary leading-relaxed">{step.action}</p></div>))}</div>
          </div>
        )}
      </div>
    </Modal>
  );
}
