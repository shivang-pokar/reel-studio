#!/bin/bash
# usage: still.sh <studio> <slug> <seconds> [out.jpg] — one frame for checking a scene (needs voice.py run first)
set -e
STUDIO="$(cd "$1" && pwd)"; SLUG="$2"; SEC="$3"; OUT="${4:-out/${SLUG}_${SEC}s.jpg}"
cd "$STUDIO"; mkdir -p out
F=$(python3 -c "print(int(float('$SEC')*30))")
npx remotion still src/index.ts Episode "$OUT" --props="{\"slug\":\"$SLUG\"}" --frame=$F --scale=0.5 --log=error
echo "$STUDIO/$OUT"
