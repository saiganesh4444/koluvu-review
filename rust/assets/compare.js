const button = document.querySelector('#kv-match'),
  root = button.closest('[data-tool]'),
  output = root.querySelector('[data-match-output]');
const create = (tag, text) => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};
const mode = root.dataset.mode;
let generation = 0;
function clear() {
  generation++;
  output.replaceChildren();
  button.disabled = false;
}
root.addEventListener('input', clear);
root.querySelectorAll('button:not(#kv-match)').forEach((b) => b.addEventListener('click', clear));
button.onclick = async () => {
  const resume = root.querySelector('[data-resume]').value.trim();
  const jd = mode === 'jobs' ? '' : root.querySelector('[data-jd]').value.trim();
  if (resume.length < 40 || (mode !== 'jobs' && jd.length < 30)) {
    output.textContent =
      'Add a résumé (40+ characters)' +
      (mode === 'jobs' ? '.' : ' and a full job description (30+ characters).');
    return;
  }
  const id = ++generation;
  output.textContent = mode === 'jobs' ? 'Checking live jobs…' : 'Comparing requirements…';
  button.disabled = true;
  try {
    const r = await fetch('/api/match-resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume, job_description: jd }),
    });
    const data = await r.json();
    if (id !== generation) return;
    if (!r.ok) throw Error(data.error);
    output.replaceChildren();
    if (data.jobs) {
      output.append(create('h3', 'Top matches from ' + data.total + ' openings'));
      for (const j of data.jobs) {
        const row = create('article', ''),
          link = create('a', j.title + ' · ' + j.company + ' ↗');
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.className = 'text-link';
        link.href = j.url;
        row.append(
          link,
          create('p', j.fit.score + '% · ' + j.location),
          create('p', 'Matched skills · ' + (j.fit.matched.join(', ') || 'None identified')),
        );
        if (j.fit.missing.length) row.append(create('p', 'Check · ' + j.fit.missing.join(', ')));
        output.append(row);
      }
    } else {
      output.append(create('h3', data.score + '% estimated role fit' + (data.label ? ' · ' + data.label : '')));
      for (const s of data.signals)
        output.append(create('p', s.name + ' · ' + s.value + '% (weight ' + s.weight + ')'));
      for (const [k, label] of [
        ['matched', 'Found'],
        ['missing', 'Required skills to check'],
        ['preferred_matched', 'Nice-to-have found'],
        ['preferred_missing', 'Nice-to-have to check'],
        ['excluded', 'Excluded / not required'],
        ['keywords', 'Missing job terms'],
      ])
        if (data[k]?.length) output.append(create('p', label + ' · ' + data[k].join(', ')));
      if (data.recommendations?.length) {
        output.append(create('h4', 'Ranked fixes to raise your fit'));
        const list = create('ol');
        list.className = 'fix-list';
        for (const tip of data.recommendations) list.append(create('li', tip));
        output.append(list);
      }
      if (data.jd_text && (data.jd_matched?.length || data.jd_missing?.length)) {
        const heading = create('h4', 'Highlighted job description');
        const box = create('pre', '');
        box.className = 'jd-highlight';
        box.style.whiteSpace = 'pre-wrap';
        const terms = [
          ...(data.jd_matched || []).map((t) => ({ t, hit: true })),
          ...(data.jd_missing || []).map((t) => ({ t, hit: false })),
        ]
          .filter((x) => x.t && x.t.length >= 2 && !x.t.includes(' or '))
          .sort((a, b) => b.t.length - a.t.length);
        const text = String(data.jd_text);
        const lower = text.toLowerCase();
        const spans = [];
        for (const item of terms) {
          const needle = item.t.toLowerCase();
          let from = 0;
          while (from < lower.length) {
            const idx = lower.indexOf(needle, from);
            if (idx === -1) break;
            const end = idx + needle.length;
            const lOk = idx === 0 || !/[a-z0-9+#]/.test(lower[idx - 1]);
            const rOk = end === lower.length || !/[a-z0-9+#]/.test(lower[end]);
            if (lOk && rOk && !spans.some((sp) => idx < sp.end && end > sp.start)) {
              spans.push({ start: idx, end, hit: item.hit });
            }
            from = end;
          }
        }
        spans.sort((a, b) => a.start - b.start);
        let cursor = 0;
        for (const sp of spans) {
          if (sp.start > cursor) box.append(text.slice(cursor, sp.start));
          const mark = document.createElement('mark');
          mark.className = sp.hit ? 'jd-hit' : 'jd-miss';
          mark.title = sp.hit ? 'Found in your résumé' : 'Missing from your résumé';
          mark.textContent = text.slice(sp.start, sp.end);
          box.append(mark);
          cursor = sp.end;
        }
        if (cursor < text.length) box.append(text.slice(cursor));
        output.append(heading, box);
      }
      output.append(
        create(
          'p',
          'Only detected requirements count. Check equivalent terms and dates before applying.',
        ),
      );
    }
    output.scrollIntoView({ block: 'nearest' });
  } catch (err) {
    if (id === generation) output.textContent = err.message || 'Try again shortly.';
  } finally {
    if (id === generation) button.disabled = false;
  }
};
