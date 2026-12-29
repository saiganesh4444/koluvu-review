export const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const icon = (n) =>
  '<svg class="k-svg" aria-hidden="true"><use href="/assets/icons.svg#' + n + '"></use></svg>';
let hide;
export function note(t) {
  const n = $('#k-status');
  const d = document.querySelector('dialog[open]');
  (d || document.body).append(n);
  n.textContent = t;
  n.hidden = false;
  clearTimeout(hide);
  hide = setTimeout(() => (n.hidden = true), 5200);
}
export async function call(url, data) {
  const r = await fetch(
    '/api/' + url,
    data === undefined
      ? { cache: 'no-store' }
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          keepalive: url === 'workspace',
        },
  );
  if (!r.ok)
    throw new Error(
      r.status === 409
        ? 'Changed on another device. Reload to review the latest version.'
        : r.status === 401
          ? 'Sign in again to continue.'
          : 'Couldn’t reach this tool. Try again.',
    );
  return r.json();
}
let pending,
  account,
  entries = {},
  queue = Promise.resolve(),
  changed = false,
  activeWrites = 0;
export async function state() {
  if (!pending)
    pending = call('workspace')
      .then((w) => {
        account = w.account;
        entries = w.progress || {};
        if (!account)
          try {
            entries = JSON.parse(localStorage.getItem('koluvu.review.guest') || '{}');
          } catch {}
        return w;
      })
      .catch((e) => {
        pending = null;
        throw e;
      });
  return pending;
}
export const savedRoles = () =>
  Object.keys(entries)
    .filter((k) => k.startsWith('prep.jd') && entries[k]?.value?.title)
    .sort((a, b) => b.localeCompare(a))
    .map((k) => ({ id: k.slice(5), ...entries[k].value }));
export const read = (k, otherwise) => entries[k]?.value ?? otherwise;
export function save(k, value) {
  const entry = (entries[k] ??= { version: 0 });
  entry.value = value;
  if (!account) {
    try {
      localStorage.setItem('koluvu.review.guest', JSON.stringify(entries));
    } catch {
      note('Browser storage unavailable. Changes are temporary.');
    }
    return Promise.resolve();
  }
  const revision = (entry.write = (entry.write || 0) + 1);
  activeWrites++;
  const label = $('#sync-label');
  if (label) label.textContent = 'Saving…';
  queue = queue.then(async () => {
    try {
      if (k.startsWith('draft.')) {
        if (entry.write !== revision) return;
        await new Promise((resolve) => setTimeout(resolve, 180));
        if (entry.write !== revision) return;
      }
      const res = await call('workspace', { key: k, value, version: entry.version, account });
      entry.version = res.version;
    } catch (e) {
      changed = true;
      note(e.message);
    } finally {
      activeWrites--;
      if (label && !activeWrites)
        label.textContent = changed
          ? 'Unsaved changes · refresh before editing'
          : 'Saved to your account';
    }
  });
  return queue;
}
window.addEventListener('beforeunload', (e) => {
  if (changed || activeWrites) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener('focus', async () => {
  if (!pending || !account || activeWrites || changed || document.querySelector('dialog[open]')) return;
  try {
    const w = await call('workspace');
    if (w.account !== account) {
      location.reload();
      return;
    }
    if (
      Object.keys(w.progress || {}).some((k) => w.progress[k].version !== (entries[k]?.version || 0))
    ) {
      if (document.activeElement.matches('input,textarea,select'))
        note('Progress changed on another device. Refresh to review.');
      else location.reload();
    }
  } catch {}
});
export const clean = (s) =>
  String(s || '')
    .replaceAll('**', '')
    .replaceAll('`', '')
    .trim();
export const dateStr = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
export function roleData(job) {
  return job?.custom ? { title: job.title, description: job.summary } : { role: job?.id };
}
export function custom(title, description, skills, id) {
  let keywords = [
    ...new Set([
      ...skills,
      'Python',
      'Rust',
      'SQL',
      'Figma',
      'React',
      'AWS',
      'Go',
      'Java',
      'C++',
      'Linux',
      'Excel',
      'Docker',
      'Kubernetes',
      'TypeScript',
      'JavaScript',
      'Spark',
      'Azure',
      'Product management',
      'Sales',
      'Design',
      'Analytics',
      'Testing',
      'Communication',
      'Operations',
      'Marketing',
      'Finance',
      'Strategy',
      'Machine learning',
      'AI',
      'Node.js',
      'Tableau',
    ]),
  ];
  const words =
    ' ' +
    description
      .toLowerCase()
      .replace(/\.(?![a-z0-9])/g, ' ')
      .replace(/[^a-z0-9+#.]+/g, ' ') +
    ' ';
  const selected = keywords.filter(
    (x, i) =>
      keywords.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i &&
      words.includes(' ' + x.toLowerCase() + ' '),
  );
  const found = selected.filter((x) => skills.some((s) => x.toLowerCase() === s.toLowerCase()));
  return {
    custom: true,
    id,
    title,
    summary: description,
    skills: selected,
    company: 'Your job description',
    city: '',
    found,
    missing: selected.filter((x) => !found.includes(x)),
    score: selected.length ? Math.round((100 * found.length) / selected.length) : null,
  };
}
export async function current(w) {
  const key = read('role'),
    own = read('prep.' + key);
  return own
    ? custom(own.title, own.description, w.skills, key)
    : w.roles.find((j) => j.id == key) || w.roles[0];
}
export function newRole(title, description) {
  const existing = savedRoles().find((j) => j.title === title && j.description === description);
  if (existing) return save('role', existing.id).then(() => existing.id);
  const key = 'jd' + Date.now();
  return save('prep.' + key, { title, description })
    .then(() => save('role', key))
    .then(() => key);
}
// The live boards expose titles in the index. Score the full description
// only after the person chooses a role.
export function rankOpenings(jobs, w) {
  const tokens = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/front[- ]end/g, 'frontend')
      .replace(/back[- ]end/g, 'backend')
      .match(/[a-z0-9+#]+/g) || [];
  const goal = new Set(
    tokens(w.goal).filter(
      (t) => t.length > 2 && !['and', 'for', 'the', 'with', 'senior', 'junior'].includes(t),
    ),
  );
  const skillTokens = new Set(w.skills.flatMap(tokens).filter((t) => t.length > 1));
  return jobs
    .map((j) => {
      if (j.fit) return { ...j, relevance: j.fit.score, relevant: j.fit.matched };
      const words = [...new Set(tokens(j.title))];
      const relevant = words.filter((t) => goal.has(t) || skillTokens.has(t));
      const relevance = relevant.reduce(
        (count, t) => count + (goal.has(t) ? 2 : 1) + (skillTokens.has(t) ? 1 : 0),
        0,
      );
      return { ...j, relevance, relevant };
    })
    .sort((a, b) => b.relevance - a.relevance);
}
export function download(filename, text, type = 'text/plain') {
  const el = document.createElement('a');
  el.href = URL.createObjectURL(new Blob([text], { type }));
  el.download = filename;
  el.click();
  setTimeout(() => URL.revokeObjectURL(el.href), 3000);
}
