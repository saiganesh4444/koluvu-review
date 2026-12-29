import { call, download } from './core.js';
const editor = document.querySelector('#compose');
const form = editor.querySelector('#compose-form');
const drafts = editor.querySelector('#compose-results');
const query = new URLSearchParams(location.search);
const note = (el) => {
  const line = document.createElement('p');
  line.setAttribute('role', 'status');
  el.append(line);
  return line;
};
const message = note(form);
let dirty = false;
form.oninput = () => {
  dirty = true;
};
if (location.hash === '#compose') {
  editor.open = true;
  form.elements.title.value = (query.get('role') || '').slice(0, 145);
  form.elements.company.value = (query.get('company') || '').slice(0, 100);
  const board = query.get('board'),
    id = query.get('job');
  if (board && id && /^[\w-]+$/.test(board) && /^[a-zA-Z0-9-]+$/.test(id)) {
    message.textContent = 'Getting the job description…';
    call('live/' + board + '/' + id)
      .then(({ text }) => {
        if (!text) throw Error();
        if (!form.elements.text.value) form.elements.text.value = text.slice(0, 24000);
        message.textContent = 'Check the details against the employer’s listing.';
      })
      .catch(
        () => (message.textContent = 'This opening is unavailable. Paste the description to continue.'),
      );
  }
}
form.onsubmit = async (e) => {
  e.preventDefault();
  if (!drafts.hidden && dirty && !confirm('Replace your current drafts?')) return;
  const data = Object.fromEntries(new FormData(form));
  const button = form.querySelector('button');
  button.disabled = true;
  message.textContent = 'Selecting relevant work examples…';
  try {
    const r = await fetch('/api/twinny/inspect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'documents', ...data }),
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error || 'Please check the job details.');
    for (const f of drafts.querySelectorAll('form')) {
      const k = f.elements.kind.value;
      f.elements.namedItem('name').value = (
        (k === 'cover' ? 'Letter' : 'Résumé') +
        ' · ' +
        data.company +
        ' · ' +
        data.title
      ).slice(0, 60);
      f.elements.text.value = result[k].slice(0, 20000);
      f.querySelector('[role=status]').textContent = '';
      f.querySelector('[data-save-doc]').disabled = false;
    }
    message.textContent = 'Both drafts are ready to review. Nothing has been sent.';
    drafts.hidden = false;
    dirty = true;
    drafts.scrollIntoView({ block: 'start' });
  } catch (err) {
    message.textContent = err.message;
  } finally {
    button.disabled = false;
  }
};
for (const f of drafts.querySelectorAll('form')) {
  const status = note(f);
  const button = f.querySelector('[data-save-doc]');
  f.onsubmit = (e) => {
    e.preventDefault();
    if (!button.disabled) button.click();
  };
  f.oninput = () => {
    button.disabled = false;
    status.textContent = '';
    dirty = true;
  };
  button.onclick = async () => {
    if (!f.reportValidity()) return;
    button.disabled = true;
    status.textContent = 'Saving…';
    try {
      const r = await fetch(f.action, { method: 'POST', body: new URLSearchParams(new FormData(f)) });
      if (!r.ok || !r.url.includes('notice=resume_added')) throw Error();
      const link = document.createElement('a');
      link.href = '/dashboard/resumes';
      link.textContent = 'Open saved documents';
      link.className = 'text-link';
      status.textContent = 'Saved in your workspace. ';
      status.append(link);
    } catch {
      status.textContent = 'Couldn’t save this draft. Check your sign-in and try again.';
      button.disabled = false;
    }
  };
  f.querySelector('[data-download]').onclick = () =>
    download(f.elements.namedItem('name').value + '.txt', f.elements.text.value);
}
