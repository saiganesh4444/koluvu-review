import { levels as tourLevels } from './voiceLevels.js';

export const steps = [
  [
    0,
    'Meet Twinny',
    'Hi, I’m Twinny, your career companion. Let’s get you ready for your next interview.',
    'overview',
  ],
  [
    5.835,
    'Find your fit',
    'Start by choosing a job. I’ll show you which skills match the role, and what to work on next.',
    'overview',
  ],
  [
    12.825,
    'Practise an interview',
    'In the interview coach, try a practice question. Write your answer, then check the feedback for ways to improve.',
    'interview',
  ],
  [
    20.135,
    'Make a plan',
    'Your four-week plan breaks the work into small steps. Tick them off as you go.',
    'plan',
  ],
  [
    26.01,
    'Control sharing',
    'Before you share your profile, preview my answers to recruiter questions. You decide which details to include.',
    'recruiter',
  ],
];

// All Twinny surfaces share this reader. There is no operating-system voice fallback.
// Keep the first clip short and prepare one additional phrase during playback.
export function phrases(text, limit = 190) {
  const parts = [];
  const lines = text.replace(/\r/g, '').split('\n');
  for (const line of lines) {
    let rest = line.replace(/\s+/g, ' ').trim();
    while (rest) {
      if (rest.length <= limit) {
        parts.push(rest);
        break;
      }
      const head = rest.slice(0, limit + 1);
      const boundary = [...head.matchAll(/[.!?;:]\s/g)].at(-1)?.index;
      let end = boundary != null ? boundary + 1 : head.lastIndexOf(' ');
      if (end <= 0) end = limit;
      if (/[\uD800-\uDBFF]/.test(rest[end - 1])) end--;
      parts.push(rest.slice(0, end));
      rest = rest.slice(end).trimStart();
    }
  }
  return parts;
}

let context;
export function unlockSpeech() {
  // A mobile browser may require the audio context to resume on the original tap.
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    context ??= new Context();
    if (context.state !== 'running') context.resume().catch(() => {});
  } catch {}
}

async function loadPhrase(text, signal) {
  for (let i = 0; i < 6; i++) {
    signal.throwIfAborted();
    const res = await fetch('/api/speak', { method: 'POST', body: text, signal, cache: 'no-store' });
    if (res.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 250 * (i + 1)));
      continue;
    }
    if (!res.ok) throw new Error('Voice unavailable');
    const wav = await res.arrayBuffer();
    return decodeClip(wav);
  }
  throw new Error('Voice is busy');
}

function decodeClip(wav) {
  const view = new DataView(wav);
  const sampleRate = view.getUint32(24, true);
  if (
    wav.byteLength < 46 ||
    sampleRate < 8000 ||
    sampleRate > 96000 ||
    view.getUint16(22, true) !== 1 ||
    view.getUint16(34, true) !== 16 ||
    view.getUint32(36, false) !== 0x64617461
  )
    throw new Error('Expected mono PCM16 audio');
  const samples = new Int16Array(wav, 44);
  const step = Math.floor(sampleRate / 25),
    levels = [];
  for (let i = 0; i < samples.length; i += step) {
    let max = 0;
    for (let j = i; j < Math.min(i + step, samples.length); j += 5)
      max = Math.max(max, Math.abs(samples[j]));
    levels.push(Math.min(1, max / 12000));
  }
  return { wav, levels, samples, sampleRate };
}

function playClip(audio, clip, signal, onStart) {
  return new Promise((resolve, reject) => {
    const url = clip.path || URL.createObjectURL(new Blob([clip.wav], { type: 'audio/wav' }));
    let source,
      finished = false;
    function cleanup() {
      if (finished) return;
      finished = true;
      signal.removeEventListener('abort', cancel);
      audio.onended = audio.onerror = null;
      if (!clip.path) URL.revokeObjectURL(url);
      if (source) {
        source.onended = null;
        source.disconnect();
      }
    }
    function end() {
      cleanup();
      resolve();
    }
    function cancel() {
      audio.pause();
      if (source) source.stop();
      cleanup();
      reject(new DOMException('Stopped', 'AbortError'));
    }
    function fail(e) {
      cleanup();
      reject(e);
    }
    signal.addEventListener('abort', cancel, { once: true });
    audio.onended = end;
    audio.onerror = fail;
    audio.src = url;
    audio
      .play()
      .then(() => {
        if (!finished) onStart(clip.levels, () => audio.currentTime);
      })
      .catch(async (err) => {
        if (finished) return;
        // If delayed media playback was denied, play exactly the same samples via
        // the audio context opened by the user's tap.
        if (context?.state !== 'running') {
          fail(err);
          return;
        }
        if (clip.path) {
          const response = await fetch(clip.path, { signal });
          if (!response.ok) throw new Error('Recording unavailable');
          clip = { ...decodeClip(await response.arrayBuffer()), path: clip.path };
          if (finished) return;
        }
        const buffer = context.createBuffer(1, clip.samples.length, clip.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = clip.samples[i] / 32768;
        source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        source.onended = end;
        const start = context.currentTime;
        source.start();
        onStart(clip.levels, () => context.currentTime - start);
      })
      .catch(fail);
  });
}

export async function narrate(text, audio, signal, onStart, onWait) {
  // Direct media URLs preserve the tap gesture and let mobile browsers request byte ranges.
  // Some WebKit builds accept a WAV URL but reject the identical bytes in a blob.
  const index = steps.findIndex((step) => step[2] === text);
  if (index >= 0) {
    onWait();
    const offset = Math.round(steps[index][0] * 25);
    const levels = Array.from(tourLevels.slice(offset), (n) => parseInt(n, 16) / 15);
    return playClip(audio, { path: '/assets/tour/' + index + '.wav', levels }, signal, onStart);
  }
  const parts = phrases(text);
  if (!parts.length) return;
  const next = (i) => loadPhrase(parts[i], signal).catch((error) => ({ error }));
  let pending = next(0);
  for (let i = 0; i < parts.length; i++) {
    onWait();
    const clip = await pending;
    signal.throwIfAborted();
    if (clip.error) throw clip.error;
    if (i + 1 < parts.length) pending = next(i + 1);
    await playClip(audio, clip, signal, onStart);
  }
}
