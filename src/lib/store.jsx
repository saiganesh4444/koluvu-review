import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_CANDIDATE,
  INITIAL_RESUMES,
  INITIAL_TRACKER_ITEMS,
  INITIAL_PORTFOLIO_BRIEFS,
  INITIAL_VERIFIED_MAKERS,
  INITIAL_FINAL_YEAR_TRACKS,
  INITIAL_TEAM_REQUESTS,
  INITIAL_ESCROW_ORDERS,
  SEED_JOBS,
} from './seedData.js';
import { initComputeEngine, formatCurrencyRange, THEME_TEMPLATES } from './engine.js';

const STORAGE_KEY = 'koluvu_review_web_state_v3';
const VALID_TEMPLATES = new Set(THEME_TEMPLATES.map((t) => t.id));

function parseLocation() {
  const rawHash = window.location.hash ? window.location.hash.slice(1) : '/';
  const normalized = rawHash.startsWith('/') ? rawHash : `/${rawHash}`;
  const [pathname, search = ''] = normalized.split('?');
  return { pathname: pathname || '/', params: new URLSearchParams(search) };
}

function loadPersistedState() {
  try { const raw = window.localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const persisted = loadPersistedState();
  const [route, setRoute] = useState(parseLocation);
  const [isAuthenticated, setIsAuthenticated] = useState(persisted?.isAuthenticated ?? true);
  const [candidate, setCandidate] = useState(() => ({
    ...INITIAL_CANDIDATE,
    ...(persisted?.candidate || {}),
    customize: { ...INITIAL_CANDIDATE.customize, ...(persisted?.candidate?.customize || {}) },
    employmentInfo: { ...INITIAL_CANDIDATE.employmentInfo, ...(persisted?.candidate?.employmentInfo || {}) },
    emailPrefs: { ...INITIAL_CANDIDATE.emailPrefs, ...(persisted?.candidate?.emailPrefs || {}) },
    jobPreferences: { ...INITIAL_CANDIDATE.jobPreferences, ...(persisted?.candidate?.jobPreferences || {}) },
    autoApply: { ...INITIAL_CANDIDATE.autoApply, ...(persisted?.candidate?.autoApply || {}) },
    autoApplyRules: { ...INITIAL_CANDIDATE.autoApplyRules, ...(persisted?.candidate?.autoApplyRules || {}) },
    autoApplyLog: persisted?.candidate?.autoApplyLog ?? INITIAL_CANDIDATE.autoApplyLog,
    applicationDossier: {
      ...INITIAL_CANDIDATE.applicationDossier,
      ...(persisted?.candidate?.applicationDossier || {}),
      customAnswers: {
        ...INITIAL_CANDIDATE.applicationDossier.customAnswers,
        ...(persisted?.candidate?.applicationDossier?.customAnswers || {}),
      },
    },
  }));
  const [tracker, setTracker] = useState(persisted?.tracker ?? INITIAL_TRACKER_ITEMS);
  const [resumes, setResumes] = useState(persisted?.resumes ?? INITIAL_RESUMES);
  const [portfolioBriefs, setPortfolioBriefs] = useState(persisted?.portfolioBriefs ?? INITIAL_PORTFOLIO_BRIEFS);
  const [teamRequests, setTeamRequests] = useState(persisted?.teamRequests ?? INITIAL_TEAM_REQUESTS);
  const [escrowOrders, setEscrowOrders] = useState(persisted?.escrowOrders ?? INITIAL_ESCROW_ORDERS);
  const [engineMode, setEngineMode] = useState('js-parity');
  const [template, setTemplateState] = useState(
    VALID_TEMPLATES.has(persisted?.template) ? persisted.template : 'archive-crimson'
  );
  const setTemplate = useCallback((id) => {
    if (VALID_TEMPLATES.has(id)) setTemplateState(id);
  }, []);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [setupDismissed, setSetupDismissed] = useState(persisted?.setupDismissed ?? false);

  useEffect(() => { document.documentElement.dataset.template = template; }, [template]);
  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCommandOpen((v) => !v); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { initComputeEngine().then((m) => setEngineMode(m)); }, []);
  useEffect(() => {
    const onHash = () => setRoute(parseLocation());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isAuthenticated, candidate, tracker, resumes,
          portfolioBriefs, teamRequests, escrowOrders,
          setupDismissed, template,
        })
      );
    } catch { /* ignore quota errors from local preview uploads */ }
  }, [isAuthenticated, candidate, tracker, resumes, portfolioBriefs, teamRequests, escrowOrders, setupDismissed, template]);

  const showToast = useCallback((message, tone = 'success') => setToast({ id: Date.now(), message, tone }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((target) => {
    const clean = target.startsWith('/') ? target : `/${target}`;
    window.location.hash = `#${clean}`;
    setRoute(parseLocation());
  }, []);

  const updateQueryParams = useCallback((updates, replace = true) => {
    const current = parseLocation();
    const nextParams = new URLSearchParams(current.params.toString());
    Object.entries(updates).forEach(([k, v]) => { if (v == null || v === '' || v === 'all') nextParams.delete(k); else nextParams.set(k, String(v)); });
    const qs = nextParams.toString();
    const nextHash = `#${current.pathname}${qs ? `?${qs}` : ''}`;
    if (replace) { window.history.replaceState(null, '', nextHash); setRoute({ pathname: current.pathname, params: nextParams }); }
    else window.location.hash = nextHash;
  }, []);

  const saveJobToTracker = useCallback((job, stage = 'saved') => {
    setTracker((prev) => {
      const existing = prev.find((item) => item.jobId === job.id);
      if (existing) return prev.map((item) => (item.jobId === job.id ? { ...item, stage, updatedAt: 'Dec 28, 2026' } : item));
      return [{ id: `trk-${Date.now()}`, jobId: job.id, title: job.title, company: job.company, city: job.city, stage, salaryLabel: formatCurrencyRange(job.salary), updatedAt: 'Dec 28, 2026' }, ...prev];
    });
    showToast(stage === 'applied' ? `Applied & tracked: ${job.title}` : `Saved: ${job.title}`);
  }, [showToast]);

  const addCustomTrackerJob = useCallback((item) => {
    setTracker((prev) => [{ id: `trk-${Date.now()}`, jobId: null, title: item.title, company: item.company, city: item.city || 'India', stage: item.stage || 'saved', salaryLabel: item.salaryLabel || 'Undisclosed', updatedAt: 'Dec 28, 2026' }, ...prev]);
    showToast(`Added ${item.title} to tracker`);
  }, [showToast]);

  const moveTrackerItem = useCallback((id, stage) => setTracker((prev) => prev.map((item) => (item.id === id ? { ...item, stage, updatedAt: 'Dec 28, 2026' } : item))), []);
  const removeTrackerItem = useCallback((id) => setTracker((prev) => prev.filter((item) => item.id !== id)), []);
  const resetDemoData = useCallback(() => {
    setCandidate(INITIAL_CANDIDATE);
    setTracker(INITIAL_TRACKER_ITEMS);
    setResumes(INITIAL_RESUMES);
    setPortfolioBriefs(INITIAL_PORTFOLIO_BRIEFS);
    setTeamRequests(INITIAL_TEAM_REQUESTS);
    setEscrowOrders(INITIAL_ESCROW_ORDERS);
    setSetupDismissed(false);
    setIsAuthenticated(true);
    setTemplateState('archive-crimson');
    showToast('Demo workspace reset to defaults');
  }, [showToast]);

  return (
    <AppContext.Provider value={{
      route, navigate, updateQueryParams, isAuthenticated, setIsAuthenticated,
      candidate, setCandidate, jobs: SEED_JOBS, tracker, saveJobToTracker,
      addCustomTrackerJob, moveTrackerItem, removeTrackerItem, resumes, setResumes,
      portfolioBriefs, setPortfolioBriefs, verifiedMakers: INITIAL_VERIFIED_MAKERS,
      finalYearTracks: INITIAL_FINAL_YEAR_TRACKS, teamRequests, setTeamRequests,
      escrowOrders, setEscrowOrders,
      engineMode, template, setTemplate, commandOpen, setCommandOpen,
      toast, showToast, clearToast: () => setToast(null),
      setupDismissed, setSetupDismissed, resetDemoData,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
