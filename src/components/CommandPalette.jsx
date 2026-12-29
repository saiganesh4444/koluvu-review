import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Briefcase, UserCheck, FileText, Palette, LayoutDashboard, Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { INDIA_CITIES, THEME_TEMPLATES } from '../lib/engine.js';

export function CommandPalette() {
  const { commandOpen, setCommandOpen, navigate, jobs, setTemplate, showToast } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!commandOpen) return undefined;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    const onKey = (e) => { if (e.key === 'Escape') setCommandOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [commandOpen]);

  const commands = useMemo(() => {
    const base = [
      { id: 'go-home', group: 'Navigate', label: 'Landing Page', icon: Sparkles, run: () => navigate('/') },
      { id: 'go-dash', group: 'Navigate', label: 'Dashboard Overview', icon: LayoutDashboard, run: () => navigate('/dashboard') },
      { id: 'go-jobs', group: 'Navigate', label: 'Matched Jobs (Split-Pane)', icon: Briefcase, run: () => navigate('/dashboard/jobs') },
      { id: 'go-twin-robot', group: 'Twinny AI', label: 'Twinny Command Center (Digital Robot & 5 Modes)', icon: UserCheck, run: () => navigate('/twinny') },
      { id: 'go-auto', group: 'Auto-Apply', label: 'Instant Auto-Apply Agent & Master Dossier', icon: Sparkles, run: () => navigate('/dashboard/auto-apply') },
      { id: 'go-market', group: 'Studio', label: 'Koluvu Studio — Portfolios, Final-Year Projects & Escrow', icon: Briefcase, run: () => navigate('/market') },
      { id: 'go-twin', group: 'Twinny AI', label: 'Twinny Studio · Recruiter Q&A, Interview Coach & Salary', icon: UserCheck, run: () => navigate('/dashboard/profile?tab=try') },
      { id: 'go-roadmap', group: 'Twinny AI', label: '4-Week Skill Roadmap & Career Plan', icon: Sparkles, run: () => navigate('/dashboard/profile?tab=try') },
      { id: 'go-priv', group: 'Twinny AI', label: 'Hiring & Privacy Controls', icon: UserCheck, run: () => navigate('/dashboard/profile?tab=privacy') },
      { id: 'go-cust', group: 'Twinny AI', label: 'Customize Voice & Guardrails', icon: UserCheck, run: () => navigate('/dashboard/profile?tab=customize') },
      { id: 'go-res', group: 'Tools', label: 'Resumes & Cover Letters', icon: FileText, run: () => navigate('/dashboard/resumes') },
      { id: 'go-ats', group: 'Tools', label: 'Free ATS Resume Checker', icon: FileText, run: () => navigate('/ats-resume-checker') },
      { id: 'go-trk', group: 'Tools', label: 'Application Tracker (8 stages)', icon: Briefcase, run: () => navigate('/dashboard/tracker') },
      ...THEME_TEMPLATES.map((tpl) => ({ id: `tpl-${tpl.id}`, group: 'Switch Template', label: `Theme: ${tpl.name}`, icon: Palette, run: () => { setTemplate(tpl.id); showToast(`Switched theme to ${tpl.name}`); } })),
      ...INDIA_CITIES.map((c) => ({ id: `city-${c.slug}`, group: 'Cities', label: `Jobs in ${c.name}`, icon: Briefcase, run: () => navigate(`/jobs/${c.slug}`) })),
      ...jobs.slice(0, 5).map((j) => ({ id: `job-${j.id}`, group: 'Roles', label: `${j.title} — ${j.company}`, icon: ArrowRight, run: () => navigate(`/dashboard/jobs?job=${j.id}`) })),
    ];
    const q = query.trim().toLowerCase();
    return q ? base.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(q)) : base.slice(0, 12);
  }, [query, jobs]);

  if (!commandOpen) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setCommandOpen(false); }}>
      <div className="fixed inset-0 bg-obsidian/55 backdrop-blur-[2px]" aria-hidden="true" onClick={() => setCommandOpen(false)} />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="relative z-10 w-full max-w-xl bg-surface border border-line rounded-2xl shadow-sheet overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-line">
          <Search className="w-4 h-4 text-ink-tertiary shrink-0" />
          <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jump to a page, job, Twinny mode, or theme..." className="w-full min-h-[52px] bg-transparent text-sm text-ink placeholder:text-ink-tertiary focus:outline-none" />
          <kbd className="text-[10px] font-metric px-2 py-0.5 rounded bg-muted text-ink-secondary">ESC</kbd>
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-0.5">
          {commands.length === 0 ? <p className="py-8 text-center text-sm text-ink-tertiary">No matching commands.</p> : commands.map((cmd) => (
            <button key={cmd.id} type="button" onClick={() => { cmd.run(); setCommandOpen(false); }} className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-pine-tint transition-colors group">
              <span className="flex items-center gap-2.5 min-w-0"><cmd.icon className="w-4 h-4 text-ink-tertiary group-hover:text-pine shrink-0" /><span className="text-sm font-medium text-ink truncate">{cmd.label}</span></span>
              <span className="text-[11px] font-metric text-ink-tertiary shrink-0">{cmd.group}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
