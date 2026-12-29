const root = document.querySelector('.tw');
const $ = (s, parent = root) => parent.querySelector(s);
const all = (s) => [...root.querySelectorAll(s)];
const learn = '/api/twinny/learn';
const scout = '/api/scout';
const twin = root.hasAttribute('data-twin');
const panes = all('[data-pane]');
const list = (s, sep = ',') =>
  s
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);
function display() {
  const requested = location.hash.slice(1);
  const target = document.getElementById(requested);
  const pane = target?.closest('[data-pane]') || (twin ? $('#teach') : $('#roles') || $('#new'));
  for (const el of panes) el.hidden = el !== pane;
  for (const el of all('.tw-nav a')) {
    if (el.hash === '#' + pane.id) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  }
  if (target?.matches('details')) target.open = true;
  if (target && target.matches('.tw-job')) {
    for (const role of all('.tw-job')) role.open = role === target;
    target.scrollIntoView({ block: 'nearest' });
  }
}
window.addEventListener('hashchange', display);
display();
const teach = new URLSearchParams(location.search).get('teach');
if (twin && teach) {
  $('#manual').open = true;
  $('#upload').open = false;
  $('#manual input').value = teach.slice(0, 300);
  $('#manual textarea').focus();
}
const saved = sessionStorage.getItem('tw-notice');
if (saved) {
  sessionStorage.removeItem('tw-notice');
  const msg = document.createElement('div');
  msg.setAttribute('role', 'status');
  msg.className = 'tw-message';
  msg.textContent = saved;
  root.prepend(msg);
  setTimeout(() => msg.remove(), 5000);
}

let saving = false;
async function submit(button, url, body, notice, go) {
  if (saving) return;
  saving = true;
  button.disabled = true;
  $('.tw-error')?.remove();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: body instanceof FormData ? {} : { 'Content-Type': 'application/json' },
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
    if (res.status === 401) throw Error('Sign in again to continue.');
    const result = await res.json().catch(() => ({}));
    if (!res.ok) throw Error(result.error || 'Unable to save. Check your entries and try again.');
    if (url === '/api/extract') {
      $('#tw-raw').value = result.text;
      review();
      return;
    }
    sessionStorage.setItem('tw-notice', notice);
    const dest = typeof go === 'function' ? go(result) : go;
    history.replaceState(null, '', location.pathname + '#' + dest);
    location.reload();
  } catch (err) {
    const msg = document.createElement('p');
    msg.className = 'tw-error';
    msg.setAttribute('role', 'alert');
    msg.textContent = err.message;
    button.after(msg);
    msg.scrollIntoView({ block: 'nearest' });
  } finally {
    button.disabled = false;
    saving = false;
  }
}
const make = (tag, label = '', cls = '') => {
  const el = document.createElement(tag);
  el.textContent = label;
  el.className = cls;
  return el;
};

// Keep interview order and show each shared excerpt once on both sides of the introduction.
for (const report of all('.tw-proof')) {
  let previous;
  for (const row of report.querySelectorAll('.tw-check')) {
    const answer = $('p:not(.tw-missing)', row);
    const [category, ...sources] = $('small', row).textContent.split(' · ');
    const source = sources.join(' · ');
    if (!answer || !source || source === 'Sharing settings' || category === 'Role fit') {
      previous = null;
      continue;
    }
    const question = $('strong', row);
    if (previous?.source !== source || previous.answer.textContent !== answer.textContent) {
      previous = { source, answer, heading: $('small', row), category, question, count: 1 };
      continue;
    }
    if (previous.count === 1) {
      previous.question.prepend(make('small', previous.category));
      previous.answer.parentElement.classList.add('tw-shared-example');
    }
    previous.heading.textContent = source + ' · One example for ' + ++previous.count + ' questions';
    question.prepend(make('small', category));
    previous.answer.before(question);
    row.remove();
  }
}

async function inspect(data) {
  const r = await fetch('/api/twinny/inspect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(result.error || 'Check your input and try again.');
  return result;
}
function chooseFields(d) {
  const parent = $('#tw-identity');
  parent.replaceChildren();
  const names = {
    headline: 'Headline',
    target_role: 'Primary role',
    years: 'Years of experience',
    city: 'City',
    summary: 'Summary',
    education: 'Education',
    role: 'Job title',
    company: 'Employer',
    period: 'Dates',
    detail: 'What you did',
  };
  const limits = {
    headline: 90,
    target_role: 80,
    education: 160,
    summary: 1000,
    role: 100,
    company: 100,
    period: 75,
    detail: 500,
  };
  function row(title, fields) {
    const container = make('div', '', 'tw-proposal');
    const label = make('label', title, 'tw-tick');
    const check = make('input');
    check.type = 'checkbox';
    label.prepend(check);
    container.append(label);
    for (const [key, v] of Object.entries(fields)) {
      const holder = make('label', names[key]);
      const field = make(['summary', 'detail'].includes(key) ? 'textarea' : 'input');
      field.name = key;
      if (key === 'years') {
        field.type = 'number';
        field.step = '0.1';
        field.min = 0;
        field.max = 75;
      }
      if (key === 'city') field.readOnly = true;
      if (limits[key]) field.maxLength = limits[key];
      field.value = String(v || '').slice(0, limits[key] || 100);
      holder.append(field);
      container.append(holder);
    }
    parent.append(container);
  }
  for (const key of ['headline', 'target_role', 'city', 'years', 'summary', 'education'])
    if (d[key]) row('Update ' + names[key].toLowerCase(), { [key]: d[key] });
  for (const e of d.experience)
    row('Add or update this role', {
      role: e.role,
      company: e.company,
      period: e.period,
      detail: e.detail,
    });
  if (parent.children.length) {
    const toggle = make('button', 'Select all profile updates', 'btn btn-line');
    toggle.type = 'button';
    toggle.onclick = () => {
      const checks = all('#tw-identity input[type=checkbox]');
      const select = checks.some((x) => !x.checked);
      for (const check of checks) check.checked = select;
      toggle.textContent = select ? 'Clear profile selection' : 'Select all profile updates';
    };
    parent.prepend(toggle);
    parent.prepend(
      make(
        'p',
        'Select the fields to update. Checked values replace the corresponding profile details. Matching jobs are updated in place.',
      ),
    );
  }
}
function selectedProfile() {
  const profile = { experience: [] };
  const chosen = all('#tw-identity input:checked');
  if (!chosen.length) return undefined;
  for (const check of chosen) {
    const fields = Object.fromEntries(
      [...check.closest('.tw-proposal').querySelectorAll('[name]')].map((el) => [
        el.name,
        el.name === 'years' ? Number(el.value) : el.value,
      ]),
    );
    if ('role' in fields) profile.experience.push(fields);
    else Object.assign(profile, fields);
  }
  return profile;
}
let generation = 0;
async function review(source) {
  const id = ++generation;
  const status = $('#tw-analysis');
  $('#tw-review').hidden = true;
  status.textContent = 'Reading your work and looking for evidence…';
  const kind = $('#import-type').value;
  try {
    const { text, draft, pages } = await inspect(
      source?.action ? source : { action: 'parse', text: $('#tw-raw').value.trim() },
    );
    if (id !== generation) return;
    $('#tw-raw').value = text;
    const lines = $('#tw-lines');
    lines.replaceChildren();
    $('#tw-review').hidden = false;
    $('#tw-skills').value = draft.skills.slice(0, 30).join(', ');
    if (kind === 'resume') chooseFields(draft);
    else $('#tw-identity').replaceChildren();
    $('#tw-suggestions').replaceChildren(
      ...(draft.warnings || []).map((w) => {
        const p = make('p', 'Warning: ' + w, 'tw-error');
        p.setAttribute('role', 'alert');
        return p;
      }),
      ...draft.suggestions.map((s) => make('p', s)),
    );
    status.textContent =
      (kind === 'resume' ? draft.experience.length + ' roles · ' : '') +
      draft.skills.length +
      ' skills · ' +
      draft.highlights.length +
      ' possible highlights' +
      (pages?.length ? ' · Read ' + pages.length + ' page(s) · ' + pages.join(' · ') : '');
    for (const s of new Set(
      text.split(/\n|(?<=[.?!])\s+(?=[A-Z])/).map((x) => x.replace(/^[•\s*-]+/, '').trim()),
    )) {
      if (
        s.length < 8 ||
        /(@|https?:|www\.|(\d[\s().-]*){8}|linkedin|github\.com|₹|\b(salary|ctc|notice period|email|address|phone|mobile number|marital|dob|gender)\b)/i.test(
          s,
        )
      )
        continue;
      const row = document.createElement('div');
      row.className = 'tw-line';
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.setAttribute('aria-label', 'Remember excerpt ' + (lines.childElementCount + 1));
      const entry = document.createElement('textarea');
      entry.setAttribute('aria-label', 'Excerpt ' + (lines.childElementCount + 1));
      entry.rows = Math.min(7, Math.max(2, Math.ceil(s.length / 70)));
      entry.value = s;
      row.append(check, entry);
      lines.append(row);
      if (lines.childElementCount >= 40) break;
    }
    if (!lines.children.length)
      lines.textContent = 'No usable excerpts found. Try pasting longer work examples above.';
    status.scrollIntoView({ block: 'nearest' });
  } catch (e) {
    if (id === generation) status.textContent = e.message;
  }
}
if (twin) {
  const source = $('#import-type');
  const invalidate = () => {
    generation++;
    $('#tw-review').hidden = true;
    $('#tw-analysis').textContent = '';
  };
  source.onchange = () => {
    invalidate();
    $('#tw-web').hidden = source.value !== 'portfolio';
  };
  for (const button of all('[data-source]'))
    button.onclick = () => {
      source.value = button.dataset.source;
      source.onchange();
      $('#upload').open = true;
      $('#upload').scrollIntoView({ block: 'start' });
    };
  $('#portfolio-url').oninput = invalidate;
  $('#fetch-page').onclick = () =>
    review({
      action: 'url',
      context: $('#tw-crawl').checked ? 'site' : '',
      url: $('#portfolio-url').value.trim(),
    });
  $('[data-guided-start]').onclick = () => {
    $('#guided').open = true;
    $('#guided textarea').focus();
  };
  for (const b of all('[data-update]'))
    b.onclick = () => submit(b, learn, { action: b.dataset.update }, 'Inbox updated.', 'inbox');
  const scan = $('#scan-now');
  if (scan)
    scan.onclick = () => {
      scan.textContent = 'Checking…';
      submit(scan, '/api/applications', { action: 'scan' }, 'Check complete.', 'inbox');
    };
  const preview = $('#site-preview');
  if (preview)
    preview.onclick = () => {
      source.value = 'portfolio';
      source.onchange();
      location.hash = 'upload';
      display();
      $('#tw-raw').value = $('#site-text').content.textContent;
      review();
    };
  $('#tw-prefs').onsubmit = (e) => {
    e.preventDefault();
    const prefs = Object.fromEntries(new FormData(e.target));
    for (const el of e.target.elements) {
      if (el.type === 'checkbox') prefs[el.name] = el.checked;
      if (el.type === 'number') prefs[el.name] = Number(el.value);
    }
    if (prefs.status === 'paused' && !confirm('Pause Scout and withdraw any active introductions?'))
      return;
    submit(
      e.submitter,
      learn,
      { action: 'settings', prefs },
      'Saved your voice, privacy and availability.',
      'preferences',
    );
  };
  const stamp = $('#refresh-availability');
  const days = Math.floor((Date.now() / 1000 - Number(stamp.dataset.stamp)) / 86400);
  if (days >= 30) {
    const a = make('a', 'Review availability', 'text-link');
    a.href = '#preferences';
    stamp.append('Are you still open to the same opportunities? ', a);
  }
  for (const btn of all('[data-suggest]'))
    btn.onclick = () => {
      location.hash = 'teach';
      display();
      $('#manual').open = true;
      $('#manual input').value = btn.dataset.suggest;
      $('#manual textarea').focus();
    };
  $('#tw-extract').onclick = () => review();
  $('#tw-file').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    invalidate();
    if (/\.html?$/i.test(file.name)) {
      if (file.size > 5 * 1024 * 1024) {
        $('#tw-analysis').textContent = 'Use a file smaller than 5 MB.';
        return;
      }
      source.value = 'portfolio';
      source.onchange();
      const html = await file.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc
        .querySelectorAll('style,script,noscript,svg,nav,footer,template,iframe,form')
        .forEach((n) => n.remove());
      doc.querySelectorAll('br,p,div,h1,h2,h3,li,section,article').forEach((n) => n.append('\n'));
      return review({
        action: 'parse',
        text: doc.body.textContent.replace(/[ \t]+/g, ' ').slice(0, 30000),
      });
    }
    const body = new FormData();
    body.set('file', file);
    submit(e.target, '/api/extract', body);
  };
  $('#tw-raw').oninput = invalidate;
  if ($('#tw-doc'))
    $('#tw-doc').onchange = (e) => {
      if (!e.target.value) return;
      $('#tw-raw').value = $('#doc-' + e.target.value).content.textContent;
      review();
    };
  $('#tw-import').onclick = (e) =>
    submit(
      e.currentTarget,
      learn,
      {
        action: 'import',
        kind: source.value === 'portfolio' ? 'Portfolio' : 'Résumé',
        profile: selectedProfile(),
        skills: list($('#tw-skills').value),
        lines: all('#tw-lines input:checked').map((c) => c.nextElementSibling.value),
      },
      'Approved details saved.',
      'memory',
    );
  $('#tw-story').onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const text = [f.problem, f.work, f.result, f.trade].filter(Boolean).join(' ');
    submit(
      e.submitter,
      learn,
      { action: 'save', kind: 'Project', prompt: f.title, text },
      'Project added to Twinny.',
      'memory',
    );
  };
  for (const form of all('[data-fact]'))
    form.onsubmit = (e) => {
      e.preventDefault();
      submit(
        e.submitter,
        learn,
        {
          action: 'save',
          kind: form.dataset.kind || 'Answer',
          id: Number(form.dataset.id || 0),
          ...Object.fromEntries(new FormData(form)),
        },
        'Twinny learned your answer.',
        form.closest('#inbox') ? 'inbox' : 'memory',
      );
    };
  $('[data-consent]').onclick = (e) => {
    const enabled = e.currentTarget.dataset.consent === 'on';
    if (!enabled && !confirm('Turn off Scout and withdraw all pending and shared introductions?'))
      return;
    submit(
      e.currentTarget,
      learn,
      { action: 'consent', enabled },
      enabled ? 'Scout introductions enabled.' : 'Scout turned off.',
      location.hash.slice(1) || 'teach',
    );
  };
  for (const btn of all('[data-dismiss]'))
    btn.onclick = () =>
      submit(
        btn,
        learn,
        { action: 'dismiss', id: Number(btn.dataset.dismiss) },
        'Question dismissed.',
        'inbox',
      );
  for (const btn of all('[data-remove]'))
    btn.onclick = () => {
      if (confirm('Remove this fact from future answers?'))
        submit(
          btn,
          learn,
          { action: 'remove', id: Number(btn.dataset.remove) },
          'Fact removed.',
          'memory',
        );
    };
  for (const btn of all('[data-decision]'))
    btn.onclick = () => {
      const action = btn.dataset.decision,
        row = btn.closest('[data-role]');
      if (
        !confirm(
          {
            approve: 'Share your name, email and the displayed report with this employer for this role?',
            decline: 'Decline this role? Scout will skip you for this brief.',
            withdraw: 'Withdraw access to your introduction for this role?',
          }[action],
        )
      )
        return;
      submit(
        btn,
        scout,
        { action, id: row.dataset.role, token: row.dataset.token },
        'Introduction updated.',
        'inbox',
      );
    };
} else {
  for (const form of all('[data-brief]'))
    form.onsubmit = (e) => {
      e.preventDefault();
      const details = Object.fromEntries(new FormData(form)),
        id = form.dataset.brief;
      details.required = list(details.required);
      details.preferred = list(details.preferred);
      details.strict = list(details.strict);
      details.questions = list(details.questions, '\n');
      submit(
        e.submitter,
        scout,
        { action: id ? 'edit' : 'draft', id, details },
        'Brief saved for your review.',
        (r) => 'job-' + r.id,
      );
    };
  for (const btn of all('[data-run]'))
    btn.onclick = () =>
      submit(
        btn,
        scout,
        { action: 'screen', id: btn.closest('[data-role]').dataset.role },
        'Screening complete.',
        (r) => 'job-' + r.id,
      );
  for (const btn of all('[data-close-role]'))
    btn.onclick = () => {
      if (confirm('Remove this brief, its shortlist and any invitations?'))
        submit(
          btn,
          scout,
          { action: 'close', id: btn.closest('[data-role]').dataset.role },
          'Role removed.',
          'roles',
        );
    };
}

import { conversations } from './guides.js';
conversations({ root, make, submit, inspect, learn });
