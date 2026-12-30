import { narrate, unlockSpeech } from './narration.js';
import { clean, icon, state } from './core.js';

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const canSynth = typeof window.speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';

let activeSpeech = null;

export async function voiceCapabilities() {
  const w = await state().catch(() => ({}));
  const whisper = Boolean(w?.voice);
  const liveSpeak = Boolean(w?.narration?.live);
  const speechRec = Boolean(SpeechRec);
  const browserSpeak = canSynth;
  return {
    whisper,
    liveSpeak,
    speechRec,
    browserSpeak,
    micAvailable: whisper || speechRec,
    speakAvailable: liveSpeak || browserSpeak,
    sttLabel: whisper
      ? 'Local Whisper microphone ready'
      : speechRec
        ? 'Browser voice recognition ready'
        : 'Voice input unavailable in this browser — type your answer below',
  };
}

export function stopSpeaking() {
  if (activeSpeech) {
    const fn = activeSpeech;
    activeSpeech = null;
    fn();
  }
}

export function speakPrompt(text, { onStart, onEnd, onError } = {}) {
  stopSpeaking();
  const body = clean(text || '').trim();
  if (!body) {
    onEnd?.();
    return () => {};
  }
  let cancelled = false;
  const controller = new AbortController();
  let audio = null;

  const done = () => {
    if (cancelled) return;
    cancelled = true;
    activeSpeech = null;
    onEnd?.();
  };

  activeSpeech = () => {
    if (cancelled) return;
    cancelled = true;
    controller.abort();
    if (audio) {
      audio.pause();
      audio = null;
    }
    if (canSynth) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    onEnd?.();
  };

  (async () => {
    const caps = await voiceCapabilities();
    if (cancelled) return;
    if (caps.liveSpeak) {
      audio = new Audio();
      try {
        await narrate(
          body,
          audio,
          controller.signal,
          (lv, time) => {
            if (!cancelled) onStart?.('live', lv, time);
          },
          () => {},
        );
        done();
        return;
      } catch (err) {
        if (cancelled || err?.name === 'AbortError') return;
      }
    }
    if (!caps.browserSpeak) {
      cancelled = true;
      activeSpeech = null;
      onError?.('Spoken prompts are unavailable in this browser.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(body);
      utter.lang = 'en-IN';
      utter.rate = 1.0;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const pick =
        voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (pick) utter.voice = pick;
      let started = false;
      const safety = setTimeout(() => done(), Math.max(4000, body.length * 95));
      utter.onstart = () => {
        if (cancelled) return;
        started = true;
        onStart?.('browser');
      };
      utter.onend = () => {
        clearTimeout(safety);
        done();
      };
      utter.onerror = () => {
        clearTimeout(safety);
        done();
      };
      window.speechSynthesis.speak(utter);
      if (!started && !cancelled) onStart?.('browser');
    } catch {
      cancelled = true;
      activeSpeech = null;
      onError?.('Could not play spoken prompt.');
    }
  })();

  return () => stopSpeaking();
}

export function startDictation({
  button,
  target,
  onState,
  onLevel,
  onFinal,
  onError,
  onEnd,
  lang = 'en-IN',
} = {}) {
  let disposed = false;
  let stopImpl = () => {};
  const setBtn = (recording, busy = false) => {
    if (!button) return;
    const iconOnly = button.classList.contains('k-icon');
    button.disabled = busy;
    button.classList.toggle('recording', recording);
    if (iconOnly) {
      button.innerHTML = busy ? '…' : icon(recording ? 'Square' : 'Mic');
    } else {
      button.innerHTML = busy
        ? 'Transcribing…'
        : icon(recording ? 'Square' : 'Mic') + (recording ? ' Stop' : ' Speak answer');
    }
    button.setAttribute('aria-label', recording ? 'Stop recording' : 'Speak answer');
    button.setAttribute('aria-pressed', recording ? 'true' : 'false');
  };

  let observer;
  const finish = () => {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    setBtn(false, false);
    onLevel?.(0);
    onEnd?.();
  };

  if (button) {
    observer = new MutationObserver(() => {
      if (!button.isConnected) stopImpl(true);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  (async () => {
    try {
      stopSpeaking();
      unlockSpeech();
      const caps = await voiceCapabilities();
      if (disposed) return;

      if (caps.whisper && navigator.mediaDevices?.getUserMedia && window.AudioContext) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (disposed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const ctx = new AudioContext();
        await ctx.resume();
        const source = ctx.createMediaStreamSource(stream);
        const node = ctx.createScriptProcessor(4096, 1, 1);
        const chunks = [];
        let timer;
        const cleanupAudio = () => {
          clearTimeout(timer);
          node.disconnect();
          stream.getTracks().forEach((t) => t.stop());
          ctx.close().catch(() => {});
        };
        node.onaudioprocess = (e) => {
          const a = e.inputBuffer.getChannelData(0);
          chunks.push(a.slice());
          onLevel?.(Math.min(1, Math.max(...a) * 4));
        };
        source.connect(node);
        node.connect(ctx.destination);
        setBtn(true, false);
        onState?.('listening', 'Listening… tap Stop when done');
        button?.focus();

        stopImpl = async (cancel = false) => {
          if (disposed) return;
          const rate = ctx.sampleRate;
          cleanupAudio();
          if (cancel || !chunks.length) {
            finish();
            onState?.('idle', 'Ready');
            return;
          }
          setBtn(false, true);
          onState?.('thinking', 'Transcribing…');
          const data = new Float32Array(chunks.length * 4096);
          chunks.forEach((c, i) => data.set(c, i * 4096));
          const bytes = new Int16Array(Math.floor((data.length * 16000) / rate));
          for (let i = 0; i < bytes.length; i++)
            bytes[i] = Math.max(-1, Math.min(1, data[Math.floor((i * rate) / 16000)])) * 32767;
          try {
            const r = await fetch('/api/listen', { method: 'POST', body: bytes });
            if (!r.ok) throw Error('Transcription unavailable');
            const { text } = await r.json();
            const spoken = (text || '').trim();
            finish();
            if (!spoken) {
              onState?.('idle', 'No speech detected. Try again.');
              return;
            }
            if (target?.isConnected) {
              const limit = target.maxLength > 0 ? target.maxLength : 5000;
              target.value = (target.value + ' ' + spoken).trim().slice(0, limit);
              target.dispatchEvent(new Event('input', { bubbles: true }));
              target.focus();
            }
            onState?.('idle', 'Transcript added. Review or edit below.');
            onFinal?.(spoken, 'whisper');
          } catch {
            finish();
            onState?.('idle', 'Transcription failed. Type your answer below.');
            onError?.('Transcription failed. Try again or type your answer.');
          }
        };
        timer = setTimeout(() => stopImpl(false), 45000);
        return;
      }

      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = lang;
        rec.interimResults = true;
        try { rec.continuous = true; } catch {}
        const prefix = target?.value ? target.value.trim() : '';
        let finalSegs = '';
        let pulse;
        let lastErr = '';
        setBtn(true, false);
        onState?.('listening', 'Listening… speak naturally, then tap Stop');
        const tickPulse = () => {
          if (disposed) return;
          onLevel?.(0.32 + 0.35 * Math.abs(Math.sin(performance.now() / 160)));
          pulse = requestAnimationFrame(tickPulse);
        };
        pulse = requestAnimationFrame(tickPulse);

        const applyText = (combined) => {
          if (!target?.isConnected) return;
          const limit = target.maxLength > 0 ? target.maxLength : 5000;
          target.value = [prefix, combined.trim()].filter(Boolean).join(' ').slice(0, limit);
          target.dispatchEvent(new Event('input', { bubbles: true }));
        };

        rec.onresult = (event) => {
          let interim = '';
          let finals = '';
          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            const txt = res[0]?.transcript || '';
            if (res.isFinal) finals += (finals ? ' ' : '') + txt.trim();
            else interim += (interim ? ' ' : '') + txt.trim();
          }
          finalSegs = finals;
          applyText([finals, interim].filter(Boolean).join(' '));
        };

        rec.onerror = (e) => {
          const code = e?.error || '';
          const map = {
            'not-allowed': 'Microphone access was declined. Allow mic permission or type below.',
            'service-not-allowed': 'Microphone access was declined. Type your answer below.',
            'no-speech': 'No speech heard. Tap Mic to try again or type below.',
            'audio-capture': 'No microphone found on this device. Type your answer below.',
            network: 'Browser speech service is offline. Type your answer below.',
          };
          if (code && code !== 'aborted') {
            lastErr = map[code] || 'Voice recognition stopped (' + code + '). Type below or retry.';
          }
        };

        rec.onend = () => {
          cancelAnimationFrame(pulse);
          if (disposed) return;
          finish();
          if (lastErr) {
            onState?.('idle', lastErr);
            onError?.(lastErr);
            return;
          }
          const spoken = finalSegs.trim();
          if (spoken) {
            applyText(spoken);
            target?.focus();
            onState?.('idle', 'Transcript captured. Edit or click Continue.');
            onFinal?.(spoken, 'browser');
          } else {
            onState?.('idle', 'No speech detected. Type below or try again.');
          }
        };

        stopImpl = (cancel = false) => {
          cancelAnimationFrame(pulse);
          try {
            if (cancel) rec.abort();
            else rec.stop();
          } catch {}
          if (cancel) {
            finish();
            onState?.('idle', 'Ready');
          }
        };

        rec.start();
        return;
      }

      finish();
      const msg =
        'Voice input is unavailable in this browser. Type your answer below or use Chrome/Edge/Safari.';
      onState?.('idle', msg);
      onError?.(msg);
      note(msg);
    } catch (e) {
      finish();
      const msg =
        e?.name === 'NotAllowedError'
          ? 'Microphone access declined. You can still type your answer.'
          : e?.message || 'Microphone unavailable. Type your answer below.';
      onState?.('idle', msg);
      onError?.(msg);
      note(msg);
    }
  })();

  return (cancel = false) => stopImpl(cancel);
}
