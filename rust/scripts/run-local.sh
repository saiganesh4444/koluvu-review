#!/usr/bin/env bash
# Starts the optional local model and a single foreground Koluvu instance.
set -euo pipefail
cd "$(dirname "$0")/.."
export PORT="${PORT:-8787}"
exe="${KOLUVU_BIN:-./koluvu}"
dir="${KOLUVU_SERVICES:-$PWD/services}"
if [[ ! -x "$exe" && -x target/release/koluvu ]]; then exe=target/release/koluvu; fi
if [[ ! -x "$exe" ]]; then echo 'Build the Rust binary first or set KOLUVU_BIN.' >&2; exit 1; fi
if curl -s --max-time 2 "http://127.0.0.1:$PORT/healthz" >/dev/null; then
  echo "A service already uses port $PORT. Check http://127.0.0.1:$PORT/twinny"
  exit 1
fi
model_pid=''
finish() {
  if [[ -n "$model_pid" ]]; then
    kill -TERM "$model_pid" 2>/dev/null || true
    wait "$model_pid" || true
  fi
}
trap finish EXIT
if [[ -x "$dir/speech-env/bin/python" && -f "$dir/whisper/model.bin" ]]; then
  export KOLUVU_VOICE_DIR="$dir"
fi
if [[ -z "${KOLUVU_AI_URL:-}" && -x "$dir/llama/llama-server" && -f "$dir/coach.gguf" ]]; then
  model='http://127.0.0.1:18913'
  ready() { curl --max-time 2 -fsS "$model/v1/models" 2>/dev/null | grep -Eq '"id"[[:space:]]*:[[:space:]]*"local"'; }
  if ! ready; then
    if curl -s --max-time 2 "$model/health" >/dev/null; then
      echo "Port 18913 is occupied. Start again after the local model is ready." >&2
      exit 1
    fi
    LD_LIBRARY_PATH="$dir/llama" "$dir/llama/llama-server" -m "$dir/coach.gguf" -a local \
      -t 4 -c 4096 -np 1 --host 127.0.0.1 --port 18913 --no-webui --no-warmup >"$dir/model.log" 2>&1 &
    model_pid=$!
    for i in {1..60}; do
      if ready; then break; fi
      if ! kill -0 "$model_pid" 2>/dev/null; then break; fi
      sleep 1
    done
  fi
  if ready; then export KOLUVU_AI_URL="$model/v1/chat/completions"
  else echo 'Model unavailable. Check services/model.log. Guided feedback will be used.' >&2; fi
fi
echo "Open http://127.0.0.1:$PORT/twinny  (Ctrl+C to stop)"
"$exe"
