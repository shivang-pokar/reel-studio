#!/usr/bin/env python3
"""Voice the narrator and lay out the episode timeline.

usage: voice.py <studio> <slug> [--silent] [--cartesia]

Reads   <studio>/src/episodes/<slug>/episode.json
Writes  <studio>/public/episodes/<slug>/L##_<hash>.mp3  (one per line, cached by text+voice)
        <studio>/public/episodes/<slug>/timeline.json

Narrator: free macOS `say` voice by default (narrator.voice / rate / pitch);
--cartesia uses narrator.cartesia voice id + CARTESIA_API_KEY; --silent estimates timing from word count.
*Starred* words are shown in the accent colour in captions; stars are removed before speaking.
"""
import hashlib, json, os, shutil, subprocess, sys, tempfile, urllib.request

studio, slug = sys.argv[1], sys.argv[2]
silent = '--silent' in sys.argv
use_cartesia = '--cartesia' in sys.argv
ep = json.load(open(os.path.join(studio, 'src', 'episodes', slug, 'episode.json')))
out = os.path.join(studio, 'public', 'episodes', slug)
os.makedirs(out, exist_ok=True)

FFMPEG, FFPROBE = shutil.which('ffmpeg'), shutil.which('ffprobe')
if not silent and not (FFMPEG and FFPROBE):
    sys.exit('ffmpeg/ffprobe not found on PATH')
KEY = os.environ.get('CARTESIA_API_KEY')
if not silent and not use_cartesia and not shutil.which('say'):
    sys.exit('Free voices need the macOS `say` command. Use --cartesia (with CARTESIA_API_KEY) or --silent.')
if use_cartesia and not KEY:
    sys.exit('CARTESIA_API_KEY is not set (export it, or drop --cartesia to use the free Mac voice)')

nar = ep.get('narrator', {'voice': 'Rishi'})


def duration(path):
    r = subprocess.run([FFPROBE, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip())


def say_tts(text, path):
    pitch = float(nar.get('pitch', 1.0))
    with tempfile.TemporaryDirectory() as td:
        aiff = os.path.join(td, 'x.aiff')
        subprocess.run(['say', '-v', nar.get('voice', 'Rishi'), '-r', str(nar.get('rate', 175)), '-o', aiff, text], check=True)
        af = f'asetrate=44100*{pitch},aresample=44100,atempo={1 / pitch:.4f},' if abs(pitch - 1) > 0.01 else ''
        af += 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-15:TP=-1.5'
        subprocess.run([FFMPEG, '-loglevel', 'error', '-y', '-i', aiff, '-af', af, '-ar', '44100', '-b:a', '160k', path], check=True)


def cartesia_tts(text, path):
    body = {'model_id': nar.get('cartesia_model', 'sonic-3.6'), 'transcript': text, 'language': nar.get('lang', 'en'),
            'voice': {'mode': 'id', 'id': nar['cartesia']},
            'output_format': {'container': 'mp3', 'sample_rate': 44100, 'bit_rate': 128000}}
    if nar.get('speed'):
        body['generation_config'] = {'speed': nar['speed']}
    req = urllib.request.Request('https://api.cartesia.ai/tts/bytes', data=json.dumps(body).encode(), method='POST', headers={
        'Authorization': f'Bearer {KEY}', 'Cartesia-Version': '2026-08-14', 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        open(path, 'wb').write(r.read())


t, n, paid = 0.0, 0, 0
scenes, lines, sfx = [], [], []
for si, sc in enumerate(ep['scenes']):
    start = t
    cur = start + (2.0 if si == 0 and ep.get('intro', True) else 0.25)  # scene 1 leaves room for the title
    for raw in sc.get('say', []):
        n += 1
        text = raw.strip()
        spoken = text.replace('*', '')
        rel = ''
        if silent:
            d = max(1.0, len(spoken.split()) / 2.7)
        else:
            engine = 'cartesia' if use_cartesia and nar.get('cartesia') else 'say'
            key = json.dumps([engine, spoken, nar.get('voice'), nar.get('cartesia'), nar.get('pitch'), nar.get('rate'), nar.get('speed')])
            fn = f'L{n:02d}_{hashlib.md5(key.encode()).hexdigest()[:8]}.mp3'
            path = os.path.join(out, fn)
            if not os.path.exists(path):
                if engine == 'cartesia':
                    cartesia_tts(spoken, path); paid += len(spoken)
                else:
                    say_tts(spoken, path)
            d = duration(path)
            rel = f'episodes/{slug}/{fn}'
        lines.append({'text': text, 'start': round(cur, 3), 'end': round(cur + d, 3), 'file': rel})
        cur += d + sc.get('pause', 0.3)
    end = max(start + sc.get('min', 2.5), cur + sc.get('tail', 0.5))
    for fx in sc.get('sfx', []):
        sfx.append({'name': fx['name'], 'at': round(start + fx.get('at', 0), 3), 'vol': fx.get('vol', 0.45)})
    if si > 0:
        sfx.append({'name': 'flip.wav', 'at': round(start, 3), 'vol': 0.35})
    scenes.append({'id': sc['id'], 'start': round(start, 3), 'dur': round(end - start, 3)})
    t = end

end_cfg = ep.get('end', {})
vote = end_cfg.get('vote')
final = bool(end_cfg.get('final'))
end = {'start': round(t, 3), 'dur': 0 if end_cfg.get('none') else 5.0 if vote else 4.0, 'next': end_cfg.get('next', 'Follow for more' if final else 'Part 2 coming soon'), 'final': final}
if vote:
    end['vote'] = vote
if end['dur'] > 0:
    sfx.append({'name': 'flip.wav', 'at': round(t, 3), 'vol': 0.4})
    sfx.append({'name': 'sting.wav', 'at': round(t + 0.15, 3), 'vol': 0.3})

tl = {'slug': slug, 'series': ep['series'], 'part': ep.get('part', 1), 'title': ep['title'],
      'accent': ep.get('accent', '#ffd23f'), 'intro': ep.get('intro', True), 'handle': ep.get('handle', ''),
      'total': round(t + end['dur'], 3), 'scenes': scenes, 'lines': lines, 'sfx': sfx, 'end': end}
music = os.path.join(studio, 'public', 'music', ep['music']) if ep.get('music') else None
if music and os.path.exists(music):
    tl['music'] = {'file': f"music/{ep['music']}", 'vol': ep.get('music_vol', 0.1)}
json.dump(tl, open(os.path.join(out, 'timeline.json'), 'w'), indent=1)
msg = f'{slug}: {len(scenes)} scenes, {len(lines)} lines, {tl["total"]:.1f}s'
print(msg + (f', {paid} new Cartesia chars' if use_cartesia else ''))
