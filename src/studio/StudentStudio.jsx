import React, { useState, useMemo } from 'react';
import {
  FileUser, GraduationCap, ShieldCheck, ShieldAlert, Upload, Plus,
  CheckCircle2, ExternalLink, Clock, ArrowRight, Star, Award,
  Github, Image as ImageIcon, Layers, Scale, Lock, Eye, Trash2,
} from 'lucide-react';
import { ShoppingBag } from 'lucide-react';
import { calculateEscrowMilestones } from '../lib/domain.js';
import { Modal } from '../components/Modal.jsx';

const formatInr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

const STAGE_META = {
  'deposit-pending': { label: 'Awaiting 30% Deposit', tone: 'bg-brass-tint text-brass border-brass/30', step: 1 },
  'deposit-locked': { label: '30% Locked — Building', tone: 'bg-pine-tint text-pine border-pine-border', step: 2 },
  'staging-review': { label: 'Watermarked Demo Ready', tone: 'bg-gold-soft text-gold-deep border-gold/40', step: 2 },
  completed: { label: 'Handover Complete', tone: 'bg-verified-tint text-verified border-verified-border', step: 3 },
  disputed: { label: 'Disputed · demo paused', tone: 'bg-crimson-tint text-crimson border-crimson-border', step: 2 },
};

function readImageFiles(fileList, maxCount = 4) {
  const files = Array.from(fileList || []).slice(0, maxCount);
  return Promise.all(
    files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label: file.name.replace(/\.[^/.]+$/, ''), url: String(reader.result || '') });
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        })
    )
  ).then((list) => list.filter(Boolean));
}

const link = value => /^https?:\/\/[^\s/]+/i.test(value) ? value : undefined;
const dateAfter = days => new Date(Date.now() + days * 86400000).toISOString().slice(0,10);
const tabs = ['portfolio', 'final-year', 'market', 'escrow'];
const initialTab = () => tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'portfolio';

export function StudentStudio({workspace, Catalog, image = url => url, controls}) {
  const {
    candidate,
    portfolioBriefs,
    setPortfolioBriefs,
    verifiedMakers,
    finalYearTracks,
    teamRequests,
    setTeamRequests,
    escrowOrders,
    setEscrowOrders,
    showToast,
  } = workspace;

  const [tab, selectTab] = useState(Catalog ? initialTab : 'portfolio');
  const [sell, setSell] = useState(0);
  const navigation = React.useRef(null);
  const revealPanel = () => requestAnimationFrame(() => navigation.current?.scrollIntoView({block:'start'}));
  function setTab(id) {
    if(id !== 'market') setSell(0);
    selectTab(id);
    if (Catalog && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    revealPanel();
  }
  React.useEffect(()=>{
    if (!Catalog) return;
    const sync = () => {
      if (location.hash && !tabs.includes(location.hash.slice(1))) return;
      selectTab(initialTab());
      setSell(0);
      if (location.hash) revealPanel();
    };
    sync();
    window.addEventListener('hashchange',sync);
    return ()=>window.removeEventListener('hashchange',sync);
  },[Catalog]);

  function book(item) {
    setEscrowOrders(prev=>[{
      id:'esc-'+Date.now(),kind:item.type === 'service' ? 'Student service' : 'Project kit',
      title:item.title,counterparty:item.seller,totalInr:item.priceInr,
      stage:'deposit-pending',stagingUrl:'Waiting for demo',updatedAt:'Just now'
    },...prev]);
    setCalcAmount(item.priceInr);
    setTab('escrow');
    showToast('Demo order added to Payment Protect.');
  }
  const [fyMode, setFyMode] = useState('tracks'); // 'tracks' | 'custom'
  const [domainFilter, setDomainFilter] = useState('All');

  // Portfolio Brief Modal
  const [briefModalOpen, setBriefModalOpen] = useState(false);
  const [briefForm, setBriefForm] = useState({
    studentName: candidate.fullName || '',
    college: candidate.education?.[0]?.institution || '',
    targetRole: candidate.headline || '',
    styleVibe: 'Calm editorial with clear project case studies',
    budgetBand: '₹1,800 – ₹3,000',
    deadline: dateAfter(21),
    resumeFileName: '',
    resumeSummary: candidate.summary || '',
    githubInput: candidate.links?.github || '',
    achievementImages: [],
    projectImages: [],
    photosCount: 1,
  });

  // View Brief & Maker Quotes Modal
  const [activeBriefId, setActiveBriefId] = useState(null);
  const activeBrief = useMemo(() => portfolioBriefs.find((b) => b.id === activeBriefId) || null, [portfolioBriefs, activeBriefId]);

  // Qualifier Quote Submission Modal
  const [quoteModalBriefId, setQuoteModalBriefId] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    makerId: verifiedMakers[0]?.id || 'mkr-arun',
    priceInr: 2300,
    deliveryDays: 4,
    pastWorkUrl: verifiedMakers[0]?.verifiedLinks?.[0] || '',
    deliverables: 'Custom responsive portfolio, achievement gallery, project writeups, GitHub Pages deploy & 2 revisions.',
    note: '',
  });

  // Final-Year Project Request Modal (for existing publishable tracks) or Custom Form
  const [trackModalItem, setTrackModalItem] = useState(null);
  const [teamForm, setTeamForm] = useState({
    teamName: '',
    college: candidate.education?.[0]?.institution || '',
    department: 'Data Science',
    teamSize: 4,
    publicationTarget: 'IEEE / Scopus Ready',
    deadline: dateAfter(90),
    customTitle: '',
    requirements: '',
  });

  // Escrow interactive calculator
  const [calcAmount, setCalcAmount] = useState(2500);
  const escrowMath = useMemo(() => calculateEscrowMilestones(calcAmount, 0.05), [calcAmount]);

  const domains = useMemo(() => ['All', ...new Set(finalYearTracks.map((t) => t.domain))], [finalYearTracks]);
  const visibleTracks = useMemo(
    () => (domainFilter === 'All' ? finalYearTracks : finalYearTracks.filter((t) => t.domain === domainFilter)),
    [finalYearTracks, domainFilter]
  );

  // Handlers — Portfolio Briefs
  const handleAttachImages = async (field, fileList) => {
    const files = Array.from(fileList).slice(0,3);
    if (files.some(file => file.size > 2 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif)$/i.test(file.type))) {
      showToast('Use PNG, JPEG, WebP or GIF images up to 2 MB each.');
      return;
    }
    const uploaded = await readImageFiles(files, 3);
    if (!uploaded.length) return;
    setBriefForm((p) => ({ ...p, [field]: [...p[field], ...uploaded].slice(0, 6) }));
    showToast(`Attached ${uploaded.length} local preview ${uploaded.length === 1 ? 'image' : 'images'}`);
  };

  const submitBrief = (e) => {
    e.preventDefault();
    const githubLinks = briefForm.githubInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!briefForm.studentName.trim() || !briefForm.college.trim() || !briefForm.targetRole.trim()) return showToast('Enter your name, college and target role.');
    if (githubLinks.some(url=>!link(url))) return showToast('Enter complete project links beginning with https://');
    const created = {
      id: `brf-${Date.now()}`,
      studentName: briefForm.studentName.trim(),
      college: briefForm.college.trim() || 'Indian University',
      targetRole: briefForm.targetRole.trim(),
      styleVibe: briefForm.styleVibe.trim(),
      budgetBand: briefForm.budgetBand,
      deadline: briefForm.deadline,
      status: 'open',
      resumeFileName: briefForm.resumeFileName.trim() || 'No résumé attached',
      resumeSummary: briefForm.resumeSummary.trim(),
      photosCount: Number(briefForm.photosCount) || 1,
      achievementImages: briefForm.achievementImages,
      projectImages: briefForm.projectImages,
      githubLinks,
      createdAt: 'Just now',
      quotes: [],
    };
    setPortfolioBriefs((prev) => [created, ...prev]);
    setBriefForm(p=>({...p,achievementImages:[],projectImages:[],resumeFileName:'',githubInput:'',resumeSummary:''}));
    setBriefModalOpen(false);
    setActiveBriefId(created.id);
    showToast('Brief saved here. Add a sample maker quote to compare offers.');
  };

  const submitMakerQuote = (e) => {
    e.preventDefault();
    const maker = verifiedMakers.find((m) => m.id === quoteForm.makerId) || verifiedMakers[0];
    if (quoteForm.pastWorkUrl && !link(quoteForm.pastWorkUrl.trim())) return showToast('Enter a valid web link for past work.');
    const newQuote = {
      id: `q-${Date.now()}`,
      makerId: maker.id,
      makerName: maker.name,
      makerCollege: maker.college,
      completedBuilds: maker.completedBuilds,
      rating: maker.rating,
      priceInr: Number(quoteForm.priceInr) || 2000,
      deliveryDays: Number(quoteForm.deliveryDays) || 4,
      pastWorkUrl: quoteForm.pastWorkUrl.trim() || maker.verifiedLinks[0],
      deliverables: quoteForm.deliverables.trim(),
      note: quoteForm.note.trim() || 'Available to start immediately upon escrow deposit lock.',
    };
    setPortfolioBriefs((prev) =>
      prev.map((b) =>
        b.id === quoteModalBriefId ? { ...b, status: 'quoting', quotes: [newQuote, ...b.quotes] } : b
      )
    );
    setQuoteModalBriefId(null);
    setActiveBriefId(quoteModalBriefId);
    showToast(`Quote of ${formatInr(newQuote.priceInr)} submitted by ${maker.name}`);
  };

  const acceptPortfolioQuote = (brief, quote) => {
    const order = {
      id: `esc-${Date.now()}`,
      kind: 'Portfolio Commission',
      title: `Portfolio for ${brief.studentName} (${brief.targetRole})`,
      counterparty: `${quote.makerName} (Verified Qualifier)`,
      totalInr: quote.priceInr,
      stage: 'deposit-pending',
      stagingUrl: 'Locked until maker uploads live watermarked staging URL',
      updatedAt: new Date().toLocaleDateString('en-IN'),
    };
    setEscrowOrders((prev) => [order, ...prev]);
    setPortfolioBriefs((prev) => prev.map((b) => (b.id === brief.id ? { ...b, status: 'escrow-locked' } : b)));
    setCalcAmount(quote.priceInr);
    setActiveBriefId(null);
    setTab('escrow');
    showToast(`Accepted ${quote.makerName}'s quote — try the 30% deposit demo`);
  };

  // Handlers — B.Tech Final-Year Team Projects
  const submitTeamRequest = (e, chosenTrack = null) => {
    e.preventDefault();
    const isTrack = Boolean(chosenTrack);
    const title = isTrack ? chosenTrack.title : teamForm.customTitle.trim() || 'Custom B.Tech Final-Year Project';
    const created = {
      id: `req-${Date.now()}`,
      teamName: teamForm.teamName.trim() || 'Student Team',
      college: teamForm.college.trim() || 'Indian Engineering College',
      department: teamForm.department,
      teamSize: Number(teamForm.teamSize) || 4,
      trackType: isTrack ? 'Existing Track' : 'Custom Requirement',
      title,
      publicationTarget: isTrack ? chosenTrack.publicationTarget : teamForm.publicationTarget,
      deadline: teamForm.deadline,
      requirements: teamForm.requirements.trim() || 'Full build guidance, evaluation results, documentation & viva prep.',
      status: 'awaiting-quote',
      createdAt: 'Just now',
      constructorQuote: null,
    };
    setTeamRequests((prev) => [created, ...prev]);
    setTrackModalItem(null);
    setTeamForm((p) => ({ ...p, customTitle: '', requirements: '' }));
    showToast('Request sent to the Project Constructor Team (demo)');
  };

  const simulateConstructorQuote = (reqId) => {
    setTeamRequests((prev) =>
      prev.map((r) => {
        if (r.id !== reqId) return r;
        const base = r.trackType === 'Existing Track' ? 11500 : 14500;
        return {
          ...r,
          status: 'quoted',
          constructorQuote: {
            architect: 'Koluvu Constructor Team (Assigned Lead)',
            priceInr: base,
            durationWeeks: r.trackType === 'Existing Track' ? 7 : 9,
            breakdown: [
              { item: 'Problem scoping, architecture & dataset baseline', amount: Math.round(base * 0.30) },
              { item: 'Core implementation, evaluation & interactive demo UI', amount: Math.round(base * 0.40) },
              { item: 'Paper figures, reproducibility docs & 3 viva sessions', amount: base - Math.round(base * 0.30) - Math.round(base * 0.40) },
            ],
            note: 'Quote covers guided mentorship so every teammate can explain and defend each module during review & viva.',
          },
        };
      })
    );
    showToast('Constructor Team sent an itemized quote (demo)');
  };

  const acceptTeamQuote = (req) => {
    const q = req.constructorQuote;
    if (!q) return;
    const order = {
      id: `esc-${Date.now()}`,
      kind: 'B.Tech Final-Year Build',
      title: `${req.teamName} — ${req.title}`,
      counterparty: q.architect,
      totalInr: q.priceInr,
      stage: 'deposit-pending',
      stagingUrl: 'Locked until Sprint 2 live demo link is posted',
      updatedAt: new Date().toLocaleDateString('en-IN'),
    };
    setEscrowOrders((prev) => [order, ...prev]);
    setTeamRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, status: 'in-progress' } : r)));
    setCalcAmount(q.priceInr);
    setTab('escrow');
    showToast('Quote accepted — team project moved to Split-Trust Escrow');
  };

  // Handlers — Escrow state transitions
  const updateEscrowStage = (orderId, nextStage, msg) => {
    setEscrowOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              stage: nextStage,
              updatedAt: 'Just now',
              stagingUrl:
                nextStage === 'staging-review'
                  ? 'Sample preview ready for review'
                  : o.stagingUrl,
            }
          : o
      )
    );
    showToast(msg);
  };

  return (
    <div className="bg-canvas min-h-screen">
      <section className="studio-hero bg-obsidian text-white border-b border-obsidian-line">
        <div className={Catalog ? "studio-lead" : "max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-10 grid lg:grid-cols-12 gap-8 items-center"}>
          <div className={Catalog ? "studio-copy" : "lg:col-span-7 space-y-4"}>
            <p className="studio-label text-xs font-metric text-moss uppercase tracking-widest">Koluvu Student Studio</p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-white leading-[1.06]">
              Build a portfolio.<br />Sell your student work.
            </h1>
            <p className={Catalog ? "studio-intro" : "text-sm sm:text-base text-white/80 max-w-[55ch] leading-relaxed"}>
              Compare portfolio quotes, plan a B.Tech project with your team or sell a project kit to other students.
            </p>
            <div className="studio-actions flex flex-wrap gap-3 pt-1">
              {Catalog && <button type="button" onClick={()=>{setSell(n=>n+1);setTab('market')}} className="min-h-[42px] px-5 rounded-md bg-moss text-obsidian text-sm font-semibold hover:bg-moss-hover">Sell your work</button>}
              <button type="button" onClick={() => { setTab('portfolio'); setBriefModalOpen(true); }} className="min-h-[42px] px-5 rounded-md border border-white/30 text-white text-sm font-semibold hover:bg-white/10 inline-flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                Drop a portfolio brief
              </button>
              <button type="button" onClick={() => { setTab('final-year'); setFyMode('custom'); }} className="min-h-[42px] px-5 rounded-md border border-white/25 text-white text-sm font-medium hover:bg-white/10">
                Request final-year build
              </button>
            </div>
            <p className="studio-disclaimer text-xs text-white/75 leading-relaxed">Sample makers and orders. Payments are simulated in this browser.</p>
            {controls}
          </div>
          <div className={Catalog ? "studio-visual" : "hidden lg:block lg:col-span-5"}>
            <div className="rounded-xl overflow-hidden border border-white/15 aspect-[16/10] bg-obsidian-soft">
              <img src={image('./images/market-studio.jpg')} alt="University engineering desks in a bright modern Indian lab" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <div className={Catalog ? "studio-content pt-5 pb-10 space-y-8" : "max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-10 space-y-8"}>
        <div ref={navigation} className="studio-tabs grid grid-cols-2 lg:grid-cols-4 gap-1 border-b border-line scroll-mt-24" role="tablist" aria-label="Student Studio">
          {[
            { id: 'portfolio', label: 'Portfolio Studio', icon: FileUser },
            { id: 'final-year', label: 'B.Tech Projects', icon: GraduationCap },
            ...(Catalog ? [{id:'market',label:'Buy & Sell', icon:ShoppingBag}] : []),
            { id: 'escrow', label: 'Payment Protect', icon: ShieldCheck },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`min-h-[50px] px-1 text-xs sm:text-base font-medium border-b-2 inline-flex justify-center items-center gap-1.5 transition-colors ${
                tab === item.id ? 'border-pine bg-pine-tint text-pine font-semibold' : 'border-transparent text-ink-secondary hover:text-ink'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </button>
          ))}
        </div>

        {Catalog && tab === 'market' && <Catalog key={sell} workspace={workspace} image={image} book={book} startSelling={sell>0} />}
        {/* ==================== PILLAR 1: PORTFOLIO COMMISSION STUDIO ==================== */}
        {tab === 'portfolio' && (
          <div className="tab-panel space-y-10">
            {/* Simple 3-step explanation */}
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { step: '01', title: 'Share your work', body: 'Add a résumé summary, photos, screenshots and GitHub links to a portfolio brief.' },
                { step: '02', title: 'Compare maker quotes', body: 'Check work samples and compare each maker’s price, delivery date and scope.' },
                { step: '03', title: 'Track each milestone', body: 'Choose a quote and try the 30/40/30 split in Payment Protect, from deposit to handover.' },
              ].map((s) => (
                <div key={s.step} className="bg-surface border border-line rounded-xl p-5 space-y-1.5">
                  <span className="font-metric text-xs font-semibold text-pine">{s.step}</span>
                  <h2 className="font-editorial text-xl text-ink">{s.title}</h2>
                  <p className="text-sm text-ink-secondary leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
              {/* Open Student Briefs */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-editorial text-3xl text-ink">Student portfolio briefs</h2>
                    <p className="text-sm text-ink-secondary">Open a brief to review its attachments and compare quotes.</p>
                  </div>
                  <button type="button" onClick={() => setBriefModalOpen(true)} className="min-h-[40px] px-4 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover inline-flex items-center gap-1.5">
                    <Upload className="w-4 h-4" />
                    Drop your brief
                  </button>
                </div>

                <div className="space-y-4">
                  {portfolioBriefs.map((brief) => (
                    <article key={brief.id} className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-ink">{brief.studentName}</h3>
                            <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${brief.status === 'escrow-locked' ? 'bg-verified-tint text-verified border-verified-border' : 'bg-pine-tint text-pine border-pine-border'}`}>
                              {brief.status === 'escrow-locked' ? 'Quote accepted' : `${brief.quotes.length} ${brief.quotes.length === 1 ? 'quote' : 'quotes'}`}
                            </span>
                          </div>
                          <p className="text-xs text-ink-secondary">{brief.college} · Target: {brief.targetRole} · Posted {brief.createdAt}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-metric text-sm font-semibold text-ink">{brief.budgetBand}</p>
                          <p className="text-[11px] text-ink-tertiary">Due {brief.deadline}</p>
                        </div>
                      </div>

                      <p className="text-sm text-ink-secondary leading-relaxed">{brief.resumeSummary}</p>

                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-md bg-canvas border border-line text-ink-secondary">Resume: <strong className="text-ink">{brief.resumeFileName}</strong></span>
                        <span className="px-2.5 py-1 rounded-md bg-canvas border border-line text-ink-secondary inline-flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5 text-pine" />{brief.photosCount} profile · {brief.achievementImages.length} achievement · {brief.projectImages.length} project pics</span>
                        <span className="px-2.5 py-1 rounded-md bg-canvas border border-line text-ink-secondary inline-flex items-center gap-1"><Github className="w-3.5 h-3.5 text-pine" />{brief.githubLinks.length} GitHub repos</span>
                      </div>

                      <div className="pt-3 border-t border-line flex flex-wrap gap-2.5">
                        <button type="button" onClick={() => setActiveBriefId(brief.id)} className="min-h-[38px] px-4 rounded-md bg-obsidian text-white text-xs font-semibold hover:bg-pine inline-flex items-center gap-1.5 transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                          View assets &amp; compare quotes ({brief.quotes.length})
                        </button>
                        {brief.status !== 'escrow-locked' && (
                          <button type="button" onClick={() => { setQuoteModalBriefId(brief.id); setQuoteForm((p) => ({ ...p, note: '' })); }} className="min-h-[38px] px-4 rounded-md border border-line-strong bg-surface text-xs font-semibold text-ink hover:border-pine hover:text-pine transition-colors">
                            Submit quote as qualifier
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Verified Past-Work Qualifiers */}
              <aside className="lg:col-span-4 space-y-4">
                <div>
                  <h2 className="font-editorial text-3xl text-ink">Qualified makers</h2>
                  <p className="text-sm text-ink-secondary">Sample profiles with ratings and previous work.</p>
                </div>
                <div className="space-y-3">
                  {verifiedMakers.map((m) => (
                    <div key={m.id} className="bg-surface border border-line rounded-xl p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-ink flex items-center gap-1.5">
                            {m.name}
                            <Award className="w-3.5 h-3.5 text-pine shrink-0" />
                          </p>
                          <p className="text-[11px] text-ink-secondary">{m.college}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-pine-tint text-pine text-[11px] font-metric font-semibold inline-flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          {m.rating}
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary leading-relaxed">{m.pastWorkNote}</p>
                      <div className="flex items-center justify-between text-[11px] font-metric text-ink-tertiary pt-1 border-t border-line">
                        <span>{m.completedBuilds} verified builds</span>
                        <span>~{m.avgTurnaroundDays}d delivery</span>
                      </div>
                      <a href={m.verifiedLinks[0]} target="_blank" rel="noreferrer" className="text-xs font-semibold text-pine hover:underline inline-flex items-center gap-1">
                        Inspect past work <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* ==================== PILLAR 2: B.TECH FINAL-YEAR PROJECT STUDIO ==================== */}
        {tab === 'final-year' && (
          <div className="tab-panel space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-3xl text-ink">B.Tech Final-Year Project Studio</h2>
                <p className="text-sm text-ink-secondary mt-1">Select a publishable-ready research track or send your team&apos;s custom idea. Our constructor team sends an itemized quote before anything begins.</p>
              </div>
              <div className="inline-flex rounded-md border border-line bg-surface p-1 shrink-0 self-start">
                <button type="button" onClick={() => setFyMode('tracks')} className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${fyMode === 'tracks' ? 'bg-pine text-white' : 'text-ink-secondary hover:text-ink'}`}>
                  Existing tracks
                </button>
                <button type="button" onClick={() => setFyMode('custom')} className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${fyMode === 'custom' ? 'bg-pine text-white' : 'text-ink-secondary hover:text-ink'}`}>
                  Custom idea brief
                </button>
              </div>
            </div>

            {fyMode === 'tracks' ? (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  {domains.map((dom) => (
                    <button key={dom} type="button" onClick={() => setDomainFilter(dom)} className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${domainFilter === dom ? 'bg-obsidian text-white border-obsidian' : 'bg-surface border-line text-ink-secondary hover:border-line-strong'}`}>
                      {dom}
                    </button>
                  ))}
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {visibleTracks.map((track) => (
                    <article key={track.id} className="bg-surface border border-line rounded-xl overflow-hidden flex flex-col">
                      <div className="aspect-[16/9] w-full overflow-hidden bg-obsidian relative">
                        <img src={image(track.image)} alt={track.title} className="w-full h-full object-cover" />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-obsidian/90 text-moss text-[11px] font-metric border border-white/15">
                          {track.publicationTarget}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <p className="text-xs font-metric text-ink-tertiary">{track.domain} · {track.durationWeeks}</p>
                          <h3 className="text-base font-semibold text-ink leading-snug">{track.title}</h3>
                          <p className="text-xs text-ink-secondary leading-relaxed">{track.novelty}</p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {track.stack.map((s) => (
                              <span key={s} className="px-2 py-0.5 rounded bg-canvas border border-line text-[11px] text-ink-secondary">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[11px] text-ink-tertiary">Indicative quote</p>
                            <p className="font-metric text-sm font-semibold text-ink">{track.guideEstimate}</p>
                          </div>
                          <button type="button" onClick={() => setTrackModalItem(track)} className="min-h-[38px] px-3.5 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover whitespace-nowrap">
                            Request quote
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => submitTeamRequest(e, null)} className="bg-surface border border-line rounded-xl p-6 max-w-3xl space-y-4">
                <h3 className="font-editorial text-2xl text-ink">Submit a custom project requirement</h3>
                <p className="text-xs text-ink-secondary">Tell our constructor team what your guide expects. They will reply with an itemized build plan, publication readiness notes, and fixed INR quote.</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fy-team" className="block text-xs font-semibold mb-1">Team name *</label>
                    <input id="fy-team" required value={teamForm.teamName} onChange={(e) => setTeamForm((p) => ({ ...p, teamName: e.target.value }))} placeholder="e.g. Team Horizon" className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
                  </div>
                  <div>
                    <label htmlFor="fy-col" className="block text-xs font-semibold mb-1">College *</label>
                    <input id="fy-col" required value={teamForm.college} onChange={(e) => setTeamForm((p) => ({ ...p, college: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
                  </div>
                  <div>
                    <label htmlFor="fy-dept" className="block text-xs font-semibold mb-1">Department</label>
                    <select id="fy-dept" value={teamForm.department} onChange={(e) => setTeamForm((p) => ({ ...p, department: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">
                      {['Data Science', 'AI & ML', 'CSE', 'ECE / IoT', 'IT', 'Cybersecurity'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fy-pub" className="block text-xs font-semibold mb-1">Target outcome</label>
                    <select id="fy-pub" value={teamForm.publicationTarget} onChange={(e) => setTeamForm((p) => ({ ...p, publicationTarget: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">
                      {['IEEE / Scopus Ready', 'Springer / Journal Ready', 'College Capstone Only', 'Hackathon / Startup Prototype'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fy-size" className="block text-xs font-semibold mb-1">Team size</label>
                    <input id="fy-size" type="number" min="1" max="6" value={teamForm.teamSize} onChange={(e) => setTeamForm((p) => ({ ...p, teamSize: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" />
                  </div>
                  <div>
                    <label htmlFor="fy-due" className="block text-xs font-semibold mb-1">Final review deadline</label>
                    <input id="fy-due" type="date" value={teamForm.deadline} onChange={(e) => setTeamForm((p) => ({ ...p, deadline: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
                  </div>
                </div>
                <div>
                  <label htmlFor="fy-title" className="block text-xs font-semibold mb-1">Project idea / title *</label>
                  <input id="fy-title" required value={teamForm.customTitle} onChange={(e) => setTeamForm((p) => ({ ...p, customTitle: e.target.value }))} placeholder="e.g. Crop Disease Detection with Drone Imagery & Edge Alerts" className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
                </div>
                <div>
                  <label htmlFor="fy-req" className="block text-xs font-semibold mb-1">Requirements, datasets, hardware, or guide feedback *</label>
                  <textarea id="fy-req" required rows={4} value={teamForm.requirements} onChange={(e) => setTeamForm((p) => ({ ...p, requirements: e.target.value }))} placeholder="Describe what modules, benchmarks, or paper format your team needs..." className="w-full p-3 rounded-md border border-line bg-canvas text-sm" />
                </div>
                <button type="submit" className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover">
                  Send brief to Constructor Team
                </button>
              </form>
            )}

            {/* Active Team Requests & Constructor Quotes */}
            <div className="space-y-4 pt-6 border-t border-line">
              <h3 className="font-editorial text-2xl text-ink">Active team requests &amp; quotes ({teamRequests.length})</h3>
              <div className="space-y-4">
                {teamRequests.map((req) => (
                  <div key={req.id} className="bg-surface border border-line rounded-xl p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-metric text-ink-tertiary">{req.trackType} · {req.publicationTarget} · {req.teamSize} members</p>
                        <h4 className="text-base font-semibold text-ink mt-0.5">{req.teamName} — {req.title}</h4>
                        <p className="text-xs text-ink-secondary">{req.college} · {req.department} · Target review {req.deadline}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${req.status === 'in-progress' ? 'bg-verified-tint text-verified border-verified-border' : req.status === 'quoted' ? 'bg-gold-soft text-gold-deep border-gold/40' : 'bg-canvas text-ink-secondary border-line'}`}>
                        {req.status === 'in-progress' ? 'Escrow active' : req.status === 'quoted' ? 'Quote received' : 'Awaiting quote'}
                      </span>
                    </div>
                    <p className="text-sm text-ink-secondary">{req.requirements}</p>

                    {req.constructorQuote ? (
                      <div className="bg-canvas border border-line rounded-lg p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-ink">{req.constructorQuote.architect}</p>
                            <p className="text-[11px] text-ink-secondary">{req.constructorQuote.durationWeeks} weeks · itemized milestone quote</p>
                          </div>
                          <p className="font-editorial text-3xl text-pine font-metric">{formatInr(req.constructorQuote.priceInr)}</p>
                        </div>
                        <div className="divide-y divide-line text-xs">
                          {req.constructorQuote.breakdown.map((b) => (
                            <div key={b.item} className="py-1.5 flex items-center justify-between gap-4">
                              <span className="text-ink-secondary">{b.item}</span>
                              <span className="font-metric font-semibold text-ink">{formatInr(b.amount)}</span>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-ink-secondary italic">{req.constructorQuote.note}</p>
                        {req.status !== 'in-progress' && (
                          <button type="button" onClick={() => acceptTeamQuote(req)} className="min-h-[40px] px-4 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover inline-flex items-center gap-1.5">
                            Accept quote &amp; try Payment Protect <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <button type="button" onClick={() => simulateConstructorQuote(req.id)} className="min-h-[38px] px-4 rounded-md border border-pine text-pine text-xs font-semibold hover:bg-pine-tint">
                        Simulate Constructor Team quote response
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-pine-tint border border-pine-border flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-pine shrink-0 mt-0.5" />
              <p className="text-xs text-ink leading-relaxed">
                <strong>Academic integrity commitment:</strong> Every final-year track includes guided architecture, original dataset experiments, reproducibility scripts, and viva defense walkthrough sessions so your team understands and defends every line independently.
              </p>
            </div>
          </div>
        )}

        {/* ==================== PILLAR 3: PAYMENT & ANTI-FRAUD ESCROW ==================== */}
        {tab === 'escrow' && (
          <div className="tab-panel space-y-10">

            <div className="bg-surface border border-line rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="max-w-3xl space-y-2">
                <p className="text-xs font-metric text-pine font-semibold">PAYMENT PROTECT  /  ESCROW DEMO</p>
                <h2 className="font-editorial text-3xl sm:text-4xl text-ink leading-tight">Split the price across three milestones.</h2>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  See how a 30% deposit, 40% staging review and 30% handover would work. This simulator does not hold funds, verify deliveries or provide a real dispute service.
                </p>
              </div>

              {/* Interactive Escrow Calculator */}
              <div className="bg-canvas border border-line rounded-xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="w-full sm:flex-1 sm:min-w-[220px]">
                    <label htmlFor="esc-slider" className="block text-sm font-semibold text-ink mb-2">
                      Quote amount in INR <span className="font-metric text-pine">{formatInr(escrowMath.total)}</span>
                    </label>
                    <input aria-label="Exact quote in INR" type="number" min="0" max="10000000" step="1" value={calcAmount} onChange={e=>setCalcAmount(e.target.value === '' ? '' : Math.max(0, Math.min(10000000, Math.round(Number(e.target.value)))))} className="mb-3 border border-line rounded-md bg-surface px-3 py-2 w-full" />
                    <input id="esc-slider" type="range" min="0" max={Math.max(25000, Number(calcAmount))} step="1" value={calcAmount} onChange={(e) => setCalcAmount(Number(e.target.value))} className="w-full" />
                  </div>
                  <div className="flex flex-wrap gap-4 text-right text-xs">
                    <div>
                      <p className="text-ink-tertiary">Platform fee ({escrowMath.feePercent}%)</p>
                      <p className="font-metric text-sm font-semibold text-ink">{formatInr(escrowMath.fee)}</p>
                    </div>
                    <div>
                      <p className="text-ink-tertiary">Maker receives net</p>
                      <p className="font-metric text-sm font-semibold text-verified">{formatInr(escrowMath.makerNet)}</p>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {escrowMath.gates.map((g) => (
                    <div key={g.id} className="bg-surface border border-line rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-metric font-semibold text-pine">GATE {g.step} · {g.pct}%</span>
                        <Lock className="w-3.5 h-3.5 text-ink-tertiary" />
                      </div>
                      <p className="font-editorial text-3xl text-ink font-metric">{formatInr(g.amount)}</p>
                      <p className="text-sm font-semibold text-ink">{g.label}</p>
                      <p className="text-xs text-ink-secondary leading-relaxed">{g.heldBy}</p>
                      <p className="text-[11px] text-ink-tertiary pt-1 border-t border-line">Unlock: {g.unlockRule}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Active Escrow Ledger */}
            <div className="space-y-4">
              <div>
                <h3 className="font-editorial text-2xl text-ink">Payment Protect orders ({escrowOrders.length})</h3>
                <p className="text-xs text-ink-secondary">Try each step on this device. All balances and disputes are simulated.</p>
              </div>
              <div className="space-y-4">
                {escrowOrders.map((order) => {
                  const meta = STAGE_META[order.stage] || STAGE_META['deposit-pending'];
                  const math = calculateEscrowMilestones(order.totalInr, 0.05);
                  return (
                    <div key={order.id} className="bg-surface border border-line rounded-xl p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-metric text-ink-tertiary">{order.kind} · Updated {order.updatedAt}</p>
                          <h4 className="text-base font-semibold text-ink mt-0.5">{order.title}</h4>
                          <p className="text-xs text-ink-secondary">Counterparty: {order.counterparty}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-medium border ${meta.tone}`}>{meta.label}</span>
                          <p className="font-metric text-sm font-semibold text-ink">{formatInr(order.totalInr)} total</p>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-2 text-xs">
                        <div className={`p-2.5 rounded-lg border ${order.stage === 'deposit-pending' ? 'bg-canvas border-line' : 'bg-verified-tint border-verified-border text-verified'}`}>
                          1. Deposit (30%): <strong>{formatInr(math.deposit)}</strong>
                        </div>
                        <div className={`p-2.5 rounded-lg border ${['staging-review', 'completed'].includes(order.stage) ? 'bg-verified-tint border-verified-border text-verified' : 'bg-canvas border-line'}`}>
                          2. Demo (40%): <strong>{formatInr(math.staging)}</strong>
                        </div>
                        <div className={`p-2.5 rounded-lg border ${order.stage === 'completed' ? 'bg-verified-tint border-verified-border text-verified' : 'bg-canvas border-line'}`}>
                          3. Handover (30%): <strong>{formatInr(math.handover)}</strong>
                        </div>
                      </div>

                      <p className="text-xs text-ink-secondary">Preview status <span className="font-metric text-ink">{order.stagingUrl}</span></p>

                      <div className="flex flex-wrap gap-2">
                        {order.stage === 'deposit-pending' && (
                          <button type="button" onClick={() => updateEscrowStage(order.id, 'deposit-locked', `Locked 30% (${formatInr(math.deposit)}) in escrow`)} className="min-h-[36px] px-3.5 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover">
                            Simulate 30% deposit
                          </button>
                        )}
                        {order.stage === 'deposit-locked' && (
                          <button type="button" onClick={() => updateEscrowStage(order.id, 'staging-review', 'Watermarked staging preview posted for client review')} className="min-h-[36px] px-3.5 rounded-md bg-obsidian text-white text-xs font-semibold hover:bg-pine">
                            Maker: Post watermarked demo
                          </button>
                        )}
                        {order.stage === 'staging-review' && (
                          <button type="button" onClick={() => updateEscrowStage(order.id, 'completed', `Final handover signed off — ${formatInr(math.makerNet)} simulated maker payout`)} className="min-h-[36px] px-3.5 rounded-md bg-verified text-white text-xs font-semibold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve demo &amp; release final handover
                          </button>
                        )}
                        {order.stage !== 'completed' && order.stage !== 'disputed' && (
                          <button type="button" onClick={() => updateEscrowStage(order.id, 'disputed', 'Dispute recorded locally. No payment or moderator request was sent.')} className="min-h-[36px] px-3.5 rounded-md border border-crimson-border text-crimson text-xs font-semibold hover:bg-crimson-tint">
                            Flag a dispute
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-surface border border-line rounded-xl p-5 space-y-2">
                <h3 className="font-editorial text-2xl text-ink">For buyers</h3>
                <p className="text-sm text-ink-secondary">Agree on scope, deadlines and revisions in writing. Check the working preview against your brief and record problems before accepting delivery.</p>
              </div>
              <div className="bg-surface border border-line rounded-xl p-5 space-y-2">
                <h3 className="font-editorial text-2xl text-ink">For makers</h3>
                <p className="text-sm text-ink-secondary">Keep the source private during review. Show a watermarked preview and agree on the files, documentation and access included in final handover.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Drop Portfolio Brief */}
      <Modal open={briefModalOpen} onClose={() => setBriefModalOpen(false)} title="Drop your portfolio brief" description="Share your resume, photos, achievements, and GitHub links so verified makers can send custom quotes." wide>
        <form onSubmit={submitBrief} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="brf-name" className="block text-xs font-semibold mb-1">Full name *</label>
              <input id="brf-name" required value={briefForm.studentName} onChange={(e) => setBriefForm((p) => ({ ...p, studentName: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
            <div>
              <label htmlFor="brf-col" className="block text-xs font-semibold mb-1">College *</label>
              <input id="brf-col" required value={briefForm.college} onChange={(e) => setBriefForm((p) => ({ ...p, college: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
            <div>
              <label htmlFor="brf-role" className="block text-xs font-semibold mb-1">Target role *</label>
              <input id="brf-role" required value={briefForm.targetRole} onChange={(e) => setBriefForm((p) => ({ ...p, targetRole: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
            <div>
              <label htmlFor="brf-bud" className="block text-xs font-semibold mb-1">Expected budget band</label>
              <select id="brf-bud" value={briefForm.budgetBand} onChange={(e) => setBriefForm((p) => ({ ...p, budgetBand: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">
                <option>₹1,200 – ₹1,800</option>
                <option>₹1,800 – ₹3,000</option>
                <option>₹3,000 – ₹5,000</option>
                <option>₹5,000+</option>
              </select>
            </div>
            <div>
              <label htmlFor="brf-res" className="block text-xs font-semibold mb-1">Résumé reference (only the file name is saved)</label>
              <input id="brf-res" type="file" accept=".pdf,.doc,.docx" onChange={(e) => setBriefForm((p) => ({ ...p, resumeFileName: e.target.files?.[0]?.name || p.resumeFileName }))} className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-pine-tint file:text-pine file:font-semibold" />
            </div>
            <div>
              <label htmlFor="brf-due" className="block text-xs font-semibold mb-1">Preferred deadline</label>
              <input id="brf-due" type="date" value={briefForm.deadline} onChange={(e) => setBriefForm((p) => ({ ...p, deadline: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
          </div>

          <div>
            <label htmlFor="brf-sum" className="block text-xs font-semibold mb-1">Short resume highlights / instructions</label>
            <textarea id="brf-sum" rows={2} value={briefForm.resumeSummary} onChange={(e) => setBriefForm((p) => ({ ...p, resumeSummary: e.target.value }))} className="w-full p-3 rounded-md border border-line bg-canvas text-sm" />
          </div>

          <div>
            <label htmlFor="brf-git" className="block text-xs font-semibold mb-1">GitHub repo links (one per line or comma-separated)</label>
            <textarea id="brf-git" rows={2} value={briefForm.githubInput} onChange={(e) => setBriefForm((p) => ({ ...p, githubInput: e.target.value }))} placeholder="https://github.com/username/project-one" className="w-full p-3 rounded-md border border-line bg-canvas text-sm font-metric" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-1">
            <div className="p-3.5 rounded-lg border border-dashed border-line-strong bg-canvas space-y-2">
              <label htmlFor="brf-ach" className="block text-xs font-semibold text-ink">Your photos &amp; achievement certificates</label>
              <input id="brf-ach" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => handleAttachImages('achievementImages', e.target.files)} className="w-full text-xs file:mr-2 file:py-1.5 file:px-2.5 file:rounded file:border-0 file:bg-pine-tint file:text-pine file:font-semibold" />
              {briefForm.achievementImages.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {briefForm.achievementImages.map((img) => (
                    <div key={img.id} className="relative w-14 h-14 rounded overflow-hidden border border-line">
                      <img src={image(img.url)} alt={img.label} className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setBriefForm((p) => ({ ...p, achievementImages: p.achievementImages.filter((x) => x.id !== img.id) }))} className="absolute top-0 right-0 bg-obsidian text-white p-0.5"><Trash2 className="w-2.5 h-2.5" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="p-3.5 rounded-lg border border-dashed border-line-strong bg-canvas space-y-2">
              <label htmlFor="brf-prj" className="block text-xs font-semibold text-ink">Project screenshots</label>
              <input id="brf-prj" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => handleAttachImages('projectImages', e.target.files)} className="w-full text-xs file:mr-2 file:py-1.5 file:px-2.5 file:rounded file:border-0 file:bg-pine-tint file:text-pine file:font-semibold" />
              {briefForm.projectImages.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {briefForm.projectImages.map((img) => (
                    <div key={img.id} className="relative w-14 h-14 rounded overflow-hidden border border-line">
                      <img src={image(img.url)} alt={img.label} className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setBriefForm((p) => ({ ...p, projectImages: p.projectImages.filter((x) => x.id !== img.id) }))} className="absolute top-0 right-0 bg-obsidian text-white p-0.5"><Trash2 className="w-2.5 h-2.5" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button type="submit" className="w-full min-h-[44px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover">
            Publish portfolio brief (local demo)
          </button>
        </form>
      </Modal>

      {/* Modal: View Brief Assets & Compare Verified Maker Quotes */}
      <Modal open={Boolean(activeBrief) && !quoteModalBriefId} onClose={() => setActiveBriefId(null)} title={activeBrief ? `${activeBrief.studentName}'s portfolio brief` : ''} description={activeBrief ? `${activeBrief.college} · ${activeBrief.targetRole}` : ''} wide>
        {activeBrief && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink">Dropped GitHub repos &amp; resume</p>
                <p className="text-xs px-3 py-2 rounded-md bg-canvas border border-line">Resume: <strong>{activeBrief.resumeFileName}</strong></p>
                {activeBrief.githubLinks.map((url) => (
                  <a key={url} href={link(url)} target="_blank" rel="noreferrer" className="block text-xs text-pine hover:underline truncate font-metric">{url}</a>
                ))}
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink">Attached photos &amp; screenshots</p>
                <div className="grid grid-cols-2 gap-2">
                  {[...activeBrief.achievementImages, ...activeBrief.projectImages].map((img) => (
                    <div key={img.id} className="rounded-lg overflow-hidden border border-line bg-canvas">
                      <img src={image(img.url)} alt={img.label} className="w-full aspect-[16/10] object-cover" />
                      <p className="px-2 py-1 text-[10px] text-ink-secondary truncate">{img.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-line space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl text-ink">Maker quotes ({activeBrief.quotes.length})</h3>
                {activeBrief.status !== 'escrow-locked' && (
                  <button type="button" onClick={() => setQuoteModalBriefId(activeBrief.id)} className="text-xs font-semibold text-pine hover:underline">+ Add qualifier quote</button>
                )}
              </div>
              {activeBrief.quotes.length === 0 ? (
                <p className="text-sm text-ink-secondary py-4">No quotes yet — click &ldquo;+ Add qualifier quote&rdquo; to simulate a verified student maker quoting this brief.</p>
              ) : (
                <div className="space-y-3">
                  {activeBrief.quotes.map((q) => (
                    <div key={q.id} className="p-4 rounded-xl bg-canvas border border-line space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-ink">{q.makerName} · <span className="text-xs font-normal text-ink-secondary">{q.makerCollege}</span></p>
                          <p className="text-xs text-ink-secondary font-metric">{q.completedBuilds} verified builds · ★ {q.rating} · {q.deliveryDays} days delivery</p>
                        </div>
                        <p className="font-editorial text-3xl text-pine font-metric">{formatInr(q.priceInr)}</p>
                      </div>
                      <p className="text-xs text-ink-secondary">{q.deliverables}</p>
                      <p className="text-xs text-ink italic">&ldquo;{q.note}&rdquo;</p>
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                        <a href={link(q.pastWorkUrl)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-pine hover:underline inline-flex items-center gap-1">Past work proof <ExternalLink className="w-3 h-3" /></a>
                        {activeBrief.status !== 'escrow-locked' && (
                          <button type="button" onClick={() => acceptPortfolioQuote(activeBrief, q)} className="min-h-[36px] px-4 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover">
                            Accept quote &amp; view payment demo
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Qualifier Submits a Quote */}
      <Modal open={Boolean(quoteModalBriefId)} onClose={() => setQuoteModalBriefId(null)} title="Submit a verified maker quote" description="Only qualifiers with past recorded work may quote on student briefs.">
        <form onSubmit={submitMakerQuote} className="space-y-4">
          <div>
            <label htmlFor="q-maker" className="block text-xs font-semibold mb-1">Select verified qualifier</label>
            <select id="q-maker" value={quoteForm.makerId} onChange={(e) => { const m = verifiedMakers.find((x) => x.id === e.target.value); setQuoteForm((p) => ({ ...p, makerId: e.target.value, pastWorkUrl: m?.verifiedLinks?.[0] || '' })); }} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">
              {verifiedMakers.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.completedBuilds} builds · ★ {m.rating})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="q-price" className="block text-xs font-semibold mb-1">Quote price (INR)</label>
              <input id="q-price" required type="number" min="500" max="50000" value={quoteForm.priceInr} onChange={(e) => setQuoteForm((p) => ({ ...p, priceInr: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" />
            </div>
            <div>
              <label htmlFor="q-days" className="block text-xs font-semibold mb-1">Delivery days</label>
              <input id="q-days" required type="number" min="1" max="30" value={quoteForm.deliveryDays} onChange={(e) => setQuoteForm((p) => ({ ...p, deliveryDays: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" />
            </div>
          </div>
          <div>
            <label htmlFor="q-deliv" className="block text-xs font-semibold mb-1">Included deliverables</label>
            <textarea id="q-deliv" rows={2} value={quoteForm.deliverables} onChange={(e) => setQuoteForm((p) => ({ ...p, deliverables: e.target.value }))} className="w-full p-3 rounded-md border border-line bg-canvas text-sm" />
          </div>
          <div>
            <label htmlFor="q-note" className="block text-xs font-semibold mb-1">Short pitch to the student</label>
            <input id="q-note" value={quoteForm.note} onChange={(e) => setQuoteForm((p) => ({ ...p, note: e.target.value }))} placeholder="Explain why your past work fits their brief" className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
          </div>
          <button type="submit" className="w-full min-h-[42px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover">
            Send quote ({formatInr(quoteForm.priceInr)})
          </button>
        </form>
      </Modal>

      {/* Modal: Request Quote on Existing Publishable Final-Year Track */}
      <Modal open={Boolean(trackModalItem)} onClose={() => setTrackModalItem(null)} title={trackModalItem ? `Request quote · ${trackModalItem.domain}` : ''} description={trackModalItem?.title || ''}>
        {trackModalItem && (
          <form onSubmit={(e) => submitTeamRequest(e, trackModalItem)} className="space-y-4">
            <ul className="space-y-1 text-xs text-ink-secondary bg-canvas border border-line rounded-lg p-3">
              {trackModalItem.deliverables.map((d) => (
                <li key={d} className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-pine shrink-0" />{d}</li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tm-name" className="block text-xs font-semibold mb-1">Team name *</label>
                <input id="tm-name" required value={teamForm.teamName} onChange={(e) => setTeamForm((p) => ({ ...p, teamName: e.target.value }))} placeholder="e.g. Team Alpha" className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
              </div>
              <div>
                <label htmlFor="tm-size" className="block text-xs font-semibold mb-1">Members</label>
                <input id="tm-size" type="number" min="1" max="6" value={teamForm.teamSize} onChange={(e) => setTeamForm((p) => ({ ...p, teamSize: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" />
              </div>
            </div>
            <div>
              <label htmlFor="tm-col" className="block text-xs font-semibold mb-1">College *</label>
              <input id="tm-col" required value={teamForm.college} onChange={(e) => setTeamForm((p) => ({ ...p, college: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
            <div>
              <label htmlFor="tm-req" className="block text-xs font-semibold mb-1">Any customization or guide requirement</label>
              <textarea id="tm-req" rows={2} value={teamForm.requirements} onChange={(e) => setTeamForm((p) => ({ ...p, requirements: e.target.value }))} placeholder="Dataset changes, paper format, hardware preferences..." className="w-full p-3 rounded-md border border-line bg-canvas text-sm" />
            </div>
            <button type="submit" className="w-full min-h-[42px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover inline-flex items-center justify-center gap-1.5">
              <Clock className="w-4 h-4" />
              Send request to Constructor Team
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
