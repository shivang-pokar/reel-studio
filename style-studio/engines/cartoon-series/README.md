# cartoon-series — a Claude Code skill

Type one line. Claude makes a whole cartoon episode for Reels / Shorts / TikTok:

- writes the story (hook → twist → cliffhanger)
- draws every scene in code (React + SVG): characters, places, camera moves
- gives every character a voice (free Mac voices, or Cartesia)
- adds sound effects and word-by-word captions
- ends on a **"You decide episode 2: comment A or B"** card so followers come back for the next part
- exports a vertical 1080×1920 MP4 and a thumbnail

```
/cartoon-series a cat who thinks he is a software engineer
```

## Install (5 minutes)

You need: Claude Code, Node.js 18+, Python 3, ffmpeg (`brew install ffmpeg` on Mac).

1. Unzip into your skills folder:
   ```
   unzip cartoon-series.zip -d ~/.claude/skills/
   ```
   You should now have `~/.claude/skills/style-studio/engines/cartoon-series/SKILL.md`.
2. Open Claude Code in any folder and paste:
   ```
   I just installed the cartoon-series skill. Set up the studio in ./cartoon-studio,
   render the example episode as a draft to check everything works, then make my first episode:
   /cartoon-series <your idea>
   ```

That's it. No API key needed on a Mac.

## Make the next part
After people vote in the comments:
```
/cartoon-series episode 2 of <slug>, followers picked A
```
Same characters, same voices, story continues from the winning choice.

## Better voices (optional)
Get a Cartesia API key, then `export CARTESIA_API_KEY=your_key` and ask Claude to render with `--cartesia`.
Add your own music: drop an MP3 you have the rights to in `cartoon-studio/public/music/`.

## What's inside
- `SKILL.md` — instructions Claude follows
- `template/` — the Remotion studio: cartoon character + scene kit, episode player, captions, vote card
- `scripts/` — setup, sound-effect generator, voices, render
- `examples/` — a finished example episode
