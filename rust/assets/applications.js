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
  const copyBtn = form.querySelector('[data-copy-packet]');
  if (copyBtn) copyBtn.onclick = async () => {
    const blocks = [];
    const roleTitle = form.closest('details, .draft, article, section')?.querySelector('summary, h2, h3')?.textContent?.trim();
    if (roleTitle) blocks.push(roleTitle);
    const resumeText = form.elements.resume_text?.value?.trim();
    if (resumeText) blocks.push('TAILORED RESUME\n' + resumeText);
    const coverText = form.elements.cover_letter_text?.value?.trim();
    if (coverText) blocks.push('COVER LETTER\n' + coverText);
    const empLines = [];
    for (const field of form.querySelectorAll('[data-answer]')) {
      const labelEl = field.closest('label');
      const clone = labelEl?.cloneNode(true);
      clone?.querySelector('[data-answer]')?.remove();
      const q = clone?.textContent?.trim();
      const a = field.value?.trim();
      if (q && a) empLines.push(q + '\n' + a);
    }
    if (empLines.length) blocks.push('EMPLOYER QUESTIONS\n' + empLines.join('\n\n'));
    const prepLines = [];
    for (const qEl of form.querySelectorAll('.tw-info strong')) {
      const q = qEl.textContent?.trim();
      const a = qEl.nextElementSibling?.textContent?.trim();
      if (q && a) prepLines.push(q + '\n' + a);
    }
    if (prepLines.length) blocks.push('INTERVIEW PREP Q&A\n' + prepLines.join('\n\n'));
    const packet = blocks.join('\n\n---\n\n');
    try {
      await navigator.clipboard.writeText(packet);
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Copied packet ✓';
      setTimeout(() => { copyBtn.textContent = prev; }, 1800);
    } catch {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([packet], { type: 'text/plain;charset=utf-8' }));
      link.download = 'application-packet.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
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
