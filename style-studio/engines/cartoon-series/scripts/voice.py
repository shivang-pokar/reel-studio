#!/usr/bin/env python3
"""Voice an episode and lay out its timeline.

usage: voice.py <studio> <slug> [--silent] [--cartesia]

Reads   <studio>/src/episodes/<slug>/episode.json
Writes  <studio>/public/episodes/<slug>/L##_<hash>.mp3   (one per line, cached by text+voice)
        <studio>/public/episodes/<slug>/timeline.json

Voices
  default     free macOS `say` voices — cast.voice is a voice name (Rishi, Daniel, Samantha, Fred...)
              optional cast.pitch (e.g. 1.25 = squeakier cartoon, 0.85 = deeper) and cast.rate (words/min)
  --cartesia  Cartesia sonic TTS — cast.cartesia is a voice id, needs CARTESIA_API_KEY. Falls back to `say` per line if missing.
  --silent    no audio; timing estimated from word count (for quick layout drafts)
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request

studio, slug = sys.argv[1], sys.argv[2]
silent = '--silent' in sys.argv
use_cartesia = '--cartesia' in sys.argv
ep = json.load(open(os.path.join(studio, 'src', 'episodes', slug, 'episode.json')))
out = os.path.join(studio, 'public', 'episodes', slug)
os.makedirs(out, exist_ok=True)

FFMPEG = shutil.which('ffmpeg')
FFPROBE = shutil.which('ffprobe')
if not silent and not (FFMPEG and FFPROBE):
    sys.exit('ffmpeg/ffprobe not found on PATH')
KEY = os.environ.get('CARTESIA_API_KEY')
if not silent and not use_cartesia and not shutil.which('say'):
    sys.exit('Free voices use the macOS `say` command, which is not on this computer. Use --cartesia (with CARTESIA_API_KEY) or --silent.')
if use_cartesia and not KEY:
    sys.exit('CARTESIA_API_KEY is not set (export it, or drop --cartesia to use free Mac voices)')


def duration(path):
    r = subprocess.run([FFPROBE, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip())


def say_tts(text, c, path):
    voice = c.get('voice', 'Samantha')
    rate = str(c.get('rate', 185))
    pitch = float(c.get('pitch', 1.0))
    with tempfile.TemporaryDirectory() as td:
        aiff = os.path.join(td, 'x.aiff')
        subprocess.run(['say', '-v', voice, '-r', rate, '-o', aiff, text], check=True)
        # pitch shift without changing speed: resample then tempo-correct
        af = f'asetrate=44100*{pitch},aresample=44100,atempo={1 / pitch:.4f},' if abs(pitch - 1) > 0.01 else ''
        af += 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5'
        subprocess.run([FFMPEG, '-loglevel', 'error', '-y', '-i', aiff, '-af', af, '-ar', '44100', '-b:a', '160k', path], check=True)


def cartesia_tts(text, c, path):
    body = {
        'model_id': c.get('cartesia_model', 'sonic-3.6'), 'transcript': text, 'language': c.get('lang', 'en'),
        'voice': {'mode': 'id', 'id': c['cartesia']},
        'output_format': {'container': 'mp3', 'sample_rate': 44100, 'bit_rate': 128000},
    }
    if c.get('speed'):
        body['generation_config'] = {'speed': c['speed']}
    req = urllib.request.Request('https://api.cartesia.ai/tts/bytes', data=json.dumps(body).encode(), method='POST', headers={
        'Authorization': f'Bearer {KEY}', 'Cartesia-Version': '2026-08-14', 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        open(path, 'wb').write(r.read())


cast = ep['cast']
t = 0.0
scenes, lines, sfx = [], [], []
paid_chars = 0
n = 0
for si, sc in enumerate(ep['scenes']):
    start = t
    cur = start + (2.0 if si == 0 else 0.3)  # scene 1 leaves room for the intro card
    for ln in sc.get('lines', []):
        n += 1
        who = ln['who']
        c = cast[who]
        text = ln['text'].strip()
        rel = ''
        if silent:
            d = max(1.0, len(text.split()) / 2.6)
        else:
            engine = 'cartesia' if use_cartesia and c.get('cartesia') else 'say'
            key = json.dumps([engine, text, c.get('voice'), c.get('cartesia'), c.get('pitch'), c.get('rate'), c.get('speed')])
            fn = f'L{n:02d}_{hashlib.md5(key.encode()).hexdigest()[:8]}.mp3'
            path = os.path.join(out, fn)
            if not os.path.exists(path):
                if engine == 'cartesia':
                    cartesia_tts(text, c, path)
                    paid_chars += len(text)
                else:
                    say_tts(text, c, path)
            d = duration(path)
            rel = f'episodes/{slug}/{fn}'
        lines.append({'who': who, 'name': c['name'], 'color': c.get('look', {}).get('outfit', '#ffd25e'), 'text': text,
                      'start': round(cur, 3), 'end': round(cur + d, 3), 'file': rel})
        cur += d + ln.get('pause', 0.22)
    end = max(start + sc.get('min', 2.4), cur + sc.get('tail', 0.4))
    for fx in sc.get('sfx', []):
        sfx.append({'name': fx['name'], 'at': round(start + fx.get('at', 0), 3), 'vol': fx.get('vol', 0.45)})
    scenes.append({'id': sc['id'], 'start': round(start, 3), 'dur': round(end - start, 3)})
    t = end

vote = dict(ep['vote'])
vote.update(start=round(t, 3), dur=4.2)
sfx.append({'name': 'sting.wav', 'at': round(t, 3), 'vol': 0.4})
sfx.append({'name': 'pop_hi.wav', 'at': round(t + 0.3, 3), 'vol': 0.5})
sfx.append({'name': 'pop.wav', 'at': round(t + 0.5, 3), 'vol': 0.5})

tl = {
    'slug': slug, 'series': ep['series'], 'part': ep.get('part', 1), 'title': ep['title'],
    'accent': ep.get('accent', '#ffd25e'), 'handle': ep.get('handle', ''),
    'total': round(t + vote['dur'], 3), 'scenes': scenes, 'lines': lines, 'sfx': sfx, 'vote': vote,
}
music = os.path.join(studio, 'public', 'music', ep['music']) if ep.get('music') else None
if music and os.path.exists(music):
    tl['music'] = {'file': f"music/{ep['music']}", 'vol': ep.get('music_vol', 0.12)}
json.dump(tl, open(os.path.join(out, 'timeline.json'), 'w'), indent=1)
msg = f'{slug}: {len(scenes)} scenes, {len(lines)} lines, {tl["total"]:.1f}s'
if use_cartesia:
    msg += f', {paid_chars} new Cartesia chars (~credits)'
print(msg)
