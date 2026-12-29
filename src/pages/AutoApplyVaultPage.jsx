import React, { useState, useMemo } from 'react';
import {
  Zap, CheckCircle2, Play, FileCheck, Shield, Clock, Eye,
  Download, Undo2, AlertTriangle, CheckSquare, Square,
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import {
  computeDossierReadiness,
  buildPortalFieldPreview,
  generateCoverLetter,
  filterJobs,
  ETHNICITY_OPTIONS,
  COUNTRY_OPTIONS,
} from '../lib/engine.js';
import { Modal } from '../components/Modal.jsx';

export function AutoApplyVaultPage() {
  const { candidate, setCandidate, jobs, tracker, saveJobToTracker, removeTrackerItem, showToast } = useApp();
  const [section, setSection] = useState('agent');
  const [previewJobId, setPreviewJobId] = useState(null);
  const [previewTab, setPreviewTab] = useState('fields');
  const [isScanning, setIsScanning] = useState(false);
  const [quickFilter, setQuickFilter] = useState('all'); // 'all' | 'top' | 'remote'
  const [deselectedIds, setDeselectedIds] = useState([]);

  const d = candidate.applicationDossier || {};
  const rules = candidate.autoApplyRules || { postedWithinHours: 72, excludedCompanies: '', instantMode: true };
  const readiness = useMemo(() => computeDossierReadiness(candidate), [candidate]);

  const maxDays = Math.max(1, Math.ceil((rules.postedWithinHours || 72) / 24));
  const blocked = (rules.excludedCompanies || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const alreadyAppliedSet = useMemo(
    () => new Set(tracker.filter((t) => t.stage === 'applied').map((t) => t.jobId)),
    [tracker]
  );

  const eligibleJobs = useMemo(() => {
    const minScore = candidate.autoApply?.minMatchScore ?? 80;
    return filterJobs(jobs, { candidate, sort: 'relevance' }).filter((j) => {
      if ((j.postedDaysAgo ?? 99) > maxDays) return false;
      if ((j.match?.score ?? 0) < minScore) return false;
      if (blocked.some((b) => j.company.toLowerCase().includes(b))) return false;
      if (quickFilter === 'top' && (j.match?.score ?? 0) < 85) return false;
      if (quickFilter === 'remote' && j.workplace !== 'remote') return false;
      return true;
    });
  }, [jobs, candidate, maxDays, blocked, quickFilter]);

  const freshUnapplied = useMemo(
    () => eligibleJobs.filter((j) => !alreadyAppliedSet.has(j.id)),
    [eligibleJobs, alreadyAppliedSet]
  );

  const selectedQueue = useMemo(
    () => freshUnapplied.filter((j) => !deselectedIds.includes(j.id)),
    [freshUnapplied, deselectedIds]
  );

  const toggleJobSelection = (jobId) => {
    setDeselectedIds((prev) => (prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]));
  };

  const dailyLimit = candidate.autoApply?.dailyLimit ?? 5;
  const appliedTodayCount = (candidate.autoApplyLog || []).length;
  const remainingQuota = Math.max(0, dailyLimit - appliedTodayCount);

  const updateDossier = (patch) => {
    setCandidate((p) => ({ ...p, applicationDossier: { ...p.applicationDossier, ...patch } }));
  };
  const updateAnswer = (key, val) => {
    setCandidate((p) => ({
      ...p,
      applicationDossier: {
        ...p.applicationDossier,
        customAnswers: { ...p.applicationDossier.customAnswers, [key]: val },
      },
    }));
  };

  const runBatchAutoApply = () => {
    if (!d.consentToAutoSubmit) {
      showToast('Enable Auto-Apply consent under Portal Q&A & Consent first', 'error');
      setSection('answers');
      return;
    }
    const batch = selectedQueue.slice(0, Math.max(1, remainingQuota || dailyLimit));
    if (!batch.length) {
      showToast('Select at least one fresh unapplied role first');
      return;
    }
    setIsScanning(true);
    window.setTimeout(() => {
      const newLogs = batch.map((job) => {
        saveJobToTracker(job, 'applied');
        return {
          id: `log-${Date.now()}-${job.id}`,
          jobId: job.id,
          title: job.title,
          company: job.company,
          score: job.match?.score ?? 0,
          fieldsFilled: readiness.filled,
          fieldsTotal: readiness.total,
          appliedAt: 'Just now (Demo)',
          status: 'Submitted (demo)',
        };
      });
      setCandidate((p) => ({ ...p, autoApplyLog: [...newLogs, ...(p.autoApplyLog || [])] }));
      setIsScanning(false);
      showToast(`Auto-filled & queued ${batch.length} ${batch.length === 1 ? 'role' : 'roles'} (demo)`);
    }, 650);
  };

  const undoReceipt = (log) => {
    setCandidate((p) => ({ ...p, autoApplyLog: (p.autoApplyLog || []).filter((item) => item.id !== log.id) }));
    const trkMatch = tracker.find((t) => t.jobId === log.jobId && t.stage === 'applied');
    if (trkMatch) removeTrackerItem(trkMatch.id);
    showToast(`Undid demo application for ${log.company}`);
  };

  const exportDossierJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      readinessPct: readiness.pct,
      candidate: { fullName: candidate.fullName, email: candidate.email, phone: candidate.phone, city: candidate.city, state: candidate.state, country: candidate.country, links: candidate.links },
      employmentInfo: candidate.employmentInfo,
      hiring: candidate.hiring,
      applicationDossier: d,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${candidate.preferredName || 'Koluvu'}_Application_Dossier.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported portable JSON dossier');
  };

  const jumpToMissingField = (label) => {
    if (/answer|signature|consent/i.test(label)) setSection('answers');
    else if (/ctc|12th|10th|backlog|non-compete|cgpa/i.test(label)) setSection('comp');
    else setSection('identity');
  };

  const previewJob = jobs.find((j) => j.id === previewJobId) || eligibleJobs[0] || jobs[0];
  const fieldPreview = useMemo(() => buildPortalFieldPreview(candidate, previewJob), [candidate, previewJob]);
  const tailoredCoverNote = useMemo(
    () => (previewJob ? generateCoverLetter(candidate, previewJob.title, previewJob.company) : ''),
    [candidate, previewJob]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
      {/* Header with compact KPI telemetry */}
      <div className="bg-obsidian text-white rounded-2xl p-6 sm:p-8 border border-obsidian-line space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-metric text-moss">Optimized local demo · never submits real external applications</p>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white leading-tight">
              Instant Auto-Apply Agent &amp; Dossier
            </h1>
            <p className="text-sm text-white/80">
              One 30-field profile pre-mapped for Workday, Greenhouse, Lever, Ashby &amp; Naukri — with automatic deduplication, inline missing-field fixes, batch selection, and tailored cover notes.
            </p>
          </div>
          <button
            type="button"
            onClick={exportDossierJson}
            className="min-h-[40px] px-4 rounded-md border border-white/25 text-white text-xs font-semibold hover:bg-white/10 inline-flex items-center gap-2 self-start lg:self-center whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-moss" />
            Export dossier JSON
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-obsidian-line">
          <div className="bg-obsidian-soft rounded-xl p-4 border border-white/10">
            <p className="text-[11px] text-white/70">Dossier readiness</p>
            <p className="font-editorial text-3xl text-moss font-metric mt-0.5">{readiness.pct}%</p>
            <p className="text-[11px] text-white/65">{readiness.filled}/{readiness.total} fields</p>
          </div>
          <div className="bg-obsidian-soft rounded-xl p-4 border border-white/10">
            <p className="text-[11px] text-white/70">Fresh unapplied</p>
            <p className="font-editorial text-3xl text-white font-metric mt-0.5">{freshUnapplied.length}</p>
            <p className="text-[11px] text-white/65">{alreadyAppliedSet.size} already skipped</p>
          </div>
          <div className="bg-obsidian-soft rounded-xl p-4 border border-white/10">
            <p className="text-[11px] text-white/70">Selected for batch</p>
            <p className="font-editorial text-3xl text-white font-metric mt-0.5">{selectedQueue.length}</p>
            <p className="text-[11px] text-white/65">Pre-filtered ≥{candidate.autoApply?.minMatchScore ?? 80}%</p>
          </div>
          <div className="bg-obsidian-soft rounded-xl p-4 border border-white/10">
            <p className="text-[11px] text-white/70">Daily quota used</p>
            <p className="font-editorial text-3xl text-white font-metric mt-0.5">{appliedTodayCount} / {dailyLimit}</p>
            <p className="text-[11px] text-white/65">{remainingQuota} remaining today</p>
          </div>
        </div>
      </div>

      {/* Inline missing field optimizer banner */}
      {readiness.missing.length > 0 && (
        <div className="bg-brass-tint border border-brass/30 rounded-xl p-4 flex flex-wrap items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-brass shrink-0" />
          <span className="text-xs font-semibold text-brass">Quick fix ({readiness.missing.length} missing):</span>
          <div className="flex flex-wrap gap-1.5">
            {readiness.missing.map((lbl) => (
              <button key={lbl} type="button" onClick={() => jumpToMissingField(lbl)} className="px-2.5 py-1 rounded bg-surface border border-brass/30 text-[11px] font-medium text-ink hover:border-pine">
                + {lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Section tabs */}
      <div className="chip-scroll flex gap-1 border-b border-line" role="tablist">
        {[
          { id: 'agent', label: `Auto-Apply Queue (${freshUnapplied.length} ready)` },
          { id: 'identity', label: '1. Identity & Mobility' },
          { id: 'comp', label: '2. Pay & Academics' },
          { id: 'answers', label: '3. Portal Q&A & Consent' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={section === t.id}
            onClick={() => setSection(t.id)}
            className={`min-h-[44px] px-4 text-sm font-medium border-b-2 shrink-0 whitespace-nowrap ${
              section === t.id ? 'border-pine text-pine font-semibold' : 'border-transparent text-ink-secondary hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: AGENT CONSOLE */}
      {section === 'agent' && (
        <div className="tab-panel grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-surface border border-line rounded-xl p-5 space-y-4">
            <h2 className="font-editorial text-2xl text-ink">Targeting rules</h2>
            <div>
              <label htmlFor="aa-fresh" className="block text-xs font-semibold mb-1">Freshness window</label>
              <select
                id="aa-fresh"
                value={rules.postedWithinHours}
                onChange={(e) => setCandidate((p) => ({ ...p, autoApplyRules: { ...p.autoApplyRules, postedWithinHours: Number(e.target.value) } }))}
                className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"
              >
                <option value={24}>Last 24 hours</option>
                <option value={72}>Last 3 days</option>
                <option value={168}>Last 7 days</option>
              </select>
            </div>
            <div>
              <label htmlFor="aa-score" className="block text-xs font-semibold mb-1">Minimum match score: <span className="font-metric text-pine">{candidate.autoApply?.minMatchScore ?? 80}%</span></label>
              <input
                id="aa-score"
                type="range"
                min="50"
                max="95"
                step="5"
                value={candidate.autoApply?.minMatchScore ?? 80}
                onChange={(e) => setCandidate((p) => ({ ...p, autoApply: { ...p.autoApply, minMatchScore: Number(e.target.value) } }))}
                className="w-full"
              />
            </div>
            <div>
              <label htmlFor="aa-cap" className="block text-xs font-semibold mb-1">Daily cap</label>
              <input
                id="aa-cap"
                type="number"
                min="1"
                max="25"
                value={dailyLimit}
                onChange={(e) => setCandidate((p) => ({ ...p, autoApply: { ...p.autoApply, dailyLimit: Number(e.target.value) || 1 } }))}
                className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric"
              />
            </div>
            <div>
              <label htmlFor="aa-blk" className="block text-xs font-semibold mb-1">Excluded companies</label>
              <input
                id="aa-blk"
                value={rules.excludedCompanies || ''}
                onChange={(e) => setCandidate((p) => ({ ...p, autoApplyRules: { ...p.autoApplyRules, excludedCompanies: e.target.value } }))}
                placeholder="Comma-separated names"
                className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"
              />
            </div>
            <button
              type="button"
              onClick={runBatchAutoApply}
              disabled={isScanning || selectedQueue.length === 0}
              className="w-full min-h-[44px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isScanning ? <Clock className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {isScanning ? 'Filling portal fields...' : `Apply selected (${selectedQueue.length})`}
            </button>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="bg-surface border border-line rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl text-ink">Eligible openings ({eligibleJobs.length})</h2>
                <div className="flex flex-wrap gap-1.5">
                  {[['all', 'All fresh'], ['top', '≥85% fit'], ['remote', 'Remote']].map(([id, label]) => (
                    <button key={id} type="button" onClick={() => setQuickFilter(id)} className={`px-2.5 py-1 rounded text-xs font-medium border ${quickFilter === id ? 'bg-obsidian text-white border-obsidian' : 'bg-canvas border-line text-ink-secondary'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {eligibleJobs.length === 0 ? (
                <p className="text-sm text-ink-secondary py-4">No roles match these filters. Widen the freshness window to 7 days or lower the minimum match score.</p>
              ) : (
                <div className="divide-y divide-line">
                  {eligibleJobs.map((job) => {
                    const isDup = alreadyAppliedSet.has(job.id);
                    const checked = !isDup && !deselectedIds.includes(job.id);
                    return (
                      <div key={job.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <button
                            type="button"
                            disabled={isDup}
                            aria-label={isDup ? 'Already applied' : `Select ${job.title}`}
                            onClick={() => toggleJobSelection(job.id)}
                            className="mt-0.5 text-pine disabled:opacity-40 shrink-0"
                          >
                            {checked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-ink-tertiary" />}
                          </button>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">{job.title}</p>
                            <p className="text-xs text-ink-secondary">
                              {job.company} · {job.city} · {job.workplace} · Posted {job.postedDaysAgo}d ago · <span className="text-pine font-semibold font-metric">{job.match?.score}%</span>
                              {isDup && <span className="ml-2 px-1.5 py-0.5 rounded bg-muted text-ink-secondary text-[10px]">Already applied</span>}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setPreviewJobId(job.id); setPreviewTab('fields'); }}
                          className="min-h-[34px] px-3 rounded-md border border-line bg-canvas text-xs font-medium inline-flex items-center gap-1.5 hover:border-pine hover:text-pine whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect payload
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-surface border border-line rounded-xl p-5 space-y-3">
              <h2 className="font-editorial text-2xl text-ink">Submission receipt log</h2>
              {(candidate.autoApplyLog || []).length === 0 ? (
                <p className="text-xs text-ink-secondary py-2">No receipts yet — run a batch demo apply above.</p>
              ) : (
                <div className="divide-y divide-line">
                  {(candidate.autoApplyLog || []).map((log) => (
                    <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-ink">{log.title} — {log.company}</p>
                        <p className="text-ink-secondary font-metric">{log.fieldsFilled}/{log.fieldsTotal} fields filled · {log.appliedAt}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-verified-tint text-verified font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {log.status}
                        </span>
                        <button type="button" onClick={() => undoReceipt(log)} aria-label={`Undo ${log.company}`} className="p-1.5 rounded border border-line text-ink-secondary hover:text-crimson hover:border-crimson-border">
                          <Undo2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: IDENTITY & MOBILITY */}
      {section === 'identity' && (
        <div className="tab-panel bg-surface border border-line rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['legalFirstName', 'Legal First Name'],
            ['legalMiddleName', 'Legal Middle Name (optional)'],
            ['legalLastName', 'Legal Last Name'],
            ['addressLine', 'Current Address / Area'],
            ['pinCode', 'PIN / Postal Code'],
            ['dateOfBirth', 'Date of Birth (optional, private)'],
            ['earliestJoinDate', 'Earliest Joining Date'],
            ['shiftFlexibility', 'Shift Flexibility'],
            ['travelWillingness', 'Travel Willingness'],
            ['languagesSpoken', 'Languages Spoken'],
            ['referralSource', 'Default Referral Source'],
            ['twitterUrl', 'X / Twitter URL (optional)'],
          ].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`dos-${key}`} className="block text-xs font-semibold text-ink mb-1">{label}</label>
              <input
                id={`dos-${key}`}
                type={key === 'dateOfBirth' || key === 'earliestJoinDate' ? 'date' : 'text'}
                value={d[key] || ''}
                onChange={(e) => updateDossier({ [key]: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"
              />
            </div>
          ))}
          <div className="sm:col-span-2 lg:col-span-3 pt-2 flex flex-wrap gap-2">
            {COUNTRY_OPTIONS.map((c) => {
              const active = (candidate.employmentInfo?.authorizedCountries || []).includes(c.name);
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCandidate((p) => { const list = p.employmentInfo?.authorizedCountries || []; return { ...p, employmentInfo: { ...p.employmentInfo, authorizedCountries: list.includes(c.name) ? list.filter((x) => x !== c.name) : [...list, c.name] } }; })}
                  className={`px-3 py-1.5 rounded-md border text-xs font-medium ${active ? 'bg-pine text-white border-pine' : 'bg-canvas border-line text-ink-secondary'}`}
                >
                  Auth: {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: PAY & ACADEMICS */}
      {section === 'comp' && (
        <div className="tab-panel bg-surface border border-line rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['currentCtcLpa', 'Current CTC (LPA, 0 for fresher)', 'number'],
            ['expectedCtcMinLpa', 'Expected CTC Min (LPA)', 'number'],
            ['expectedCtcMaxLpa', 'Expected CTC Max (LPA)', 'number'],
            ['equityInterest', 'Equity / ESOP Interest', 'text'],
            ['activeBacklogs', 'Active Backlogs', 'text'],
            ['twelfthPercent', '12th / Intermediate Score', 'text'],
            ['tenthPercent', '10th / SSC Score', 'text'],
            ['nonCompete', 'Non-compete Restrictions?', 'text'],
            ['currentlyEmployed', 'Currently Employed?', 'text'],
            ['previouslyEmployedHere', 'Previously Applied / Employed?', 'text'],
            ['transcriptUrl', 'Transcript / Certs URL (optional)', 'url'],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label htmlFor={`dos-${key}`} className="block text-xs font-semibold text-ink mb-1">{label}</label>
              <input
                id={`dos-${key}`}
                type={type}
                value={d[key] ?? ''}
                onChange={(e) => updateDossier({ [key]: type === 'number' ? Number(e.target.value) : e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"
              />
            </div>
          ))}
          <div>
            <label htmlFor="dos-eth" className="block text-xs font-semibold text-ink mb-1">Voluntary EEO Ethnicity (optional)</label>
            <select id="dos-eth" value={candidate.employmentInfo?.ethnicity || ''} onChange={(e) => setCandidate((p) => ({ ...p, employmentInfo: { ...p.employmentInfo, ethnicity: e.target.value } }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">
              <option value="">Prefer not to specify</option>
              {ETHNICITY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* TAB: PORTAL Q&A & CONSENT */}
      {section === 'answers' && (
        <div className="tab-panel bg-surface border border-line rounded-xl p-6 space-y-5">
          {[
            ['whyJoin', 'Standard answer: "Why do you want to join this company?"'],
            ['challengingProject', 'Standard answer: "Describe a challenging project you built."'],
            ['biggestAchievement', 'Standard answer: "What is your biggest measurable achievement?"'],
          ].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`qa-${key}`} className="block text-xs font-semibold text-ink mb-1">{label}</label>
              <textarea id={`qa-${key}`} rows={3} value={d.customAnswers?.[key] || ''} onChange={(e) => updateAnswer(key, e.target.value)} className="w-full p-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
          ))}
          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-line">
            <div>
              <label htmlFor="dos-sig" className="block text-xs font-semibold text-ink mb-1">Electronic signature (legal name)</label>
              <input id="dos-sig" value={d.signatureName || ''} onChange={(e) => updateDossier({ signatureName: e.target.value })} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
            <div className="flex flex-col justify-center gap-2 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={Boolean(d.backgroundCheckConsent)} onChange={(e) => updateDossier({ backgroundCheckConsent: e.target.checked })} />
                <span><Shield className="w-3.5 h-3.5 inline mr-1 text-pine" />Consent to standard background verification</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={Boolean(d.consentToAutoSubmit)} onChange={(e) => updateDossier({ consentToAutoSubmit: e.target.checked })} />
                <span><Zap className="w-3.5 h-3.5 inline mr-1 text-pine" />Allow Auto-Apply Agent (demo simulation) to fill &amp; submit</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Payload Preview Modal — Field Mapping + Auto-Tailored Cover Note */}
      <Modal
        open={Boolean(previewJobId)}
        onClose={() => setPreviewJobId(null)}
        title={`Auto-Fill Payload · ${previewJob?.company || ''}`}
        description={`Mapped fields & tailored note for ${previewJob?.title || ''}.`}
        wide
      >
        <div className="space-y-4">
          <div className="inline-flex rounded-md border border-line bg-canvas p-1">
            <button type="button" onClick={() => setPreviewTab('fields')} className={`px-3 py-1 rounded text-xs font-semibold ${previewTab === 'fields' ? 'bg-surface text-pine shadow-sm' : 'text-ink-secondary'}`}>Mapped Fields ({fieldPreview.length})</button>
            <button type="button" onClick={() => setPreviewTab('cover')} className={`px-3 py-1 rounded text-xs font-semibold ${previewTab === 'cover' ? 'bg-surface text-pine shadow-sm' : 'text-ink-secondary'}`}>Tailored Cover Note</button>
          </div>
          {previewTab === 'fields' ? (
            <div className="divide-y divide-line">
              {fieldPreview.map((row) => (
                <div key={row.field} className="py-2.5 grid sm:grid-cols-[170px_1fr] gap-1 sm:gap-4 text-xs">
                  <span className="font-semibold text-ink-secondary flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5 text-verified shrink-0" />
                    {row.field}
                  </span>
                  <span className="text-ink break-words">{row.value}</span>
                </div>
              ))}
            </div>
          ) : (
            <pre className="whitespace-pre-wrap text-xs leading-relaxed text-ink bg-canvas border border-line rounded-lg p-4 font-sans">{tailoredCoverNote}</pre>
          )}
        </div>
      </Modal>
    </div>
  );
}
