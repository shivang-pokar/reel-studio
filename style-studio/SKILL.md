---
name: style-studio
description: One skill, every video style we have. "/style-studio <style> <idea>" turns a one-line idea into a finished vertical (9:16) Reel/Short — our own engines (cartoon = voiced Cartoon Series episode, doodle = hand-drawn paper Doodle Story) plus all 99 Lemo-Opuscar styles (crayon picture book, watercolor, neon, pixel RPG, ukiyo-e, chalkboard, blueprint, teardown, 80s anime, satellite briefing…). E.g. /style-studio crayon a moon who learns to code. USE WHEN /style-studio, make a reel/video/short in X style, crayon book reel, cartoon reel, doodle reel, which video styles are there, style menu.
---

# /style-studio

```
/style-studio                                   → style menu, then ask for the idea
/style-studio crayon a moon who learns to code  → straight to production
/style-studio cartoon a robot who fears rain    → our Cartoon Series engine
/style-studio doodle why Vikings never wore horned helmets → our Doodle Story engine
/style-studio watercolor | neon | pixel | ukiyoe | chalkboard | blueprint | teardown … <idea>
/style-studio list                              → all 101 styles, grouped by look
```

`$RS` = `~/.claude/skills/style-studio`. Output: vertical **1080×1920**, 30–55 s, ready for Reels/Shorts. Every style below works through this one skill.

## 1. Resolve the style
First word after `/style-studio` is the style:

| You type | Engine |
|---|---|
| `cartoon`, `toon`, `series` | **ours**: Cartoon Series → `$RS/engines/cartoon-series/GUIDE.md` |
| `doodle`, `paper`, `pencil` | **ours**: Doodle Story → `$RS/engines/doodle-story/GUIDE.md` |
| `crayon`, `picturebook` | `lemo:crayon-book` (`crayon3d` → `crayon-world`) |
| `pixel` → `pixel-rpg` · `anime` → `cel-anime-80s` · `neon` → `neon-tubes` · `ukiyo` → `ukiyoe` | lemo |
| any other word | the `short` or `slug` column of `$RS/styles.md` (all 99 Lemo styles); loose words ("ink", "news", "3D map") → closest 2–3 rows, ask once |

No style → menu: Cartoon, Doodle, Crayon book, Watercolor, Neon, Pixel RPG, Ukiyo-e, Exploded Teardown, "…+93 more (`/style-studio list`)"; ask style + idea in one question. `list` → print `$RS/styles.md`.

## 2a. Our engines: cartoon, doodle
Read that engine's `GUIDE.md` and follow it exactly; its `$SK` = `$RS/engines/<engine>`. They already output 9:16 with voice, captions, sound and an A/B vote end card.

## 2b. Lemo-Opuscar styles (the other 99)
Library: github.com/lemomo-ai/lemo-opuscar (free, open source, by Lemomo / LemoLab). Downloaded on first use, never bundled.

1. **Get it:** `sh "$RS/engines/lemo/setup.sh"` → prints `LIB=<path>` (default `~/lemo-opuscar`). Then, in the background, `sh "$RS/engines/lemo/setup.sh" deps voice` (add `music` only if needed).
   - npm `EACCES` on `~/.npm` → rerun with `npm_config_cache=$HOME/.npm-lemo`, and tell the user `sudo chown -R 501:20 ~/.npm` fixes it.
   - `music` tier fails (numba/llvmlite needs cmake, e.g. Intel Mac) → skip it; score with `core/audio/sampler.py` (CC0 ukulele, glockenspiel, clarinet, shaker…, auto-download), which needs only the core tier. Styles that use `pluck.py` (guqin, pipa, music box) then substitute a sampled instrument.
   - Report missing Node/ffmpeg/Python; never install system software.
2. **Read** `$LIB/AGENTS.md`, `$LIB/DIRECTOR.md`, `$LIB/TECHNIQUE.md`, `$LIB/styles/<slug>/STYLE.md`. Follow the library's workflow: one round of questions → `TREATMENT.md` (3 structures, before opening the demo) → look frames → produce → self-check → deliver. Edit & Documentary styles fetch their material tools first (AGENTS.md).
3. **Skill-mode rules:** project folder `<name>/` in the user's current folder (wherever guides say `films/<name>/`). Run tools from `$LIB` with the project's absolute path. `build.sh`: `LIB=${LIB:-$HOME/lemo-opuscar}`, use `$LIB/…`, never `../..`. Pages use absolute URLs (`/core/lib.js`). Demo source only after `TREATMENT.md`: `sh "$RS/engines/lemo/setup.sh" demo <slug>`; copy its engine files (MIT) into the project and adapt — never its story, shots, props or timings.
4. **Reel overrides (win over library defaults):**
   - Vertical: set the engine's `W, H` to `1080, 1920`, lay out from those, pass `--size 1080x1920` to `still.mjs`, `events.mjs`, `video.mjs`. Keep the page/world filling the 1080-wide frame (check edges in stills).
   - 30–55 s, hook in the first 3 s, subtitles 60–66 px around y≈1450–1560 (clear of the Reels UI), narration in the user's language.
   - Voice: `core/tts/asr_check.py` must exit 0. Trailing artefact on a short line ("…, eh?") → trim the last ~0.2 s of that WAV and re-check; don't rerun `tts.py` after (it overwrites).
   - zsh: loop over literal lists (`for t in 1 2 3`), not `$VAR` strings.
5. Styles marked ✦ in `styles.md` need an image generator the user provides; say so before starting.

## 3. Deliver
Lemo: `<project>/<name>.mp4` (1080×1920, −14 LUFS) + `poster.jpg` + `subtitles_<lang>.srt` + `TREATMENT.md` + `CREDITS` + `build.sh`. Ours: what the engine GUIDE lists. Before "done": contact sheet every 2 s + speech-to-text pass of the final file. Tell the user path, length, style.
Lemo styles: credit "Style: Lemo-Opuscar (github.com/lemomo-ai/lemo-opuscar)". Their guides are CC BY-NC 4.0 — fine for personal/own-channel films; client work needs LemoLab's licence. Never redistribute their files.

## Example
`/style-studio crayon a moon who learns to code` → 38 s vertical crayon film. Copy the crayon demo engine, set W,H = 1080,1920, and lay the world out tall (page fills the 1080-wide frame).

## Needs
Claude Code (paid plan or API credits), Node 20+, ffmpeg 7+, Python 3.11+. Cartoon/Doodle voices: macOS `say`. Lemo English voice: Kokoro (offline); Hindi/Chinese: edge-tts (online).
