# Creations lane: "look what Claude made" reels

Used when `channel.json` → `lane` is `"creations"` (set 2026-11-13). This replaces the startup-tools topic test, story shape and hook rubric for this lane. The general rules (official sources, no false "free" claims, keep the source's own wording, never post for the user) still apply.

## Why this lane, in numbers (checked 2026-11-13)
- @tonistelk (~7K followers): "10 Claude Animation Styles" 35.6K views · 340 comments. **Same reel with football: 138K · 923 comments · 1.9K shares.** Their other reels: 2.6K–10.8K.
- @techstackbro (19K): Ramayan animated story 212K · **6,447 comments** · "AI reels in 6 steps" 769K · GTA 6 · claymation. Misses floor at 5–10K.
- Us: Reel 15 (same format, no subject, Light look, small panel) 549 views at 9 h, **0 keyword comments**. Reel 11 (same hook AND same look as the 769K reel, copied days later) 1,508.
- What decides reach here: **comment rate on a keyword** (~1% of viewers on hits) + shares, driven by a **subject people already love** and a **reward they want**. Not the look on its own, not the hook wording on its own.

## The formula
**[Number or "ek prompt"] + Claude + [mass-interest subject] + [the creation filling the screen from frame 0] + Comment "[KEYWORD]" → the prompt in DM.**

## 1 · Topic gate (replaces the startup-tools gate)
Score each idea 0–2; show the user the top 3 with evidence; they pick. Need ≥ 8/10 and no 0.

| 0–2 | 0 | 1 | 2 |
|---|---|---|---|
| **Subject pull** | a style or tool name (Synthwave, Three.js) | a niche interest (anime, F1) | something most Indians already care about: cricket, IPL, Ramayan/Mahabharat, Bollywood, Diwali/Holi, a festival this week, a viral news moment |
| **Fresh proof** | none | a peer reel > 7 days old, or < 2× its account's median | a peer reel **< 72 h old** at ≥ 3× its account's median, **or** the subject is trending today (festival, match, release) |
| **Wow at frame 0** | needs explaining | looks nice | stops the thumb with no sound: moving, colourful, recognisable |
| **Reward people want** | "tips" | a generic prompt | the exact prompt/file to make *this* thing themselves |
| **We can make it** | needs tools we don't have | partly | Claude Code + Remotion/Three.js can render it here, today |

Rules:
- **Don't copy a peer reel that is already big.** Copy the *format* onto a *new subject* (football → cricket, Ramayan → Mahabharat). Late copies of the exact reel got 1,508 and 158.
- Speed beats polish: a trending subject should be posted within 24–48 h.
- Use our own creations only: every clip is a real Claude Code render (keep `prompts.md` as proof).
- Proof goes in `script.json` → `proof` (link, views, age, multiple).

## 2 · Story shape (15–25 s)
1. **0–1.5 s:** title (≤ 5 words, e.g. "10 Claude cricket animations") + the first creation **already moving** in the panel. No intro sentence.
2. **1.5–4 s:** one line of proof: "Har ek Claude Code ne banaya, koi video editor nahi" (only if true).
3. **Items:** one creation per 1–1.5 s, the counter ticks (3/10). Best item 2nd, second-best last (people who stay get rewarded and rewatch).
4. **Recap (1–2 s):** all of them in one grid, a "save this" moment.
5. **End:** `Comment "<KEYWORD>", prompt DM mein bhej dunga.` The keyword = one easy word tied to the subject (CRICKET, RAMAYAN), shown big on screen.

Voice: keep the Hinglish voice short (≤ 40 words); the creations carry it. Music bed under the voice is fine. `check-script` (lane creations) FAILs without `subject` and an ending keyword.

## 3 · Hook (lane rules)
- Format: number + Claude + subject ("10 Claude cricket animations") or a challenge ("Ek prompt. Poori Ramayan.").
- The first-frame visual IS the hook: the creation, big and moving at frame 0. The title is only a label.
- ≤ 5 words on screen in the first 3 s (unchanged). "Tum" is not required in this lane: the subject is the pull.
- Write 3 options, but when a peer hook is proven and < 72 h old, keep its hook (the user decided this on Reel 11).

## 4 · Look: Stage (`src/Stage.tsx`)
Dark stage, the creation in a 900×900 panel (≈ 40% of the frame), title above, counter below, the avatar as a small talking badge on the panel's corner with one line of subtitles. Reference: `src/Stage15.tsx` (Reel 15 rebuilt), stills in `out/samples/stage-look/`. Details in `references/design.md` → Stage.

## 5 · DM reward (Zorcha)
Every reel in this lane has a reward: the prompt(s) as a PDF or doc link. Set up Zorcha **before** posting (free plan: keyword, Ask for Follow on, DM text + link; no Re Run). Put the block in the post file. Never claim "free" for the whole thing when Claude needs a paid plan.

## 6 · Day-1 checks (what we judge each reel on)
| Metric | Hit | Miss |
|---|---|---|
| Keyword comments ÷ views | ≥ 0.7% | < 0.2% |
| Shares ÷ views | ≥ 1% | < 0.3% |
| Avg watch ÷ length | ≥ 60% | < 30% |
| Views at 24 h | > 5K (escaped test pool) | < 1.5K |
Log them in `docs/reel-learnings/learnings.md`. One change per reel once the lane is running (subject · format · keyword · look).
