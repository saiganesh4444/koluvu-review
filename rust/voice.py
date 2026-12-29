"""Microphone transcription only. Rust handles all narration."""
import struct
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

root = Path(sys.argv[1]).resolve()
model = WhisperModel(
    str(root / "whisper"), device="cpu", compute_type="int8",
    cpu_threads=3, local_files_only=True,
)


def transcribe(data):
    # At most 45 seconds of mono PCM16 at 16 kHz.
    samples = np.frombuffer(data[:1440000], dtype="<i2").astype("float32") / 32768
    if len(samples) < 3200 or np.max(np.abs(samples)) < 0.01:
        return b" "
    segments, _ = model.transcribe(
        samples, language="en", beam_size=2, condition_on_previous_text=False,
        hotwords="Twinny, Koluvu",
    )
    text = " ".join(s.text.strip() for s in segments if s.no_speech_prob < 0.7)
    return (text or " ").encode()


while header := sys.stdin.buffer.read(5):
    kind, size = struct.unpack(">BI", header)
    data = sys.stdin.buffer.read(size)
    try:
        result = transcribe(data) if kind == 2 else b""
    except Exception as error:
        print("Transcription error", type(error).__name__, file=sys.stderr, flush=True)
        result = b""
    sys.stdout.buffer.write(struct.pack(">I", len(result)) + result)
    sys.stdout.buffer.flush()
