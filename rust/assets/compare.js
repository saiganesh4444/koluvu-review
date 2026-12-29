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
      output.append(create('h3', data.score + '% estimated role fit'));
      for (const s of data.signals)
        output.append(create('p', s.name + ' · ' + s.value + '% (weight ' + s.weight + ')'));
      for (const [k, label] of [
        ['matched', 'Found'],
        ['missing', 'Required skills to check'],
        ['keywords', 'Missing job terms'],
      ])
        if (data[k].length) output.append(create('p', label + ' · ' + data[k].join(', ')));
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
