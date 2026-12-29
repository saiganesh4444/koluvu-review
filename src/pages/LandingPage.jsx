import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ShieldCheck, Eye, EyeOff, ChevronDown, Check, MapPin, Zap, FileUser, GraduationCap, Shield, Volume2 } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import {
  INDIA_CITIES, THEME_TEMPLATES, answerAsTwinny,
  computeTotalExperienceMonths, formatExperienceMonths,
  filterJobs, formatCurrencyRange, computeDossierReadiness,
} from '../lib/engine.js';
import { mountPageChoreography } from '../lib/motion.js';
import { TwinnyRobotStage } from '../components/TwinnyRobotStage.jsx';
import { TwinnyExplainerModal } from '../components/TwinnyExplainerModal.jsx';
import { CompanyMonogram } from '../components/BrandMark.jsx';

const FAQS = [
  {
    q: 'How does payment protection work if either the student or maker is a fraud?',
    a: 'Every portfolio commission and B.Tech final-year build uses a 3-gate Split-Trust Escrow (30% commitment deposit, 40% watermarked staging review, 30% final clean handover). The maker receives ₹0 upfront cash before delivering proof, and source code/GitHub repos never transfer until final approval clears.',
  },
  {
    q: 'How is the Student Portfolio Studio different from buying a template?',
    a: 'You never buy generic kits. You drop your resume, personal and achievement photos, project screenshots, and GitHub links once. Qualified student makers with verified past-work records review your brief and send custom price quotes so you pick the best fit.',
  },
  {
    q: 'How does the B.Tech Final-Year Project section work?',
    a: 'Your team can pick an existing publishable-ready research track (IEEE / Springer / Scopus / Capstone) or send a custom idea brief. Our Project Constructor Team reviews it, sends an itemized quote with milestones and viva prep, and only starts building once your team approves.',
  },
  {
    q: 'How does the Instant Auto-Apply Agent optimize job applications?',
    a: 'Complete your 30-field Master Dossier once, filter freshly posted matching roles with automatic deduplication against your tracker, inspect the exact field-mapping preview and tailored cover note, and run batch demo fills with one-click undo.',
  },
];

export function LandingPage() {
  const { navigate, jobs, candidate, setCandidate, portfolioBriefs, finalYearTracks, template, setTemplate, showToast } = useApp();
  const rootRef = useRef(null);
  const [roleQuery, setRoleQuery] = useState('Python');
  const [citySlug, setCitySlug] = useState('hyderabad');
  const [workplace, setWorkplace] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);
  const [explainerOpen, setExplainerOpen] = useState(false);

  useEffect(() => mountPageChoreography(rootRef.current), []);

  const expLabel = formatExperienceMonths(computeTotalExperienceMonths(candidate.experiences));
  const readiness = computeDossierReadiness(candidate);
  const featuredJobs = filterJobs(jobs, { candidate, sort: 'relevance' }).slice(0, 4);
  const previewReply = answerAsTwinny('What is his experience, expected pay, notice period, LinkedIn, and email?', candidate);

  const handleSearch = (e) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (roleQuery.trim()) qs.set('q', roleQuery.trim());
    if (workplace !== 'all') qs.set('workplace', workplace);
    navigate(`${citySlug !== 'all' ? `/jobs/${citySlug}` : '/jobs'}${qs.toString() ? `?${qs.toString()}` : ''}`);
  };

  const toggleFlag = (key) => setCandidate((prev) => ({
    ...prev,
    privacy: { ...prev.privacy, [key]: prev.privacy[key] === 'share' ? 'hidden' : 'share' },
  }));

  return (
    <div ref={rootRef}>
      {/* Editorial Hero with Kinetic Futuristic Twinny Robot */}
      <section className="relative bg-obsidian text-white border-b border-obsidian-line overflow-hidden studio-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-22">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 aria-label="Verified hiring and student project studio for India." className="font-editorial text-[clamp(2.15rem,6.6vw,4.55rem)] leading-[1.05] text-white break-words">
                <span data-hero-line className="block">Real careers &amp; custom</span>
                <span data-hero-line className="block text-moss italic">student builds, protected.</span>
              </h1>
              <p data-hero-fade className="text-base sm:text-lg text-white/80 max-w-[54ch] leading-relaxed">
                Accurate month-based job matching across 6 Indian cities, a moving digital twin that screens recruiters privately, an optimized Auto-Apply dossier, and an escrow-backed studio for student portfolios and B.Tech final-year projects.
              </p>

              {/* Inline natural-language search */}
              <form onSubmit={handleSearch} data-hero-fade className="bg-obsidian-soft border border-obsidian-line rounded-xl p-5 space-y-4">
                <p className="text-base leading-[2] text-white/95">
                  Find{' '}
                  <input aria-label="Role or skill" type="text" value={roleQuery} onChange={(e) => setRoleQuery(e.target.value)} placeholder="any role" className="inline-block w-28 sm:w-40 max-w-full bg-transparent border-b-2 border-moss text-white font-semibold px-1.5 py-0.5 focus:outline-none placeholder:text-white/45" />{' '}
                  roles in{' '}
                  <select aria-label="City" value={citySlug} onChange={(e) => setCitySlug(e.target.value)} className="bg-obsidian border-b-2 border-moss text-white font-semibold px-1.5 py-0.5 focus:outline-none cursor-pointer">
                    <option value="all">all India</option>
                    {INDIA_CITIES.map((c) => (<option key={c.slug} value={c.slug}>{c.name}</option>))}
                  </select>{' '}
                  for{' '}
                  <select aria-label="Work mode" value={workplace} onChange={(e) => setWorkplace(e.target.value)} className="bg-obsidian border-b-2 border-moss text-white font-semibold px-1.5 py-0.5 focus:outline-none cursor-pointer">
                    <option value="all">any mode</option>
                    <option value="remote">remote</option>
                    <option value="hybrid">hybrid</option>
                    <option value="onsite">onsite</option>
                  </select>
                  .
                </p>
                <div className="flex flex-wrap gap-3">
                  <button type="submit" data-magnetic="0.14" className="min-h-[44px] px-5 rounded-md bg-moss text-obsidian text-sm font-semibold hover:bg-moss-hover inline-flex items-center gap-2 transition-colors">
                    Browse roles
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setExplainerOpen(true)} className="min-h-[44px] px-4 rounded-md border border-moss/60 text-moss text-sm font-semibold hover:bg-moss hover:text-obsidian inline-flex items-center gap-1.5 transition-colors">
                    <Volume2 className="w-4 h-4" />
                    What is Twinny?
                  </button>
                  <button type="button" onClick={() => navigate('/twinny')} className="min-h-[44px] px-5 rounded-md border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors">
                    Open Twinny robot
                  </button>
                  <button type="button" onClick={() => navigate('/market')} className="min-h-[44px] px-5 rounded-md border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors">
                    Student Studio
                  </button>
                </div>
              </form>

              <div data-hero-fade className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/75">
                <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-moss" />{expLabel} verified experience</span>
                <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-moss" />{readiness.pct}% auto-apply dossier ready</span>
                <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-moss" />30 / 40 / 30 escrow protection</span>
              </div>
            </div>

            {/* Futuristic Moving Twinny Robot */}
            <div className="lg:col-span-5" data-hero-fade>
              <TwinnyRobotStage
                name={`${candidate.preferredName}'s Twinny`}
                statusLabel="Active · 5 Modes"
                metaLabel={`${previewReply.withheld.length} locked`}
                mode="qa"
                isSpeaking={explainerOpen}
                onClick={() => navigate('/twinny')}
                footerAction="Launch"
              />
            </div>
          </div>
        </div>
      </section>

      {/* City Photography Gallery — Valid Tailwind opacities, crisp dark scrim behind white text */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-editorial text-4xl sm:text-5xl text-ink leading-[1.08]">Six Indian tech hubs</h2>
            <p className="mt-2 text-sm text-ink-secondary">Every opening maps to one normalized city — Bengaluru never leaks into Hyderabad or Chennai.</p>
          </div>
          <button type="button" onClick={() => navigate('/jobs')} className="min-h-[40px] px-4 rounded-md border border-line-strong bg-surface text-sm font-medium text-ink hover:bg-obsidian hover:text-white transition-colors self-start md:self-auto">
            View all {jobs.length} roles
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5" data-stagger-group>
          {INDIA_CITIES.map((city, idx) => {
            const count = jobs.filter((j) => j.citySlug === city.slug).length;
            const spanClass = idx === 0 ? 'md:col-span-7 md:aspect-[16/10]' : idx === 1 ? 'md:col-span-5 md:aspect-[4/3]' : 'md:col-span-6 md:aspect-[16/9]';
            return (
              <button
                key={city.slug}
                type="button"
                data-stagger-item
                data-clip-reveal
                data-cursor={city.name}
                onClick={() => navigate(`/jobs/${city.slug}`)}
                className={`group relative ${spanClass} aspect-[16/10] w-full rounded-xl overflow-hidden text-left border border-line media-zoom bg-obsidian`}
              >
                <img src={city.image} alt={`${city.name} technology district`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/35 to-transparent" />
                <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-md bg-obsidian/80 border border-white/20 text-xs font-metric text-white">
                  {count} {count === 1 ? 'role' : 'roles'}
                </div>
                <div className="absolute bottom-5 inset-x-5 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="font-editorial text-3xl sm:text-4xl text-white leading-none">{city.name}</h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-white/90 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-moss shrink-0" />{city.tagline}</p>
                  </div>
                  <span className="w-9 h-9 rounded-md bg-white text-obsidian flex items-center justify-center shrink-0 transition-colors group-hover:bg-moss"><ArrowUpRight className="w-4 h-4" /></span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Privacy Vault + Auto-Apply Band */}
      <section className="bg-obsidian text-white py-16 lg:py-22 border-y border-obsidian-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-white/15 bg-obsidian-soft aspect-[4/3]">
              <img src="./images/twinny-vault.jpg" alt="Minimal architectural privacy vault" data-parallax="18" className="w-full h-[110%] -mt-[5%] object-cover" />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-editorial text-4xl sm:text-5xl text-white leading-[1.06]">Flip a switch. See what recruiters actually receive.</h2>
            <p className="text-sm sm:text-base text-white/80 max-w-[56ch] leading-relaxed">Blocked contact details are stripped before Twinny generates any response — never relying on polite prompt wording.</p>
            <div className="flex flex-wrap gap-2">
              {[{ key: 'pay', label: 'Expected pay' }, { key: 'notice', label: 'Notice period' }, { key: 'profileLinks', label: 'LinkedIn & GitHub' }, { key: 'email', label: 'Email address' }].map((item) => {
                const shared = candidate.privacy[item.key] === 'share';
                return (
                  <button key={item.key} type="button" aria-pressed={shared} onClick={() => toggleFlag(item.key)} className={`min-h-[38px] px-3.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${shared ? 'bg-moss border-moss text-obsidian' : 'bg-obsidian-soft border-white/25 text-white hover:bg-white/10'}`}>
                    {shared ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {item.label}: {shared ? 'Shared' : 'Hidden'}
                  </button>
                );
              })}
            </div>
            <div className="bg-obsidian-soft border border-obsidian-line rounded-xl p-5 space-y-2">
              <p className="text-xs font-metric text-white/70 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-moss" />Live response · {previewReply.withheld.length} private fields omitted</p>
              <p className="text-sm sm:text-base text-white leading-relaxed">{previewReply.text}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => navigate('/dashboard/auto-apply')} className="min-h-[42px] px-5 rounded-md bg-moss text-obsidian text-sm font-semibold hover:bg-moss-hover inline-flex items-center gap-1.5"><Zap className="w-4 h-4" />Optimize Auto-Apply ({readiness.pct}%)</button>
              <button type="button" onClick={() => navigate('/twinny')} className="min-h-[42px] px-5 rounded-md border border-white/25 text-white text-sm font-medium hover:bg-white/10">Open Twinny Center</button>
            </div>
          </div>
        </div>
      </section>

      {/* Koluvu Student Studio Feature Band — Portfolio Commissions, B.Tech Final-Year Projects & Escrow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="grid lg:grid-cols-12 gap-8 items-center mb-10">
          <div className="lg:col-span-6 space-y-3">
            <h2 className="font-editorial text-4xl sm:text-5xl text-ink leading-[1.06]">Koluvu Studio — custom portfolios &amp; final-year builds.</h2>
            <p className="text-sm sm:text-base text-ink-secondary max-w-[56ch] leading-relaxed">
              We do not sell generic project dumps. Students drop their resume, achievement photos, and GitHub links to receive competitive quotes from verified makers — and B.Tech final-year teams request publishable tracks or custom builds directly from our constructor team.
            </p>
            <button type="button" onClick={() => navigate('/market')} className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover inline-flex items-center gap-1.5 transition-colors">
              Open Student Studio
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-line aspect-[16/9] bg-obsidian">
              <img src="./images/market-studio.jpg" alt="University engineering desks in a bright modern Indian lab" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: FileUser,
              title: 'Portfolio Commission Studio',
              desc: `Drop your resume, achievement photos, project screenshots & GitHub links. ${portfolioBriefs.length} live student briefs collecting quotes from verified past-work qualifiers.`,
              cta: 'Drop a brief or quote',
            },
            {
              icon: GraduationCap,
              title: 'B.Tech Final-Year Projects',
              desc: `Pick from ${finalYearTracks.length} publishable-ready IEEE / Springer / Scopus tracks or describe your own idea. Our constructor team sends a milestone quote first.`,
              cta: 'Request team quote',
            },
            {
              icon: Shield,
              title: 'Split-Trust Escrow (30 / 40 / 30)',
              desc: 'Neither client nor maker can cheat. ₹0 paid upfront before staging proof, watermarked demo reviews, and atomic GitHub code handover.',
              cta: 'Try escrow calculator',
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => navigate('/market')}
              className="bg-surface border border-line hover:border-pine rounded-xl p-6 text-left transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-pine-tint text-pine flex items-center justify-center">
                  <card.icon className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-2xl text-ink leading-snug">{card.title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{card.desc}</p>
              </div>
              <span className="text-xs font-semibold text-pine inline-flex items-center gap-1">{card.cta}<ArrowUpRight className="w-3.5 h-3.5" /></span>
            </button>
          ))}
        </div>
      </section>

      {/* Matched Roles + Live Palette Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-12">
        <div>
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-editorial text-3xl sm:text-4xl text-ink">Matched for {candidate.preferredName} ({expLabel})</h2>
            <button type="button" onClick={() => navigate('/dashboard/jobs')} className="text-sm font-semibold text-pine hover:underline">Open board</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {featuredJobs.map((job) => (
              <button key={job.id} type="button" onClick={() => navigate(`/dashboard/jobs?job=${job.id}`)} className="bg-surface border border-line hover:border-pine rounded-xl p-5 text-left transition-colors flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <CompanyMonogram name={job.company} />
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-ink leading-snug">{job.title}</h3>
                    <p className="text-sm text-ink-secondary">{job.company} · {job.city}</p>
                    <p className="mt-1.5 text-xs font-metric text-ink-secondary">{formatCurrencyRange(job.salary)} · {job.experienceLabel}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-pine-tint text-pine text-xs font-metric font-semibold shrink-0">{job.match?.score}%</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-line rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <h2 className="font-editorial text-2xl text-ink">Editorial color palettes</h2>
            <p className="text-sm text-ink-secondary">Three restrained, high-contrast human palettes saved in your browser.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {THEME_TEMPLATES.map((tpl) => (
              <button key={tpl.id} type="button" onClick={() => { setTemplate(tpl.id); showToast(`Switched to ${tpl.name}`); }} className={`p-3 rounded-lg border text-left transition-colors ${template === tpl.id ? 'border-pine bg-pine-tint' : 'border-line bg-canvas hover:border-line-strong'}`}>
                <div className="flex gap-1.5 mb-1.5">{tpl.swatches.map((hex) => (<span key={hex} className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: hex }} />))}</div>
                <p className="text-xs font-semibold text-ink">{tpl.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Simple Honest Pricing (Feature Parity with Original) */}
        <div>
          <div className="mb-6">
            <h2 className="font-editorial text-3xl sm:text-4xl text-ink">Simple, transparent pricing</h2>
            <p className="mt-1 text-sm text-ink-secondary">No surprise charges for candidates — escrow fees apply only when you accept a Studio build quote.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-surface border border-line rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between"><h3 className="font-editorial text-2xl text-ink">Candidate Workspace</h3><span className="font-metric text-2xl font-semibold text-pine">₹0</span></div>
                <p className="text-xs text-ink-secondary">Free forever for students and job seekers.</p>
                <ul className="space-y-2 text-sm text-ink-secondary">
                  {['Verified month-accurate job matching (6 hubs)', '3D Twinny with hard privacy gate & 5 modes', 'ATS checker, ResumeGPT & 8-stage job tracker', '30-field Auto-Apply dossier & JSON export'].map((feat) => (
                    <li key={feat} className="flex items-center gap-2"><Check className="w-4 h-4 text-pine shrink-0" /><span>{feat}</span></li>
                  ))}
                </ul>
              </div>
              <button type="button" onClick={() => navigate('/dashboard')} className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover self-start">Open free workspace</button>
            </div>
            <div className="bg-obsidian text-white border border-obsidian-line rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between"><h3 className="font-editorial text-2xl text-white">Koluvu Studio Escrow</h3><span className="font-metric text-2xl font-semibold text-moss">5% fee</span></div>
                <p className="text-xs text-white/75">Only on accepted portfolio or B.Tech final-year build quotes (demo mode).</p>
                <ul className="space-y-2 text-sm text-white/85">
                  {['Unlimited portfolio brief submissions & maker quotes', '30 / 40 / 30 Split-Trust anti-fraud escrow protection', 'Watermarked live staging previews before handover', 'Free 48-hour Campus Moderator dispute review'].map((feat) => (
                    <li key={feat} className="flex items-center gap-2"><Check className="w-4 h-4 text-moss shrink-0" /><span>{feat}</span></li>
                  ))}
                </ul>
              </div>
              <button type="button" onClick={() => navigate('/market')} className="min-h-[42px] px-5 rounded-md bg-moss text-obsidian text-sm font-semibold hover:bg-moss-hover self-start">Explore Student Studio</button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="font-editorial text-4xl text-ink mb-6">Questions</h2>
          <div className="border-t border-line divide-y divide-line">
            {FAQS.map((item, idx) => (
              <div key={item.q}>
                <button type="button" aria-expanded={openFaq === idx} onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)} className="w-full py-5 flex items-center justify-between gap-4 text-left">
                  <span className="text-base font-semibold text-ink">{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-ink-secondary shrink-0 transition-transform ${openFaq === idx ? 'rotate-180 text-pine' : ''}`} />
                </button>
                {openFaq === idx && <p className="pb-5 text-sm text-ink-secondary leading-relaxed max-w-[68ch]">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
      <TwinnyExplainerModal open={explainerOpen} onClose={() => setExplainerOpen(false)} />
    </div>
  );
}
