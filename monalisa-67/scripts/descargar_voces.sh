#!/usr/bin/env bash
set -e; D="$(cd "$(dirname "$0")/.." && pwd)/voices/modelos"; mkdir -p "$D"; cd "$D"
B=https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models
for n in vits-piper-es_MX-claude-high vits-piper-es_MX-ald-medium vits-piper-es_ES-davefx-medium vits-piper-es_ES-sharvard-medium kokoro-multi-lang-v1_0; do [ -d "$n" ] || curl -fL "$B/$n.tar.bz2" | tar xj; done
