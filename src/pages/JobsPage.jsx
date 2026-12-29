import React, { useMemo, useState, useEffect } from 'react';
import { Search, MapPin, Bookmark, Check, Clock, SlidersHorizontal, Briefcase, Building2, X, Bot, Link2, Zap } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { INDIA_CITIES, EXPERIENCE_BANDS, filterJobs, formatCurrencyRange } from '../lib/engine.js';
import { CompanyMonogram } from '../components/BrandMark.jsx';
import { Modal } from '../components/Modal.jsx';
import { JobPreferencesModal, SearchAgentModal, SubmitJobLinkModal } from '../components/WorkspaceModals.jsx';
import { AdvancedTwinnyModal } from '../components/AdvancedTwinnyModal.jsx';
import { TrackerPage } from './TrackerPage.jsx';

export function JobsPage({ forcedCitySlug = null, isWorkspace = false }) {
  const { route, navigate, updateQueryParams, jobs, candidate, setCandidate, tracker, saveJobToTracker, addCustomTrackerJob, isAuthenticated, showToast } = useApp();
  const [workspaceTab, setWorkspaceTab] = useState('recommended');
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [submitLinkOpen, setSubmitLinkOpen] = useState(false);
  const [prepJobId, setPrepJobId] = useState(null);
  const [queryInput, setQueryInput] = useState(route.params.get('q') || '');
  const [citySlug, setCitySlug] = useState(forcedCitySlug || route.params.get('city') || 'all');
  const [workplace, setWorkplace] = useState(route.params.get('workplace') || 'all');
  const [experience, setExperience] = useState(route.params.get('experience') || 'all');
  const [sort, setSort] = useState(route.params.get('sort') || 'relevance');
  const [selectedJobId, setSelectedJobId] = useState(route.params.get('job') || null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  useEffect(() => { setCitySlug(forcedCitySlug || route.params.get('city') || 'all'); setQueryInput(route.params.get('q') || ''); setWorkplace(route.params.get('workplace') || 'all'); setExperience(route.params.get('experience') || 'all'); setSort(route.params.get('sort') || 'relevance'); }, [route.pathname, forcedCitySlug]);
  const filteredJobs = useMemo(() => filterJobs(jobs, { query: queryInput, citySlug, workplace, experience, sort, candidate }), [jobs, queryInput, citySlug, workplace, experience, sort, candidate]);
  const selectedJob = useMemo(() => (filteredJobs.length ? filteredJobs.find((j) => j.id === selectedJobId) || filteredJobs[0] : null), [filteredJobs, selectedJobId]);
  useEffect(() => { if (selectedJob && selectedJob.id !== selectedJobId) setSelectedJobId(selectedJob.id); }, [selectedJob]);

  const applyFilters = (next) => {
    if (next.query !== undefined) setQueryInput(next.query); if (next.citySlug !== undefined) setCitySlug(next.citySlug);
    if (next.workplace !== undefined) setWorkplace(next.workplace); if (next.experience !== undefined) setExperience(next.experience); if (next.sort !== undefined) setSort(next.sort);
    updateQueryParams({ q: next.query ?? queryInput, city: forcedCitySlug ? undefined : next.citySlug ?? citySlug, workplace: next.workplace ?? workplace, experience: next.experience ?? experience, sort: (next.sort ?? sort) === 'relevance' ? undefined : next.sort ?? sort });
  };
  const clearFilters = () => { setQueryInput(''); setWorkplace('all'); setExperience('all'); setSort('relevance'); if (!forcedCitySlug) setCitySlug('all'); updateQueryParams({ q: undefined, city: undefined, workplace: undefined, experience: undefined, sort: undefined }); };
  const activeCityObj = INDIA_CITIES.find((c) => c.slug === citySlug);
  const trackerStateFor = (jobId) => tracker.find((t) => t.jobId === jobId)?.stage || null;
  const handleApply = (job) => { if (!isAuthenticated) { navigate(`/signin?next=${encodeURIComponent(`/dashboard/jobs?job=${job.id}`)}`); return; } saveJobToTracker(job, 'applied'); };

  const renderJobDetail = (job) => {
    if (!job) return null;
    const status = trackerStateFor(job.id);
    return (
      <article className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-line">
          <div className="flex items-start gap-3.5 min-w-0"><CompanyMonogram name={job.company} size="lg" /><div className="min-w-0"><h2 className="font-editorial text-2xl sm:text-3xl leading-tight">{job.title}</h2><p className="mt-1 text-sm text-ink-secondary flex flex-wrap gap-x-3"><span className="inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />{job.company}</span><span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.city} · {job.workplace}</span></p></div></div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => saveJobToTracker(job, status === 'saved' ? 'archived' : 'saved')} className={`min-h-[44px] px-3.5 rounded-md border text-sm font-medium inline-flex items-center gap-1.5 ${status === 'saved' ? 'border-pine-border bg-pine-tint text-pine' : 'border-line bg-surface'}`}><Bookmark className="w-4 h-4" />{status === 'saved' ? 'Saved' : 'Save'}</button>
            <button type="button" onClick={() => handleApply(job)} disabled={status === 'applied'} className={`min-h-[44px] px-5 rounded-md text-sm font-medium inline-flex items-center gap-1.5 ${status === 'applied' ? 'bg-verified-tint text-verified border border-verified-border' : 'bg-pine text-white hover:bg-pine-hover'}`}>{status === 'applied' ? <><Check className="w-4 h-4" />Applied</> : isAuthenticated ? 'Apply & track' : 'Sign in to apply'}</button>
          </div>
        </div>
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4"><div className="bg-canvas border border-line rounded-md p-3.5"><dt className="text-xs text-ink-tertiary">Compensation</dt><dd className="mt-0.5 text-sm font-semibold font-metric">{formatCurrencyRange(job.salary)}</dd></div><div className="bg-canvas border border-line rounded-md p-3.5"><dt className="text-xs text-ink-tertiary">Experience</dt><dd className="mt-0.5 text-sm font-semibold">{job.experienceLabel}</dd></div><div className="bg-canvas border border-line rounded-md p-3.5 col-span-2 sm:col-span-1"><dt className="text-xs text-ink-tertiary">Match score</dt><dd className="mt-0.5 text-sm font-semibold text-pine font-metric">{job.match?.score ?? 0}% fit</dd></div></dl>
        {job.match && (<div className="bg-pine-tint/70 border border-pine-border rounded-md p-4 space-y-2"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-pine">Why this matches {candidate.preferredName}</h3><button type="button" onClick={() => setPrepJobId(job.id)} className="text-xs font-semibold text-pine underline">Prep with Twinny</button></div><ul className="space-y-1 text-sm">{job.match.reasons.map((r) => (<li key={r} className="flex items-start gap-2"><Check className="w-4 h-4 text-pine shrink-0 mt-0.5" /><span>{r}</span></li>))}</ul></div>)}
        <div><h3 className="text-sm font-semibold mb-2">Core skills</h3><div className="flex flex-wrap gap-2">{job.skills.map((skill) => (<span key={skill} className={`px-2.5 py-1 rounded-md border text-xs font-medium ${job.match?.matchedSkills?.includes(skill) ? 'bg-verified-tint border-verified-border text-verified' : 'bg-canvas border-line text-ink-secondary'}`}>{skill}</span>))}</div></div>
        <div className="space-y-4 text-sm leading-relaxed max-w-[68ch]"><div><h3 className="text-base font-semibold mb-1.5">About the role</h3><p className="text-ink-secondary">{job.summary}</p></div><div><h3 className="text-base font-semibold mb-1.5">Responsibilities</h3><ul className="list-disc pl-5 space-y-1 text-ink-secondary">{job.responsibilities.map((i) => <li key={i}>{i}</li>)}</ul></div><div><h3 className="text-base font-semibold mb-1.5">Requirements</h3><ul className="list-disc pl-5 space-y-1 text-ink-secondary">{job.requirements.map((i) => <li key={i}>{i}</li>)}</ul></div></div>
      </article>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
      {activeCityObj ? (
        <div className="relative rounded-2xl overflow-hidden mb-4 border border-line bg-obsidian aspect-[21/7] sm:aspect-[24/6] flex items-end">
          <img src={activeCityObj.image} alt={`${activeCityObj.name} tech hub architecture`} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/45 to-transparent" />
          <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3"><div><p className="text-xs font-metric uppercase tracking-wider text-moss">{activeCityObj.state} · {activeCityObj.tagline}</p><h1 className="mt-1 font-editorial text-3xl sm:text-5xl text-white leading-none">Jobs in {activeCityObj.name}</h1><p className="mt-1.5 text-sm text-canvas/80">{filteredJobs.length} verified openings</p></div></div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-line"><div><h1 className="font-editorial text-3xl sm:text-4xl">{isWorkspace ? 'Matched jobs' : 'Verified roles across India'}</h1><p className="mt-1.5 text-sm text-ink-secondary">{filteredJobs.length} openings matching your filters</p></div>{(queryInput || workplace !== 'all' || experience !== 'all' || citySlug !== 'all') && (<button type="button" onClick={clearFilters} className="text-sm font-medium text-pine hover:underline inline-flex items-center gap-1"><X className="w-4 h-4" />Clear all filters</button>)}</div>
      )}

      {isWorkspace && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 pt-4">
          <div className="flex items-center gap-1" role="tablist">{[{ id: 'recommended', label: 'Recommended' }, { id: 'tracker', label: `Tracker (${tracker.length})` }, { id: 'auto-apply', label: 'Auto Apply' }].map((t) => (<button key={t.id} type="button" role="tab" aria-selected={workspaceTab === t.id} onClick={() => setWorkspaceTab(t.id)} className={`min-h-[38px] px-4 rounded-full text-sm font-medium ${workspaceTab === t.id ? 'bg-obsidian text-moss' : 'text-ink-secondary hover:bg-muted'}`}>{t.label}</button>))}</div>
          <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={() => setPrefsOpen(true)} className="min-h-[36px] px-3 rounded-full border border-line bg-surface text-xs font-semibold">Preferences</button><button type="button" onClick={() => setSubmitLinkOpen(true)} className="min-h-[36px] px-3 rounded-full border border-line bg-surface text-xs font-semibold inline-flex items-center gap-1"><Link2 className="w-3.5 h-3.5" />Submit job link</button><button type="button" onClick={() => setAgentOpen(true)} className="min-h-[36px] px-3.5 rounded-full bg-pine text-white text-xs font-semibold inline-flex items-center gap-1"><Bot className="w-3.5 h-3.5" />Search agent ({(candidate.searchAgentRules || []).filter((r) => r.active).length})</button></div>
        </div>
      )}

      {isWorkspace && workspaceTab === 'tracker' ? <TrackerPage embedded /> : isWorkspace && workspaceTab === 'auto-apply' ? (
        <div className="bg-surface border border-line rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pine-tint text-pine text-xs font-semibold mb-2"><Zap className="w-3.5 h-3.5" />Smart Auto-Apply Queue (Review-First)</span><h2 className="font-editorial text-3xl">Automate routine applications safely</h2><p className="text-sm text-ink-secondary mt-1">Manual approval stays on by default. Open the full Master Dossier for 30+ portal fields and instant scan.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => navigate('/dashboard/auto-apply')} className="min-h-[42px] px-4 rounded-full border border-pine text-pine text-sm font-semibold hover:bg-pine-tint">Open Master Dossier →</button><button type="button" onClick={() => { setCandidate((p) => ({ ...p, autoApply: { ...p.autoApply, enabled: !p.autoApply.enabled } })); showToast(candidate.autoApply.enabled ? 'Auto Apply paused' : 'Auto Apply armed'); }} className={`min-h-[42px] px-5 rounded-full text-sm font-semibold ${candidate.autoApply?.enabled ? 'bg-obsidian text-moss' : 'bg-pine text-white'}`}>{candidate.autoApply?.enabled ? 'Active — Pause' : 'Enable queue'}</button></div></div>
          <div className="grid sm:grid-cols-2 gap-4 max-w-xl"><div><label htmlFor="aa-lim" className="block text-xs font-semibold mb-1">Daily cap</label><input id="aa-lim" type="number" value={candidate.autoApply?.dailyLimit ?? 5} onChange={(e) => setCandidate((p) => ({ ...p, autoApply: { ...p.autoApply, dailyLimit: Number(e.target.value) || 1 } }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" /></div><div><label htmlFor="aa-min" className="block text-xs font-semibold mb-1">Minimum match (%)</label><input id="aa-min" type="number" value={candidate.autoApply?.minMatchScore ?? 80} onChange={(e) => setCandidate((p) => ({ ...p, autoApply: { ...p.autoApply, minMatchScore: Number(e.target.value) || 80 } }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" /></div></div>
          <div className="space-y-2">{(candidate.autoApply?.queue || []).map((item) => (<div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-canvas border border-line"><div><p className="text-sm font-semibold">{item.title}</p><p className="text-xs text-ink-secondary">{item.company} · {item.score}% match</p></div><span className="px-2.5 py-1 rounded-full bg-surface border border-line text-xs font-medium text-ink-secondary">{item.status}</span></div>))}</div>
        </div>
      ) : (
        <>
          <div className="py-4 space-y-3 border-b border-line">
            <form onSubmit={(e) => { e.preventDefault(); applyFilters({ query: queryInput }); }} className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 flex items-center gap-2 bg-surface border border-line rounded-md px-3 min-h-[44px]"><Search className="w-4 h-4 text-ink-tertiary shrink-0" /><input aria-label="Search roles" type="search" value={queryInput} onChange={(e) => { setQueryInput(e.target.value); applyFilters({ query: e.target.value }); }} placeholder="Search Python, React, Data Science, company..." className="w-full bg-transparent text-sm focus:outline-none" /></div>
              {!forcedCitySlug && <select aria-label="City" value={citySlug} onChange={(e) => applyFilters({ citySlug: e.target.value })} className="min-h-[44px] bg-surface border border-line rounded-md px-3 text-sm"><option value="all">All cities</option>{INDIA_CITIES.map((c) => (<option key={c.slug} value={c.slug}>{c.name}</option>))}</select>}
              <select aria-label="Experience level" value={experience} onChange={(e) => applyFilters({ experience: e.target.value })} className="min-h-[44px] bg-surface border border-line rounded-md px-3 text-sm"><option value="all">All experience</option>{EXPERIENCE_BANDS.map((b) => (<option key={b.id} value={b.id}>{b.label}</option>))}</select>
              <select aria-label="Sort jobs" value={sort} onChange={(e) => applyFilters({ sort: e.target.value })} className="min-h-[44px] bg-surface border border-line rounded-md px-3 text-sm"><option value="relevance">Best match</option><option value="newest">Newest</option><option value="highest-pay">Highest pay</option></select>
            </form>
            <div className="flex flex-wrap items-center gap-2"><span className="text-xs text-ink-tertiary inline-flex items-center gap-1 pr-1"><SlidersHorizontal className="w-3.5 h-3.5" />Work mode:</span>{['all', 'remote', 'hybrid', 'onsite'].map((mode) => (<button key={mode} type="button" onClick={() => applyFilters({ workplace: mode })} className={`min-h-[36px] px-3.5 rounded-full border text-xs font-medium ${workplace === mode ? 'bg-pine text-white border-pine' : 'bg-surface border-line text-ink-secondary'}`}>{mode === 'all' ? 'Any' : mode[0].toUpperCase() + mode.slice(1)}</button>))}</div>
          </div>
          {filteredJobs.length === 0 ? (
            <div className="my-16 max-w-md mx-auto text-center space-y-4"><div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center"><Briefcase className="w-5 h-5 text-ink-secondary" /></div><h2 className="font-editorial text-2xl">No openings match these filters</h2><button type="button" onClick={clearFilters} className="min-h-[44px] px-5 rounded-md bg-pine text-white text-sm font-medium">Clear filters</button></div>
          ) : (
            <div className="grid lg:grid-cols-[minmax(320px,390px)_1fr] gap-6 py-6 items-start">
              <div className="space-y-2.5">{filteredJobs.map((job) => (<button key={job.id} type="button" onClick={() => { setSelectedJobId(job.id); if (window.innerWidth < 1024) setMobileDetailOpen(true); }} className={`w-full text-left p-4 rounded-xl border ${selectedJob?.id === job.id ? 'bg-surface border-pine ring-1 ring-pine' : 'bg-surface border-line hover:border-line-strong'}`}><div className="flex items-start gap-3"><CompanyMonogram name={job.company} size="sm" /><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold leading-snug">{job.title}</h3><span className="text-xs font-semibold text-pine font-metric shrink-0">{job.match?.score ?? 0}%</span></div><p className="mt-0.5 text-xs text-ink-secondary">{job.company}</p><div className="mt-2 flex flex-wrap gap-x-2.5 text-xs text-ink-secondary"><span>{job.city}</span><span>·</span><span className="font-metric">{formatCurrencyRange(job.salary)}</span><span>·</span><span>{job.experienceLabel}</span></div><div className="mt-2 flex items-center justify-between text-[11px] text-ink-tertiary"><span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{job.postedDaysAgo}d ago</span>{trackerStateFor(job.id) && <span className="px-2 py-0.5 rounded bg-pine-tint text-pine font-medium capitalize">{trackerStateFor(job.id)}</span>}</div></div></div></button>))}</div>
              <div className="hidden lg:block sticky top-[132px] bg-surface border border-line rounded-xl p-7 max-h-[calc(100vh-156px)] overflow-y-auto shadow-paper">{renderJobDetail(selectedJob)}</div>
            </div>
          )}
          <Modal open={mobileDetailOpen && Boolean(selectedJob)} onClose={() => setMobileDetailOpen(false)} title={selectedJob?.company || 'Job details'} variant="drawer">{renderJobDetail(selectedJob)}</Modal>
        </>
      )}

      <JobPreferencesModal open={prefsOpen} onClose={() => setPrefsOpen(false)} prefs={candidate.jobPreferences} onSave={(next) => { setCandidate((p) => ({ ...p, jobPreferences: next })); showToast('Job preferences saved'); }} />
      <SearchAgentModal open={agentOpen} onClose={() => setAgentOpen(false)} rules={candidate.searchAgentRules || []} onChange={(next) => setCandidate((p) => ({ ...p, searchAgentRules: next }))} />
      <SubmitJobLinkModal open={submitLinkOpen} onClose={() => setSubmitLinkOpen(false)} onAddJob={addCustomTrackerJob} />
      <AdvancedTwinnyModal open={Boolean(prepJobId)} onClose={() => setPrepJobId(null)} candidate={candidate} jobs={jobs} initialMode="interview" initialJobId={prepJobId} showToast={showToast} />
    </div>
  );
}
