#!/usr/bin/env bash
# Laboratorio: promedia sub-instantes, genera audio, masteriza y exporta. finish.sh <carpeta de cuadros> <salida.mp4> <python>
set -euo pipefail; F=$1; OUT=$2; PY=$3; D=$(cd "$(dirname "$0")" && pwd)
"$PY" - "$F" <<'P'
import sys, glob, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
F = sys.argv[1]
def one(f):
    fs = sorted(glob.glob(f"{F}/{f:05d}_*.jpg"))
    if fs and not glob.glob(f"{F}/{f:05d}.jpg"): Image.fromarray(((sum(np.asarray(Image.open(x), dtype=float) ** 2.2 for x in fs) / len(fs)) ** (1 / 2.2)).round().astype("uint8")).save(f"{F}/{f:05d}.jpg", quality=97, subsampling=0)
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as e: list(e.map(one, range(1500)))
P
"$PY" "$D/audio.py" "$F/cues.json" "$F/mix.wav"
M=$(ffmpeg -hide_banner -i "$F/mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | "$PY" -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -framerate 30 -i "$F/%05d.jpg" -i "$F/mix.wav" -vf "noise=alls=2:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:v libx264 -preset medium -crf 20 -maxrate 7M -bufsize 14M -profile:v high -level 4.1 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 256k -t 50 -movflags +faststart -metadata title="PIZZART — A new way to order" -metadata artist="CINGROUP" "$OUT"
