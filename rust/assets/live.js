import { $, esc, icon, note, state, call, newRole, rankOpenings } from './core.js';
const list = $('#openings'),
  filter = $('#filter'),
  company = $('#company'),
  count = $('#count');
let jobs = [],
  w,
  limit = Number(list.dataset.limit) || 12;
const compact = !!list.dataset.limit;
let skipped = false,
  version = 0;
function showFit(j) {
  const f = j.fit;
  const pair = (label, values) =>
    values?.length ? '<p><b>' + label + '</b> ' + esc(values.join(', ')) + '</p>' : '';
  const args = new URLSearchParams({ board: j.board, job: j.id, company: j.company, role: j.title });
  return (
    '<details class="tw-fit"><summary>' +
    esc(String(f.score)) +
    '% · ' +
    esc(f.label) +
    ' fit · See why</summary>' +
    pair('Skipped because', f.skipped) +
    '<div class="kv-signals">' +
    (f.signals || [])
      .map((s) => '<span>' + esc(s.name) + ' <b>' + Math.round(s.value) + '%</b></span>')
      .join('') +
    '</div>' +
    (f.criteria
      ? pair('Matching skills', f.matched) + pair('No evidence yet for', f.missing)
      : '<p>No specific essential skills detected. Check the listing.</p>') +
    pair('Preferred', f.preferred) +
    pair('Also matched', f.bonus) +
    f.reasons.map((r) => '<p>' + esc(r) + '</p>').join('') +
    [...new Set((f.evidence || []).map((e) => e.quote))]
      .slice(0, 4)
      .map((s) => '<blockquote>' + esc(s) + '</blockquote>')
      .join('') +
    '<small>Estimated fit based on the listing and your profile. Check the employer’s requirements.</small></details>' +
    '<a class="k-link tw-doc-link" href="/dashboard/resumes?' +
    esc(args.toString()) +
    '#compose">Tailor résumé and letter ↗</a>'
  );
}
function render() {
  const words = (filter?.value || '').trim().toLowerCase().split(/\s+/);
  const rows = jobs.filter(
    (j) =>
      (!company?.value || j.company === company.value) &&
      words.every((s) =>
        [
          j.company,
          j.title,
          j.location,
          ...(j.fit?.matched || []),
          ...(j.fit?.missing || []),
          ...(j.fit?.preferred || []),
        ]
          .join(' ')
          .toLowerCase()
          .includes(s),
      ),
  );
  if (count)
    count.textContent =
      rows.length +
      ' ' +
      (rows.length === 1 ? 'opening' : 'openings') +
      ' · Check availability on the employer’s site';
  list.innerHTML =
    rows
      .slice(0, limit)
      .map((j) => {
        const tracked = w.tracker?.some((t) => t.link === j.url);
        return (
          '<article class="k-result"><div><strong>' +
          esc(j.title) +
          '</strong><p>' +
          esc(j.company) +
          ' · ' +
          esc(j.location) +
          '</p>' +
          (w.account && j.fit ? showFit(j) : '') +
          '</div><div class="k-row">' +
          (w.account && !skipped && !compact
            ? '<button type="button" class="btn btn-verm" data-prepare="' +
              jobs.indexOf(j) +
              '">Prepare application</button>'
            : '') +
          (tracked
            ? '<a href="/dashboard/tracker" class="k-link">Tracked ✓</a>'
            : w.account
              ? '<form action="/dashboard/tracker/add" method="post"><input type="hidden" name="title" value="' +
                esc(j.title) +
                '"><input type="hidden" name="company" value="' +
                esc(j.company) +
                '"><input type="hidden" name="link" value="' +
                esc(j.url) +
                '"><button class="k-link">' +
                icon('Bookmark') +
                ' Track</button></form>'
              : '<a href="/signin?next=/live" class="k-link">Sign in to track</a>') +
          '<button class="btn btn-line" data-job="' +
          jobs.indexOf(j) +
          '">Practise</button><a class="btn btn-ink" href="' +
          esc(j.url) +
          '" target="_blank" rel="noopener noreferrer">Apply ' +
          icon('ArrowUpRight') +
          '</a></div></article>'
        );
      })
      .join('') +
    (compact
      ? rows.length
        ? ''
        : '<p>No eligible roles found. Review your job preferences.</p>'
      : rows.length > limit
        ? '<button class="btn btn-line" id="more">Show more jobs</button>'
        : rows.length
          ? ''
          : '<p>Try a different title or city.</p><button class="k-link" id="reset">Clear filters</button>');
}
async function load() {
  try {
    const id = ++version;
    const data = await Promise.all([call(skipped ? 'live?skipped=1' : 'live'), state()]);
    if (id !== version) return;
    [jobs, w] = data;
    const prepare = new URLSearchParams(location.search).get('prepare');
    jobs = rankOpenings(jobs, w);
    if (!w.account && !prepare) jobs.sort((a, b) => a.company.localeCompare(b.company));
    if (prepare)
      jobs.sort(
        (a, b) => Number(b.board + '-' + b.id === prepare) - Number(a.board + '-' + a.id === prepare),
      );
    if (compact) {
      render();
      return;
    }
    company.length = 1;
    for (const name of [...new Set(jobs.map((j) => j.company))]) company.add(new Option(name, name));
    filter.oninput = company.onchange = () => {
      limit = 12;
      render();
    };
    render();
    if (prepare) {
      history.replaceState(null, '', '/live');
      if (jobs[0] && jobs[0].board + '-' + jobs[0].id === prepare)
        list.querySelector('[data-job]').click();
      else note('That opening has changed. Pick another role to practise.');
    }
  } catch {
    list.innerHTML =
      '<p>We couldn’t load the employer boards. You can still <a href="/twinny">practise with a job description</a>.</p><button id="retry" class="btn btn-ink">Retry</button>';
  }
}
list.onclick = async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'more') {
    limit += 12;
    render();
  }
  if (b.id === 'reset') {
    filter.value = company.value = '';
    render();
  }
  if (b.id === 'retry') {
    b.disabled = true;
    b.textContent = 'Connecting…';
    load();
  }
  if (b.hasAttribute('data-prepare')) {
    const j = jobs[b.dataset.prepare];
    b.disabled = true;
    b.textContent = 'Preparing…';
    try {
      const r = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'prepare', board: j.board, job: String(j.id) }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      location.assign('/dashboard/applications#draft-' + data.key);
    } catch (err) {
      note(err.message);
      b.disabled = false;
      b.textContent = 'Prepare application';
    }
    return;
  }
  if (!b.dataset.job) return;
  const j = jobs[b.dataset.job];
  b.disabled = true;
  b.textContent = 'Preparing…';
  try {
    const { content } = await call('live/' + j.board + '/' + j.id);
    const box = document.createElement('textarea');
    box.innerHTML = String(content || '').replaceAll('<', '&lt;');
    const desc = box.value
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;|&amp;|\s+/g, ' ')
      .trim()
      .slice(0, 10000);
    if (desc.length < 35) throw Error();
    const key = await newRole((j.title + ' at ' + j.company).slice(0, 150), desc);
    location.assign('/twinny?mode=interview&job=' + key);
  } catch {
    note('The job description is unavailable. Paste it in Twinny to practise.');
    b.disabled = false;
    b.textContent = 'Practise';
  }
};
load();

document.querySelectorAll('[data-pool]').forEach(
  (b) =>
    (b.onclick = () => {
      skipped = b.dataset.pool === 'skipped';
      filter.value = '';
      limit = 12;
      document
        .querySelectorAll('[data-pool]')
        .forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
      list.textContent = 'Checking your matches…';
      load();
    }),
);
