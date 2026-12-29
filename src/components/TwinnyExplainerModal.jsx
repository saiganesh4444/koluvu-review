import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Play, Pause, Volume2, VolumeX, ChevronLeft, ChevronRight, RotateCcw,
  ShieldCheck, Lock, Eye, EyeOff, MessageSquare, FileText, Zap, Compass, Layers,
} from 'lucide-react';
import { Modal } from './Modal.jsx';
import { TwinnyRobotStage } from './TwinnyRobotStage.jsx';

const WALKTHROUGH_STEPS = [
  {
    id: 'overview',
    badge: 'Part 01 · Architecture',
    title: 'Twinny — your structured digital representative',
    mode: 'qa',
    cameraPreset: 'hero',
    narration:
      'Welcome to Twinny. Rather than relying on a static PDF résumé, Twinny operates as a verified, structured representation of your career. Every module — from your profile and knowledge base to job matching and résumé generation — reads from one normalized source of truth. Experience is calculated strictly in calendar months, ensuring overlapping internships are merged accurately and never inflated.',
    parts: [
      { label: 'Single source of truth', detail: 'Updates to roles, projects, or certifications propagate across every tool.' },
      { label: 'Exact tenure math', detail: 'Merges overlapping intervals cleanly (for example, 7 months instead of 2 years).' },
      { label: 'Private by default', detail: 'Remains a private draft until you explicitly choose to publish your link.' },
    ],
    visual: 'identity',
  },
  {
    id: 'optics',
    badge: 'Part 02 · Screening Engine',
    title: 'Optical & voice layer — 24/7 recruiter screening',
    mode: 'qa',
    cameraPreset: 'optics',
    narration:
      'The upper optical and vocal assembly represents Twinny’s recruiter-facing communication engine. Hiring teams can ask role-specific questions anytime through your shareable link. Twinny responds in your selected register — Concise, Warm, or Technical — follows your custom guardrail rules, and attaches transparent source citations referencing your résumé, documented stories, or knowledge notes.',
    parts: [
      { label: 'Controlled tone', detail: 'Switch between Concise, Warm, or Technical communication registers.' },
      { label: 'Source citations', detail: 'Every factual claim tags its origin: Resume, Story, or Knowledge Note.' },
      { label: 'Conversation log', detail: 'Every screening exchange is recorded cleanly inside your Conversations tab.' },
    ],
    visual: 'chat',
  },
  {
    id: 'privacy',
    badge: 'Part 03 · Privacy Harness',
    title: 'Hard privacy gate — engine-layer redaction',
    mode: 'qa',
    cameraPreset: 'wires',
    narration:
      'The braided wiring harness beneath the collar symbolizes Twinny’s strict data-routing discipline. Sensitive attributes — including email, phone number, expected compensation, notice period, work authorization, relocation preference, and profile links — each carry a Share, Ask me, or Hide control. Any restricted field is physically stripped out of the data payload before a response is ever composed, eliminating accidental leaks.',
    parts: [
      { label: 'Granular controls', detail: 'Configure Share, Ask me directly, or Hide independently across seven fields.' },
      { label: 'Pre-generation stripping', detail: 'Restricted URLs, contact details, and pay never enter the reply context.' },
      { label: 'Verified redaction', detail: 'Resolves the profile-link leakage issue observed on the original platform.' },
    ],
    visual: 'privacy',
  },
  {
    id: 'chrono',
    badge: 'Part 04 · Analytical Core',
    title: 'Chrono core — interview coaching, CTC & roadmap',
    mode: 'interview',
    cameraPreset: 'chest',
    narration:
      'Inside the chest inspection window sits the analytical gear core, powering Twinny’s preparation utilities. You can rehearse role-specific technical and behavioral questions with real-time STAR scoring, decompose Indian annual CTC offers into fixed base, variable bonus, benefits, and estimated monthly in-hand pay, follow a tailored four-week skill roadmap, and export a privacy-safe executive brief in one click.',
    parts: [
      { label: 'STAR Interview Coach', detail: 'Evaluates action verbs, outcome clarity, length, and quantitative impact.' },
      { label: 'Indian CTC Negotiator', detail: 'Breaks LPA packages into 82% fixed base, variable, benefits & in-hand.' },
      { label: '4-Week Roadmap & Brief', detail: 'Targets skill gaps per job and exports clean HTML executive snapshots.' },
    ],
    visual: 'coach',
  },
  {
    id: 'toolkit',
    badge: 'Part 05 · Workspace & Auto-Apply',
    title: 'Unified career toolkit & 30-field application dossier',
    mode: 'brain',
    cameraPreset: 'hero',
    narration:
      'Your workspace consolidates the full recruiting workflow: ResumeGPT for conversational editing, a three-step tailored résumé builder, a deterministic ATS score and job-description matcher, an eight-stage application tracker with board and list views, and saved search agents. The Instant Auto-Apply dossier stores thirty standard career-portal fields once, complete with duplicate detection, inline missing-field prompts, tailored cover notes, receipt undo, and portable JSON export.',
    parts: [
      { label: 'Résumé & ATS suite', detail: 'ResumeGPT editor, tailored builder, stop-word-filtered ATS audit & PDF print.' },
      { label: 'Tracker & Search Agents', detail: 'Eight pipeline stages across Board or List view plus custom watchlists.' },
      { label: 'Optimized Auto-Apply', detail: 'Pre-maps Workday, Greenhouse, Lever & Naukri fields in local demo mode.' },
    ],
    visual: 'tools',
  },
  {
    id: 'studio',
    badge: 'Part 06 · Koluvu Student Studio',
    title: 'Custom portfolios, B.Tech builds & anti-fraud escrow',
    mode: 'roadmap',
    cameraPreset: 'back',
    narration:
      'Completing the platform is Koluvu Student Studio. Rather than reselling generic templates, students seeking a portfolio submit their résumé, photographs, certificates, and GitHub repositories to receive competitive quotes from verified makers. Final-year B.Tech teams can select publishable research tracks or submit custom briefs to our constructor team. Every accepted quote runs through neutral thirty, forty, thirty milestone escrow — protecting both client and maker from non-delivery or non-payment.',
    parts: [
      { label: 'Portfolio commissions', detail: 'Submit raw assets once; compare quotes from qualified past-work makers.' },
      { label: 'B.Tech final-year studio', detail: 'IEEE, Springer, Scopus tracks or custom briefs quoted by our team.' },
      { label: '30 / 40 / 30 escrow', detail: '₹0 upfront to makers, watermarked previews, atomic handover & 48h review.' },
    ],
    visual: 'future',
  },
];

/* Score browser voices so Chrome/Edge neural voices win over legacy robotic SAPI voices */
function scoreVoice(voice) {
  const name = voice.name || '';
  const lang = voice.lang || '';
  if (!/^en/i.test(lang)) return -100;
  let score = 0;
  if (/natural|online|neural/i.test(name)) score += 60;
  if (/google/i.test(name)) score += 45;
  if (/microsoft.*(aria|guy|sonia|libby|ryan|neerja|prabhat|ava|andrew|emma|brian)/i.test(name)) score += 55;
  if (/(daniel|samantha|karen|moira|tessa|serena|oliver|rishi)/i.test(name)) score += 40;
  if (/en-GB/i.test(lang)) score += 18;
  if (/en-IN/i.test(lang)) score += 16;
  if (/en-US/i.test(lang)) score += 12;
  // Deprioritize older robotic desktop SAPI defaults
  if (/(microsoft david|microsoft zira|microsoft mark|microsoft heera|microsoft ravi|espeak|festival)/i.test(name)) score -= 35;
  return score;
}

function getSortedEnglishVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices() || [];
  return all
    .filter((v) => /^en/i.test(v.lang))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

function StepPreviewVisual({ visual }) {
  if (visual === 'privacy') {
    return (
      <div className="bg-obsidian text-white rounded-xl p-4 space-y-2 text-xs">
        <p className="font-metric text-[11px] text-moss flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" />Pre-generation payload filter</p>
        {[
          ['Notice period · Immediate', true],
          ['Expected pay · ₹5 LPA', true],
          ['Email address', false],
          ['LinkedIn & GitHub URLs', false],
        ].map(([label, shared]) => (
          <div key={label} className={`px-3 py-2 rounded-lg border flex items-center justify-between ${shared ? 'border-moss/50 bg-obsidian-soft text-white' : 'border-white/10 bg-white/5 text-white/55'}`}>
            <span className="inline-flex items-center gap-1.5">{shared ? <Eye className="w-3.5 h-3.5 text-moss" /> : <EyeOff className="w-3.5 h-3.5" />}{label}</span>
            <span className="font-metric text-[10px]">{shared ? 'INCLUDED' : 'STRIPPED'}</span>
          </div>
        ))}
      </div>
    );
  }
  if (visual === 'chat') {
    return (
      <div className="bg-canvas border border-line rounded-xl p-4 space-y-2.5 text-xs">
        <div className="flex justify-start"><div className="bg-surface border border-line rounded-lg px-3 py-2 max-w-[85%]">Can Arun build deterministically tested Python workflows?</div></div>
        <div className="flex justify-end"><div className="bg-obsidian text-white rounded-lg px-3 py-2 max-w-[92%] space-y-1.5"><p>Yes — 7 months of internship delivery including validation pipelines processing 500+ queries per session.</p><div className="flex gap-1"><span className="px-1.5 py-0.5 rounded bg-white/15 text-moss text-[10px] font-metric">Resume</span><span className="px-1.5 py-0.5 rounded bg-white/15 text-moss text-[10px] font-metric">Story</span></div></div></div>
      </div>
    );
  }
  if (visual === 'tools') {
    return (
      <div className="grid grid-cols-2 gap-2 text-xs">
        {[[FileText, 'ResumeGPT & Builder'], [ShieldCheck, 'ATS Score & Matcher'], [MessageSquare, '8-Stage Tracker'], [Zap, '30-Field Auto-Apply']].map(([Icon, lbl]) => (
          <div key={lbl} className="bg-canvas border border-line rounded-lg p-3 flex items-center gap-2 font-medium text-ink"><Icon className="w-4 h-4 text-pine shrink-0" />{lbl}</div>
        ))}
      </div>
    );
  }
  if (visual === 'coach') {
    return (
      <div className="bg-canvas border border-line rounded-xl p-4 space-y-2 text-xs">
        <div className="flex items-center justify-between"><span className="font-semibold text-ink">STAR Answer Score</span><span className="font-metric text-pine font-semibold">92 / 100</span></div>
        <div className="w-full h-2 rounded-full bg-muted overflow-hidden"><div className="h-full w-[92%] bg-pine rounded-full" /></div>
        <div className="grid grid-cols-3 gap-2 pt-1 text-center"><div className="p-2 rounded bg-surface border border-line"><p className="text-[10px] text-ink-tertiary">CTC</p><p className="font-metric font-semibold">₹5 LPA</p></div><div className="p-2 rounded bg-surface border border-line"><p className="text-[10px] text-ink-tertiary">Fixed</p><p className="font-metric font-semibold">82%</p></div><div className="p-2 rounded bg-surface border border-line"><p className="text-[10px] text-ink-tertiary">Roadmap</p><p className="font-metric font-semibold">4 Weeks</p></div></div>
      </div>
    );
  }
  if (visual === 'future') {
    return (
      <div className="bg-canvas border border-line rounded-xl p-4 grid grid-cols-2 gap-2 text-xs">
        <div className="p-3 rounded-lg bg-surface border border-line space-y-1"><Layers className="w-4 h-4 text-pine" /><p className="font-semibold">Portfolio &amp; B.Tech Studio</p><p className="text-[11px] text-ink-secondary">Verified quotes &amp; custom tracks</p></div>
        <div className="p-3 rounded-lg bg-surface border border-line space-y-1"><Compass className="w-4 h-4 text-pine" /><p className="font-semibold">30 / 40 / 30 Escrow</p><p className="text-[11px] text-ink-secondary">Watermarked preview before release</p></div>
      </div>
    );
  }
  return (
    <div className="bg-canvas border border-line rounded-xl p-4 space-y-2 text-xs">
      <div className="flex items-center justify-between"><span className="font-semibold text-ink">Verified Tenure Calculation</span><span className="px-2 py-0.5 rounded bg-verified-tint text-verified font-metric font-semibold">7 mos exact</span></div>
      <p className="text-ink-secondary leading-relaxed">Overlapping internship dates are merged in calendar months so early-career profiles are matched strictly against relevant roles.</p>
    </div>
  );
}

/**
 * Executive, part-by-part animated overview of Twinny & Koluvu.
 * - Loads asynchronous browser neural/natural voices via `voiceschanged`.
 * - Deprioritizes robotic legacy SAPI voices and lets users switch voices cleanly.
 * - Drives the rebuilt metallic 3D Twinny robot camera directly to each part being narrated.
 */
export function TwinnyExplainerModal({ open, onClose }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(0.96);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [voiceActive, setVoiceActive] = useState(false);
  const [speechSupported] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window);
  const timerRef = useRef(null);

  const step = WALKTHROUGH_STEPS[stepIdx];

  // Load & rank high-quality voices asynchronously (Chrome/Edge populate after voiceschanged)
  useEffect(() => {
    if (!speechSupported) return undefined;
    const refreshVoices = () => {
      const ranked = getSortedEnglishVoices();
      setVoices(ranked);
      setSelectedVoiceURI((prev) => (prev && ranked.some((v) => v.voiceURI === prev) ? prev : ranked[0]?.voiceURI || ''));
    };
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
  }, [speechSupported]);

  const activeVoice = useMemo(
    () => voices.find((v) => v.voiceURI === selectedVoiceURI) || voices[0] || null,
    [voices, selectedVoiceURI]
  );

  const stopAudio = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (speechSupported) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    setVoiceActive(false);
  }, [speechSupported]);

  const advance = useCallback(() => {
    setStepIdx((cur) => {
      if (cur < WALKTHROUGH_STEPS.length - 1) return cur + 1;
      setIsPlaying(false);
      return cur;
    });
  }, []);

  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setIsPlaying(true);
    } else {
      stopAudio();
    }
    return () => stopAudio();
  }, [open, stopAudio]);

  useEffect(() => {
    if (!open || !isPlaying) {
      stopAudio();
      return undefined;
    }
    stopAudio();

    if (speechSupported && !muted) {
      try {
        const utter = new SpeechSynthesisUtterance(step.narration);
        if (activeVoice) utter.voice = activeVoice;
        utter.lang = activeVoice?.lang || 'en-GB';
        // Slightly calmer, deeper studio presenter cadence
        utter.rate = rate;
        utter.pitch = 0.94;
        utter.volume = 1.0;
        utter.onstart = () => setVoiceActive(true);
        utter.onend = () => {
          setVoiceActive(false);
          timerRef.current = window.setTimeout(advance, 1000);
        };
        utter.onerror = () => {
          setVoiceActive(false);
          timerRef.current = window.setTimeout(advance, 6500);
        };
        window.speechSynthesis.speak(utter);
        timerRef.current = window.setTimeout(() => {
          if (!window.speechSynthesis.speaking) setVoiceActive(false);
        }, 1200);
      } catch {
        timerRef.current = window.setTimeout(advance, 6500);
      }
    } else {
      setVoiceActive(true);
      const ms = Math.max(4800, Math.round((step.narration.length * 48) / rate));
      timerRef.current = window.setTimeout(advance, ms);
    }

    return () => stopAudio();
  }, [open, isPlaying, stepIdx, muted, rate, activeVoice, speechSupported, step.narration, advance, stopAudio]);

  const goTo = (idx) => {
    setStepIdx(idx);
    setIsPlaying(true);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="What is Twinny?"
      description="Part-by-part executive briefing narrated by your selected studio voice."
      wide
    >
      <div className="space-y-5">
        {/* Progress bar across 6 parts */}
        <div className="grid grid-cols-6 gap-1.5" aria-label="Walkthrough progress">
          {WALKTHROUGH_STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Jump to part ${i + 1}: ${s.title}`}
              className="group py-1"
            >
              <span className={`block h-1.5 rounded-full transition-colors ${i < stepIdx ? 'bg-pine' : i === stepIdx ? 'bg-moss' : 'bg-muted group-hover:bg-line-strong'}`} />
            </button>
          ))}
        </div>

        {/* Main stage: Metallic 3D Robot focused on the active part + Executive Breakdown */}
        <div className="grid md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5">
            <TwinnyRobotStage
              name="Twinny MK-IV"
              statusLabel={isPlaying ? 'Briefing' : 'Paused'}
              metaLabel={`Part ${stepIdx + 1}/${WALKTHROUGH_STEPS.length}`}
              mode={step.mode}
              cameraPreset={step.cameraPreset}
              isSpeaking={isPlaying && (voiceActive || !muted)}
              compact
            />
          </div>

          <div key={step.id} className="md:col-span-7 space-y-4 tab-panel">
            <div>
              <span className="text-xs font-metric font-semibold text-pine">{step.badge}</span>
              <h3 className="mt-1 font-editorial text-2xl sm:text-[1.75rem] text-ink leading-tight">{step.title}</h3>
              <p className="mt-2 text-sm text-ink-secondary leading-relaxed">{step.narration}</p>
            </div>

            <StepPreviewVisual visual={step.visual} />

            <div className="space-y-2 pt-1">
              {step.parts.map((pt) => (
                <div key={pt.label} className="flex items-start gap-2 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-pine mt-1.5 shrink-0" />
                  <p className="text-ink-secondary leading-relaxed">
                    <strong className="text-ink font-semibold">{pt.label}:</strong> {pt.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Voice Selector + Playback Controls */}
        <div className="pt-4 border-t border-line space-y-3">
          {speechSupported && voices.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label htmlFor="twinny-voice-select" className="font-semibold text-ink-secondary whitespace-nowrap">
                Narrator voice:
              </label>
              <select
                id="twinny-voice-select"
                value={selectedVoiceURI}
                onChange={(e) => {
                  setSelectedVoiceURI(e.target.value);
                  setIsPlaying(true);
                }}
                className="w-full sm:flex-1 sm:min-w-[200px] max-w-md min-h-[38px] px-2.5 rounded-md border border-line bg-canvas text-xs text-ink"
              >
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                className="min-h-[38px] px-4 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover inline-flex items-center gap-1.5"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play briefing'}
              </button>
              <button
                type="button"
                aria-label={muted ? 'Unmute narration' : 'Mute narration'}
                onClick={() => setMuted((v) => !v)}
                className="min-h-[38px] px-3 rounded-md border border-line bg-canvas text-xs font-medium text-ink inline-flex items-center gap-1.5 hover:border-pine"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-pine" />}
                {muted ? 'Muted' : 'Audio on'}
              </button>
              <button
                type="button"
                onClick={() => setRate((r) => (r < 1 ? 1 : r === 1 ? 1.15 : 0.9))}
                className="min-h-[38px] px-2.5 rounded-md border border-line bg-canvas text-xs font-metric text-ink-secondary hover:text-ink"
              >
                {rate.toFixed(2).replace(/\.00$/, '')}×
              </button>
              <button
                type="button"
                aria-label="Replay briefing"
                onClick={() => goTo(0)}
                className="min-h-[38px] w-9 rounded-md border border-line bg-canvas flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => goTo(Math.max(0, stepIdx - 1))}
                className="min-h-[38px] px-3 rounded-md border border-line bg-surface text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />Prev
              </button>
              <button
                type="button"
                disabled={stepIdx === WALKTHROUGH_STEPS.length - 1}
                onClick={() => goTo(Math.min(WALKTHROUGH_STEPS.length - 1, stepIdx + 1))}
                className="min-h-[38px] px-3 rounded-md bg-obsidian text-white text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
              >
                Next<ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
        {!speechSupported && (
          <p className="text-[11px] text-ink-tertiary">Voice synthesis is unavailable in this browser — auto-advancing captions remain active.</p>
        )}
      </div>
    </Modal>
  );
}
