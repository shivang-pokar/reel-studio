---
name: doodle-story
description: Turn a one-line topic into a finished vertical (9:16) paper-doodle storytelling reel — cut-out doodle characters standing on kraft paper on a desk, a real hand with an orange pencil drawing each scene, a narrator voice, big white marker captions, pencil-scratch sounds, and a hand-written "Part 2? comment A or B" end card. Built for running a whole series. USE WHEN /doodle-story, doodle story, paper doodle reel, hand-drawn story video, pencil drawing storytelling, history/tech/business story reel, next part of my doodle series.
---

# /doodle-story

One line in → one finished part out: `<studio>/out/<slug>.mp4` (1080×1920, 30 fps) + `<slug>_thumb.jpg`.

```
/doodle-story why Vikings never wore horned helmets
/doodle-story part 2 of viking-horns, followers picked A
```

Skill folder: `~/.claude/skills/style-studio/engines/doodle-story` (`$SK` below).

## 0. Studio (once)
- Studio folder: the user's choice; default `./doodle-studio` in the project.
- Create / repair: `bash $SK/scripts/init.sh <studio>` — copies the template, `npm install` (Remotion 4.0.547 + @remotion/paths), synthesizes sound effects, adds the example episode.
- Needs Node 18+, Python 3, ffmpeg, macOS `say`. No API key.
- The hand: `public/hand.png` (real hand + orange pencil, background removed, feathered edges, tip at pixel 1233,810). To use the user's own hand photo: `swift $SK/scripts/cutout.swift photo.jpg hand.png` (macOS Vision subject-lift), crop so the pencil tip sits at the bottom-right, then update `TIP_X/TIP_Y/HAND_W/HAND_H` in `src/kit/sketch.tsx`.

## 1. Story → `<studio>/src/episodes/<slug>/episode.json`
`<slug>` = short kebab-case topic + `-ep<N>` (e.g. `viking-horns-ep1`).

Narration rules (what keeps people watching):
- **Hook first line**: a surprising claim or contradiction, ≤ 9 words ("Everything you know about Vikings is *wrong.*").
- 5–7 scenes, 1–2 narrator lines each, ≤ 12 words per line. Total 25–45 s.
- One visual idea per scene, something the hand can **draw** (an object, a number, a circle around something, an arrow, a cross-out).
- Beat sheet: hook → setup → surprise fact → proof → twist → **cliffhanger question**. The end-card vote gives two concrete answers for Part 2.
- Wrap 1–2 key words per line in `*stars*` → they show in the accent colour (stars are not spoken).
- Facts must be true. Check anything you are unsure of; keep numbers/dates exact.
- Ask once for the user's Instagram handle (reuse it for later parts).

```json
{
  "series": "History Doodles", "part": 1, "title": "The Horned Helmet Lie",
  "accent": "#ffd23f", "handle": "@yourhandle",
  "narrator": {"voice": "Rishi", "rate": 172},
  "scenes": [
    {"id": "S01", "say": ["Everything you know about Vikings is *wrong.*"], "min": 4.6},
    {"id": "S02", "say": ["Picture a Viking.", "Big beard. Horns on the helmet. *Right?*"], "sfx": [{"name": "pop.wav", "at": 0.3}]}
  ],
  "end": {"vote": {"q": "Who gave Vikings horns?", "a": "An opera costume", "b": "Medieval monks"}}
}
```
Scene keys: `say` (lines), `sfx` (`name`, `at` s from scene start, `vol`), `min` (min seconds — **set it ≥ the last stroke's end time**), `tail`, `pause`. `end` either `vote` {q,a,b} or `next` ("Part 2: the opera that lied").
Scene 1's first line starts at 2.0 s (title card); other scenes' first line at 0.25 s. Lines ≈ 2.6 words/second.

**Narrator voice** (free macOS): Rishi (Indian English, default), Daniel (British documentary), Samantha (US), Ralph (deep). `rate` 160–185, `pitch` 0.9–1.1. Cartesia (better acting): `"cartesia": "<voice id>"` + render with `--cartesia` (needs `CARTESIA_API_KEY`; never print it).

**Sound effects** `public/sfx`: pencil scratch plays automatically while the hand draws; a page-flip plays on every cut. Optional: `pop ding thump whoosh riser sting tada sad boing impact click paper flip`. Music: mp3 in `public/music/` + `"music": "x.mp3"` (only tracks the user has rights to).

## 2. Draw each scene → `S01.tsx …` in the episode folder
Each scene: default-exported `React.FC<SceneProps>` (`t` = seconds since scene start, `dur`). Put recurring characters in `cast.ts` so they stay on-model across parts.

**Layout (1080×1920):** captions own the top (y 130–590, over the dark desk). The paper is y 650–1710. Keep drawings and characters on the paper; the hand enters from the **right**, so put characters on the left/centre and draw to their right.

**`kit/paper.tsx`** — `Table` (desk + paper + camera; props `zoom=[from,to]`, `focus=[x,y]`, `pan`, `paper` colour, `rot`, `tone` warm/dark/cool) — start every scene with it. Also `Desk`, `Paper`, `Camera`, `COLORS`, `INK`, `LW`.

**`kit/sketch.tsx`** — `<Sketch t items={[...]} />`: each item is drawn by the hand in time order.
- Path: `{d, at, dur?, color?, w?, fill?, hand?}` — `fill` colours it in after the outline is done.
- Text: `{text, x, y, size, font: 'marker'|'hand', anchor: 'start'|'middle', at, dur, color}` — hand-written.
- The hand glides between strokes; gaps > 1.6 s it lifts away and returns. `hand: false` = draws itself.
- `<Point t x y from to taps />` — hand just points/taps at something.
- Lines "boil" (wobble) like stop-motion automatically.

**`kit/shapes.ts`** — hand-drawn path makers: `circle(cx,cy,r,ry,seed)`, `line`, `rect`, `arrow(x1,y1,x2,y2)` → [shaft, head], `underline`, `waves`, `star`, `cross` → 2 paths, `check`, `coin`, `boat` → 4 paths, `sail`, `house` → 3, `sun` → 2, `cloud`, `chart(x,y,w,h,up)` → [axes, line], `bars(x,y,w,h,[0..1])`, and `seq(paths, at, {gap, dur, color, w, fill})` to turn a list into timed strokes. Write your own `d` paths for anything else (simple outlines, round caps).

**`kit/doodle.tsx`** — paper cut-out characters that stand up off the paper:
```tsx
<Cutout x={300} y={1470} s={0.85} t={t} at={0.2} hop={false} flip={false}>
  <Guy look={VIKING} t={t} mood="o" talking={false} wave={false} />
</Cutout>
```
- `y` = feet line (keep 1350–1650). `s` 0.8–1.3. Pops up at `at`.
- `Look`: `skin shirt pants boots`, `beard` (colour), `hair` (colour), `hat` viking/crown/cap/top/helmet/turban, `hatColor`, `glasses`, `tie`, `holding` shield/coin/sign/phone (+`sign` text), `build` round/tall/kid.
- `mood`: o, smile, grin, frown, worried, angry. Any SVG can go inside `Cutout` (props, buildings, logos) to make it a standing cut-out.

```tsx
import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {Cutout, Guy} from '../../kit/doodle';
import {boat, waves, seq} from '../../kit/shapes';
import {VIKING} from './cast';

const S01: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1.08, 1]}>
    <Sketch t={t} items={[...seq(boat(720, 1420, 460), 0.6, {gap: 0.08, dur: 0.5}), {d: waves(470, 1470, 520, 7), at: 2.9, dur: 0.9, color: COLORS.blue, w: 8}]} />
    <Cutout x={280} y={1470} s={0.85} t={t} at={0.15}><Guy look={VIKING} t={t} mood="o" /></Cutout>
  </Table>
);
export default S01;
```
Every scene should differ from the last (zoom in/out, new drawing, paper colour/rotation, character mood). Time strokes to land on the word that names them.

## One-take clips (no captions, like the reference reel)
For a single continuous shot where the hand builds a whole world (no narration, no title, no end card):
- `episode.json`: `"intro": false`, one scene with `"min": <seconds>`, `"end": {"none": true}`, no `say`.
- Use `Tabletop` (from `kit/paper.tsx`) instead of `Table`: low camera across a real desk — blurred room photo (`public/room.jpg`), wooden table (`public/wood.jpg`) and kraft paper in perspective. Stand everything on a baseline around y 1500–1600.
- Draw in layers (back → front) with several `<Sketch ... hand={false} sound={false} cut />` (cut = cream cut-out edge + shadow), then add ONE `<Sketch items={allStrokes} draw={false} />` so a single hand does all the drawing.
- Animate cut-outs between strokes (character hops into the boat, serpent rises behind the sea with a `clipPath`, a gull flies to the helmet).
- Reference: `examples/viking-onetake` (15 s: taps → sea → dragon longship → sail → mountains + sun → sea serpent → gull).

## 16:9 landscape
The `Wide` composition (1920×1080) frames the same stage wide (more room and desk around the paper):
```
npx remotion render src/index.ts Wide out/<slug>_16x9.mp4 --props='{"slug":"<slug>"}' --crf=17 --muted
```
Optional props `wy` (top of the visible band in stage coords, default 560) and `wh` (band height, default 1360). Make wide-only content (sea, table) extend past x 0–1080 so the sides aren't empty. Full-frame overlays that are moved past the stage edge need an explicit `width` (AbsoluteFill sets width 100%). Remove `--muted` to keep pencil sounds.
Renders are slow (heavy SVG filters): run them in the background.

## 3. Render
```
bash $SK/scripts/render.sh <studio> <slug> --silent --draft   # layout only, fast
bash $SK/scripts/render.sh <studio> <slug> --draft            # half-res with voice
bash $SK/scripts/render.sh <studio> <slug>                    # final 1080x1920
bash $SK/scripts/render.sh <studio> <slug> --cartesia         # Cartesia narrator
```
`npx tsc` complaints about missing `@types/react` are harmless; real errors show at render time.

## 4. Check before handing over
`bash $SK/scripts/still.sh <studio> <slug> <seconds>` mid-way through 3–4 scenes and the end card; look at each. Fix: hand covering a character or caption, drawing still unfinished when the scene cuts (raise `min`), things off the paper, captions too long (split the line). Then give the user the MP4 + thumbnail paths.

## Series
- Part N+1: copy `cast.ts` and the `narrator`/`series`/`accent`/`handle` block, start from the winning vote option, `part: N+1`, slug `-ep<N+1>`. Open with a 1-line recap hook ("Last time: Vikings had no horns. So who added them?").
- Keep one recurring character per series; same accent colour every part.

## Example
`examples/viking-horns-ep1` (copied into every studio): 5 scenes + vote card. Test a fresh install: `bash $SK/scripts/render.sh <studio> viking-horns-ep1 --draft`.
