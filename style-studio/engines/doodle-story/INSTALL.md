# doodle-story — a Claude Code skill

Make hand-drawn "pencil builds the world" reels with Claude: a real hand with an orange pencil draws on kraft paper,
cut-out doodle characters stand up and move, and Remotion renders the video (9:16 or 16:9). No AI-video credits.

## Install
1. Install Claude Code, Node 18+, Python 3 and ffmpeg (`brew install node ffmpeg`).
2. Unzip into your skills folder:
   `unzip doodle-story.zip -d ~/.claude/skills/`
3. In Claude Code, inside any project folder, type:
   `/doodle-story a little viking meets a sea serpent`

The first run sets up a `doodle-studio` folder (installs Remotion, ~2 min).
Try the included examples: `viking-onetake` (15 s one-take), `viking-horns-full` (narrated story).

Renders are heavy: a 15 s clip takes ~10–45 min depending on your Mac. Use `--draft` for quick previews.

Photos (hand, paper, desk, room) are from Pexels (free licence). Narration uses free macOS voices.
