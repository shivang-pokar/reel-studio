# Scenes, preview, design QA

## Building a reel component
1. Copy `src/reels/ReelExample.tsx` → `src/reels/Reel<N>.tsx`, rename the export, and add it to `src/reels/index.ts`. The composition name must match `composition` in `reels/index.json` (`Reel<N>`).
2. Print the word list with indices to plan the timing:
   ```bash
   node -e 'const w=require("./public/reel<N>/words.json");console.log(w.map((x,i)=>i+":"+x.text+"@"+x.start.toFixed(2)).join("  "))'
   ```
3. `CollageReel` (src/collage.tsx) takes `beats`: `{ at: <word index>, el: <hero/>, source?: "domain/path" }`. Plan **a new hero visual every 1–2 s** (10–20 beats in a 35 s reel). `idx("Sentry")` finds a word index by text (robust to re-voicing; throws if missing), `f(i)` gives its frame for reveals inside a hero (`<Pop at={f(i)}>`, `Stamp`, `Marker`, `HandNote`).
4. Also pass `chapters` (label top-left + blob colour), `keys` (word indices that get the yellow marker swipe in the headline), `red` (e.g. "Catch"), `wipeAt` (dot wipe into the catch) and `cues` for pops/markers/dings (sounds in `public/sfx/`). The headline builds itself from the voice, one sentence at a time; override with `groups` if a line runs past 3 rows.
5. **Two looks; `channel.json` → `look` picks one.** For `canvas`, keep the same file and data but render `<CanvasReel reel words loudness scenes end cues />` from src/canvas.tsx: `scenes` = `[{ at: <frame>, el: <one card/>, }]` (one big card per scene, ≤ 4–6 scenes, the camera glides between them), `end` = `{ at, sub, big?, icon? }` for the comment/share card. Use `f(idx("word"))` for `at`. `canvas` (`CanvasReel` in src/canvas.tsx: dotted canvas, white cards with a navy outline and hard shadow, label pill, avatar bottom-left with a speech-bubble caption) is the look of the channel's 34k breakout reel. `collage` (above) got the same reach in testing (1.6k vs 1.3–2k) and has the ready-made example. Neither look moved reach, so don't switch looks to fix reach; fix the hook and the topic. Change the look only as its own experiment.

## Stage look (default for lane `creations`, 2026-11-13, v2 compact)
Reusable parts in `src/Stage.tsx`; full example `src/Stage15.tsx` (composition `Stage15`). The user asked for everything a bit smaller and the old avatar kept (v2).
- `StageShell` (dark bg, warm glow, twinkling stars, voice + cues) wraps everything and places the creator.
- `Title` at y 170–320, **68 px**, ≤ 2 lines, one `Accent` word in Claude orange.
- `Panel` at y 350–1150, **800×800**: the creation fills it from frame 0. Put any 1080×1080 scene in with `Clip`. A `CutFlash` on every cut. Pills inside the panel ≤ 40 px.
- `Counter` at y 1180–1275: "3/10 Galaxy" at 44 px + 10 thin segments.
- **Creator:** the user's own half-body avatar (same as the Light look), **compact: 250 px wide** at x 40, y 1290, fading out at the bottom; white Light-style speech bubble (36 px, current word on blue) at x 285, y 1380.
- **Poses:** `poses={[[frame, "point"], …]}` on `StageShell` swaps `public/avatar-poses/<name>.png` with a small pop, like @techstackbro's gesturing avatar. Change pose on beats (every 2–4 s), match the words (point when showing, shrug on "nahi", OK on "ho gaya"). **Claude makes the pose images** (never ask the user): `scripts/avatar-pose.mjs` (gpt-image-1.5 edit of the avatar, transparent) then `scripts/align-pose.py` (head lock + halo cut + 500 px side margin); recipe in `docs/assets/avatar-poses.md`. Check the mouth overlay sits on the mouth for every pose before using it.
- End: recap grid inside the panel, then `KeywordCta` (52 px) at y 1180.
- QA: nothing important at y > 1500 except the avatar's lower body (Instagram caption covers it); bubble never wider than x 1000.

## House style
- **Collage:** paper + dot grid; a 90 px headline that builds word by word (it is the caption, so keep sentences short: ≤ 3 lines); a yellow marker swipe under 1–2 key words per line; a soft colour blob behind the hero that changes per chapter; tilted white cards with tape and a 12 px hard shadow; red rubber `Stamp`s (FREE, FIXED); the avatar as a white-outlined sticker bottom-right that bounces on every beat. Nunito 800/900; Caveat for handwritten notes. Colours come from `channel.json`.
- **First frame: the hook line big plus ONE strong visual.** No small cards or small text in the first 2 s.
- Heroes are big and simple: one logo, one number, one phone, one alert. If it needs reading, it's too small.
- Hand-drawn emphasis: `Marker` (circle with `roughEllipse`, underline, cross-out) and `HandNote` on the exact word that's spoken.
- **Real logos** (simple-icons `Brand`, or `<Img src={staticFile("logos/x.png")}>`), and Lucide line icons for everything else. **No emoji** on screen.
- **Every fact shows its source** (`<Source text="domain/path" />`).
- Safe zone for any text: x 80–850 and y 230–1440 (Instagram's caption, action rail and audio strip cover the rest). Headline y 230–470; hero band y 470–1190, ≤ 900 px wide; source line at y 1430. The avatar sticker covers the bottom-right from y 1200, and the Instagram UI covers the bottom and right edge.
- No "Part N" on screen (leave `series` off).
- End: the last beats are the comment question (a "comment karo" pill) and the share line (send icon).

## First-3-seconds check (before the preview)
Render stills at 0.0 s, 1.0 s, 2.0 s and 2.9 s. Each one must have: ≤ 5 words visible, one big visual, no labels or small text, motion from frame 0, and the headline unchanged before 3 s. **By the 2.0 s still the payoff must be visible** (free, a number, or a tool logo); a question alone isn't a payoff. Show these 4 frames to the user with the preview.

## Preview gate
Render one still per scene (frame = a moment when that scene is complete), tile them into a sheet, and show the user **before** the full render:
```bash
npx remotion still src/index.ts Reel<N> out/reel-NN-slug/qa/f<frame>.png --frame=<frame>
ffmpeg -i f1.png -i f2.png … -filter_complex "hstack=<k>,scale=3780:-1" out/reel-NN-slug/reel<N>-preview.png
```
(Add `--port=3417` if port 3000 is busy.)

## Design QA (on the preview AND after the full render)
Look at every scene at full size, like a designer:
- Nothing overlaps: handwritten notes clear of card edges and pills, markers centred on their target.
- Lines and connectors meet their shapes; rows use equal columns; chips in a row share a height.
- Text doesn't wrap awkwardly (no lone last word: use ` ` between the words that must stay together).
- Icons match their meaning (send icon for "bhejo", bookmark for "save").
- Card copy reads as complete phrases.
- **No empty box waiting > 1 s for its content.** Show a placeholder message or reveal the box with its first item.
- Nothing hidden behind the avatar or the Instagram UI.
- A frame grabbed mid-fade proves nothing; re-grab a few frames later.
Fix, re-render the affected stills, and re-check. Tell the user what you checked and what you fixed.
