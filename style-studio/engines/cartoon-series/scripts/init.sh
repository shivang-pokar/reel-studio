#!/bin/bash
# usage: init.sh <studio_dir> — creates the toon studio (Remotion project) once
set -e
DIR="$1"; HERE="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DIR"
# copy template files without clobbering episodes already made
(cd "$HERE/template" && find . -type f) | while read -r f; do
  case "$f" in ./src/episodes/*) [ -e "$DIR/$f" ] && continue;; esac
  mkdir -p "$DIR/$(dirname "$f")"; cp "$HERE/template/$f" "$DIR/$f"
done
cd "$DIR"
if [ ! -d node_modules/remotion ]; then
  npm install --silent --cache "${TMPDIR:-/tmp}/cartoon-npm-cache"
fi
[ -f public/sfx/pop.wav ] || bash "$HERE/scripts/make_sfx.sh" public/sfx
# first run: add the example episode so `render.sh <studio> bunty-bot-ep1` works straight away
[ -d src/episodes/bunty-bot-ep1 ] || cp -R "$HERE/examples/bunty-bot-ep1" src/episodes/
echo "studio ready: $DIR"
