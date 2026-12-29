import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTotalExperienceMonths, formatExperienceMonths, formatEducationDate,
  formatCurrencyRange, formatExpectedPay, sanitizeCompanyName, deduplicateJobs,
  filterJobs, buildTwinnyContext, answerAsTwinny, analyzeAts, hasUnsavedChanges,
  generateCoverLetter, applyResumeChatEdit, TRACKER_STAGES, ETHNICITY_OPTIONS,
  INDIA_CITIES, generateInterviewQuestions, evaluateInterviewAnswer,
  calculateIndianCtcBreakdown, buildCareerRoadmap, generateTwinnyDossierHtml,
  THEME_TEMPLATES, computeDossierReadiness, buildPortalFieldPreview,
  calculateSellerPayout, calculateEscrowMilestones, candidateToResumeText,
} from './domain.js';
import {
  INITIAL_CANDIDATE, SEED_JOBS, INITIAL_PORTFOLIO_BRIEFS,
  INITIAL_VERIFIED_MAKERS, INITIAL_FINAL_YEAR_TRACKS,
} from './seedData.js';

test('sums Arun Rao internships as 7 months instead of 2 years', () => {
  assert.equal(computeTotalExperienceMonths(INITIAL_CANDIDATE.experiences, '2026-12'), 7);
  assert.equal(formatExperienceMonths(7), '7 mos');
});

test('merges overlapping and empty experience intervals accurately', () => {
  assert.equal(computeTotalExperienceMonths([{ start: '2025-01', end: '2025-06' }, { start: '2025-04', end: '2025-08' }], '2026-12'), 8);
  assert.equal(computeTotalExperienceMonths([], '2026-12'), 0);
  assert.equal(formatExperienceMonths(0), 'Fresher');
  assert.equal(formatExperienceMonths(14), '1 yr 2 mos');
});

test('formats single-date education without duplicating 2026 – 2026', () => {
  assert.equal(formatEducationDate({ graduation: '2026-05' }), 'May 2026');
  assert.equal(formatEducationDate({ start: '2026-05', graduation: '2026-05' }), 'May 2026');
});

test('formats Indian compensation in LPA and handles missing values', () => {
  assert.equal(formatCurrencyRange({ min: 500000, max: 800000, currency: 'INR', period: 'annual' }), '₹5–8 LPA');
  assert.equal(formatExpectedPay({ amount: 500000, currency: 'INR', period: 'annual' }), '₹5,00,000/yr (5 LPA)');
  assert.equal(formatCurrencyRange(null), 'Compensation undisclosed');
});

test('sanitizes scraper artifacts and deduplicates jobs', () => {
  assert.equal(sanitizeCompanyName('Job Application for Account Executive - Italy at GitLab'), 'GitLab');
  assert.equal(sanitizeCompanyName('Career Site'), 'Verified Employer');
  assert.equal(deduplicateJobs([{ id: '1', company: 'Honeywell', title: 'AI', citySlug: 'hyderabad' }, { id: '2', company: 'Honeywell', title: 'AI', citySlug: 'hyderabad' }]).length, 1);
});

test('strictly isolates all 6 cities and experience bands', () => {
  for (const city of INDIA_CITIES) {
    const res = filterJobs(SEED_JOBS, { citySlug: city.slug });
    assert.ok(res.every((j) => j.citySlug === city.slug), `City leak in ${city.slug}`);
  }
  assert.ok(filterJobs(SEED_JOBS, { citySlug: 'hyderabad', query: 'Data Science' }).every((j) => j.citySlug === 'hyderabad'));
  assert.ok(filterJobs(SEED_JOBS, { experience: 'fresher' }).every((j) => j.minMonths < 12));
  assert.ok(filterJobs(SEED_JOBS, { workplace: 'remote' }).every((j) => j.workplace === 'remote'));
  assert.equal(filterJobs(SEED_JOBS, { query: 'xyzzy999nonexistent' }).length, 0);
});

test('hard privacy gate omits every hidden or ask field before response generation', () => {
  const ctx = buildTwinnyContext(INITIAL_CANDIDATE);
  assert.equal(ctx.email, null);
  assert.equal(ctx.phone, null);
  assert.equal(ctx.profileLinks, null);
  const reply = answerAsTwinny('email phone linkedin github notice period pay permit relocation', INITIAL_CANDIDATE);
  assert.ok(!reply.text.includes('arun@example.test'));
  assert.ok(!reply.text.includes('00000'));
  assert.ok(!reply.text.includes('linkedin.com'));
  assert.ok(!reply.text.includes('github.com'));
  assert.ok(reply.text.includes('Immediate'));
  assert.ok(reply.citations.includes('Privacy Gate'));
});

test('privacy gate allows sharing ONLY when explicitly toggled to share', () => {
  const openLinks = { ...INITIAL_CANDIDATE, privacy: { ...INITIAL_CANDIDATE.privacy, profileLinks: 'share', email: 'hidden' } };
  const ctx = buildTwinnyContext(openLinks);
  assert.ok(ctx.profileLinks.length >= 2);
  assert.equal(ctx.email, null);
  const lockedAll = {
    ...INITIAL_CANDIDATE,
    privacy: { email: 'hidden', phone: 'hidden', pay: 'ask', notice: 'ask', workPermit: 'hidden', relocation: 'ask', profileLinks: 'hidden' },
  };
  const reply = answerAsTwinny('email phone pay notice permit relocation github', lockedAll);
  assert.ok(!reply.text.includes('5 LPA') && !reply.text.includes('Immediate') && !reply.text.includes('github.com'));
});

test('ATS analyzer excludes filler stop words and handles full profile text', () => {
  const r = analyzeAts('Summary\nExperience\nPython Docker SQL', 'Hiring Requirements: Python Docker Kubernetes Bonus');
  assert.ok(r.matchedKeywords.includes('python') && r.missingKeywords.includes('kubernetes') && !r.missingKeywords.includes('hiring'));
  const full = analyzeAts(candidateToResumeText(INITIAL_CANDIDATE), 'Python Docker Agentic Workflows REST APIs Playwright SQL');
  assert.ok(full.score >= 70 && full.detectedSections.length === 6);
});

test('dirty-state checker avoids false alerts', () => {
  assert.equal(hasUnsavedChanges({ a: 1, b: 'x' }, { a: 1, b: 'x' }), false);
  assert.equal(hasUnsavedChanges({ a: 1 }, { a: 2 }), true);
});

test('cover letter, ResumeGPT edit, 8 tracker stages, ethnicity typo fix', () => {
  assert.ok(generateCoverLetter(INITIAL_CANDIDATE, 'AI', 'Kaveri').includes('7 mos'));
  assert.ok(applyResumeChatEdit('SUMMARY\nx\n\nPROJECTS\n- a', 'add bullet about Docker', INITIAL_CANDIDATE).updated.includes('Docker'));
  assert.equal(TRACKER_STAGES.length, 8);
  assert.ok(ETHNICITY_OPTIONS.includes('Native Hawaiian / Pacific Islander'));
  assert.ok(!ETHNICITY_OPTIONS.some((o) => o.includes('Hawaiin') || o.includes('//')));
});

test('human palettes, Twinny AI Lab modes & privacy-safe brief HTML', () => {
  assert.deepEqual(THEME_TEMPLATES.map((t) => t.id), ['archive-crimson', 'petrol-pewter', 'umber-plum']);
  assert.equal(generateInterviewQuestions(SEED_JOBS[0], INITIAL_CANDIDATE).length, 3);
  assert.ok(evaluateInterviewAnswer('too short').score < 50);
  assert.ok(evaluateInterviewAnswer('At Maplebridge I designed autonomous Python validation pipelines processing 500+ unique queries per session and cut manual handling by 40% with deterministic verification tests across every single step.').score >= 85);
  assert.equal(calculateIndianCtcBreakdown(500000).lpa, 5);
  assert.equal(calculateIndianCtcBreakdown(0).fixedBase, 0);
  assert.ok(buildCareerRoadmap(INITIAL_CANDIDATE, SEED_JOBS[0]).plan.length >= 1);
  const briefHtml = generateTwinnyDossierHtml(INITIAL_CANDIDATE);
  assert.ok(!briefHtml.includes('arun@example.test') && briefHtml.includes('#8c1d2c'));
});

test('auto-apply dossier readiness detects missing fields and maps portal payload', () => {
  const readiness = computeDossierReadiness(INITIAL_CANDIDATE);
  assert.equal(readiness.total, 30);
  assert.ok(readiness.pct >= 85);
  const emptyReadiness = computeDossierReadiness({ applicationDossier: {} });
  assert.ok(emptyReadiness.pct < readiness.pct && emptyReadiness.missing.length > 10);
  const preview = buildPortalFieldPreview(INITIAL_CANDIDATE, SEED_JOBS[0]);
  const fields = preview.map((r) => r.field);
  assert.ok(fields.includes('Full Legal Name') && fields.includes('Authorized Countries') && fields.includes('Notice / Earliest Join'));
});

test('Student Studio escrow math sums cleanly across arbitrary INR quotes', () => {
  assert.deepEqual(calculateSellerPayout(1000, 0.05), { gross: 1000, fee: 50, net: 950, feePercent: 5 });
  for (const amount of [1500, 2333, 2500, 7777, 12000, 19999, 25000]) {
    const esc = calculateEscrowMilestones(amount, 0.05);
    assert.equal(esc.deposit + esc.staging + esc.handover, amount, `Escrow sum mismatch for ${amount}`);
    assert.equal(esc.makerNet + esc.fee, amount, `Fee sum mismatch for ${amount}`);
    assert.equal(esc.gates.length, 3);
  }
  assert.ok(INITIAL_PORTFOLIO_BRIEFS.length >= 2);
  assert.ok(INITIAL_VERIFIED_MAKERS.every((m) => m.completedBuilds > 0 && m.verifiedLinks.length > 0));
  assert.ok(INITIAL_FINAL_YEAR_TRACKS.length >= 6);
});
