import * as jsDomain from './domain.js';
export async function initComputeEngine() { return 'js-parity'; }
export function getEngineMode() { return 'js-parity'; }
export function computeExperience(experiences) {
  const months = jsDomain.computeTotalExperienceMonths(experiences);
  return { months, label: jsDomain.formatExperienceMonths(months) };
}
export function runAtsAnalysis(resumeText, jdText) { return jsDomain.analyzeAts(resumeText, jdText); }
export * from './domain.js';
