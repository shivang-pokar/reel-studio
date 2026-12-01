---
name: cartoon-series
description: Turn a one-line idea into a finished vertical (9:16) cartoon episode for Reels/Shorts. Claude writes the story, draws every scene in code (React + SVG on Remotion), voices each character (free macOS voices, or Cartesia), adds synthesized sound effects and karaoke captions, and ends on a "You decide episode 2: comment A or B" vote card. USE WHEN /cartoon-series, make a cartoon, cartoon reel, cartoon series, animated episode from an idea, next episode/part 2 of my cartoon, AI cartoon page, faceless cartoon channel.
---

# /cartoon-series

One line in → one finished episode out: `<studio>/out/<slug>.mp4` (1080×1920, 30 fps) + `<slug>_thumb.jpg`.

```
/cartoon-series an intern whose AI assistant is too good at his job
```

Skill folder: `~/.claude/skills/style-studio/engines/cartoon-series` (`$SK` below).

## 0. Studio (once)
- Studio folder: the user's choice; default `./carcartoon-series` in the project.
- Create / repair it: `bash $SK/scripts/init.sh <studio>`. It copies `template/`, runs `npm install` (Remotion 4.0.547) and synthesizes the sound effects into `public/sfx`.
- Needs Node 18+, Python 3, ffmpeg, macOS `say`. No API key needed.
- Optional background music: put an mp3 in `<studio>/public/music/` and set `"music": "file.mp3"` in the episode (only tracks the user has rights to).

## 1. Story → `<studio>/src/episodes/<slug>/episode.json`
`<slug>` = short kebab-case of the idea + `-ep<N>` (e.g. `ai-intern-ep1`).

Story rules (these are what make people watch to the end):
- **Hook in the first line** — a problem or funny contradiction in ≤ 8 words.
- 5–7 scenes, 1–3 lines each, ≤ 12 words per line, spoken and punchy. Total 25–45 s.
- Beat sheet: hook → want → obstacle → escalation → **cliffhanger**. The vote offers two concrete, opposite next moves.
- 2–3 characters max, each with a distinct silhouette (build, hair, hat, colour) and a distinct voice.
- Ask once (or reuse from an earlier episode) for the user's social handle; put it in `handle` so the vote card says "Follow @handle for the next part". Leave it empty if they have none. Pick an `accent` colour that suits the show.

```json
{
  "series": "Bunty & Bot", "part": 1, "title": "The Too-Good Intern",
  "accent": "#ffd25e", "handle": "@yourhandle",
  "cast": {
    "bunty": {"name": "Bunty", "voice": "Rishi", "pitch": 1.1, "rate": 190,
              "look": {"outfit": "#4fb0ff", "pants": "#2f3550", "hair": "side", "glasses": "square", "tie": "#ff5a5f"}},
    "bot":   {"name": "ChotuGPT", "voice": "Fred", "pitch": 1.2,
              "look": {"build": "robot", "outfit": "#c8cfdd", "hat": "antenna"}}
  },
  "scenes": [
    {"id": "S01", "lines": [{"who": "bunty", "text": "My AI just did my whole job."}], "sfx": [{"name": "whoosh.wav", "at": 0.1}], "min": 3},
    {"id": "S02", "lines": [{"who": "bot", "text": "Done. Also your taxes."}, {"who": "bunty", "text": "I didn't ask for that."}]}
  ],
  "vote": {"q": "What should Bunty do?", "a": "Unplug the bot", "b": "Make the bot his boss"}
}
```
Scene keys: `lines` (`who`, `text`, optional `pause` s), `sfx` (`name`, `at` s from scene start, `vol` 0–1), `min` (min seconds), `tail` (seconds after last line).

**Voices (free macOS, `voice`)** — vary them with `pitch` (0.8 deep … 1.3 squeaky) and `rate` (wpm, default 185):
| voice | accent | good for |
|---|---|---|
| Rishi | Indian English | Indian lead, boss (pitch 0.85), kid (1.25) |
| Daniel | British | posh villain, narrator |
| Samantha | US female | friend, mom, news anchor |
| Kathy | US female, older | aunty, teacher |
| Fred | US robotic-ish | robots, AI (pitch 1.15–1.25) |
| Ralph | US deep | big guy, security guard |
| Junior | US kid | kid sidekick |
| Zarvox / Trinoids | sci-fi robot | aliens, glitchy AI |
Check what's installed with `say -v '?'`. **Cartesia (paid, better acting):** add `"cartesia": "<voice id>"` per cast and render with `--cartesia` (needs `CARTESIA_API_KEY`; never print it).

**Sound effects** in `public/sfx` (synthesized, royalty-free): `pop.wav pop_hi.wav whoosh.wav swipe.wav thump.wav ding.wav boing.wav riser.wav click.wav sting.wav sad.wav tada.wav notify.wav impact.wav typing.wav`. 1–2 per scene on actions (reveal → whoosh/riser, fall → boing/thump, message → notify, success → tada, fail → sad). Don't repeat one in back-to-back scenes.

## 2. Draw each scene → `<studio>/src/episodes/<slug>/S01.tsx …`
Put the cast looks in one `cast.ts` in the episode folder (`export const BUNTY: Look = {...}`) and import them in every scene so characters stay on-model.

Each scene is a default-exported `React.FC<SceneProps>` with `t` (s since scene start), `dur`, `speaking` (cast id or null), `line`.

**`kit/scene.tsx`** — wrap everything in `Camera` (`zoom=[from,to]`, `pan=[dx,dy]`, `focus=[x,y]`, `shake` 0–1).
Backgrounds: `Sky`, `Stars`, `Sun`, `Moon`, `Cloud`, `Hills`, `Ground`, `Road`, `City`, `Room`, `Window`.
Props: `Tree` (round/pine/palm), `House`, `Building` (with `sign`), `Desk`, `Laptop` (`code` scrolls), `Phone` (`ping`), `Chai`, `Car`.
FX: `SpeedLines`, `Burst`, `Sparkle` (`at`), `Bubble` (speech/thought with short text or emoji).
Plus `INK` and `LW` for your own SVG shapes (thick INK outline, flat fill, one white highlight).

**`kit/character.tsx`** — `<Character look x y s t talking mood pose flip walk run jump gaze holding />`
- `y` is the feet line. `talking={speaking === 'bunty'}` animates the mouth.
- `look`: `build` regular/chubby/tall/kid/robot · `outfit` `pants` `skin` · `hair` none/short/side/spiky/curly/long/bun/ponytail + `hairColor` · `facial` mustache/beard/stubble · `glasses` round/square/shades · `tie` · `bindi` · `ears` human/cat/dog/bear/bunny · `nose` button/long/snout/beak · `hat` cap/beanie/crown/chef/hardhat/antenna/grad + `hatColor` · `tail` · `logo`.
- `mood`: happy, neutral, excited, scared, angry, sad, shocked, smug, sleepy, thinking.
- `pose`: idle, wave, cheer, point, hips, panic, hold, think, facepalm, type, shrug.

Layout rules:
- Characters big: feet around y 1300–1420, scale 1.1–1.6. Faces stay above y 1500 — captions live at y 1560–1820. The intro card covers y 200–520 for the first 2.3 s of scene 1, so keep scene 1's faces lower or let the camera push in.
- **Every scene moves** (camera push/pan, walking, typing, clouds, blinking) and looks different from the previous one (new place, distance, angle or time of day).
- Draw missing props as plain SVG in the scene file.

```tsx
import React from 'react';
import {SceneProps, Camera, Room, Window, Desk, Laptop, Chai} from '../../kit/scene';
import {Character} from '../../kit/character';
import {BUNTY} from './cast';

const S01: React.FC<SceneProps> = ({t, dur, speaking}) => (
  <Camera t={t} dur={dur} zoom={[1, 1.12]} focus={[540, 1150]}>
    <Room wall="#ffe1c2" floor="#c2895c" />
    <Window x={640} y={420} t={t} />
    <Desk x={560} y={1180} />
    <Laptop x={600} y={1180} t={t} code />
    <Chai x={380} y={1180} s={0.8} t={t} />
    <Character look={BUNTY} x={300} y={1400} s={1.3} t={t} talking={speaking === 'bunty'} mood="shocked" pose="panic" />
  </Camera>
);
export default S01;
```

## 3. Voice, sound, render
```
bash $SK/scripts/render.sh <studio> <slug> --draft      # half-res preview, free voices
bash $SK/scripts/render.sh <studio> <slug>              # full 1080x1920
bash $SK/scripts/render.sh <studio> <slug> --cartesia   # Cartesia voices
bash $SK/scripts/render.sh <studio> <slug> --silent --draft   # layout only, no audio
```
It voices each line (cached), builds `public/episodes/<slug>/timeline.json` (intro card → scenes → vote card), regenerates the scene registry, renders the MP4 and a thumbnail.
TypeScript errors show up at render time; fix the scene file and re-run.

## 4. Check before handing over
Run `bash $SK/scripts/still.sh <studio> <slug> <seconds>` at the middle of 3–4 scenes plus the vote card, and look at each image. Fix: characters cut off, faces under captions, two scenes that look the same, a scene with no motion, text clipped. Then give the user the MP4 path and the thumbnail.

## Next episode
`/cartoon-series episode 2 of <slug>, followers picked A` → copy `cast.ts` and the cast block (same voices/looks), start from the winning option, new slug `-ep2`, `part: 2`.

## Example episode
`examples/bunty-bot-ep1` (copied into every new studio) is a complete 6-scene episode. Use it as a reference for scene files, and to test a fresh install: `bash $SK/scripts/render.sh <studio> bunty-bot-ep1 --draft`.

## Not on a Mac?
Free voices use macOS `say`. On Windows/Linux, render with `--cartesia` (Cartesia key) or `--silent`.
