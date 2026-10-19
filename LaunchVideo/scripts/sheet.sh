#!/bin/zsh
# Contact sheet for frame-by-frame review: scripts/sheet.sh <video> <from> <to> <step> <out.png> [cols]
set -euo pipefail
src=$1 from=$2 to=$3 step=$4 out=$5 cols=${6:-5}
n=$(( (to - from) / step + 1 ))
rows=$(( (n + cols - 1) / cols ))
ffmpeg -v error -y -i "$src" -vf "select='between(n\,$from\,$to)*not(mod(n-$from\,$step))',scale=576:-1,tile=${cols}x${rows}" -frames:v 1 -fps_mode passthrough "$out"
