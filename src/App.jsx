import React from 'react';
import { AppProvider, useApp } from './lib/store.jsx';
import { Layout } from './components/Layout.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { JobsPage } from './pages/JobsPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ProfileStudioPage } from './pages/ProfileStudioPage.jsx';
import { TrackerPage } from './pages/TrackerPage.jsx';
import { ResumesPage } from './pages/ResumesPage.jsx';
import { AtsCheckerPage } from './pages/AtsCheckerPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { TwinnyCenterPage } from './pages/TwinnyCenterPage.jsx';
import { AutoApplyVaultPage } from './pages/AutoApplyVaultPage.jsx';
import { CampusMarketPage } from './pages/CampusMarketPage.jsx';
import { HirePage, CreatorsPage, AboutPage, ContactPage, PrivacyPage, TermsPage, AuthPage, NotFoundPage } from './pages/InfoPages.jsx';
import { INDIA_CITIES } from './lib/engine.js';

const LEGACY_CITY_ALIASES = {
  'jobs-in-bangalore': 'bengaluru',
  'jobs-in-bengaluru': 'bengaluru',
  'jobs-in-hyderabad': 'hyderabad',
  'jobs-in-pune': 'pune',
  'jobs-in-mumbai': 'mumbai',
  'jobs-in-delhi': 'delhi-ncr',
  'jobs-in-chennai': 'chennai',
};

function RouterView() {
  const { route } = useApp();
  const path = route.pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return <LandingPage />;
  if (path === '/jobs') return <JobsPage />;
  if (path.startsWith('/jobs/')) {
    const rawSlug = path.replace('/jobs/', '');
    const normalized = LEGACY_CITY_ALIASES[rawSlug] || rawSlug;
    const city = INDIA_CITIES.find((c) => c.slug === normalized);
    return city ? <JobsPage forcedCitySlug={city.slug} /> : <NotFoundPage />;
  }
  if (path === '/twinny') return <TwinnyCenterPage />;
  if (path === '/market') return <CampusMarketPage />;
  if (path === '/dashboard') return <DashboardPage />;
  if (path === '/dashboard/jobs') return <JobsPage isWorkspace />;
  if (path === '/dashboard/auto-apply') return <AutoApplyVaultPage />;
  if (path === '/dashboard/profile') return <ProfileStudioPage />;
  if (path === '/dashboard/tracker') return <TrackerPage />;
  if (path === '/dashboard/resumes') return <ResumesPage />;
  if (path === '/dashboard/settings') return <SettingsPage />;
  if (path === '/ats-resume-checker' || path === '/resume-job-description-matcher') return <AtsCheckerPage />;
  if (path === '/jobs-matching-my-resume') return <JobsPage isWorkspace />;
  if (path === '/hire') return <HirePage />;
  if (path === '/creators') return <CreatorsPage />;
  if (path === '/about') return <AboutPage />;
  if (path === '/contact') return <ContactPage />;
  if (path === '/privacy') return <PrivacyPage />;
  if (path === '/terms') return <TermsPage />;
  if (path === '/signin') return <AuthPage mode="signin" />;
  if (path === '/signup') return <AuthPage mode="signup" />;
  return <NotFoundPage />;
}

export default function App() {
  return (
    <AppProvider><Layout><RouterView /></Layout></AppProvider>
  );
}
