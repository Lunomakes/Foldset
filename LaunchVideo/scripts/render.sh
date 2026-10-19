#!/bin/zsh
# Final render: cues -> soundtrack -> sharp pass -> motion-blur sub-frames -> accumulate -> mux.
# Usage: zsh scripts/render.sh [out.mp4]
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-out/Foldset-launch-1080p30.mp4}
PY=.venv/bin/python
npx tsx scripts/export-cues.ts
$PY -I scripts/soundtrack.py
TMP=$(mktemp -d "${TMPDIR:-/tmp}/foldset-render.XXXXXX")
trap 'rm -rf "$TMP"' EXIT
npx remotion render Launch "$TMP/sharp.mp4" --muted --crf=10 --x264-preset=veryfast --log=error
$PY -I scripts/measure.py "$TMP/sharp.mp4" out/samples.json 8
npx remotion render LaunchSub "$TMP/sub.mp4" --props=out/samples.json --muted --crf=6 --x264-preset=veryfast --pixel-format=yuv444p --log=error
$PY -I scripts/accumulate.py "$TMP/sub.mp4" out/samples.json "$TMP/picture.mp4"
ffmpeg -loglevel error -y -i "$TMP/picture.mp4" -i public/audio/soundtrack.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart -shortest "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of compact "$OUT"
