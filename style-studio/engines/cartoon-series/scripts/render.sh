#!/bin/bash
# usage: render.sh <studio> <slug> [--silent] [--draft] [--cartesia]
#   voices (free macOS voices by default; --cartesia uses CARTESIA_API_KEY), builds timeline, renders out/<slug>.mp4 + thumbnail
set -e
STUDIO="$(cd "$1" && pwd)"; SLUG="$2"; shift 2
SCALE=1; VOICE_ARGS=()
for a in "$@"; do
  case "$a" in --draft) SCALE=0.5;; --silent|--cartesia) VOICE_ARGS+=("$a");; esac
done
HERE="$(cd "$(dirname "$0")" && pwd)"
python3 -I "$HERE/voice.py" "$STUDIO" "$SLUG" "${VOICE_ARGS[@]}"
python3 -I "$HERE/build_registry.py" "$STUDIO"
cd "$STUDIO"; mkdir -p out
PROPS="{\"slug\":\"$SLUG\"}"
npx remotion render src/index.ts Episode "out/$SLUG.mp4" --props="$PROPS" --scale=$SCALE --crf=19 --log=error
F=$(python3 -c "import json;t=json.load(open('public/episodes/$SLUG/timeline.json'));s=t['scenes'][min(1,len(t['scenes'])-1)];print(int((s['start']+s['dur']*0.5)*30))")
npx remotion still src/index.ts Episode "out/${SLUG}_thumb.jpg" --props="$PROPS" --frame=$F --scale=$SCALE --log=error
echo "done: $STUDIO/out/$SLUG.mp4"
