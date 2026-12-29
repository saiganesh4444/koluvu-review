import { steps, narrate, unlockSpeech } from './narration.js';
import {
  $,
  $$,
  icon,
  note,
  esc,
  state,
  read,
  save,
  call,
  current,
  roleData,
  rankOpenings,
  dateStr,
  download,
  clean,
} from './core.js';
import { levels } from './voiceLevels.js';
const chat = $('#assistant'),
  tour = $('#tour'),
  log = $('#thread'),
  input = $('#chat-text'),
  status = $('#voice-status');
for (const i of $$('[data-icon]')) i.outerHTML = icon(i.dataset.icon);
const theme = $('[data-theme-toggle]'),
  doc = document.documentElement;
function themeIcon() {
  const dark = doc.dataset.theme === 'dark';
  theme.innerHTML = icon(dark ? 'Sun' : 'Moon');
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  theme.setAttribute('aria-pressed', String(dark));
}
themeIcon();
theme.onclick = () => {
  doc.dataset.theme = doc.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('koluvu.theme', doc.dataset.theme);
  } catch {}
  themeIcon();
};
let narration, activeButton, position;
let sound = new Audio(),
  levelsNow = [],
  voiceId = 0,
  recording,
  capturing = false,
  signal = 0;
function level() {
  if (recording) return signal;
  const seconds = position ? position() : sound.paused ? -1 : sound.currentTime;
  return levelsNow[Math.floor(seconds * 25)] || 0;
}
export function mood(name) {
  for (const el of $$('.k-view')) el.dataset.mood = name;
  status.textContent =
    {
      happy: 'Nice work!',
      thinking: 'Thinking…',
      listening: 'Listening…',
      speaking: 'Speaking…',
      working: 'Preparing audio…',
    }[name] || 'Ready';
}
document.addEventListener('twinny', (e) => {
  if (!narration) mood(e.detail);
});
let frame;
function waves() {
  const size = level();
  for (const [i, b] of $$('.k-wave b').entries())
    b.style.height =
      4 + size * 23 * (0.5 + 0.5 * Math.abs(Math.sin(i * 2 + performance.now() / 190))) + 'px';
  if (chat.open) frame = requestAnimationFrame(waves);
}
async function robot(el, fn) {
  if (!el || el.dataset.init) return;
  el.dataset.init = '1';
  el.onclick = (e) => {
    if (!el.querySelector('canvas') || !e.detail) fn();
  };
  el.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };
  try {
    const { mount } = await import('./scene.js');
    mount(el, () => el.parentElement.classList.remove('ready'), fn, level);
    el.parentElement.classList.add('ready');
  } catch {}
}
function show(d) {
  d.showModal();
  document.body.style.overflow = 'hidden';
}
for (const el of $$('main .k-view')) robot(el, openTour);
function stop() {
  voiceId++;
  narration?.abort();
  narration = position = null;
  if (activeButton) {
    activeButton.innerHTML = icon('Volume2');
    if (activeButton.dataset.caption) activeButton.append(' ' + activeButton.dataset.caption);
    activeButton.setAttribute('aria-label', activeButton.dataset.idleLabel);
    activeButton.removeAttribute('aria-pressed');
    delete activeButton.dataset.speaking;
    activeButton = null;
  }
  sound.pause();
  sound.onseeked = sound.onloadedmetadata = sound.onplay = sound.onpause = sound.onended = null;
  sound.ontimeupdate = null;
  if (sound.src.startsWith('blob:')) URL.revokeObjectURL(sound.src);
  sound = new Audio();
  mood('');
}
for (const d of [chat, tour]) {
  d.onclose = () => {
    stop();
    recording?.(true);
    cancelAnimationFrame(frame);
    document.body.style.overflow = '';
  };
  d.querySelector('[data-close]').onclick = () => d.close();
  d.addEventListener('click', (e) => {
    if (e.target === d && !d.matches(':hover')) d.close();
  });
}
async function say(text, button) {
  const wasPlaying = button && button === activeButton;
  stop();
  if (wasPlaying || !text?.trim()) return;
  recording?.(true);
  unlockSpeech();
  const id = voiceId;
  narration = new AbortController();
  activeButton = button;
  if (button) {
    button.dataset.idleLabel = button.getAttribute('aria-label') || 'Read reply aloud';
    button.setAttribute('aria-label', 'Stop reading');
    button.setAttribute('aria-pressed', 'true');
    button.innerHTML = icon('Square');
    if (button.dataset.caption) button.append(' Stop');
  }
  try {
    await narrate(
      clean(text),
      sound,
      narration.signal,
      (levels, time) => {
        levelsNow = levels;
        position = time;
        if (button) button.dataset.speaking = 'playing';
        mood('speaking');
      },
      () => {
        position = null;
        if (button) button.dataset.speaking = 'loading';
        mood('working');
      },
    );
    if (id === voiceId) stop();
  } catch (err) {
    if (id === voiceId) {
      stop();
      note('Twinny’s voice is unavailable. Read the text or try again.');
      status.textContent = 'Audio unavailable';
    }
  }
}
document.addEventListener('twinny:stop', () => {
  if (narration) stop();
});
document.addEventListener('twinny:answer', async (e) => {
  const { element, text } = e.detail;
  const w = await state().catch(() => null);
  if (!w?.narration?.live && !steps.some((line) => line[2] === text)) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'k-icon';
  button.setAttribute('aria-label', 'Read reply aloud');
  button.innerHTML = icon('Volume2');
  button.onclick = () => say(text, button);
  element.after(button);
});
$('#read-replies').onchange = (e) => {
  if (e.target.checked) unlockSpeech();
  else stop();
};
$('[data-stop]').onclick = stop;
async function mic(btn) {
  if (recording) {
    recording(false);
    return;
  }
  if (capturing) return;
  unlockSpeech();
  capturing = true;
  let stream, ctx, node, timer;
  const box = document.getElementById(btn.dataset.mic);
  let observer;
  const release = () => {
    clearTimeout(timer);
    observer?.disconnect();
    node?.disconnect();
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close().catch(() => {});
    recording = null;
    btn.innerHTML = icon('Mic');
    btn.classList.remove('recording');
    btn.setAttribute('aria-label', 'Start recording');
    capturing = false;
    mood('');
  };
  try {
    stop();
    if (!(await state()).voice)
      throw Error('Microphone transcription is offline. You can still type your message.');
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext)
      throw Error('Microphone input needs a supported browser on localhost or HTTPS.');
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!btn.isConnected || btn.closest('dialog:not([open])')) {
      release();
      return;
    }
    ctx = new AudioContext();
    await ctx.resume();
    const source = ctx.createMediaStreamSource(stream);
    node = ctx.createScriptProcessor(4096, 1, 1);
    const chunks = [];
    node.onaudioprocess = (e) => {
      const a = e.inputBuffer.getChannelData(0);
      chunks.push(a.slice());
      signal = Math.min(1, Math.max(...a) * 4);
    };
    source.connect(node);
    node.connect(ctx.destination);
    mood('listening');
    btn.innerHTML = icon('Square');
    btn.classList.add('recording');
    btn.setAttribute('aria-label', 'Stop recording');
    status.textContent = 'Listening · tap stop';
    btn.focus();
    recording = async (cancel = false) => {
      const rate = ctx.sampleRate;
      release();
      if (cancel || !chunks.length) return;
      const data = new Float32Array(chunks.length * 4096);
      chunks.forEach((c, i) => data.set(c, i * 4096));
      const bytes = new Int16Array(Math.floor((data.length * 16000) / rate));
      for (let i = 0; i < bytes.length; i++)
        bytes[i] = Math.max(-1, Math.min(1, data[Math.floor((i * rate) / 16000)])) * 32767;
      btn.disabled = true;
      btn.innerHTML = '…';
      mood('thinking');
      status.textContent = 'Transcribing…';
      try {
        const r = await fetch('/api/listen', { method: 'POST', body: bytes });
        if (!r.ok) throw Error();
        const { text } = await r.json();
        if (!text) {
          note('No speech detected. Try again.');
          return;
        }
        if (!box.isConnected || btn.closest('dialog:not([open])')) return;
        box.value = (box.value + ' ' + text).trim().slice(0, box.maxLength > 0 ? box.maxLength : 5000);
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.focus();
        if (box === input && liveNarration) $('#read-replies').checked = true;
      } catch {
        note('Transcription failed. Try again or type your answer.');
      } finally {
        btn.innerHTML = icon('Mic');
        btn.disabled = false;
        mood('');
      }
    };
    observer = new MutationObserver(() => {
      if (!btn.isConnected) recording?.(true);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    timer = setTimeout(() => recording?.(), 45000);
  } catch (e) {
    release();
    note(e.name === 'NotAllowedError' ? 'Microphone access declined. You can still type.' : e.message);
  }
}
window.addEventListener('pagehide', () => {
  recording?.(true);
  stop();
});
let chapter = 0;
const time = (t) => '0:' + String(Math.floor(t)).padStart(2, '0');
$('#chapters').innerHTML = steps
  .map(
    ([t, title], i) =>
      '<button data-step="' +
      i +
      '" aria-label="' +
      title +
      '"><b>0' +
      (i + 1) +
      '</b><span>' +
      title +
      '</span><small>' +
      time(Math.round(t)) +
      '</small></button>',
  )
  .join('');
$('#transcript').innerHTML = steps
  .map(([t, title, txt]) => '<p><b>' + title + '</b> ' + txt + '</p>')
  .join('');
const scrub = $('.k-time input');
function sync() {
  const t = sound.currentTime;
  chapter = steps.reduce((p, [at], i) => (t >= at - 0.005 ? i : p), 0);
  for (const [i, el] of $$('#chapters button').entries()) el.classList.toggle('on', chapter === i);
  $('#caption').textContent = steps[chapter][2];
  scrub.value = t;
  $('.k-time span').textContent = time(t);
  $('#prev').disabled = !chapter;
  $('#next').disabled = chapter === 4;
  $('#go').innerHTML = icon(sound.ended ? 'RotateCcw' : sound.paused ? 'Play' : 'Pause');
  $('#go').setAttribute(
    'aria-label',
    sound.ended ? 'Replay tour' : sound.paused ? 'Play tour' : 'Pause tour',
  );
  $('#tour-link').href = '/twinny?mode=' + steps[chapter][3];
  $('#tour-link').textContent =
    ['Open Twinny', 'Choose a job', 'Try the coach', 'Open plan', 'Preview answers'][chapter] + ' ↗';
}
// Some media engines finish an older seek after a quick skip and pause.
// Remember the latest requested position until its seek has settled.
function jump(t) {
  const track = sound;
  let retries = 0;
  track.onseeked = () => {
    if (track !== sound) return;
    if (Math.abs(track.currentTime - t) > 0.65 && retries++ < 2) {
      track.currentTime = t;
      return;
    }
    track.onseeked = null;
    sync();
  };
  track.currentTime = t;
  sync();
}
function playTour() {
  if (sound.paused) sound.play().catch(() => note('Open the transcript to read the tour.'));
  else sound.pause();
}
function openTour() {
  recording?.(true);
  stop();
  show(tour);
  robot($('.k-view', tour), playTour);
  levelsNow = Array.from(levels, (x) => parseInt(x, 16) / 15);
  sound.src = '/assets/twinny-tour.mp3';
  sound.preload = 'metadata';
  sound.onloadedmetadata = () => {
    if (Number.isFinite(sound.duration)) scrub.max = sound.duration;
  };
  sound.onplay = sound.onpause = sound.onended = sound.ontimeupdate = sync;
  $('#mute').setAttribute('aria-label', 'Mute');
  $('#mute').innerHTML = icon('Volume2');
  $('#tour select').value = '1';
  sync();
}
$('#go').onclick = playTour;
$('#prev').onclick = () => jump(steps[chapter - 1][0]);
$('#next').onclick = () => jump(steps[chapter + 1][0]);
scrub.oninput = () => jump(+scrub.value);
scrub.onkeydown = (e) => {
  if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    e.preventDefault();
    jump(Math.max(0, Math.min(+scrub.max, sound.currentTime + (e.key === 'ArrowRight' ? 2 : -2))));
  }
};
$('#tour select').onchange = (e) => (sound.playbackRate = +e.target.value);
$('#mute').onclick = () => {
  sound.muted = !sound.muted;
  $('#mute').innerHTML = icon(sound.muted ? 'VolumeX' : 'Volume2');
  $('#mute').setAttribute('aria-label', sound.muted ? 'Unmute' : 'Mute');
};
let liveNarration = false;
let past = '',
  busy = false,
  threadId = 0;
function bubble(text, owner = false, href = '', label = '', source = '') {
  const item = document.createElement('div');
  item.className = owner ? 'out' : 'in';
  const msg = document.createElement('p');
  msg.textContent = text;
  item.append(msg);
  if (!owner) {
    if (source) {
      const s = document.createElement('small');
      s.textContent = source;
      item.append(s);
    }
    if (liveNarration || steps.some((line) => line[2] === text)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'k-icon';
      btn.innerHTML = icon('Volume2');
      btn.setAttribute('aria-label', 'Read reply aloud');
      btn.onclick = () => say(text, btn);
      item.append(btn);
    }
  }
  if (href) {
    const a = document.createElement('a');
    a.className = 'k-link';
    a.href = href;
    a.textContent = label + ' ↗';
    item.append(a);
  }
  log.append(item);
  log.scrollTop = log.scrollHeight;
  return item.querySelector('.k-icon');
}
async function greet() {
  const w = await state();
  if (log.childElementCount) return;
  liveNarration = !!w.narration?.live;
  $('#read-label').textContent = liveNarration ? 'Read replies aloud' : 'Play recorded tips';
  bubble(steps[0][2], false, '', '', 'Tour introduction');
  const greeting = document.createElement('p');
  greeting.className = 'k-next-prompt';
  greeting.textContent = w.name
    ? w.name + ', which role should we practise for?'
    : 'Which role should we practise for?';
  log.firstElementChild.append(greeting);
  $('#chat-info').textContent =
    (liveNarration ? '' : 'Tour recordings only. New replies are text only. ') +
    (w.voice ? 'Review your transcript before sending.' : 'Microphone input is offline.');
}
async function ask(text) {
  if (busy || !text.trim()) return;
  stop();
  if ($('#read-replies').checked) unlockSpeech();
  busy = true;
  const id = threadId;
  input.value = '';
  bubble(text, true);
  mood('thinking');
  $('.k-solid', chat).disabled = true;
  try {
    const w = await state(),
      role = (await current(w)) || { title: w.goal || 'your next role', skills: w.skills };
    let answer, href, label, source;
    if (
      /teach (my |you|twinny)|my twinny|twinny inbox|employer invitation|scout introduction/i.test(text)
    ) {
      answer =
        'Choose the résumé lines and project stories I can use. Check your answers and approve each Scout introduction in your inbox.';
      href = '/dashboard/twinny';
      label = 'Teach Twinny & inbox';
      source = 'Twinny';
    } else if (/find (me )?(suitable )?(jobs|roles)|match my skills/i.test(text)) {
      const top = w.roles[0];
      const candidates = w.roles
        .slice(0, 3)
        .map((r) => r.title + ' at ' + r.company + ' (' + r.score + '%)')
        .join('\n');
      const prepare = /interview|prepar|practi[sc]e/i.test(text);
      answer = top
        ? (w.name ? 'Your strongest practice matches' : 'Practice matches for the example profile') +
          '\n' +
          candidates +
          (top.found.length
            ? '\n\nYour skills for the first role include ' + top.found.slice(0, 3).join(', ') + '.'
            : '') +
          (top.missing.length ? ' Review ' + top.missing.slice(0, 2).join(' and ') + '.' : '')
        : 'Open a live job to practise with its description.';
      href = prepare && top ? '/twinny?mode=interview&job=' + top.id : '/live';
      label = prepare && top ? 'Practise the first match' : 'Browse live jobs';
      source = 'Profile matching';
      try {
        const picks = rankOpenings(await call('live'), w)
          .filter((j) => j.relevance)
          .slice(0, 3);
        if (picks.length) {
          const best = picks[0];
          answer =
            (best.fit
              ? 'Here are your closest matches based on job requirements and preferences'
              : 'The example profile overlaps with these titles on ' + best.relevant.join(', ')) +
            '.\n' +
            picks
              .map((j) => j.title + ' · ' + j.company + (j.fit ? ' · ' + j.fit.score + '% fit' : ''))
              .join('\n') +
            '\nOpen the first role to practise with its full description.';
          href = '/live?prepare=' + encodeURIComponent(best.board + '-' + best.id);
          label = 'Practise the first opening';
          source = best.fit
            ? 'Live employer boards · job description and profile'
            : 'Live employer boards · title overlap';
        }
      } catch {
        /* The practice catalogue works without the employer feeds. */
      }
    } else if (/^prepare me for an interview$/i.test(text)) {
      answer =
        'Let’s start with ' +
        role.title +
        '. Walk me through a time you used ' +
        (role.skills[0] || 'a relevant skill') +
        '. What changed as a result?';
      href = '/twinny?mode=interview';
      label = 'Start a mock interview';
      source = 'Role prompt';
    } else {
      const res = await call('coach', {
        mode: 'chat',
        message: text,
        previous: past,
        ...roleData(role),
      });
      answer = clean(res.answer);
      source = res.ai ? 'AI coach' : 'Guided tip';
      [href, label] = /résumé|resume|cv\b/i.test(text)
        ? ['/twinny?mode=resume', 'Optimise résumé']
        : /salary|ctc|pay|compensation|lpa/i.test(text)
          ? ['/twinny?mode=salary', 'Estimate salary']
          : /privacy|recruiter|hide|block/i.test(text)
            ? ['/dashboard/twinny#preferences', 'Privacy settings']
            : /interview|practise/i.test(text)
              ? ['/twinny?mode=interview', 'Interview coach']
              : ['/twinny?mode=plan', 'My plan'];
    }
    if (id !== threadId) return;
    past = (text + '\n' + answer).slice(-600);
    const guide = /interview|practi[cs]e/i.test(text)
      ? 2
      : /job|role|match/i.test(text)
        ? 1
        : /plan|roadmap/i.test(text)
          ? 3
          : /recruiter|privacy|shared profile/i.test(text)
            ? 4
            : null;
    const recorded = steps.some((line) => line[2] === answer);
    let tip;
    if (
      !liveNarration &&
      !recorded &&
      guide !== null &&
      !log.querySelector('[data-tip="' + guide + '"]')
    ) {
      tip = bubble(steps[guide][2], false, '', '', 'Recorded tip');
      if (tip) tip.parentNode.dataset.tip = guide;
    }
    const reader = bubble(answer, false, href, label, source);
    mood('');
    if (chat.open && $('#read-replies').checked) {
      if (reader) say(answer, reader);
      else if (tip) say(steps[guide][2], tip);
    }
  } catch (e) {
    bubble(e.message);
    mood('');
  } finally {
    busy = false;
    $('.k-solid', chat).disabled = false;
  }
}
$('#chat').onsubmit = (e) => {
  e.preventDefault();
  ask(input.value);
};
$('#clear-chat').onclick = () => {
  threadId++;
  stop();
  past = '';
  log.replaceChildren();
  greet();
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-ask')) {
    recording?.(true);
    stop();
    show(chat);
    robot($('.k-view', chat), () => mic($('[data-mic]', chat)));
    waves();
    greet().catch(() => bubble('Unable to connect to the workspace. Please retry.'));
    input.focus();
  }
  if (b.hasAttribute('data-tour')) openTour();
  if (b.dataset.mic) mic(b);
  if (b.dataset.prompt) ask(b.dataset.prompt);
  if (b.dataset.step) jump(steps[+b.dataset.step][0]);
  if (b.dataset.say) say(document.getElementById(b.dataset.say)?.textContent, b);
  if (b.hasAttribute('data-guide')) say(steps[Number(b.dataset.guide)][2], b);
  if (b.hasAttribute('data-close') && b.closest('#custom')) b.closest('dialog').close();
});
if ($('#today') || $('#insights')) import('./daily.js');
