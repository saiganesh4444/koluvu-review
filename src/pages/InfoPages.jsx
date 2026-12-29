import React, { useState, useEffect } from 'react';
import { ShieldCheck, Mail, Search, ArrowLeft, Video, Award, CheckCircle2 } from 'lucide-react';
import { useApp } from '../lib/store.jsx';

export function HirePage() {
  const { navigate, showToast } = useApp();
  const [role, setRole] = useState(''); const [email, setEmail] = useState('');
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="grid md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-7 space-y-4"><h1 className="font-editorial text-4xl sm:text-5xl leading-tight">Tell Scout the role. Meet five candidates who actually fit.</h1><p className="text-base text-ink-secondary max-w-[60ch]">Verified month-level experience, shipped project proof, and explicit privacy rules before every introduction.</p></div>
        <div className="md:col-span-5 rounded-2xl overflow-hidden border border-line aspect-[16/11] bg-obsidian"><img src="./images/hero-studio.jpg" alt="Sunlit engineering studio" className="w-full h-full object-cover" /></div>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); showToast('Demo request recorded locally'); setRole(''); setEmail(''); }} className="bg-surface border border-line rounded-xl p-6 space-y-4 max-w-xl">
        <h2 className="font-editorial text-2xl">Request early employer access</h2>
        <div><label htmlFor="hire-role" className="block text-xs font-semibold mb-1">Role title</label><input id="hire-role" required value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Junior AI Automation Engineer" className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
        <div><label htmlFor="hire-email" className="block text-xs font-semibold mb-1">Work email</label><input id="hire-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hiring@company.in" className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
        <button type="submit" className="min-h-[44px] px-5 rounded-md bg-obsidian text-moss text-sm font-semibold hover:bg-pine hover:text-white transition-colors">Send demo request</button>
      </form>
      <button type="button" onClick={() => navigate('/jobs')} className="text-sm font-medium text-pine hover:underline">Browse live roles instead</button>
    </div>
  );
}

export function CreatorsPage() {
  const { navigate, showToast } = useApp();
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-4 max-w-2xl">
        <h1 className="font-editorial text-4xl sm:text-5xl leading-tight">Koluvu Creators Program</h1>
        <p className="text-base text-ink-secondary leading-relaxed">Share honest campus placement breakdowns, portfolio walkthroughs, and Twinny setup guides with students across India — earn referral bonuses and priority Studio qualifier status.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Video, title: 'Short walkthroughs', desc: 'Show real resume parsing, Twinny privacy switches, or escrow demos in 60 seconds.' },
          { icon: Award, title: 'Qualifier badge', desc: 'Active creators with shipped portfolios fast-track into Koluvu Studio verified makers.' },
          { icon: CheckCircle2, title: 'Honest disclosures', desc: 'No spam claims or fake hiring guarantees — real project & placement proof only.' },
        ].map((item) => (
          <div key={item.title} className="bg-surface border border-line rounded-xl p-5 space-y-2">
            <item.icon className="w-5 h-5 text-pine" />
            <h2 className="text-sm font-semibold text-ink">{item.title}</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); showToast('Creator application saved locally (demo)'); setName(''); setHandle(''); }} className="bg-surface border border-line rounded-xl p-6 space-y-4 max-w-xl">
        <h2 className="font-editorial text-2xl">Apply as a campus creator</h2>
        <div><label htmlFor="cr-name" className="block text-xs font-semibold mb-1">Full name</label><input id="cr-name" required value={name} onChange={(e) => setName(e.target.value)} className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
        <div><label htmlFor="cr-handle" className="block text-xs font-semibold mb-1">YouTube / LinkedIn / Instagram URL</label><input id="cr-handle" required value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="https://linkedin.com/in/..." className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
        <div className="flex gap-3"><button type="submit" className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover">Submit application</button><button type="button" onClick={() => navigate('/market')} className="min-h-[42px] px-4 rounded-md border border-line text-sm font-medium">Open Studio</button></div>
      </form>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-editorial text-4xl sm:text-5xl">Hiring in India should start with accurate facts.</h1>
      <p className="text-base text-ink-secondary leading-relaxed">This rebuilt edition of Koluvu pairs human editorial typography (Newsreader, DM Sans &amp; IBM Plex Mono), a procedural 3D Twinny robot with 5 specialized modes, an optimized 30-field Auto-Apply dossier, and an escrow-protected student portfolio &amp; B.Tech final-year project studio.</p>
      <div className="bg-surface border border-line rounded-xl p-6 space-y-2 text-sm text-ink-secondary">
        <p className="font-semibold text-ink inline-flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-pine" />Built-in guarantees</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Strict city isolation and INR/LPA defaults across every feed.</li>
          <li>Hard privacy redaction enforced before Twinny constructs any reply.</li>
          <li>Switchable Oxblood &amp; Mist, Steel &amp; Pewter, and Umber &amp; Plum tonal palettes.</li>
          <li>Split-Trust 30 / 40 / 30 escrow workflow protecting both students and makers.</li>
        </ul>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-editorial text-4xl">Talk to a person, not a ticket queue.</h1>
      <div className="grid sm:grid-cols-3 gap-4">{[['Candidate support', 'help@koluvu.ai'], ['Partnerships', 'partnerships@koluvu.ai'], ['Press', 'press@koluvu.ai']].map(([l, e]) => (<div key={e} className="bg-surface border border-line rounded-xl p-5"><Mail className="w-4 h-4 text-pine" /><h2 className="mt-3 text-sm font-semibold">{l}</h2><p className="mt-1 text-xs text-ink-secondary">{e}</p></div>))}</div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-5"><h1 className="font-editorial text-4xl">Privacy Policy</h1><p className="text-sm text-ink-tertiary">Last updated: December 28, 2026</p><p className="text-sm text-ink-secondary leading-relaxed">Your candidate profile, stories, and hiring preferences stay private by default. This interactive preview stores state only in browser localStorage with zero third-party tracking calls.</p></div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-5"><h1 className="font-editorial text-4xl">Terms of Service</h1><p className="text-sm text-ink-tertiary">Last updated: December 28, 2026</p><p className="text-sm text-ink-secondary leading-relaxed">Interactive client preview rebuild. No real job applications, emails, or escrow payments are transmitted from this static demo.</p></div>
  );
}

export function AuthPage({ mode = 'signin' }) {
  const { isAuthenticated, setIsAuthenticated, navigate, route, showToast } = useApp();
  const [email, setEmail] = useState('');
  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);
  if (isAuthenticated) return null;
  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <form onSubmit={(e) => { e.preventDefault(); setIsAuthenticated(true); navigate(route.params.get('next') || '/dashboard'); showToast('Signed in'); }} className="bg-surface border border-line rounded-xl p-7 space-y-5">
        <h1 className="font-editorial text-3xl">{mode === 'signup' ? 'Create your Twinny' : 'Sign in to Koluvu'}</h1>
        <div><label htmlFor="auth-email" className="block text-xs font-semibold mb-1">Email address</label><input id="auth-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full min-h-[44px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
        <button type="submit" className="w-full min-h-[44px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover">Continue</button>
      </form>
    </div>
  );
}

export function NotFoundPage() {
  const { navigate } = useApp(); const [query, setQuery] = useState('');
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="font-editorial text-7xl text-pine">404</p>
      <h1 className="font-editorial text-3xl">We couldn&apos;t find that page</h1>
      <form onSubmit={(e) => { e.preventDefault(); navigate(query.trim() ? `/jobs?q=${encodeURIComponent(query.trim())}` : '/jobs'); }} className="flex gap-2 max-w-md mx-auto">
        <div className="flex-1 flex items-center gap-2 bg-surface border border-line rounded-md px-3 min-h-[44px]"><Search className="w-4 h-4 text-ink-tertiary" /><input aria-label="Search roles" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search roles..." className="w-full bg-transparent text-sm focus:outline-none" /></div>
        <button type="submit" className="min-h-[44px] px-4 rounded-md bg-pine text-white text-sm font-medium">Search</button>
      </form>
      <div className="pt-2 flex justify-center gap-4 text-sm"><button type="button" onClick={() => navigate('/')} className="text-pine font-medium hover:underline inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" />Back home</button><button type="button" onClick={() => navigate('/dashboard')} className="text-ink-secondary hover:text-ink">Open workspace</button></div>
    </div>
  );
}
