const target = document.getElementById(location.hash.slice(1));
if (target?.matches('.kv-draft')) {
  target.open = true;
  target.scrollIntoView({ block: 'start' });
}
for (const form of document.querySelectorAll('.kv-draft form')) {
  const status = form.querySelector('[role=status]');
  const send = form.querySelector('[value=send]');
  let changed = false,
    busy = false;
  form.oninput = () => {
    changed = true;
    if (send) send.disabled = true;
    status.textContent = 'Save changes before continuing.';
  };
  form.querySelector('[data-export]').onclick = () => {
    const link = document.createElement('a');
    const text = form.elements.resume_text.value + '\n\n' + form.elements.cover_letter_text.value;
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    link.download = 'application.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy || !e.submitter) return;
    const action = e.submitter.value;
    if (changed && ['manual', 'send'].includes(action)) {
      status.textContent = 'Save changes before continuing.';
      return;
    }
    const message = {
      manual:
        'Have you already completed this application with the employer? This records the result in your tracker.',
      remove: 'Remove this saved draft? Your tracker stays unchanged.',
      send: 'Send these saved documents, your name, email and answers to the employer now? This cannot be undone.',
    }[action];
    if (message && !confirm(message)) return;
    busy = true;
    status.textContent = 'Saving…';
    const data = Object.fromEntries(new FormData(form));
    data.answers = Object.fromEntries(
      [...form.querySelectorAll('[data-answer]')].map((el) => [el.name, el.value]),
    );
    try {
      const r = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          key: form.dataset.key,
          rev: Number(form.dataset.rev),
          action,
          confirm: !!message,
        }),
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.error || 'Could not confirm this action.');
      history.replaceState(
        null,
        '',
        location.pathname + (action === 'remove' ? '' : '#draft-' + result.key),
      );
      location.reload();
    } catch (err) {
      status.textContent = err.message;
      busy = false;
      if (send && action === 'send') send.disabled = true;
    }
  };
}
