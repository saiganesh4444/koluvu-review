import React, { useState, useEffect, useRef } from 'react';
import {
  Menu, X, Briefcase, LayoutDashboard, UserCheck, FileText, Kanban,
  CheckCircle2, AlertCircle, Bell, HelpCircle, Search, Palette, Zap,
  Settings, SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { THEME_TEMPLATES } from '../lib/engine.js';
import { BrandMark } from './BrandMark.jsx';
import { SupportDrawer } from './WorkspaceModals.jsx';
import { CommandPalette } from './CommandPalette.jsx';
import { initSmoothScroll, scrollToTopInstant, refreshScrollTriggers, gsap, prefersReducedMotion } from '../lib/motion.js';

export function Layout({ children }) {
  const { route, navigate, isAuthenticated, candidate, setCandidate, toast, clearToast, showToast, template, setTemplate, setCommandOpen } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const cursorRef = useRef(null);
  const [cursorText, setCursorText] = useState('');
  const [cursorActive, setCursorActive] = useState(false);

  const unreadCount = (candidate.notifications || []).filter((n) => !n.read).length;
  const path = route.pathname;
  const isWorkspaceRoute = path.startsWith('/dashboard');
  const isDarkHeroRoute = path === '/' || path === '/twinny' || path === '/market';
  // Header is 100% solid opaque — dark over dark heroes at top, crisp white with dark ink once scrolled or on light routes.
  const useDarkHeader = isDarkHeroRoute && !isScrolled;

  useEffect(() => initSmoothScroll(), []);
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [path]);
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setToolsOpen(false);
    scrollToTopInstant();
    const id = window.setTimeout(() => refreshScrollTriggers(), 180);
    return () => window.clearTimeout(id);
  }, [path]);
  useEffect(() => {
    const onEsc = (e) => { if (e.key === 'Escape') { setNotifOpen(false); setToolsOpen(false); } };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return undefined;
    const el = cursorRef.current; if (!el) return undefined;
    const xTo = gsap.quickTo(el, 'left', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'top', { duration: 0.28, ease: 'power3.out' });
    const onMove = (e) => {
      xTo(e.clientX); yTo(e.clientY);
      const t = e.target?.closest?.('[data-cursor]');
      if (t) { setCursorText(t.getAttribute('data-cursor') || ''); setCursorActive(true); } else setCursorActive(false);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const publicNav = [
    { label: 'Jobs', href: '/jobs', match: (p) => p === '/jobs' || p.startsWith('/jobs/') },
    { label: 'Twinny', href: '/twinny', match: (p) => p === '/twinny' },
    { label: 'Studio', href: '/market', match: (p) => p === '/market' },
    { label: 'ATS', href: '/ats-resume-checker', match: (p) => p === '/ats-resume-checker' },
    { label: 'Employers', href: '/hire', match: (p) => p === '/hire' },
  ];
  const workspaceNav = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
    { label: 'Auto-Apply', href: '/dashboard/auto-apply', icon: Zap },
    { label: 'Profile', href: '/dashboard/profile', icon: UserCheck },
    { label: 'Tracker', href: '/dashboard/tracker', icon: Kanban },
    { label: 'Resumes', href: '/dashboard/resumes', icon: FileText },
  ];
  const isNavActive = (item) => (item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`));

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div ref={cursorRef} aria-hidden="true" className={`custom-cursor ${cursorActive ? 'is-active' : ''} bg-obsidian text-white border border-white/15 text-[11px] font-medium font-metric tracking-wide uppercase px-3 py-1 rounded-full shadow-lg`}>{cursorText}</div>

      {/* Solid opaque, single-line, airy header — never transparent white-on-white */}
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
          useDarkHeader
            ? 'bg-obsidian border-obsidian-line text-white'
            : 'bg-surface border-line text-ink shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Left: Brand */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap rounded-md group"
          >
            <BrandMark className="w-8 h-8 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-editorial text-[1.55rem] leading-none tracking-tight">Koluvu</span>
          </button>

          {/* Center: Spacious single-line nav (desktop & laptop 1024px+) */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
            {publicNav.map((item) => {
              const active = item.match(path);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  className={`px-3.5 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    useDarkHeader
                      ? active
                        ? 'bg-moss text-obsidian font-semibold'
                        : 'text-white/85 hover:text-white hover:bg-white/10'
                      : active
                        ? 'bg-pine-tint text-pine font-semibold'
                        : 'text-ink-secondary hover:text-ink hover:bg-muted'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Clean, minimal action group (desktop & laptop 1024px+) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search commands"
              className={`h-9 px-3 rounded-md border text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                useDarkHeader
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/15'
                  : 'border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong'
              }`}
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="hidden xl:inline text-[10px] font-metric opacity-75">⌘K</kbd>
            </button>

            {isAuthenticated ? (
              <>
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Notifications"
                    aria-expanded={notifOpen}
                    onClick={() => { setNotifOpen((v) => !v); setToolsOpen(false); }}
                    className={`w-9 h-9 rounded-md flex items-center justify-center relative shrink-0 transition-colors ${
                      useDarkHeader ? 'text-white/85 hover:bg-white/10' : 'text-ink-secondary hover:bg-muted hover:text-ink'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span
                        className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-moss ring-2 ${
                          useDarkHeader ? 'ring-obsidian' : 'ring-surface'
                        }`}
                      />
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-surface text-ink border border-line rounded-xl shadow-sheet p-3 z-50 space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-semibold">Notifications</span>
                        <button type="button" onClick={() => setCandidate((p) => ({ ...p, notifications: (p.notifications || []).map((n) => ({ ...n, read: true })) }))} className="text-[11px] text-pine hover:underline">Mark all read</button>
                      </div>
                      <div className="divide-y divide-line">
                        {(candidate.notifications || []).map((n) => (
                          <button key={n.id} type="button" onClick={() => { setNotifOpen(false); setCandidate((p) => ({ ...p, notifications: p.notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)) })); navigate(n.href); }} className="w-full py-2.5 px-1 text-left hover:bg-canvas rounded">
                            <p className={`text-xs ${n.read ? 'text-ink-secondary' : 'font-semibold text-ink'}`}>{n.title}</p>
                            <p className="text-[11px] text-ink-tertiary mt-0.5">{n.time}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Consolidated Settings, Theme & Help popover to prevent header crowding */}
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Appearance and settings"
                    aria-expanded={toolsOpen}
                    onClick={() => { setToolsOpen((v) => !v); setNotifOpen(false); }}
                    className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      useDarkHeader ? 'text-white/85 hover:bg-white/10' : 'text-ink-secondary hover:bg-muted hover:text-ink'
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                  {toolsOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-surface text-ink border border-line rounded-xl shadow-sheet p-3 z-50 space-y-3">
                      <div>
                        <p className="px-2 py-1 text-[11px] font-metric uppercase tracking-wider text-ink-tertiary flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5" />
                          Color palette
                        </p>
                        <div className="space-y-1 mt-1">
                          {THEME_TEMPLATES.map((tpl) => (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => { setTemplate(tpl.id); setToolsOpen(false); showToast(`Switched to ${tpl.name}`); }}
                              className={`w-full p-2.5 rounded-lg text-left transition-colors ${
                                template === tpl.id ? 'bg-pine-tint border border-pine-border' : 'hover:bg-canvas border border-transparent'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-ink">{tpl.name}</span>
                                <span className="flex gap-1">
                                  {tpl.swatches.map((hex) => (
                                    <span key={hex} className="w-3 h-3 rounded-full border border-black/10" style={{ backgroundColor: hex }} />
                                  ))}
                                </span>
                              </div>
                              <p className="text-[11px] text-ink-secondary mt-0.5">{tpl.desc}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-line space-y-1">
                        <button type="button" onClick={() => { setToolsOpen(false); navigate('/dashboard/settings'); }} className="w-full px-2.5 py-2 rounded-lg text-left text-xs font-medium text-ink hover:bg-canvas flex items-center gap-2">
                          <Settings className="w-3.5 h-3.5 text-ink-secondary" />
                          Account settings
                        </button>
                        <button type="button" onClick={() => { setToolsOpen(false); setSupportOpen(true); }} className="w-full px-2.5 py-2 rounded-lg text-left text-xs font-medium text-ink hover:bg-canvas flex items-center gap-2">
                          <HelpCircle className="w-3.5 h-3.5 text-ink-secondary" />
                          Help &amp; support
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate(isWorkspaceRoute ? '/dashboard/profile' : '/dashboard')}
                  className={`h-9 px-4 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    useDarkHeader
                      ? 'bg-moss text-obsidian hover:bg-moss-hover'
                      : 'bg-pine text-white hover:bg-pine-hover'
                  }`}
                >
                  {isWorkspaceRoute ? 'Profile' : 'Workspace'}
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => navigate('/signin')} className="px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0">Sign in</button>
                <button type="button" onClick={() => navigate('/signup')} className={`h-9 px-4 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 ${useDarkHeader ? 'bg-moss text-obsidian' : 'bg-pine text-white'}`}>Get started</button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className={`lg:hidden w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${useDarkHeader ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-muted'}`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav aria-label="Mobile navigation" className="lg:hidden border-t border-line bg-surface text-ink px-4 py-4 space-y-1 shadow-sheet max-h-[calc(100dvh-4rem)] overflow-y-auto pb-safe">
            {publicNav.map((item) => (
              <button key={item.href} type="button" onClick={() => navigate(item.href)} className="w-full min-h-[44px] px-3 rounded-md text-left text-base font-medium hover:bg-muted flex items-center">
                {item.label}
              </button>
            ))}
            <div className="pt-2 mt-2 border-t border-line space-y-1">
              {workspaceNav.map((item) => (
                <button key={item.href} type="button" onClick={() => navigate(item.href)} className="w-full min-h-[44px] px-3 rounded-md text-left text-base font-medium hover:bg-muted flex items-center gap-2.5">
                  <item.icon className="w-4 h-4 text-ink-secondary" />
                  {item.label}
                </button>
              ))}
              <button type="button" onClick={() => navigate('/dashboard/settings')} className="w-full min-h-[44px] px-3 rounded-md text-left text-base font-medium hover:bg-muted flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-ink-secondary" />
                Settings
              </button>
            </div>
          </nav>
        )}

        {isWorkspaceRoute && (
          <div className="hidden lg:block border-t border-line bg-surface text-ink">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
              <nav aria-label="Workspace navigation" className="flex items-center gap-1 -mb-px overflow-x-auto">
                {workspaceNav.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigate(item.href)}
                    aria-current={isNavActive(item) ? 'page' : undefined}
                    className={`flex items-center gap-2 px-3.5 py-3 text-sm font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                      isNavActive(item) ? 'border-pine text-pine' : 'border-transparent text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </button>
                ))}
              </nav>
              <div className="text-xs text-ink-secondary whitespace-nowrap shrink-0 py-2 flex items-center gap-2">
                <span className={`inline-block w-2 h-2 rounded-full ${candidate.isPublished ? 'bg-verified' : 'bg-gold'}`} />
                <span>Twinny: {candidate.isPublished ? 'Published' : 'Private draft'}</span>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" key={path} className={`flex-1 page-transition min-w-0 ${isWorkspaceRoute ? 'pb-24 lg:pb-12' : ''}`}>{children}</main>

      {isWorkspaceRoute && (
        <nav aria-label="Mobile workspace bar" className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-line grid grid-cols-5 pb-safe">
          {workspaceNav.slice(0, 5).map((item) => (
            <button key={item.href} type="button" onClick={() => navigate(item.href)} className={`min-h-[56px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${isNavActive(item) ? 'text-pine' : 'text-ink-secondary'}`}>
              <item.icon className="w-4 h-4" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          ))}
        </nav>
      )}

      <footer className={`bg-obsidian text-white ${isWorkspaceRoute ? 'hidden lg:block' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5"><BrandMark className="w-7 h-7" /><span className="font-editorial text-2xl text-white">Koluvu</span></div>
              <p className="mt-3 text-sm text-white/75 leading-relaxed max-w-[30ch]">Privacy-first hiring, verified student portfolios, and milestone-escrow B.Tech project builds for India.</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Platform</h3>
              <ul className="mt-3 space-y-2 text-sm text-white/75">
                <li><button type="button" onClick={() => navigate('/jobs')} className="hover:text-moss">Browse jobs</button></li>
                <li><button type="button" onClick={() => navigate('/twinny')} className="hover:text-moss">Twinny robot center</button></li>
                <li><button type="button" onClick={() => navigate('/dashboard/auto-apply')} className="hover:text-moss">Auto-Apply dossier</button></li>
                <li><button type="button" onClick={() => navigate('/market')} className="hover:text-moss">Student Project Studio</button></li>
                <li><button type="button" onClick={() => navigate('/ats-resume-checker')} className="hover:text-moss">ATS checker</button></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Tech Hubs</h3>
              <ul className="mt-3 space-y-2 text-sm text-white/75">
                {[['hyderabad', 'Hyderabad'], ['bengaluru', 'Bengaluru'], ['mumbai', 'Mumbai'], ['pune', 'Pune'], ['delhi-ncr', 'Delhi NCR'], ['chennai', 'Chennai']].map(([s, n]) => (
                  <li key={s}><button type="button" onClick={() => navigate(`/jobs/${s}`)} className="hover:text-moss">{n}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Company &amp; Legal</h3>
              <ul className="mt-3 space-y-2 text-sm text-white/75">
                <li><button type="button" onClick={() => navigate('/hire')} className="hover:text-moss">For employers</button></li>
                <li><button type="button" onClick={() => navigate('/creators')} className="hover:text-moss">Creators program</button></li>
                <li><button type="button" onClick={() => navigate('/about')} className="hover:text-moss">About</button></li>
                <li><button type="button" onClick={() => navigate('/contact')} className="hover:text-moss">Contact</button></li>
                <li><button type="button" onClick={() => navigate('/privacy')} className="hover:text-moss">Privacy Policy</button></li>
                <li><button type="button" onClick={() => navigate('/terms')} className="hover:text-moss">Terms of Service</button></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-obsidian-line flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs text-white/65">
            <span>© 2026 Koluvu · Oxblood &amp; Mist Editorial Edition</span>
            <span>INR (LPA) defaults · Split-Trust Milestone Escrow</span>
          </div>
        </div>
      </footer>

      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm bg-obsidian border border-obsidian-line text-white px-4 py-3 rounded-lg shadow-sheet flex items-center gap-3 text-sm">
          {toast.tone === 'error' ? <AlertCircle className="w-4 h-4 text-red-400 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-moss shrink-0" />}
          <span className="flex-1">{toast.message}</span>
          <button type="button" onClick={clearToast} aria-label="Dismiss notification" className="text-white/70 hover:text-white"><X className="w-4 h-4" /></button>
        </div>
      )}

      <SupportDrawer open={supportOpen} onClose={() => setSupportOpen(false)} onSendToast={showToast} />
      <CommandPalette />
    </div>
  );
}
