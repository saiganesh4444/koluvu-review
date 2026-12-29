#!/usr/bin/env bash
# Run from the Koluvu directory on Debian x86_64. Downloads optional runtimes.
set -euo pipefail
cd "$(dirname "$0")/.."
dir="$PWD/services"
mkdir -p "$dir/llama" "$dir/whisper"
cd "$dir"
fetch() {
  local url="$1" file="$2" checksum="$3"
  if [[ ! -f "$file" ]] || ! echo "$checksum  $file" | sha256sum --check --status; then
    curl -fL --retry 3 --connect-timeout 20 "$url" -o "$file.part"
    echo "$checksum  $file.part" | sha256sum -c -
    mv -- "$file.part" "$file"
  fi
}
fetch 'https://github.com/ggml-org/llama.cpp/releases/download/b9000/llama-b9000-bin-ubuntu-x64.tar.gz' llama.tar.gz 4cd8ffbb0425c49c50b56ff6b3d0a9add9ad1ae469611b9edd038e20d6cdab36
tar -xzf llama.tar.gz -C llama --strip-components=1
fetch 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf' coach.gguf 6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e
asr='https://huggingface.co/Systran/faster-whisper-tiny.en/resolve/main'
fetch "$asr/config.json" whisper/config.json 14b1b421a90349bc551b881461426b561a874049cb9e4c4864f2ca384f6a7cc5
fetch "$asr/model.bin" whisper/model.bin 1a5afae06a4db91c975c9a9d78be5cc110ee4ea022ad57d55492e4550e936b2a
fetch "$asr/tokenizer.json" whisper/tokenizer.json 929c5252409436dce1b38a75d1abbcb5e132d170d8e324e4e04ed915fa2d22df
fetch "$asr/vocabulary.txt" whisper/vocabulary.txt ff77588746d3a2595d32ab5b69ffd7b95ce2441ac57533cb66fc3eb575a115cf
if command -v uv >/dev/null; then
  [[ -x speech-env/bin/python ]] || uv venv --python /usr/bin/python3 speech-env
  uv pip install --python speech-env/bin/python faster-whisper==1.2.1
else
  [[ -x speech-env/bin/python ]] || python3 -m venv speech-env
  speech-env/bin/python -m pip install faster-whisper==1.2.1
fi
speech-env/bin/python -c 'from faster_whisper import WhisperModel'
echo 'Local services installed. Run bash scripts/run-local.sh from the app directory.'
