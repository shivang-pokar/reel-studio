#!/bin/bash
# usage: init.sh <studio_dir> — creates the doodle studio (Remotion project) once; safe to re-run
set -e
DIR="$1"; HERE="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DIR"
(cd "$HERE/template" && find . -type f) | while read -r f; do
  case "$f" in ./src/episodes/*) [ -e "$DIR/$f" ] && continue;; esac
  mkdir -p "$DIR/$(dirname "$f")"; cp "$HERE/template/$f" "$DIR/$f"
done
cd "$DIR"
[ -d node_modules/@remotion/paths ] || npm install --silent --cache "${TMPDIR:-/tmp}/doodle-npm-cache"
[ -f public/sfx/pencil.wav ] || bash "$HERE/scripts/make_sfx.sh" public/sfx
for ex in "$HERE"/examples/*/; do n=$(basename "$ex"); [ -d "src/episodes/$n" ] || cp -R "$ex" "src/episodes/$n"; done
echo "studio ready: $DIR"
