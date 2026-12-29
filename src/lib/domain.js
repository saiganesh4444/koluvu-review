export const INDIA_CITIES = [
  { slug: 'hyderabad', name: 'Hyderabad', state: 'Telangana', image: './images/city-hyderabad.jpg', tagline: 'HITEC City · AI, FinTech & Cloud' },
  { slug: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', image: './images/city-bengaluru.jpg', tagline: 'Core ML · SaaS & Developer Tools' },
  { slug: 'mumbai', name: 'Mumbai', state: 'Maharashtra', image: './images/city-mumbai.jpg', tagline: 'Capital Markets · Risk & Product' },
  { slug: 'pune', name: 'Pune', state: 'Maharashtra', image: './images/city-pune.jpg', tagline: 'Automation · Analytics & Mobility' },
  { slug: 'delhi-ncr', name: 'Delhi NCR', state: 'Delhi NCR', image: './images/city-delhi.jpg', tagline: 'Enterprise Platforms · AI Ops' },
  { slug: 'chennai', name: 'Chennai', state: 'Tamil Nadu', image: './images/city-chennai.jpg', tagline: 'Logistics Tech · Full-Stack SaaS' },
];

export const EXPERIENCE_BANDS = [
  { id: 'fresher', label: 'Fresher (0–1 yr)', minMonths: 0, maxMonths: 12 },
  { id: 'junior', label: 'Junior (1–2 yrs)', minMonths: 12, maxMonths: 24 },
  { id: 'mid', label: 'Mid (2–4 yrs)', minMonths: 24, maxMonths: 48 },
  { id: 'senior', label: 'Senior (4+ yrs)', minMonths: 48, maxMonths: 240 },
];

export const THEME_TEMPLATES = [
  { id: 'archive-crimson', name: 'Oxblood & Mist', desc: 'Deep Slate, Cool Mist Paper & Heritage Oxblood', swatches: ['#1C242B', '#8C1D2C', '#E6D3B3'] },
  { id: 'petrol-pewter', name: 'Steel & Pewter', desc: 'Gunmetal, Cool Pewter & Prussian Steel', swatches: ['#1E2226', '#24496E', '#D8D2C5'] },
  { id: 'umber-plum', name: 'Umber & Plum', desc: 'Espresso, Laid Paper & Dusty Plum', swatches: ['#26201D', '#7A3E52', '#E2CDBE'] },
];

export const TRACKER_STAGES = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'interviewing', label: 'Interviewing' },
  { id: 'negotiating', label: 'Negotiating' },
  { id: 'offer-accepted', label: 'Offer Accepted' },
  { id: 'offer-declined', label: 'Offer Declined' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'archived', label: 'Archived' },
];

export const ETHNICITY_OPTIONS = [
  'South Asian', 'East Asian', 'Southeast Asian', 'Black / African American',
  'Hispanic / Latinx', 'Middle Eastern', 'Native Hawaiian / Pacific Islander',
  'Native American / Alaskan', 'White', 'Prefer not to say',
];

export const COUNTRY_OPTIONS = [
  { code: 'IN', name: 'India' }, { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' }, { code: 'DE', name: 'Germany' },
  { code: 'SG', name: 'Singapore' }, { code: 'AE', name: 'United Arab Emirates' },
  { code: 'CA', name: 'Canada' }, { code: 'AU', name: 'Australia' },
];

const STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'that', 'this', 'from', 'will', 'have', 'your',
  'are', 'our', 'you', 'not', 'but', 'all', 'can', 'was', 'has', 'been', 'we',
  'into', 'than', 'more', 'also', 'able', 'work', 'team', 'role', 'experience',
  'using', 'build', 'strong', 'skills', 'good', 'looking', 'engineer', 'developer',
  'hiring', 'requirements', 'required', 'bonus', 'preferred', 'plus', 'in', 'on',
  'at', 'of', 'to', 'or', 'an', 'is', 'be', 'as', 'junior', 'senior', 'associate',
  'hyderabad', 'bengaluru', 'bangalore', 'pune', 'mumbai', 'chennai', 'delhi', 'india',
]);

function parseYm(value) {
  if (!value || typeof value !== 'string') return null;
  const parts = value.trim().split('-');
  if (parts.length !== 2) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return null;
  return year * 12 + (month - 1);
}

export function computeTotalExperienceMonths(experiences = [], currentYm = '2026-12') {
  const fallbackEnd = parseYm(currentYm) ?? 2026 * 12 + 11;
  const intervals = [];
  for (const exp of experiences) {
    const start = parseYm(exp.start);
    if (start === null) continue;
    const endRaw = exp.end && String(exp.end).trim() ? parseYm(exp.end) : fallbackEnd;
    const end = endRaw === null ? start : endRaw;
    intervals.push(end < start ? [end, start] : [start, end]);
  }
  if (!intervals.length) return 0;
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0].slice()];
  for (let i = 1; i < intervals.length; i += 1) {
    const [start, end] = intervals[i];
    const last = merged[merged.length - 1];
    if (start <= last[1] + 1) { if (end > last[1]) last[1] = end; }
    else merged.push([start, end]);
  }
  return merged.reduce((sum, [s, e]) => sum + (e - s + 1), 0);
}

export function formatExperienceMonths(months) {
  const m = Math.max(0, Math.round(months || 0));
  const years = Math.floor(m / 12);
  const rem = m % 12;
  if (years === 0 && rem === 0) return 'Fresher';
  if (years === 0) return rem === 1 ? '1 mo' : `${rem} mos`;
  if (rem === 0) return years === 1 ? '1 yr' : `${years} yrs`;
  return `${years} yr ${rem} ${rem === 1 ? 'mo' : 'mos'}`;
}

export function formatYm(value) {
  if (!value) return 'Present';
  const [y, m] = value.split('-').map(Number);
  if (!y || !m) return value;
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${y}`;
}

export function formatEducationDate(entry) {
  const start = entry.start ? formatYm(entry.start) : '';
  const end = entry.graduation ? formatYm(entry.graduation) : '';
  if (start && end && start !== end) return `${start} – ${end}`;
  return end || start || 'Date not specified';
}

export function formatCurrencyRange(range) {
  if (!range || typeof range !== 'object') return 'Compensation undisclosed';
  const { min, max, currency = 'INR', period = 'annual' } = range;
  if (min == null && max == null) return 'Compensation undisclosed';
  if (currency === 'INR' && period === 'annual') {
    const toLpa = (val) => { const lpa = val / 100000; return Number.isInteger(lpa) ? `${lpa}` : lpa.toFixed(1); };
    if (min != null && max != null && min !== max) return `₹${toLpa(min)}–${toLpa(max)} LPA`;
    return `₹${toLpa(min ?? max)} LPA`;
  }
  const fmt = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency, maximumFractionDigits: 0 });
  const suffix = period === 'monthly' ? '/mo' : period === 'hourly' ? '/hr' : '/yr';
  if (min != null && max != null && min !== max) return `${fmt.format(min)}–${fmt.format(max)}${suffix}`;
  return `${fmt.format(min ?? max)}${suffix}`;
}

export function formatExpectedPay(pay) {
  if (!pay || !pay.amount) return '';
  if (pay.currency === 'INR' && pay.period === 'annual') {
    const lpa = pay.amount / 100000;
    const formatted = new Intl.NumberFormat('en-IN').format(pay.amount);
    return `₹${formatted}/yr (${Number.isInteger(lpa) ? lpa : lpa.toFixed(1)} LPA)`;
  }
  const fmt = new Intl.NumberFormat(pay.currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: pay.currency || 'INR', maximumFractionDigits: 0 });
  return `${fmt.format(pay.amount)}/${pay.period === 'monthly' ? 'mo' : 'yr'}`;
}

export function sanitizeCompanyName(rawName = '') {
  const cleaned = String(rawName).replace(/^job application for .+?\bat\s+/i, '').replace(/\b(career site|careers portal|saasfaprod\d*)\b/gi, '').replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length < 2 || /^[a-z0-9]{18,}$/i.test(cleaned)) return 'Verified Employer';
  return cleaned;
}

export function deduplicateJobs(jobs = []) {
  const seen = new Set();
  const result = [];
  for (const job of jobs) {
    const company = sanitizeCompanyName(job.company).toLowerCase();
    const title = String(job.title || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const city = String(job.citySlug || '').toLowerCase();
    const key = `${company}::${title}::${city}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ ...job, company: sanitizeCompanyName(job.company) });
  }
  return result;
}

export function scoreJobMatch(candidate, job) {
  const candidateMonths = computeTotalExperienceMonths(candidate.experiences);
  const candidateSkills = new Set((candidate.skills || []).flatMap((g) => g.items).map((s) => s.toLowerCase()));
  const matchedSkills = [];
  const missingSkills = [];
  for (const skill of job.skills || []) {
    if (candidateSkills.has(skill.toLowerCase())) matchedSkills.push(skill);
    else missingSkills.push(skill);
  }
  const skillRatio = job.skills?.length ? matchedSkills.length / job.skills.length : 0.5;
  let expScore = 5;
  let expNote = 'Outside your current experience range';
  if (candidateMonths >= job.minMonths && candidateMonths <= job.maxMonths + 6) { expScore = 25; expNote = `Fits your ${formatExperienceMonths(candidateMonths)} experience`; }
  else if (candidateMonths + 6 >= job.minMonths && candidateMonths <= job.maxMonths + 12) { expScore = 17; expNote = `Slight stretch from ${formatExperienceMonths(candidateMonths)}`; }
  const preferredCity = job.citySlug === candidate.preferredCitySlug || job.workplace === 'remote';
  const score = Math.max(0, Math.min(100, Math.round(skillRatio * 60 + expScore + (preferredCity ? 15 : 7))));
  const reasons = [];
  if (matchedSkills.length) reasons.push(`Matches ${matchedSkills.length}/${job.skills.length} skills (${matchedSkills.slice(0, 4).join(', ')})`);
  reasons.push(expNote);
  if (preferredCity) reasons.push(job.workplace === 'remote' ? 'Remote-friendly role' : `Located in ${job.city}`);
  return { score, matchedSkills, missingSkills, reasons };
}

export function filterJobs(jobs, filters = {}) {
  const { query = '', citySlug = 'all', workplace = 'all', experience = 'all', sort = 'relevance', candidate = null } = filters;
  const q = query.trim().toLowerCase();
  const band = EXPERIENCE_BANDS.find((b) => b.id === experience);
  let filtered = deduplicateJobs(jobs).filter((job) => {
    if (citySlug !== 'all' && job.citySlug !== citySlug) return false;
    if (workplace !== 'all' && job.workplace !== workplace) return false;
    if (band && (job.minMonths < band.minMonths || job.minMonths >= band.maxMonths)) return false;
    if (q) {
      const hay = [job.title, job.company, job.city, job.summary, ...(job.skills || [])].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (candidate) filtered = filtered.map((job) => ({ ...job, match: scoreJobMatch(candidate, job) }));
  if (sort === 'highest-pay') filtered.sort((a, b) => (b.salary?.max ?? b.salary?.min ?? 0) - (a.salary?.max ?? a.salary?.min ?? 0));
  else if (sort === 'newest') filtered.sort((a, b) => (a.postedDaysAgo ?? 99) - (b.postedDaysAgo ?? 99));
  else filtered.sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0));
  return filtered;
}

export function buildTwinnyContext(candidate) {
  const privacy = candidate.privacy || {};
  const rules = candidate.hiring || {};
  const withheld = [];
  const allow = (key, value) => {
    if (privacy[key] === 'share' && value && String(value).trim()) return String(value).trim();
    withheld.push(key);
    return null;
  };
  const linksAllowed = privacy.profileLinks === 'share';
  const profileLinks = linksAllowed ? [candidate.links?.linkedin, candidate.links?.github, candidate.links?.portfolio].filter(Boolean) : null;
  if (!linksAllowed) withheld.push('profileLinks');
  return {
    assistantName: `${candidate.preferredName || 'Candidate'}'s Twinny`,
    fullName: candidate.fullName,
    headline: candidate.headline,
    location: `${candidate.city}, ${candidate.state}`,
    experienceLabel: formatExperienceMonths(computeTotalExperienceMonths(candidate.experiences)),
    skills: (candidate.skills || []).flatMap((g) => g.items),
    projects: (candidate.projects || []).map((p) => p.title),
    certifications: (candidate.certifications || []).map((c) => c.title),
    email: allow('email', candidate.email),
    phone: allow('phone', candidate.phone),
    expectedPay: allow('pay', formatExpectedPay(rules.pay)),
    noticePeriod: allow('notice', rules.noticePeriod),
    workPermit: allow('workPermit', rules.workPermit),
    relocation: allow('relocation', rules.relocation),
    profileLinks,
    withheld,
  };
}

export function answerAsTwinny(question, candidate) {
  const ctx = buildTwinnyContext(candidate);
  const q = String(question || '').toLowerCase();
  const voice = candidate.customize?.voice || 'concise';
  const activeRules = (candidate.customize?.rules || []).filter((r) => r.enabled).map((r) => r.text);
  const notes = candidate.knowledgeNotes || [];
  const lines = [];
  const redactedNotes = [];
  if (/experience|year|month|intern|background|work/.test(q)) lines.push(`${candidate.preferredName} has ${ctx.experienceLabel} of hands-on internship experience across Agentic AI (Maplebridge India) and Full Stack Java development (Cedarfield).`);
  if (/project|built|ship|portfolio work|fraud|agent/.test(q)) lines.push(`Key shipped projects: ${ctx.projects.join('; ')}.`);
  if (/certif|nptel|course/.test(q)) lines.push(`Certifications (${ctx.certifications.length}): ${ctx.certifications.join('; ')}.`);
  if (/award|honor|achiev/.test(q) && (candidate.awards || []).length) lines.push(`Awards: ${candidate.awards.map((a) => `${a.title} (${a.issuer})`).join('; ')}.`);
  if (/note|about|goal|prefer|strength/.test(q) && (candidate.moreDetails || notes.length)) {
    const extra = [candidate.moreDetails, ...notes.map((n) => n.content)].filter(Boolean).slice(0, 2);
    if (extra.length) lines.push(extra.join(' '));
  }
  if (/pay|salary|ctc|comp|lpa|package/.test(q)) {
    if (ctx.expectedPay) lines.push(`Expected compensation: ${ctx.expectedPay}.`);
    else redactedNotes.push('Expected pay is private — ask directly.');
  }
  if (/notice|join|start|available|availability/.test(q)) {
    if (ctx.noticePeriod) lines.push(`Notice period: ${ctx.noticePeriod}.`);
    else redactedNotes.push('Notice period is private — ask directly.');
  }
  if (/visa|permit|sponsor|authoriz/.test(q)) {
    if (ctx.workPermit) lines.push(`Work authorization: ${ctx.workPermit}.`);
    else redactedNotes.push('Work permit details are withheld — ask directly.');
  }
  if (/relocat|move|city|remote|hybrid|onsite/.test(q)) {
    if (ctx.relocation) lines.push(`Relocation & location: ${ctx.relocation}.`);
    else redactedNotes.push('Relocation preferences are withheld — ask directly.');
  }
  if (/linkedin|github|portfolio|link|profile|website/.test(q)) {
    if (ctx.profileLinks?.length) lines.push(`Public profile links: ${ctx.profileLinks.join(' · ')}`);
    else redactedNotes.push('LinkedIn, GitHub, and portfolio links are hidden by privacy settings.');
  }
  if (/email|mail|contact|reach/.test(q)) {
    if (ctx.email) lines.push(`Email: ${ctx.email}.`);
    else redactedNotes.push('Email address is never shared without explicit consent.');
  }
  if (/phone|mobile|number|call|whatsapp/.test(q)) {
    if (ctx.phone) lines.push(`Phone: ${ctx.phone}.`);
    else redactedNotes.push('Phone number is never shared without explicit consent.');
  }
  if (!lines.length && !redactedNotes.length) {
    lines.push(`${ctx.assistantName} represents ${candidate.fullName}, a ${candidate.headline} based in ${ctx.location} with ${ctx.experienceLabel} of internship experience and ${ctx.projects.length} shipped projects.`);
    lines.push(`Core skills: ${ctx.skills.slice(0, 10).join(', ')}.`);
  }
  const prefix = voice === 'warm' && lines.length ? 'Happy to share — ' : voice === 'technical' && lines.length ? 'Verified snapshot: ' : '';
  const citations = [];
  if (/experience|year|month|intern|background|work|project|certif|award/.test(q)) citations.push('Resume');
  if (/experience|intern|agent|maplebridge/.test(q) && (candidate.stories || []).some((s) => s.status === 'completed')) citations.push('Story');
  if (/note|about|goal|prefer|strength/.test(q) && notes.length) citations.push('Knowledge Note');
  if (redactedNotes.length) citations.push('Privacy Gate');
  if (activeRules.length) citations.push(`${activeRules.length} Guardrails`);
  return {
    text: `${prefix}${[...lines, ...redactedNotes].join(' ')}`,
    withheld: ctx.withheld,
    appliedRules: activeRules.length,
    voice,
    citations: citations.length ? citations : ['Resume'],
    confidence: redactedNotes.length && !lines.length ? 'Redacted' : 'Verified',
    usedLinks: Boolean(/linkedin|github|portfolio|link/.test(q) && ctx.profileLinks?.length),
  };
}

export function generateInterviewQuestions(job, candidate) {
  const skills = (job?.skills || ['Python', 'Docker']).slice(0, 3);
  const topExp = candidate?.experiences?.[0];
  return [
    { id: 'iq-1', type: 'Technical', prompt: `Walk me through how you applied ${skills[0] || 'Python'} and ${skills[1] || 'testing'} in a production-like pipeline, and how you validated edge cases.` },
    { id: 'iq-2', type: 'System Design', prompt: `For ${job?.title || 'this role'} at ${job?.company || 'our team'}, how would you make an automated ${skills[0] || 'AI'} workflow reliable and easy to debug?` },
    { id: 'iq-3', type: 'Behavioral (STAR)', prompt: `At ${topExp?.company || 'your last role'}, what was the hardest trade-off you made, and how did you measure the final result?` },
  ];
}

export function evaluateInterviewAnswer(answerText = '') {
  const text = String(answerText || '').trim();
  const wc = text ? text.split(/\s+/).length : 0;
  const hasMetrics = /\d+%|\d+\+|\d+\s*(ms|sec|users|queries|hrs|days|mos)/i.test(text);
  const hasAction = /\b(built|designed|implemented|reduced|automated|shipped|led|improved|engineered|validated|split)\b/i.test(text);
  const hasOutcome = /\b(result|impact|outcome|cut|saved|improved|passed|reduced|achieved)\b/i.test(text);
  let score = 25;
  if (wc >= 25) score += 20;
  if (wc >= 55) score += 10;
  if (hasAction) score += 15;
  if (hasOutcome) score += 15;
  if (hasMetrics) score += 15;
  score = Math.min(100, score);
  const feedback = [];
  if (wc < 25) feedback.push('Expand your answer to 3–5 clear sentences (Situation → Action → Result).');
  if (!hasAction) feedback.push('Lead with strong ownership verbs ("built", "designed", "validated").');
  if (!hasOutcome) feedback.push('Close explicitly with the business or engineering outcome.');
  if (!hasMetrics) feedback.push('Add one concrete number (e.g., 40% reduction, 500+ queries, 97.8% AUC).');
  if (!feedback.length) feedback.push('Strong STAR answer with clear ownership and measurable impact.');
  return { score, wordCount: wc, hasMetrics, hasAction, hasOutcome, feedback };
}

export function calculateIndianCtcBreakdown(annualInr = 500000) {
  const total = Math.max(0, Number(annualInr) || 0);
  const fixedBase = Math.round(total * 0.82);
  const variableBonus = Math.round(total * 0.1);
  const employerBenefits = Math.max(0, total - fixedBase - variableBonus);
  return {
    total,
    lpa: Number((total / 100000).toFixed(1)),
    fixedBase,
    variableBonus,
    employerBenefits,
    estimatedMonthlyGross: Math.round(fixedBase / 12),
    estimatedMonthlyInHand: Math.round((fixedBase * 0.91) / 12),
    talkingPoints: [
      `Anchor on fixed base (~₹${(fixedBase / 100000).toFixed(1)} LPA) rather than inflated variable/ESOP components.`,
      'Your immediate notice period gives hiring teams a measurable speed advantage — worth referencing in offers.',
      'Ask for a 6-month performance review milestone tied to shipping production metrics.',
    ],
  };
}

export function buildCareerRoadmap(candidate, job) {
  const match = scoreJobMatch(candidate, job);
  const missing = match.missingSkills || [];
  const plan = missing.length
    ? missing.slice(0, 4).map((skill, idx) => ({ week: `Week ${idx + 1}`, focus: skill, action: `Build one small verifiable demo using ${skill} and add automated checks + README notes.` }))
    : [
        { week: 'Week 1', focus: 'System reliability', action: 'Add deeper edge-case tests and benchmarks to your flagship project.' },
        { week: 'Week 2', focus: 'Mock interviews', action: 'Practice 3 timed STAR answers in Interview Coach above.' },
      ];
  return { matchScore: match.score, matchedSkills: match.matchedSkills, missingSkills: missing, plan };
}

export function generateTwinnyDossierHtml(candidate) {
  const ctx = buildTwinnyContext(candidate);
  const contactLine = [ctx.email ? `Email: ${ctx.email}` : null, ctx.phone ? `Phone: ${ctx.phone}` : null, ctx.profileLinks?.length ? ctx.profileLinks.join(' · ') : null].filter(Boolean).join(' | ') || 'Direct contact details withheld by candidate privacy settings';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>${ctx.assistantName} — Executive Brief</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:40px auto;padding:0 24px;color:#1c242b;background:#eceff2;line-height:1.55}h1{margin:0;font-size:28px}.meta{color:#46535e;font-size:13px;margin:6px 0 20px}.box{border:1px solid #cbd2d9;border-radius:10px;padding:16px;margin:14px 0;background:#f8f9fa}.pill{display:inline-block;padding:3px 8px;border-radius:6px;background:#f5ebec;color:#8c1d2c;font-size:12px;margin:2px}</style></head><body><h1>${candidate.fullName}</h1><p class="meta">${candidate.headline} · ${ctx.location} · ${ctx.experienceLabel} experience<br/>${contactLine}</p><div class="box"><strong>Summary</strong><p>${candidate.summary}</p></div><div class="box"><strong>Hiring Availability</strong><p>Pay: ${ctx.expectedPay || 'Ask directly'} · Notice: ${ctx.noticePeriod || 'Ask directly'} · Permit: ${ctx.workPermit || 'Ask directly'}</p></div><div class="box"><strong>Projects (${candidate.projects.length})</strong><ul>${candidate.projects.map((p) => `<li><strong>${p.title}</strong> — ${p.summary}</li>`).join('')}</ul></div><div class="box"><strong>Certifications (${candidate.certifications.length})</strong><ul>${candidate.certifications.map((c) => `<li>${c.title} (${c.issuer}, ${c.date})</li>`).join('')}</ul></div><div class="box"><strong>Skills</strong><div>${ctx.skills.map((s) => `<span class="pill">${s}</span>`).join('')}</div></div><p class="meta">Generated by Koluvu Twinny · ${ctx.withheld.length} private fields omitted.</p></body></html>`;
}

export function generateCoverLetter(candidate, roleTitle = 'Software / AI Engineer', companyName = 'Hiring Team', jobNotes = '') {
  const expLabel = formatExperienceMonths(computeTotalExperienceMonths(candidate.experiences));
  const topProject = candidate.projects?.[0];
  const topExp = candidate.experiences?.[0];
  return [
    `Dear ${companyName} team,`, '',
    `I am applying for the ${roleTitle} position. I am a ${candidate.headline} based in ${candidate.city}, ${candidate.state} with ${expLabel} of hands-on internship experience across AI automation, machine learning, and full-stack engineering.`, '',
    topExp ? `Most recently at ${topExp.company} (${topExp.role}), I ${topExp.bullets[0].charAt(0).toLowerCase() + topExp.bullets[0].slice(1)}` : '',
    topProject ? `I also built ${topProject.title}: ${topProject.summary}` : '',
    jobNotes ? `Specifically for this role, I am excited to contribute to: ${jobNotes}` : '', '',
    `My core stack spans ${(candidate.skills || []).flatMap((g) => g.items).slice(0, 12).join(', ')}. I am available to join (${candidate.hiring?.noticePeriod || 'Immediate'}) and would welcome the chance to discuss how I can add value immediately.`, '',
    'Best regards,', candidate.fullName,
  ].filter((l) => l !== undefined).join('\n');
}

export function applyResumeChatEdit(draftText, instruction, candidate) {
  const cmd = String(instruction || '').trim();
  const lc = cmd.toLowerCase();
  if (/summary|tighten|shorten|polish/.test(lc)) {
    const next = draftText.replace(/SUMMARY[\s\S]*?(?=\n\n|$)/i, `SUMMARY\n${candidate.headline} (${formatExperienceMonths(computeTotalExperienceMonths(candidate.experiences))} internship experience) delivering Python AI agents (-40% manual effort), Java/React web apps (-20% release cycles), and explainable ML (97.8% AUC).`);
    return { updated: next, reply: 'Tightened your Summary to lead with concrete impact metrics and your exact experience.' };
  }
  if (/bullet|add|docker|metric|quantif/.test(lc)) {
    const cleanBullet = cmd.replace(/^(add|insert|include)\s+(a\s+)?(bullet\s+)?(about\s+)?/i, '').trim();
    const insertion = `- ${cleanBullet.charAt(0).toUpperCase() + cleanBullet.slice(1)}`;
    const next = draftText.includes('PROJECTS') ? draftText.replace('PROJECTS', `PROJECTS\n${insertion}`) : `${draftText}\n${insertion}`;
    return { updated: next, reply: `Added a new bullet under Projects: "${insertion}".` };
  }
  if (/skill|keyword|stack/.test(lc)) {
    const topSkills = (candidate.skills || []).flatMap((g) => g.items).join(', ');
    return { updated: draftText, reply: `Your verified skills list includes: ${topSkills}. Ask me to "tighten summary" or "add bullet about ..." to edit live.` };
  }
  return { updated: draftText, reply: `Applied check for "${cmd}". Try: "tighten summary", "add bullet about Playwright CI verification", or "list my skills".` };
}

export function analyzeAts(resumeText = '', jdText = '') {
  const resumeLc = resumeText.toLowerCase();
  const jdLc = jdText.toLowerCase();
  const seen = new Set();
  const jdTerms = [];
  for (const raw of jdLc.split(/[^a-z0-9+#.]+/)) {
    const tok = raw.replace(/^\.+|\.+$/g, '');
    if (tok.length >= 3 && !STOP_WORDS.has(tok) && !seen.has(tok)) { seen.add(tok); jdTerms.push(tok); }
  }
  const targetTerms = jdTerms.slice(0, 36);
  const matchedKeywords = [];
  const missingKeywords = [];
  for (const term of targetTerms) { if (resumeLc.includes(term)) matchedKeywords.push(term); else missingKeywords.push(term); }
  const sections = [['summary', 'Summary'], ['experience', 'Experience'], ['project', 'Projects'], ['skill', 'Skills'], ['education', 'Education'], ['certif', 'Certifications']];
  const detectedSections = [];
  const missingSections = [];
  for (const [needle, label] of sections) { if (resumeLc.includes(needle)) detectedSections.push(label); else missingSections.push(label); }
  const kwRatio = targetTerms.length === 0 ? 0.5 : matchedKeywords.length / targetTerms.length;
  const score = Math.max(0, Math.min(100, Math.round(kwRatio * 70 + (detectedSections.length / sections.length) * 30)));
  const recommendations = [];
  if (missingKeywords.length) recommendations.push(`Consider highlighting genuine experience with: ${missingKeywords.slice(0, 6).join(', ')}.`);
  if (missingSections.length) recommendations.push(`Add missing section headers: ${missingSections.join(', ')}.`);
  if (!/\d+%|\d+\+/.test(resumeText)) recommendations.push('Include concrete numbers (e.g., latency reduction, accuracy, users reached).');
  if (!recommendations.length) recommendations.push('Strong section structure and keyword coverage for this role.');
  return { score, matchedKeywords, missingKeywords: missingKeywords.slice(0, 12), detectedSections, missingSections, recommendations };
}

export function hasUnsavedChanges(initialValue, currentValue) {
  return JSON.stringify(initialValue) !== JSON.stringify(currentValue);
}

/**
 * Computes how completely the Master Application Dossier covers standard career-portal fields
 * (Workday, Greenhouse, Lever, Ashby, Naukri, LinkedIn Easy Apply).
 */
export function computeDossierReadiness(candidate) {
  const d = candidate.applicationDossier || {};
  const checks = [
    ['Legal first name', Boolean(d.legalFirstName)],
    ['Legal last name', Boolean(d.legalLastName)],
    ['Email', Boolean(candidate.email)],
    ['Phone number', Boolean(candidate.phone)],
    ['City & State', Boolean(candidate.city && candidate.state)],
    ['PIN / Postal code', Boolean(d.pinCode)],
    ['Country', Boolean(candidate.country)],
    ['LinkedIn URL', Boolean(candidate.links?.linkedin)],
    ['GitHub URL', Boolean(candidate.links?.github)],
    ['Portfolio URL', Boolean(candidate.links?.portfolio)],
    ['Work authorization', Boolean(candidate.employmentInfo?.authorizedCountries?.length)],
    ['Sponsorship status', Boolean(candidate.employmentInfo?.requiresSponsorship)],
    ['Notice period', Boolean(candidate.hiring?.noticePeriod)],
    ['Earliest join date', Boolean(d.earliestJoinDate)],
    ['Expected CTC range', Boolean(d.expectedCtcMinLpa != null && d.expectedCtcMaxLpa != null)],
    ['Shift flexibility', Boolean(d.shiftFlexibility)],
    ['Relocation preference', Boolean(d.preferredCities?.length)],
    ['Travel willingness', Boolean(d.travelWillingness)],
    ['Background check consent', Boolean(d.backgroundCheckConsent)],
    ['Languages spoken', Boolean(d.languagesSpoken)],
    ['Education & CGPA', Boolean(candidate.education?.[0]?.score)],
    ['12th / Intermediate %', Boolean(d.twelfthPercent)],
    ['10th / SSC %', Boolean(d.tenthPercent)],
    ['Active backlogs status', Boolean(d.activeBacklogs)],
    ['Non-compete disclosure', Boolean(d.nonCompete)],
    ['"Why join?" answer', Boolean(d.customAnswers?.whyJoin)],
    ['"Challenging project" answer', Boolean(d.customAnswers?.challengingProject)],
    ['"Biggest achievement" answer', Boolean(d.customAnswers?.biggestAchievement)],
    ['Electronic signature', Boolean(d.signatureName)],
    ['Auto-apply consent', Boolean(d.consentToAutoSubmit)],
  ];
  const filled = checks.filter(([, ok]) => ok).length;
  const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
  return { filled, total: checks.length, pct: Math.round((filled / checks.length) * 100), missing };
}

/**
 * Generates exact field-mapping payload preview for instant career-portal auto-fill.
 */
export function buildPortalFieldPreview(candidate, job) {
  const d = candidate.applicationDossier || {};
  return [
    { group: 'Identity', field: 'Full Legal Name', value: `${d.legalFirstName || ''} ${d.legalLastName || ''}`.trim() || candidate.fullName },
    { group: 'Identity', field: 'Email & Phone', value: `${candidate.email} · ${candidate.phone}` },
    { group: 'Location', field: 'Address / PIN', value: `${candidate.city}, ${candidate.state} ${d.pinCode || ''}, ${candidate.country}` },
    { group: 'Links', field: 'LinkedIn / GitHub / Portfolio', value: [candidate.links?.linkedin, candidate.links?.github, candidate.links?.portfolio].filter(Boolean).join(' · ') },
    { group: 'Authorization', field: 'Authorized Countries', value: (candidate.employmentInfo?.authorizedCountries || []).join(', ') || 'India' },
    { group: 'Authorization', field: 'Visa Sponsorship Required', value: candidate.employmentInfo?.requiresSponsorship || 'No' },
    { group: 'Availability', field: 'Notice / Earliest Join', value: `${candidate.hiring?.noticePeriod || 'Immediate'} (${d.earliestJoinDate || 'ASAP'})` },
    { group: 'Compensation', field: 'Current / Expected CTC', value: `₹${d.currentCtcLpa ?? 0} LPA → ₹${d.expectedCtcMinLpa ?? 5}–${d.expectedCtcMaxLpa ?? 8} LPA` },
    { group: 'Academics', field: 'B.Tech / 12th / 10th', value: `${candidate.education?.[0]?.score || '—'} · 12th: ${d.twelfthPercent || '—'} · 10th: ${d.tenthPercent || '—'} · Backlogs: ${d.activeBacklogs || '0'}` },
    { group: 'Screening', field: 'Role Match & Target', value: `${job?.title || 'Target role'} @ ${job?.company || 'Employer'} (${job?.match?.score ?? 90}% fit)` },
    { group: 'Screening', field: 'Why Join?', value: d.customAnswers?.whyJoin || 'Auto-generated from profile summary.' },
    { group: 'Consent', field: 'E-Signature & BGV', value: `${d.signatureName || candidate.fullName} · BGV: ${d.backgroundCheckConsent ? 'Consented' : 'Pending'}` },
  ];
}

/**
 * Computes transparent seller payout preview for Campus Studio (5% escrow fee).
 */
export function calculateSellerPayout(priceInr = 0, feeRate = 0.05) {
  const gross = Math.max(0, Math.round(Number(priceInr) || 0));
  const fee = Math.round(gross * feeRate);
  return { gross, fee, net: gross - fee, feePercent: Math.round(feeRate * 100) };
}

/**
 * Split-Trust 3-Gate Escrow calculator (30% deposit / 40% watermarked staging / 30% final handover).
 * Guarantees deposit + staging + handover === total for every INR quote.
 */
export function calculateEscrowMilestones(totalInr = 0, feeRate = 0.05) {
  const total = Math.max(0, Math.round(Number(totalInr) || 0));
  const deposit = Math.round(total * 0.30);
  const staging = Math.round(total * 0.40);
  const handover = total - deposit - staging;
  const fee = Math.round(total * feeRate);
  const makerNet = total - fee;
  return {
    total,
    deposit,
    staging,
    handover,
    fee,
    feePercent: Math.round(feeRate * 100),
    makerNet,
    gates: [
      { id: 'deposit', step: 1, pct: 30, amount: deposit, label: 'Commitment deposit', heldBy: 'Neutral escrow (maker gets ₹0 upfront)', unlockRule: 'Quote accepted & signed brief locked' },
      { id: 'staging', step: 2, pct: 40, amount: staging, label: 'Watermarked preview', heldBy: 'Neutral escrow (source repo stays private)', unlockRule: 'Live demo tested on mobile & desktop (2 revisions included)' },
      { id: 'handover', step: 3, pct: 30, amount: handover, label: 'Final clean handover', heldBy: 'Released atomically with GitHub transfer', unlockRule: 'Clean repo, docs & live deployment verified' },
    ],
  };
}

export function candidateToResumeText(candidate) {
  return [
    candidate.fullName, `${candidate.city}, ${candidate.state}, ${candidate.country}`, '',
    'SUMMARY', candidate.summary, '',
    'TECHNICAL SKILLS', ...candidate.skills.map((g) => `${g.group}: ${g.items.join(', ')}`), '',
    'EXPERIENCE', ...candidate.experiences.flatMap((e) => [`${e.role} — ${e.company} (${formatYm(e.start)} – ${formatYm(e.end)})`, ...e.bullets.map((b) => `- ${b}`)]), '',
    'PROJECTS', ...candidate.projects.flatMap((p) => [`${p.title} | ${p.stack.join(', ')}`, `- ${p.summary}`]), '',
    'CERTIFICATIONS', ...candidate.certifications.map((c) => `- ${c.title} (${c.issuer}, ${c.date})`), '',
    'EDUCATION', ...candidate.education.map((ed) => `${ed.degree} — ${ed.institution} (${formatEducationDate(ed)}) | ${ed.score}`),
  ].join('\n');
}
