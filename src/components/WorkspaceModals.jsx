import React, { useState } from 'react';
import { Send, Sparkles, Check, AlertTriangle, Plus, Trash2, ShieldCheck, ExternalLink, HelpCircle } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { TwinnyExplainerModal } from './TwinnyExplainerModal.jsx';
import { INDIA_CITIES, EXPERIENCE_BANDS, candidateToResumeText, runAtsAnalysis, applyResumeChatEdit } from '../lib/engine.js';

export function ResumeGptModal({ open, onClose, candidate, onSaveResume }) {
  const [draft, setDraft] = useState(() => candidateToResumeText(candidate));
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Try: "tighten summary", "add bullet about Playwright CI verification", or "list my skills".' }]);
  const send = (raw) => {
    const cmd = (raw ?? input).trim(); if (!cmd) return;
    const res = applyResumeChatEdit(draft, cmd, candidate);
    setDraft(res.updated); setMessages((p) => [...p, { role: 'user', text: cmd }, { role: 'assistant', text: res.reply }]); setInput('');
  };
  return (
    <Modal open={open} onClose={onClose} title="ResumeGPT — Chat editor" description="Edit your resume live through conversation." wide>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="flex flex-col h-[400px] bg-canvas border border-line rounded-lg overflow-hidden">
          <div className="flex-1 p-3.5 space-y-2.5 overflow-y-auto">{messages.map((m, i) => (<div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed ${m.role === 'user' ? 'bg-obsidian text-white' : 'bg-surface border border-line text-ink'}`}>{m.text}</div></div>))}</div>
          <div className="px-2.5 pt-2 flex flex-wrap gap-1.5 border-t border-line bg-surface">{['Tighten summary', 'Add bullet about Docker CI', 'List my skills'].map((q) => (<button key={q} type="button" onClick={() => send(q)} className="px-2 py-1 rounded-full bg-canvas border border-line text-[11px] hover:border-pine">{q}</button>))}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="p-2.5 flex gap-2 bg-surface"><input aria-label="Edit instruction" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask to edit your resume..." className="flex-1 min-h-[38px] px-3 rounded-md border border-line bg-canvas text-xs" /><button type="submit" className="min-h-[38px] px-3 rounded-md bg-pine text-white text-xs font-medium inline-flex items-center gap-1"><Send className="w-3.5 h-3.5" />Edit</button></form>
        </div>
        <div className="flex flex-col h-[400px] gap-2">
          <label htmlFor="rgpt-draft" className="text-xs font-semibold text-ink">Live resume draft</label>
          <textarea id="rgpt-draft" value={draft} onChange={(e) => setDraft(e.target.value)} className="flex-1 p-3 rounded-lg border border-line bg-canvas text-xs font-mono leading-relaxed" />
          <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="min-h-[38px] px-3.5 rounded-md border border-line text-xs">Close</button><button type="button" onClick={() => { onSaveResume({ title: `${candidate.preferredName} — ResumeGPT Draft`, targetRole: candidate.headline, kind: 'resume', atsScore: 90, content: draft }); onClose(); }} className="min-h-[38px] px-4 rounded-md bg-pine text-white text-xs font-semibold">Save to Resumes</button></div>
        </div>
      </div>
    </Modal>
  );
}

export function ResumeAnalysisModal({ open, onClose, candidate }) {
  const [jd, setJd] = useState('Python, Docker, Agentic Workflows, REST APIs, Playwright, SQL, TensorFlow, React.js');
  const report = runAtsAnalysis(candidateToResumeText(candidate), jd);
  return (
    <Modal open={open} onClose={onClose} title="Resume Analysis — ATS Score" description="Checks score, sections, and keyword gaps.">
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-obsidian text-canvas rounded-xl p-4"><div><p className="text-xs text-canvas/70">Estimated ATS score</p><p className="font-editorial text-4xl text-moss font-metric">{report.score}/100</p></div><span className="px-3 py-1 rounded-full bg-white/10 text-xs font-metric">{report.detectedSections.length}/6 sections parsed</span></div>
        <textarea aria-label="Target job description" rows={4} value={jd} onChange={(e) => setJd(e.target.value)} className="w-full p-3 rounded-md border border-line bg-canvas text-xs" />
        <div className="flex flex-wrap gap-1.5">{report.matchedKeywords.map((k) => (<span key={k} className="px-2 py-0.5 rounded bg-pine-tint text-pine text-xs inline-flex items-center gap-1"><Check className="w-3 h-3" />{k}</span>))}{report.missingKeywords.map((k) => (<span key={k} className="px-2 py-0.5 rounded bg-crimson-tint text-crimson text-xs inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{k}</span>))}</div>
      </div>
    </Modal>
  );
}

export function TailorWizardModal({ open, onClose, candidate, onSaveResume }) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState(`${candidate.preferredName} — Tailored AI Engineer`);
  const [targetRole, setTargetRole] = useState('Junior AI Automation Engineer');
  const [jd, setJd] = useState('Python, Docker, Agentic Workflows, REST APIs, Playwright');
  const [template, setTemplate] = useState('editorial');
  const finish = () => { onSaveResume({ title, targetRole, kind: 'resume', atsScore: Math.max(82, runAtsAnalysis(candidateToResumeText(candidate), jd).score), template }); setStep(1); onClose(); };
  return (
    <Modal open={open} onClose={() => { setStep(1); onClose(); }} title="Tailor your resume with AI" description={`Step ${step} of 3`}>
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-2">{['1. Start Resume', '2. Job Details', '3. Template'].map((lbl, i) => (<button key={lbl} type="button" onClick={() => setStep(i + 1)} className={`py-2 px-2 rounded-md text-xs font-semibold border ${step === i + 1 ? 'bg-pine text-white border-pine' : 'bg-canvas border-line text-ink-secondary'}`}>{lbl}</button>))}</div>
        {step === 1 && (<div className="space-y-3"><input aria-label="Resume title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /><input aria-label="Target role" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>)}
        {step === 2 && (<textarea aria-label="Job description" rows={5} value={jd} onChange={(e) => setJd(e.target.value)} className="w-full p-3 rounded-md border border-line bg-canvas text-sm" />)}
        {step === 3 && (<div className="grid sm:grid-cols-3 gap-3">{[{ id: 'editorial', name: 'Single-Column ATS' }, { id: 'modern', name: 'Compact Technical' }, { id: 'classic', name: 'Classic Academic' }].map((tpl) => (<button key={tpl.id} type="button" onClick={() => setTemplate(tpl.id)} className={`p-3.5 rounded-lg border text-left ${template === tpl.id ? 'border-pine bg-pine-tint' : 'border-line bg-canvas'}`}><p className="text-xs font-semibold">{tpl.name}</p></button>))}</div>)}
        <div className="flex justify-between pt-2"><button type="button" onClick={() => (step > 1 ? setStep(step - 1) : onClose())} className="min-h-[40px] px-4 rounded-md border border-line text-sm">{step > 1 ? 'Back' : 'Cancel'}</button><button type="button" onClick={() => (step < 3 ? setStep(step + 1) : finish())} className="min-h-[40px] px-5 rounded-md bg-pine text-white text-sm font-medium inline-flex items-center gap-1.5">{step < 3 ? 'Continue' : <><Sparkles className="w-4 h-4" />Generate</>}</button></div>
      </div>
    </Modal>
  );
}

export function JobPreferencesModal({ open, onClose, prefs, onSave }) {
  const [draft, setDraft] = useState(prefs);
  const toggleItem = (key, val) => setDraft((p) => ({ ...p, [key]: p[key].includes(val) ? p[key].filter((x) => x !== val) : [...p[key], val] }));
  return (
    <Modal open={open} onClose={onClose} title="Job preferences" description="Dismissible anytime via Close, Cancel, or Escape.">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">{INDIA_CITIES.map((c) => (<button key={c.slug} type="button" onClick={() => toggleItem('cities', c.slug)} className={`px-3 py-1.5 rounded-full border text-xs font-medium ${draft.cities.includes(c.slug) ? 'bg-pine text-white border-pine' : 'bg-canvas border-line text-ink-secondary'}`}>{c.name}</button>))}</div>
        <div className="flex flex-wrap gap-2">{['remote', 'hybrid', 'onsite'].map((m) => (<button key={m} type="button" onClick={() => toggleItem('workModes', m)} className={`px-3 py-1.5 rounded-full border text-xs font-medium capitalize ${draft.workModes.includes(m) ? 'bg-pine text-white border-pine' : 'bg-canvas border-line text-ink-secondary'}`}>{m}</button>))}</div>
        <div className="grid grid-cols-2 gap-3"><input aria-label="Min LPA" type="number" value={draft.minLpa} onChange={(e) => setDraft((p) => ({ ...p, minLpa: Number(e.target.value) || 0 }))} className="min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" /><select aria-label="Experience band" value={draft.experienceBand} onChange={(e) => setDraft((p) => ({ ...p, experienceBand: e.target.value }))} className="min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">{EXPERIENCE_BANDS.map((b) => (<option key={b.id} value={b.id}>{b.label}</option>))}</select></div>
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="min-h-[40px] px-4 rounded-md border border-line text-sm">Skip / Close</button><button type="button" onClick={() => { onSave(draft); onClose(); }} className="min-h-[40px] px-5 rounded-md bg-pine text-white text-sm font-medium">Save preferences</button></div>
      </div>
    </Modal>
  );
}

export function SearchAgentModal({ open, onClose, rules, onChange }) {
  const [name, setName] = useState(''); const [query, setQuery] = useState('Python'); const [citySlug, setCitySlug] = useState('hyderabad'); const [workMode, setWorkMode] = useState('any');
  return (
    <Modal open={open} onClose={onClose} title="Job search agent" description="Automated watchlists that notify you when matching roles appear.">
      <div className="space-y-5">
        <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onChange([{ id: `ag-${Date.now()}`, name: name.trim(), query, citySlug, workMode, active: true }, ...rules]); setName(''); }} className="space-y-3 bg-canvas border border-line rounded-lg p-4">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Agent name (e.g. Bengaluru ML Intern)" className="w-full min-h-[38px] px-3 rounded-md border border-line bg-surface text-sm" />
          <div className="grid grid-cols-3 gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Keyword" className="min-h-[38px] px-2.5 rounded-md border border-line bg-surface text-xs" />
            <select value={citySlug} onChange={(e) => setCitySlug(e.target.value)} className="min-h-[38px] px-2 rounded-md border border-line bg-surface text-xs"><option value="all">All cities</option>{INDIA_CITIES.map((c) => (<option key={c.slug} value={c.slug}>{c.name}</option>))}</select>
            <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="min-h-[38px] px-2 rounded-md border border-line bg-surface text-xs"><option value="any">Any mode</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option></select>
          </div>
          <button type="submit" className="min-h-[38px] px-4 rounded-md bg-pine text-white text-xs font-semibold inline-flex items-center gap-1"><Plus className="w-3.5 h-3.5" />Create agent rule</button>
        </form>
        <div className="space-y-2">{rules.map((r) => (<div key={r.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-line bg-surface"><div><p className="text-sm font-medium">{r.name}</p><p className="text-xs text-ink-secondary">{r.query || 'Any'} · {r.citySlug} · {r.workMode}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => onChange(rules.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x)))} className={`px-2.5 py-1 rounded-full text-xs font-medium ${r.active ? 'bg-pine-tint text-pine' : 'bg-muted text-ink-secondary'}`}>{r.active ? 'Active' : 'Paused'}</button><button type="button" onClick={() => onChange(rules.filter((x) => x.id !== r.id))} className="text-ink-tertiary hover:text-crimson"><Trash2 className="w-4 h-4" /></button></div></div>))}</div>
      </div>
    </Modal>
  );
}

export function SubmitJobLinkModal({ open, onClose, onAddJob }) {
  const [url, setUrl] = useState(''); const [title, setTitle] = useState(''); const [company, setCompany] = useState('');
  return (
    <Modal open={open} onClose={onClose} title="Submit a job link" description="Add any external job posting directly to your Tracker.">
      <form onSubmit={(e) => { e.preventDefault(); onAddJob({ title: title.trim() || 'Imported Role', company: company.trim() || 'External Employer', city: 'India', salaryLabel: 'See link', stage: 'saved', url }); setUrl(''); setTitle(''); setCompany(''); onClose(); }} className="space-y-3">
        <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://careers.company.in/jobs/..." className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" />
        <div className="grid grid-cols-2 gap-3"><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Role title" className="min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /><input required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" className="min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
        <button type="submit" className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-medium inline-flex items-center gap-1.5"><ExternalLink className="w-4 h-4" />Save to Tracker</button>
      </form>
    </Modal>
  );
}

export function WhatsTwinnyModal({ open, onClose }) {
  return <TwinnyExplainerModal open={open} onClose={onClose} />;
}

export function SupportDrawer({ open, onClose, onSendToast }) {
  const [msg, setMsg] = useState('');
  return (
    <Modal open={open} onClose={onClose} title="Help & Support" description="Accessible in-app support drawer." variant="drawer">
      <div className="space-y-5">
        <p className="text-xs font-semibold text-ink inline-flex items-center gap-1.5"><HelpCircle className="w-3.5 h-3.5 text-pine" />All changes persist locally in your browser.</p>
        <form onSubmit={(e) => { e.preventDefault(); if (!msg.trim()) return; setMsg(''); onSendToast('Support note logged locally'); onClose(); }} className="space-y-3">
          <textarea rows={4} required value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Describe what you need help with..." className="w-full p-3 rounded-md border border-line bg-canvas text-sm" />
          <button type="submit" className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-medium">Send message</button>
        </form>
      </div>
    </Modal>
  );
}
