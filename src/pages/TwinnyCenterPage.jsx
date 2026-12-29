import React, { useState, useMemo } from 'react';
import {
  Send, Lock, Download, ShieldCheck, Cpu, GraduationCap, Calculator,
  Compass, MessageSquare, Zap, Eye, EyeOff, CheckCircle2, ArrowRight, Volume2,
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { TwinnyRobotStage } from '../components/TwinnyRobotStage.jsx';
import { TwinnyExplainerModal } from '../components/TwinnyExplainerModal.jsx';
import {
  answerAsTwinny,
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  calculateIndianCtcBreakdown,
  buildCareerRoadmap,
  generateTwinnyDossierHtml,
  computeTotalExperienceMonths,
  formatExperienceMonths,
  computeDossierReadiness,
} from '../lib/engine.js';

const MODES = [
  { id: 'qa', label: 'Recruiter Screening', status: 'Screening Recruiters', icon: MessageSquare },
  { id: 'brain', label: 'Memory Graph', status: 'Syncing Memory Core', icon: Cpu },
  { id: 'interview', label: 'Interview Coach', status: 'Coaching Mode', icon: GraduationCap },
  { id: 'salary', label: 'CTC Negotiator', status: 'Analyzing Offers', icon: Calculator },
  { id: 'roadmap', label: '4-Week Roadmap', status: 'Mapping Skills', icon: Compass },
];

export function TwinnyCenterPage() {
  const { candidate, setCandidate, jobs, navigate, showToast } = useApp();
  const [mode, setMode] = useState('qa');
  const [explainerOpen, setExplainerOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id || null);
  const selectedJob = useMemo(() => jobs.find((j) => j.id === selectedJobId) || jobs[0], [jobs, selectedJobId]);

  // Q&A state
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: candidate.customize?.greeting || `Online. I am ${candidate.preferredName}'s digital twin — ask me anything a recruiter would screen.`,
      citations: ['Resume', 'Privacy Gate'],
      confidence: 'Verified',
    },
  ]);

  // Coach / Salary / Roadmap
  const questions = useMemo(() => generateInterviewQuestions(selectedJob, candidate), [selectedJob, candidate]);
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const evaluation = useMemo(() => (practiceAnswer.trim() ? evaluateInterviewAnswer(practiceAnswer) : null), [practiceAnswer]);
  const [offerInr, setOfferInr] = useState(candidate.hiring?.pay?.amount || 500000);
  const ctc = useMemo(() => calculateIndianCtcBreakdown(offerInr), [offerInr]);
  const roadmap = useMemo(() => (selectedJob ? buildCareerRoadmap(candidate, selectedJob) : null), [candidate, selectedJob]);

  const expLabel = formatExperienceMonths(computeTotalExperienceMonths(candidate.experiences));
  const readiness = computeDossierReadiness(candidate);
  const activeModeObj = MODES.find((m) => m.id === mode) || MODES[0];

  const sendChat = (raw) => {
    const q = (raw ?? chatInput).trim();
    if (!q) return;
    const reply = answerAsTwinny(q, candidate);
    setMessages((p) => [
      ...p,
      { role: 'user', text: q },
      { role: 'assistant', text: reply.text, citations: reply.citations, confidence: reply.confidence, withheldCount: reply.withheld.length },
    ]);
    setChatInput('');
  };

  const togglePrivacy = (key) => {
    setCandidate((prev) => ({
      ...prev,
      privacy: { ...prev.privacy, [key]: prev.privacy[key] === 'share' ? 'hidden' : 'share' },
    }));
  };

  const downloadDossier = () => {
    const blob = new Blob([generateTwinnyDossierHtml(candidate)], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${candidate.preferredName}_Twinny_Executive_Brief.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported privacy-safe Executive Dossier');
  };

  const memoryNodes = [
    { label: 'Work Experience', value: `${candidate.experiences.length} roles (${expLabel})`, detail: candidate.experiences.map((e) => e.company).join(', ') },
    { label: 'Shipped Projects', value: `${candidate.projects.length} verified`, detail: candidate.projects.map((p) => p.title.split(' ')[0]).join(', ') },
    { label: 'Certifications', value: `${candidate.certifications.length} parsed`, detail: candidate.certifications.map((c) => c.issuer).join(', ') },
    { label: 'Context Stories', value: `${candidate.stories.filter((s) => s.status === 'completed').length}/${candidate.stories.length} told`, detail: 'Situation, impact & trade-offs' },
    { label: 'Guardrail Rules', value: `${(candidate.customize?.rules || []).filter((r) => r.enabled).length} active`, detail: `Voice: ${candidate.customize?.voice || 'concise'}` },
    { label: 'Auto-Apply Dossier', value: `${readiness.pct}% complete`, detail: `${readiness.filled}/${readiness.total} portal fields ready` },
  ];

  return (
    <div className="bg-canvas min-h-screen">
      {/* Dark Digital Twin Robot Command Stage */}
      <section className="bg-obsidian text-canvas border-b border-obsidian-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* 360° Interactive Metallic 3D Robot Inspector */}
            <div className="lg:col-span-5 flex justify-center">
              <TwinnyRobotStage
                name={`${candidate.preferredName}'s Twinny`}
                statusLabel={activeModeObj.status}
                metaLabel="MK-IV · 3D"
                mode={mode}
                isSpeaking={explainerOpen}
                inspect
                showInspector
              />
            </div>

            {/* Right controls + quick privacy matrix */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h1 className="font-editorial text-4xl sm:text-5xl text-white leading-[1.05]">
                  Your digital double for every recruiter screen and job portal.
                </h1>
                <p className="mt-3 text-base text-canvas/75 max-w-[60ch] leading-relaxed">
                  Twinny represents {candidate.fullName} using verified resume facts, stories, and guardrails — never leaking blocked contact details, and powering instant auto-apply via your {readiness.pct}%-complete Master Dossier.
                </p>
              </div>

              {/* Quick Live Privacy Switches */}
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'pay', label: 'Pay' },
                  { key: 'notice', label: 'Notice' },
                  { key: 'profileLinks', label: 'Links' },
                  { key: 'email', label: 'Email' },
                  { key: 'phone', label: 'Phone' },
                ].map((item) => {
                  const shared = candidate.privacy[item.key] === 'share';
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={shared}
                      onClick={() => togglePrivacy(item.key)}
                      className={`min-h-[36px] px-3 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                        shared ? 'bg-moss text-obsidian border-moss font-semibold' : 'bg-obsidian-soft border-white/15 text-canvas/80 hover:border-white/40'
                      }`}
                    >
                      {shared ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {item.label}: {shared ? 'Shared' : 'Hidden'}
                    </button>
                  );
                })}
              </div>

              {/* Jump actions */}
              <div className="flex flex-wrap gap-3 pt-1">
                <button type="button" onClick={() => setExplainerOpen(true)} className="min-h-[42px] px-4 rounded-md border border-moss/60 text-moss text-sm font-semibold hover:bg-moss hover:text-obsidian inline-flex items-center gap-1.5 transition-colors">
                  <Volume2 className="w-4 h-4" />
                  What is Twinny?
                </button>
                <button type="button" onClick={downloadDossier} className="min-h-[42px] px-4 rounded-md border border-white/25 text-white text-sm font-medium hover:bg-white/10 inline-flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-moss" />
                  Export brief
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/auto-apply')}
                  className="min-h-[44px] px-5 rounded-md bg-moss text-obsidian text-sm font-semibold hover:bg-moss-hover inline-flex items-center gap-2 transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  Auto-Apply Agent ({readiness.pct}% ready)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/profile')}
                  className="min-h-[44px] px-5 rounded-md border border-white/20 text-white text-sm font-medium hover:bg-white/10 inline-flex items-center gap-2 transition-colors"
                >
                  Edit Twinny Profile &amp; Rules
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 5-Mode Workbench */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="chip-scroll flex items-center gap-1 border-b border-line" role="tablist">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.id)}
                className={`min-h-[46px] px-4 text-sm font-medium border-b-2 inline-flex items-center gap-2 shrink-0 whitespace-nowrap transition-colors ${
                  active ? 'border-pine text-pine' : 'border-transparent text-ink-secondary hover:text-ink'
                }`}
              >
                <m.icon className="w-4 h-4" />
                {m.label}
              </button>
            );
          })}
        </div>

        {(mode === 'interview' || mode === 'roadmap') && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label htmlFor="tc-job" className="font-semibold text-ink-secondary">Target role context:</label>
            <select
              id="tc-job"
              value={selectedJobId}
              onChange={(e) => { setSelectedJobId(e.target.value); setActiveQIdx(0); setPracticeAnswer(''); }}
              className="min-h-[38px] px-3 rounded-md border border-line bg-surface text-ink font-medium"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title} — {j.company} ({j.city})</option>
              ))}
            </select>
          </div>
        )}

        {/* Mode 1: Recruiter Screening */}
        {mode === 'qa' && (
          <div className="tab-panel grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-surface border border-line rounded-xl overflow-hidden flex flex-col">
              <div className="px-5 py-3 border-b border-line bg-canvas flex flex-wrap gap-1.5">
                {['Experience & shipped projects?', 'Expected pay & notice period?', 'Share email, phone, and LinkedIn.', 'Any awards or certifications?'].map((q) => (
                  <button key={q} type="button" onClick={() => sendChat(q)} className="px-3 py-1 rounded-md bg-surface border border-line text-xs text-ink hover:border-pine transition-colors">{q}</button>
                ))}
              </div>
              <div className="h-[360px] overflow-y-auto p-5 space-y-3.5">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-lg px-4 py-3 text-sm leading-relaxed ${m.role === 'user' ? 'bg-obsidian text-white' : 'bg-canvas border border-line text-ink'}`}>
                      <p>{m.text}</p>
                      {m.role === 'assistant' && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-metric">
                          {m.confidence && <span className={`px-2 py-0.5 rounded ${m.confidence === 'Redacted' ? 'bg-brass-tint text-brass' : 'bg-verified-tint text-verified'}`}>{m.confidence}</span>}
                          {(m.citations || []).map((c) => (<span key={c} className="px-2 py-0.5 rounded bg-muted text-ink-secondary">{c}</span>))}
                          {m.withheldCount > 0 && <span className="inline-flex items-center gap-1 text-ink-tertiary"><Lock className="w-2.5 h-2.5" />{m.withheldCount} fields omitted</span>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); sendChat(); }} className="p-3 border-t border-line bg-canvas flex gap-2">
                <input aria-label="Ask Twinny" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask like a recruiter screening this candidate..." className="flex-1 min-h-[42px] px-3 rounded-md border border-line bg-surface text-sm focus:outline-none focus:border-pine" />
                <button type="submit" className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-semibold inline-flex items-center gap-1.5"><Send className="w-4 h-4" />Ask</button>
              </form>
            </div>
            <aside className="lg:col-span-4 bg-surface border border-line rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-pine" />Active verification policy</h2>
              <p className="text-xs text-ink-secondary leading-relaxed">Twinny answers strictly from verified sources below and strips every hidden field before text is composed.</p>
              <ul className="space-y-2 text-xs text-ink pt-1">
                {memoryNodes.slice(0, 5).map((n) => (
                  <li key={n.label} className="flex justify-between border-b border-line pb-1.5">
                    <span className="text-ink-secondary">{n.label}</span>
                    <span className="font-semibold font-metric">{n.value}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        )}

        {/* Mode 2: Memory Graph */}
        {mode === 'brain' && (
          <div className="tab-panel grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {memoryNodes.map((node) => (
              <div key={node.label} className="bg-surface border border-line rounded-xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-secondary">{node.label}</span>
                  <CheckCircle2 className="w-4 h-4 text-verified" />
                </div>
                <p className="font-editorial text-3xl text-ink font-metric">{node.value}</p>
                <p className="text-xs text-ink-secondary">{node.detail}</p>
              </div>
            ))}
          </div>
        )}

        {/* Mode 3: Interview Coach */}
        {mode === 'interview' && (
          <div className="tab-panel max-w-4xl space-y-4">
            <div className="flex flex-wrap gap-2">
              {questions.map((q, idx) => (
                <button key={q.id} type="button" onClick={() => setActiveQIdx(idx)} className={`px-3.5 py-2 rounded-md border text-xs font-medium ${activeQIdx === idx ? 'bg-pine text-white border-pine' : 'bg-surface border-line'}`}>Q{idx + 1}: {q.type}</button>
              ))}
            </div>
            <div className="p-5 rounded-xl bg-obsidian text-canvas text-base leading-relaxed">
              <p className="text-xs font-metric text-moss mb-1.5">{questions[activeQIdx]?.type}</p>
              {questions[activeQIdx]?.prompt}
            </div>
            <textarea rows={5} value={practiceAnswer} onChange={(e) => setPracticeAnswer(e.target.value)} placeholder="Type your STAR answer (Situation → Action → Result with concrete metrics)..." className="w-full p-4 rounded-xl border border-line bg-surface text-sm" />
            {evaluation && (
              <div className="p-5 rounded-xl bg-surface border border-line space-y-2">
                <div className="flex items-center justify-between"><span className="text-sm font-semibold">STAR coaching score</span><span className="font-editorial text-4xl text-pine font-metric">{evaluation.score}/100</span></div>
                <ul className="list-disc pl-5 text-xs text-ink-secondary space-y-1">{evaluation.feedback.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            )}
          </div>
        )}

        {/* Mode 4: CTC Negotiator */}
        {mode === 'salary' && (
          <div className="tab-panel max-w-4xl space-y-4">
            <div className="bg-surface border border-line rounded-xl p-6 flex flex-wrap items-center gap-6">
              <div className="w-full sm:flex-1 sm:min-w-[220px]">
                <label htmlFor="tc-ctc" className="block text-sm font-semibold mb-2">Annual CTC: <span className="text-pine font-metric">₹{ctc.lpa} LPA</span></label>
                <input id="tc-ctc" type="range" min="300000" max="3000000" step="50000" value={offerInr} onChange={(e) => setOfferInr(Number(e.target.value))} className="w-full" />
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-tertiary">Est. monthly in-hand</p>
                <p className="font-editorial text-4xl text-pine font-metric">₹{new Intl.NumberFormat('en-IN').format(ctc.estimatedMonthlyInHand)}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-surface border border-line"><p className="text-xs text-ink-tertiary">Fixed base (82%)</p><p className="mt-1 font-editorial text-3xl font-metric">₹{(ctc.fixedBase / 100000).toFixed(2)} LPA</p></div>
              <div className="p-5 rounded-xl bg-surface border border-line"><p className="text-xs text-ink-tertiary">Variable bonus (10%)</p><p className="mt-1 font-editorial text-3xl font-metric">₹{(ctc.variableBonus / 100000).toFixed(2)} LPA</p></div>
              <div className="p-5 rounded-xl bg-surface border border-line"><p className="text-xs text-ink-tertiary">PF &amp; benefits (8%)</p><p className="mt-1 font-editorial text-3xl font-metric">₹{(ctc.employerBenefits / 100000).toFixed(2)} LPA</p></div>
            </div>
            <div className="p-5 rounded-xl bg-pine-tint border border-pine-border space-y-2">
              <p className="text-xs font-semibold text-pine">Negotiation points</p>
              <ul className="list-disc pl-5 text-sm text-ink space-y-1">{ctc.talkingPoints.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        )}

        {/* Mode 5: 4-Week Roadmap */}
        {mode === 'roadmap' && roadmap && (
          <div className="tab-panel max-w-4xl space-y-4">
            <div className="p-5 rounded-xl bg-obsidian text-canvas flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs text-moss font-metric">Match readiness</p><p className="text-lg font-semibold text-white">{selectedJob.title} · {selectedJob.company}</p></div>
              <span className="font-editorial text-4xl text-moss font-metric">{roadmap.matchScore}%</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {roadmap.plan.map((step) => (
                <div key={step.week} className="p-5 rounded-xl bg-surface border border-line space-y-1.5">
                  <p className="text-xs font-metric font-semibold text-pine">{step.week} — {step.focus}</p>
                  <p className="text-sm text-ink-secondary leading-relaxed">{step.action}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <TwinnyExplainerModal open={explainerOpen} onClose={() => setExplainerOpen(false)} />
    </div>
  );
}
