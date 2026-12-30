import { icon } from './core.js';
import { voiceCapabilities, startDictation, speakPrompt, stopSpeaking } from './voice.js';

const root = document.getElementById('voice-onboard');
if (root) {
  const form = document.querySelector('.profile-form');
  const q = (s) => root.querySelector(s);
  const f = (id) => document.getElementById(id);
  const log = q('[data-ob-log]');
  const obForm = q('[data-ob-form]');
  const input = q('[data-ob-input]');
  const micBtn = q('[data-ob-mic]');
  const voiceToggle = q('[data-ob-voice]');
  const meterBars = [...root.querySelectorAll('.tw-voice-meter b')];
  const vStatus = q('[data-ob-status]');
  const stepBadge = q('[data-ob-progress]');
  const backBtn = q('[data-ob-back]');
  const skipBtn = q('[data-ob-skip]');
  const nextBtn = obForm.querySelector('[type=submit]');
  const finalBox = q('[data-ob-final]');
  const privacyPill = q('[data-ob-privacy-pill]');
  const noteEl = q('[data-ob-note]');

  let steps = ['role', 'work', 'skills', 'prefs', 'terms', 'summary'];
  let idx = 0;
  let stopMic = null;
  let adaptiveQuestion = '';
  let detected = { skills: [], years: 0, company: '', period: '', role: '', detail: '', workText: '', projectText: '', privacyRule: '' };
  const answers = {};
  const asked = {};

  const setBars = (v = 0) => {
    for (const [i, b] of meterBars.entries()) {
      b.style.height =
        4 + v * 17 * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.9 + performance.now() / 160))) + 'px';
    }
  };

  function maybeSpeak(text) {
    if (!voiceToggle?.checked || !text) return;
    speakPrompt(text, {
      onStart: () => {
        if (vStatus) vStatus.textContent = 'Twinny speaking…';
      },
      onEnd: () => {
        setBars(0);
        if (vStatus) vStatus.textContent = 'Your turn — tap Speak answer or type';
      },
      onError: (m) => {
        if (vStatus && m) vStatus.textContent = m;
      },
    });
  }

  function matchCity(text) {
    const s = text.toLowerCase();
    const pairs = [
      ['bengaluru', /\b(?:bengaluru|bangalore|blr)\b/],
      ['hyderabad', /\b(?:hyderabad|hyd)\b/],
      ['pune', /\bpune\b/],
      ['mumbai', /\b(?:mumbai|navi mumbai|bombay)\b/],
      ['delhi-ncr', /\b(?:delhi|new delhi|ncr|gurugram|gurgaon|noida)\b/],
      ['chennai', /\bchennai\b/],
    ];
    for (const [slug, re] of pairs) if (re.test(s)) return slug;
    return '';
  }

  function matchBand(text, parsedYears = 0) {
    const m = text.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b/i);
    const y = m ? parseFloat(m[1]) : parsedYears;
    if (!y && !/\bfresher\b/i.test(text)) return '';
    if (y < 1.5 || /\bfresher\b/i.test(text)) return 'fresher';
    if (y < 3) return 'junior';
    if (y < 6) return 'mid';
    return 'senior';
  }

  function splitCsv(text) {
    return text
      .split(/[,;\n]/)
      .map((x) => x.trim())
      .filter((x) => x.length > 0 && x.length <= 45);
  }

  function syncSkills(extra) {
    const el = f('o-skills');
    if (!el) return;
    const combined = [...splitCsv(el.value)];
    for (const item of extra) {
      if (!combined.some((x) => x.toLowerCase() === item.toLowerCase())) combined.push(item);
    }
    el.value = combined.slice(0, 30).join(', ');
  }

  function draftSummary() {
    const role = f('o-target')?.value.trim() || answers.role || 'Software Engineer';
    const skills = splitCsv(f('o-skills')?.value || '').slice(0, 5).join(', ');
    const exp = detected.detail || answers.work || '';
    const bits = [];
    if (exp) bits.push(exp.replace(/\s+/g, ' ').trim().slice(0, 260));
    const intro = skills
      ? `${role} experienced in ${skills}.`
      : `${role} looking for impactful engineering work.`;
    return [intro, ...bits].filter(Boolean).join(' ').slice(0, 950);
  }

  function questionFor(key) {
    const roleName = f('o-target')?.value.trim() || 'your target role';
    const skillPreview = (f('o-skills')?.value || '').trim();
    return {
      role: 'Hi! Let’s set up your Twinny in a quick voice or text chat. What role are you aiming for next, and how would you describe your work in one line?',
      work: `Got it — ${roleName}. Walk me through one role or project you’re proud of: mention the company or dates, the tools you used, and what changed as a result.`,
      followup: adaptiveQuestion || `What measurable outcome or personal ownership detail can we add to that ${roleName} example?`,
      skills: skillPreview
        ? `I captured these skills so far: ${skillPreview}. Speak or edit your core skills, and tell me roughly how many years of experience you have.`
        : 'Which technical tools and skills should Twinny match on, and roughly how many years of professional experience do you have?',
      prefs: 'Which city (Bengaluru, Hyderabad, Pune, Mumbai, Delhi NCR, Chennai), work mode (remote, hybrid, or on-site), and degree or education should we include?',
      terms: 'How soon can you join (your notice period), and optionally what expected pay range (like ₹14–18 LPA) do you have in mind?',
      summary: 'Almost done! Edit or add anything to your Twinny summary below, or tell me anything confidential to keep private (e.g. “Never mention Project Sunrise”).',
    }[key];
  }

  function applyAnswer(key, val, draft) {
    answers[key] = val;
    if (key === 'role') {
      const splitRole = val
        .split(/[,.;]|\s+(?:who|that|with|building|specializing|focused)\b/i)[0]
        .trim()
        .slice(0, 80);
      const target =
        splitRole && splitRole.length >= 3
          ? splitRole
          : (draft?.target_role || val).slice(0, 80);
      if (f('o-target') && target) f('o-target').value = target;
      if (f('o-headline') && val) f('o-headline').value = val.slice(0, 90);
    }
    if (key === 'work') {
      detected.workText = val;
      if (draft?.skills?.length) {
        detected.skills = draft.skills;
        syncSkills(draft.skills);
      }
      if (draft?.years) detected.years = draft.years;
      const city = draft?.city || matchCity(val);
      if (city && f('o-city')) f('o-city').value = city;
      const band = matchBand(val, draft?.years || 0);
      if (band && f('o-band')) f('o-band').value = band;
      if (draft?.education && f('o-edu') && !f('o-edu').value.trim()) {
        f('o-edu').value = draft.education.slice(0, 160);
      }
      if (f('o-exp')) {
        if (draft?.experience?.length) {
          f('o-exp').value = draft.experience
            .map((e) => [e.role, e.company, e.period, e.detail].map((x) => (x || '').trim()).join(' | '))
            .join('\n');
        } else if (!f('o-exp').value.trim()) {
          const role = f('o-target')?.value.trim() || 'Engineer';
          f('o-exp').value = `${role} | Highlight project | Recent | ${val.replace(/\s+/g, ' ').slice(0, 380)}`;
        }
      }
      detected.projectText = val.slice(0, 1100);
    }
    if (key === 'followup') {
      detected.projectText = [detected.workText, val].filter(Boolean).join(' ').slice(0, 1150);
      if (f('o-exp') && f('o-exp').value.trim()) {
        const lines = f('o-exp').value.split('\n');
        lines[0] = (lines[0] + ' ' + val).slice(0, 520);
        f('o-exp').value = lines.join('\n');
      }
    }
    if (key === 'skills') {
      const band = matchBand(val, detected.years);
      if (band && f('o-band')) f('o-band').value = band;
      const cleaned = val
        .replace(/\bwith\s+\d+(?:\.\d+)?\s*\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience)?/gi, '')
        .replace(/\b\d+(?:\.\d+)?\s*\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience)?/gi, '')
        .replace(/\band\b/gi, ',');
      syncSkills(splitCsv(cleaned));
    }
    if (key === 'prefs') {
      const city = draft?.city || matchCity(val);
      if (city && f('o-city')) f('o-city').value = city;
      if (f('o-mode')) {
        if (/\bremote\b/i.test(val)) f('o-mode').value = 'remote';
        else if (/\bhybrid\b/i.test(val)) f('o-mode').value = 'hybrid';
        else if (/\bon[-\s]?site\b|\bin[-\s]?office\b/i.test(val)) f('o-mode').value = 'onsite';
      }
      if (f('o-edu')) {
        const deg = val.match(/\b(?:B\.?\s?Tech|B\.?E\.?|M\.?\s?Tech|M\.?Sc|B\.?Sc|MCA|BCA|MBA|Ph\.?D|Bachelor(?:'s)?|Master(?:'s)?)\b[^;\n]*/i);
        if (deg) f('o-edu').value = deg[0].replace(/^[,.\s]+/, '').trim().slice(0, 160);
        else if (draft?.education) f('o-edu').value = draft.education.slice(0, 160);
      }
    }
    if (key === 'terms') {
      const n = val.match(/\b(immediate(?:ly)?|\d+\s*(?:days?|weeks?|months?))\b/i);
      if (n && f('o-notice')) f('o-notice').value = n[1].trim();
      const pay = val.match(/(?:₹|rs\.?|inr)?\s*\d+(?:\.\d+)?(?:\s*[-–to]+\s*\d+(?:\.\d+)?)?\s*(?:lpa|lakhs?|cr|k)\b/i);
      if (pay && f('o-pay')) f('o-pay').value = pay[0].trim().slice(0, 40);
    }
    if (key === 'summary') {
      const parts = val
        .split(/\s*\n+\s*|(?<=[.!?])\s+/)
        .map((p) => p.trim())
        .filter(Boolean);
      const privRe = /\b(?:never|do not|don't|don’t|avoid|hide|keep)\b.*\b(?:mention|share|disclose|reveal|private|confidential|salary|project)\b/i;
      const privLines = parts.filter((p) => privRe.test(p));
      const publicLines = parts.filter((p) => !privRe.test(p));
      if (privLines.length) {
        detected.privacyRule = privLines.join('\n').trim().slice(0, 380);
        if (f('o-blocked')) f('o-blocked').value = detected.privacyRule;
        if (privacyPill) {
          privacyPill.hidden = false;
          privacyPill.textContent = 'Privacy rule queued: ' + detected.privacyRule;
        }
      }
      if (f('o-summary') && publicLines.join(' ').trim()) {
        f('o-summary').value = publicLines.join(' ').trim().slice(0, 1000);
      }
    }
    if (noteEl) {
      noteEl.textContent = 'Synced "' + key + '" to the review form below.';
    }
  }

  function render(prefill, focusInput = true) {
    log.replaceChildren();
    for (let i = 0; i < idx; i++) {
      const k = steps[i];
      if (!asked[k]) continue;
      const qp = document.createElement('p');
      qp.className = 'tw-question';
      qp.textContent = asked[k];
      const rp = document.createElement('p');
      rp.className = 'tw-response';
      rp.textContent = answers[k] || 'Skipped';
      log.append(qp, rp);
    }

    const key = steps[idx];
    stepBadge.textContent = key ? `Step ${idx + 1} of ${steps.length}` : 'Ready to save';
    backBtn.disabled = idx === 0;
    obForm.hidden = !key;
    finalBox.hidden = Boolean(key);

    if (key) {
      const qText = questionFor(key);
      asked[key] = qText;
      const qp = document.createElement('p');
      qp.className = 'tw-question';
      qp.textContent = qText;
      log.append(qp);
      if (prefill !== undefined) {
        input.value = prefill;
      } else if (key === 'skills') {
        input.value = f('o-skills')?.value.trim() || '';
      } else if (key === 'summary') {
        input.value = f('o-summary')?.value.trim() || draftSummary();
      } else {
        input.value = answers[key] || '';
      }
      nextBtn.textContent = idx === steps.length - 1 ? 'Review profile' : 'Continue';
      maybeSpeak(qText);
      if (focusInput) input.focus({ preventScroll: true });
    } else {
      const summaryPreview = f('o-summary')?.value.trim() || draftSummary();
      if (f('o-summary') && !f('o-summary').value.trim()) f('o-summary').value = summaryPreview;
    }
    log.scrollTop = log.scrollHeight;
  }

  obForm.onsubmit = async (e) => {
    e.preventDefault();
    stopMic?.(true);
    stopSpeaking();
    const key = steps[idx];
    const val = input.value.trim();
    if (!key) return;
    if (!val && ['role', 'work'].includes(key)) {
      if (vStatus) vStatus.textContent = 'Speak or type a brief answer first, or tap Skip.';
      input.focus();
      return;
    }
    nextBtn.disabled = true;
    let draft = null;
    if (val && ['role', 'work', 'prefs'].includes(key)) {
      try {
        const res = await fetch('/api/twinny/inspect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'parse', text: val }),
        });
        if (res.ok) draft = (await res.json()).draft;
      } catch {}
    }
    if (val) applyAnswer(key, val, draft);
    if (key === 'work' && val) {
      const idxF = steps.indexOf('followup');
      if (idxF >= 0) steps.splice(idxF, 1);
      adaptiveQuestion = '';
      try {
        const pRes = await fetch('/api/twinny/inspect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'prompt',
            title: f('o-target')?.value.trim() || 'Recent project',
            text: val,
            context: 'onboarding',
          }),
        });
        if (pRes.ok) {
          const pq = (await pRes.json()).question;
          if (pq && !steps.includes('followup')) {
            adaptiveQuestion = pq;
            steps.splice(idx + 1, 0, 'followup');
          }
        }
      } catch {}
    }
    nextBtn.disabled = false;
    idx++;
    render();
  };

  backBtn.onclick = () => {
    if (idx <= 0) return;
    stopMic?.(true);
    stopSpeaking();
    idx--;
    render(answers[steps[idx]] || '');
  };

  skipBtn.onclick = () => {
    stopMic?.(true);
    stopSpeaking();
    const key = steps[idx];
    if (!key) return;
    answers[key] = '';
    idx++;
    render();
  };

  q('[data-ob-restart]').onclick = () => {
    stopMic?.(true);
    stopSpeaking();
    steps = ['role', 'work', 'skills', 'prefs', 'terms', 'summary'];
    idx = 0;
    adaptiveQuestion = '';
    for (const k of Object.keys(answers)) delete answers[k];
    for (const k of Object.keys(asked)) delete asked[k];
    render('');
  };

  const saveAllBtn = q('[data-ob-save-all]');
  if (saveAllBtn && form) {
    saveAllBtn.onclick = async () => {
      saveAllBtn.disabled = true;
      if (vStatus) vStatus.textContent = 'Saving your Twinny profile…';
      const story = (detected.projectText || '').trim();
      if (story.length >= 15) {
        try {
          await fetch('/api/twinny/learn', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'save',
              kind: 'Project',
              prompt: (f('o-target')?.value.trim() || 'Featured project').slice(0, 120),
              text: story,
            }),
          });
        } catch {}
      }
      if (!f('o-summary')?.value.trim()) {
        f('o-summary').value = draftSummary();
      }
      form.submit();
    };
  }

  voiceCapabilities().then((caps) => {
    if (vStatus) vStatus.textContent = caps.sttLabel;
    if (!caps.speakAvailable && voiceToggle) voiceToggle.closest('label').hidden = true;
  });

  if (micBtn) {
    micBtn.innerHTML = icon('Mic') + ' Speak answer';
    micBtn.onclick = () => {
      if (stopMic) {
        stopMic(false);
        return;
      }
      stopMic = startDictation({
        button: micBtn,
        target: input,
        onLevel: setBars,
        onState: (_k, msg) => {
          if (vStatus && msg) vStatus.textContent = msg;
        },
        onError: (msg) => {
          if (vStatus && msg) vStatus.textContent = msg;
        },
        onEnd: () => {
          stopMic = null;
          setBars(0);
        },
      });
    };
  }

  if (voiceToggle) {
    voiceToggle.onchange = () => {
      if (!voiceToggle.checked) stopSpeaking();
      else if (steps[idx]) maybeSpeak(questionFor(steps[idx]));
    };
  }

  window.addEventListener('pagehide', () => {
    stopMic?.(true);
    stopSpeaking();
  });

  render(undefined, false);
}
