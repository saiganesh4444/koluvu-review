import React, { useMemo, useState } from 'react';
import { FileText, ScanSearch, MessageSquare, Kanban, CheckCircle2, Circle, X, Copy, Chrome, Sparkles, Zap, Store, Bot, Volume2 } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { computeTotalExperienceMonths, formatExperienceMonths, filterJobs, formatCurrencyRange, formatExpectedPay } from '../lib/engine.js';
import { CompanyMonogram } from '../components/BrandMark.jsx';
import { ResumeGptModal, ResumeAnalysisModal, TailorWizardModal, WhatsTwinnyModal } from '../components/WorkspaceModals.jsx';
import { AdvancedTwinnyModal } from '../components/AdvancedTwinnyModal.jsx';

export function DashboardPage() {
  const { navigate, candidate, jobs, tracker, resumes, setResumes, setupDismissed, setSetupDismissed, showToast } = useApp();
  const [extDismissed, setExtDismissed] = useState(false);
  const [gptOpen, setGptOpen] = useState(false);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [tailorOpen, setTailorOpen] = useState(false);
  const [whatsOpen, setWhatsOpen] = useState(false);
  const [twinLabOpen, setTwinLabOpen] = useState(false);

  const expLabel = formatExperienceMonths(computeTotalExperienceMonths(candidate.experiences));
  const savedCount = tracker.filter((t) => t.stage === 'saved').length;
  const twinUrl = `https://koluvu.ai/twin/${candidate.twinSlug || 'arun-rao'}`;
  const checklist = [
    { id: 'chk-resume', label: 'Resume parsed into unified profile', done: candidate.projects.length > 0 && candidate.certifications.length > 0, action: () => navigate('/dashboard/profile') },
    { id: 'chk-story', label: 'Add context stories for internships', done: candidate.stories.some((s) => s.status === 'completed'), action: () => navigate('/dashboard/profile?tab=knowledge') },
    { id: 'chk-hiring', label: 'Set INR pay & notice period', done: Boolean(candidate.hiring?.pay?.amount && candidate.hiring?.noticePeriod), action: () => navigate('/dashboard/profile?tab=privacy') },
    { id: 'chk-try', label: 'Preview privacy rules in Try Twinny', done: candidate.isPublished || candidate.hasCompletedSetup, action: () => setTwinLabOpen(true) },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const allMatches = useMemo(() => filterJobs(jobs, { candidate, sort: 'relevance' }), [jobs, candidate]);
  const topMatches = allMatches.slice(0, 4);
  const jobsForYou = allMatches.slice(4, 8);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const saveGeneratedResume = (doc) => { setResumes((p) => [{ id: `res-${Date.now()}`, updatedAt: 'Dec 28, 2026', ...doc }, ...p]); showToast(`Saved "${doc.title}"`); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
      {!extDismissed && (
        <div className="bg-surface border border-line rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm"><Chrome className="w-4 h-4 text-pine shrink-0" /><span><strong className="font-semibold">Koluvu Chrome Extension</strong> — Save jobs from LinkedIn, Naukri, and Indeed straight into your Tracker.</span></div>
          <div className="flex items-center gap-2"><button type="button" onClick={() => showToast('Extension install link copied (demo)')} className="min-h-[34px] px-3 rounded-full border border-line text-xs font-semibold hover:bg-muted">Get extension</button><button type="button" onClick={() => setExtDismissed(true)} aria-label="Dismiss extension banner" className="w-8 h-8 rounded-full flex items-center justify-center text-ink-tertiary hover:bg-muted"><X className="w-4 h-4" /></button></div>
        </div>
      )}

      <section className="relative bg-obsidian text-canvas rounded-2xl overflow-hidden border border-obsidian-line studio-grid">
        <div className="grid md:grid-cols-12 items-center">
          <div className="md:col-span-8 p-6 sm:p-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-metric text-moss"><span className={`w-1.5 h-1.5 rounded-full ${candidate.isPublished ? 'bg-verified' : 'bg-moss'}`} />{candidate.isPublished ? 'Twinny is published' : 'Twinny is private (draft)'}</span><button type="button" onClick={() => setWhatsOpen(true)} className="inline-flex items-center gap-1 text-xs text-moss hover:underline font-medium"><Volume2 className="w-3.5 h-3.5" />What is Twinny? (Voice overview)</button></div>
            <h1 className="font-editorial text-4xl sm:text-5xl text-white leading-tight">{greeting}, {candidate.preferredName}.</h1>
            <p className="text-sm text-canvas/75">{candidate.headline} · {candidate.city}, {candidate.state} · {expLabel} experience</p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button type="button" onClick={() => navigate('/twinny')} className="min-h-[40px] px-4 rounded-full bg-moss text-obsidian text-sm font-semibold hover:bg-moss-hover inline-flex items-center gap-1.5"><Bot className="w-4 h-4" />Open Twinny Center</button>
              <button type="button" onClick={() => setTwinLabOpen(true)} className="min-h-[40px] px-4 rounded-full border border-white/20 text-white text-sm font-medium hover:bg-white/10">Quick AI Lab</button>
              <button type="button" onClick={() => navigate('/dashboard/auto-apply')} className="min-h-[40px] px-4 rounded-full border border-white/20 text-white text-sm font-medium hover:bg-white/10">Auto-Apply dossier</button>
              <button type="button" onClick={() => navigate('/dashboard/tracker')} className="min-h-[40px] px-4 rounded-full border border-white/20 text-white text-sm font-medium hover:bg-white/10">Saved jobs ({savedCount})</button>
            </div>
          </div>
          <div className="hidden md:block md:col-span-4 h-full min-h-[220px] relative overflow-hidden">
            <img src="./images/twinny-robot.jpg" alt="Sculpted matte titanium Twinny digital twin robot bust" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/30 to-transparent" />
          </div>
        </div>
      </section>

      {!setupDismissed && doneCount < checklist.length && (
        <section className="bg-surface border border-line rounded-xl p-5 shadow-paper">
          <div className="flex items-start justify-between gap-4 mb-4"><div><h2 className="text-base font-semibold">Twinny setup ({doneCount} of {checklist.length} done)</h2><p className="text-sm text-ink-secondary">Everything stays private until you explicitly publish.</p></div><button type="button" onClick={() => setSetupDismissed(true)} aria-label="Dismiss setup banner" className="w-9 h-9 rounded-md flex items-center justify-center hover:bg-muted"><X className="w-4 h-4" /></button></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">{checklist.map((item) => (<button key={item.id} type="button" onClick={item.action} className="flex items-start gap-2.5 text-left p-3 rounded-md bg-canvas border border-line hover:border-line-strong">{item.done ? <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" /> : <Circle className="w-4 h-4 text-ink-tertiary shrink-0 mt-0.5" />}<span className={`text-xs font-medium ${item.done ? 'text-ink-secondary line-through' : 'text-ink'}`}>{item.label}</span></button>))}</div>
        </section>
      )}

      <section aria-label="Quick actions">
        <h2 className="font-editorial text-2xl text-ink mb-4">Tools &amp; quick actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-surface border border-line rounded-xl p-4 flex flex-col justify-between gap-3"><div><Sparkles className="w-5 h-5 text-pine" /><p className="mt-2.5 text-sm font-semibold">Your Twinny</p><p className="mt-0.5 text-xs text-ink-secondary truncate">{twinUrl.replace('https://', '')}</p></div><div className="flex gap-1.5"><button type="button" onClick={() => navigate('/dashboard/profile')} className="flex-1 min-h-[34px] rounded-md bg-pine-tint text-pine text-xs font-semibold">Manage</button><button type="button" aria-label="Copy Twinny link" onClick={() => { navigator.clipboard?.writeText(twinUrl).catch(() => {}); showToast('Twinny link copied'); }} className="w-9 h-[34px] rounded-md border border-line flex items-center justify-center"><Copy className="w-3.5 h-3.5" /></button></div></div>
          <button type="button" onClick={() => setTailorOpen(true)} className="bg-surface border border-line hover:border-pine rounded-xl p-4 text-left"><FileText className="w-5 h-5 text-pine" /><p className="mt-2.5 text-sm font-semibold">Build Tailored Resume</p><p className="mt-0.5 text-xs text-ink-secondary">3-step AI wizard</p></button>
          <button type="button" onClick={() => setAnalysisOpen(true)} className="bg-surface border border-line hover:border-pine rounded-xl p-4 text-left"><ScanSearch className="w-5 h-5 text-pine" /><p className="mt-2.5 text-sm font-semibold">Resume Analysis</p><p className="mt-0.5 text-xs text-ink-secondary">ATS score &amp; gaps</p></button>
          <button type="button" onClick={() => setGptOpen(true)} className="bg-surface border border-line hover:border-pine rounded-xl p-4 text-left"><MessageSquare className="w-5 h-5 text-pine" /><p className="mt-2.5 text-sm font-semibold">ResumeGPT</p><p className="mt-0.5 text-xs text-ink-secondary">Edit by chatting</p></button>
          <button type="button" onClick={() => navigate('/dashboard/tracker')} className="bg-surface border border-line hover:border-pine rounded-xl p-4 text-left"><Kanban className="w-5 h-5 text-pine" /><p className="mt-2.5 text-sm font-semibold">Job Tracker</p><p className="mt-0.5 text-xs text-ink-secondary">{tracker.length} roles · 8 stages</p></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          <button type="button" onClick={() => navigate('/dashboard/auto-apply')} className="bg-surface border border-line hover:border-pine rounded-xl p-4 text-left flex items-center justify-between gap-4">
            <div className="flex items-start gap-3"><Zap className="w-5 h-5 text-pine shrink-0 mt-0.5" /><div><p className="text-sm font-semibold">Instant Auto-Apply Dossier</p><p className="mt-0.5 text-xs text-ink-secondary">30 career-portal fields, freshness filters, and live field-mapping preview</p></div></div>
            <span className="text-xs font-semibold text-pine shrink-0">Open →</span>
          </button>
          <button type="button" onClick={() => navigate('/market')} className="bg-surface border border-line hover:border-pine rounded-xl p-4 text-left flex items-center justify-between gap-4">
            <div className="flex items-start gap-3"><Store className="w-5 h-5 text-pine shrink-0 mt-0.5" /><div><p className="text-sm font-semibold">Student Project Studio</p><p className="mt-0.5 text-xs text-ink-secondary">Portfolio briefs with maker quotes, B.Tech final-year builds &amp; 3-gate escrow</p></div></div>
            <span className="text-xs font-semibold text-pine shrink-0">Explore →</span>
          </button>
        </div>
      </section>

      <section aria-label="Career readiness analytics" className="bg-surface border border-line rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5"><div><h2 className="font-editorial text-2xl text-ink">Career readiness overview</h2><p className="text-xs text-ink-secondary">Computed live from your profile, stories, tracker, and job catalog.</p></div><button type="button" onClick={() => setTwinLabOpen(true)} className="text-xs font-semibold text-pine hover:underline">Launch Interview Coach</button></div>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { label: 'Profile completeness', pct: Math.min(100, (candidate.experiences.length ? 25 : 0) + (candidate.projects.length ? 25 : 0) + (candidate.certifications.length ? 25 : 0) + (candidate.stories.some((s) => s.status === 'completed') ? 25 : 0)), note: `${candidate.projects.length} projects · ${candidate.certifications.length} certs` },
            { label: 'Avg. top-4 match fit', pct: Math.round(topMatches.reduce((a, j) => a + (j.match?.score || 0), 0) / Math.max(1, topMatches.length)), note: `Based on ${expLabel} experience` },
            { label: 'Privacy rules locked', pct: Math.round((Object.values(candidate.privacy || {}).filter((v) => v !== 'share').length / Math.max(1, Object.keys(candidate.privacy || {}).length)) * 100), note: 'Engine-layer redaction active' },
          ].map((m) => (
            <div key={m.label} className="flex items-center gap-4">
              <svg viewBox="0 0 44 44" className="w-16 h-16 shrink-0 -rotate-90" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="rgb(var(--c-muted))" strokeWidth="5" /><circle cx="22" cy="22" r="18" fill="none" stroke="rgb(var(--c-accent))" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(m.pct / 100) * 113.1} 113.1`} /></svg>
              <div><p className="font-editorial text-3xl text-ink font-metric leading-none">{m.pct}%</p><p className="mt-1 text-xs font-semibold text-ink">{m.label}</p><p className="text-[11px] text-ink-tertiary">{m.note}</p></div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line rounded-xl p-4"><p className="text-xs text-ink-tertiary">Verified experience</p><p className="mt-1 font-editorial text-3xl font-metric">{expLabel}</p></div>
        <div className="bg-surface border border-line rounded-xl p-4"><p className="text-xs text-ink-tertiary">Target compensation</p><p className="mt-1 font-editorial text-2xl sm:text-3xl font-metric">{formatExpectedPay(candidate.hiring.pay).split(' ')[0]}</p></div>
        <div className="bg-surface border border-line rounded-xl p-4"><p className="text-xs text-ink-tertiary">Unread chats</p><p className="mt-1 font-editorial text-3xl font-metric">{(candidate.conversations || []).filter((c) => c.unread).length}</p></div>
        <div className="bg-surface border border-line rounded-xl p-4"><p className="text-xs text-ink-tertiary">Resumes ready</p><p className="mt-1 font-editorial text-3xl font-metric">{resumes.length}</p></div>
      </div>

      <section><div className="flex items-end justify-between gap-4 mb-4"><div><h2 className="font-editorial text-2xl">Top matches</h2><p className="text-sm text-ink-secondary">Scored against your {expLabel} experience and Hyderabad preference.</p></div><button type="button" onClick={() => navigate('/dashboard/jobs')} className="text-sm font-medium text-pine hover:underline">See all</button></div>
        <div className="grid md:grid-cols-2 gap-4">{topMatches.map((job) => (<button key={job.id} type="button" onClick={() => navigate(`/dashboard/jobs?job=${job.id}`)} className="bg-surface border border-line hover:border-obsidian rounded-xl p-5 text-left transition-all hover:-translate-y-0.5"><div className="flex items-start justify-between gap-3"><div className="flex items-start gap-3 min-w-0"><CompanyMonogram name={job.company} /><div className="min-w-0"><h3 className="text-base font-semibold leading-snug">{job.title}</h3><p className="text-sm text-ink-secondary">{job.company} · {job.city}</p></div></div><span className="px-2.5 py-0.5 rounded-full bg-obsidian text-moss text-xs font-metric font-semibold shrink-0">{job.match?.score}% fit</span></div><p className="mt-3 text-xs text-ink-secondary font-metric">{formatCurrencyRange(job.salary)} · {job.experienceLabel} · {job.workplace}</p></button>))}</div>
      </section>

      {jobsForYou.length > 0 && (<section><h2 className="font-editorial text-2xl mb-4">Jobs for you</h2><div className="grid md:grid-cols-2 gap-4">{jobsForYou.map((job) => (<button key={job.id} type="button" onClick={() => navigate(`/dashboard/jobs?job=${job.id}`)} className="bg-surface border border-line hover:border-pine rounded-xl p-4 text-left flex items-center justify-between gap-3"><div className="flex items-center gap-3 min-w-0"><CompanyMonogram name={job.company} size="sm" /><div className="min-w-0"><p className="text-sm font-semibold truncate">{job.title}</p><p className="text-xs text-ink-secondary truncate">{job.company} · {job.city} · {formatCurrencyRange(job.salary)}</p></div></div><span className="text-xs font-semibold text-pine font-metric">{job.match?.score}%</span></button>))}</div></section>)}

      <ResumeGptModal open={gptOpen} onClose={() => setGptOpen(false)} candidate={candidate} onSaveResume={saveGeneratedResume} />
      <ResumeAnalysisModal open={analysisOpen} onClose={() => setAnalysisOpen(false)} candidate={candidate} />
      <TailorWizardModal open={tailorOpen} onClose={() => setTailorOpen(false)} candidate={candidate} onSaveResume={saveGeneratedResume} />
      <WhatsTwinnyModal open={whatsOpen} onClose={() => setWhatsOpen(false)} />
      <AdvancedTwinnyModal open={twinLabOpen} onClose={() => setTwinLabOpen(false)} candidate={candidate} jobs={jobs} showToast={showToast} />
    </div>
  );
}
