// cartoon-series episode player: scenes + intro card + karaoke captions + "you decide" end card + audio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Baloo2';
import {REGISTRY} from './episodes/registry';

const {fontFamily} = loadFont('normal', {weights: ['600', '800'], subsets: ['latin']});
const INK = '#16131f';

export type Timeline = {
  slug: string;
  series: string;
  part: number;
  title: string;
  accent: string;
  handle: string;
  total: number;
  scenes: {id: string; start: number; dur: number}[];
  lines: {who: string; name: string; color: string; text: string; start: number; end: number; file: string}[];
  sfx: {name: string; at: number; vol: number}[];
  vote: {q: string; a: string; b: string; start: number; dur: number};
  music?: {file: string; vol: number};
};

const outline = (px: number) => ({WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const});

/** Karaoke caption: whole line visible, the word being spoken pops in the accent colour. */
const Caption: React.FC<{text: string; name: string; color: string; age: number; len: number; accent: string; fps: number}> = ({text, name, color, age, len, accent, fps}) => {
  const words = text.split(' ');
  const per = len / words.length;
  const cur = Math.min(words.length - 1, Math.floor(age / per));
  const pop = spring({frame: Math.round(age * fps), fps, config: {damping: 14, stiffness: 180}});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1560, textAlign: 'center', transform: `translateY(${(1 - pop) * 40}px)`, opacity: pop}}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, background: '#fff', border: `5px solid ${INK}`, borderRadius: 16, padding: '2px 22px 0', marginBottom: 10, transform: 'rotate(-2deg)'}}>
        <span style={{width: 22, height: 22, borderRadius: 99, background: color, border: `4px solid ${INK}`}} />
        <span style={{fontFamily, fontWeight: 800, fontSize: 36, color: INK}}>{name}</span>
      </div>
      <div style={{fontFamily, fontWeight: 800, fontSize: 76, lineHeight: 1.08, color: '#fff', ...outline(15), textShadow: '0 7px 0 rgba(0,0,0,0.35)'}}>
        {words.map((w, i) => (
          <span key={i} style={{color: i === cur ? accent : '#fff', display: 'inline-block', transform: i === cur ? 'scale(1.08)' : 'none', marginRight: 18}}>{w}</span>
        ))}
      </div>
    </div>
  );
};

const IntroCard: React.FC<{series: string; part: number; title: string; f: number; fps: number; accent: string}> = ({series, part, title, f, fps, accent}) => {
  const a = spring({frame: f, fps, config: {damping: 11}});
  const b = spring({frame: f - 6, fps, config: {damping: 12}});
  const out = interpolate(f, [fps * 1.9, fps * 2.3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', transform: `scale(${a}) rotate(-4deg)`, background: INK, color: accent, fontFamily, fontWeight: 800, fontSize: 48, padding: '6px 30px 0', borderRadius: 999, border: `6px solid ${accent}`}}>EPISODE {part}</div>
      <div style={{transform: `scale(${0.5 + 0.5 * b})`, fontFamily, fontWeight: 800, fontSize: 108, color: accent, ...outline(18), lineHeight: 0.95, marginTop: 16, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>{series}</div>
      <div style={{transform: `translateY(${(1 - b) * 60}px)`, fontFamily, fontWeight: 800, fontSize: 54, color: '#fff', ...outline(11), marginTop: 10}}>“{title}”</div>
    </div>
  );
};

const VoteCard: React.FC<{q: string; a: string; b: string; f: number; fps: number; accent: string; handle: string; part: number}> = ({q, a, b, f, fps, accent, handle, part}) => {
  const s = spring({frame: f, fps, config: {damping: 13}});
  const opt = (label: string, txt: string, i: number) => {
    const s2 = spring({frame: f - 8 - i * 6, fps, config: {damping: 12}});
    const wob = Math.sin((f / fps) * 4 + i * 2) * 1.5;
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 24, background: i ? '#fff' : accent, border: `7px solid ${INK}`, borderRadius: 34, padding: '20px 30px', marginTop: 26, boxShadow: `0 12px 0 ${INK}`, transform: `translateY(${(1 - s2) * 400}px) rotate(${wob}deg)`}}>
        <div style={{minWidth: 96, height: 96, borderRadius: 999, background: INK, display: 'grid', placeItems: 'center', fontFamily, fontWeight: 800, fontSize: 62, color: i ? '#fff' : accent}}>{label}</div>
        <div style={{fontFamily, fontWeight: 800, fontSize: 54, color: INK, lineHeight: 1.02}}>{txt}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: 'rgba(14,10,26,0.62)', justifyContent: 'center', padding: 70}}>
      <div style={{transform: `scale(${0.75 + 0.25 * s})`, opacity: s}}>
        <div style={{textAlign: 'center'}}>
          <span style={{display: 'inline-block', fontFamily, fontWeight: 800, fontSize: 42, background: '#fff', color: INK, border: `5px solid ${INK}`, borderRadius: 999, padding: '4px 28px 0'}}>YOU DECIDE EPISODE {part + 1}</span>
        </div>
        <div style={{fontFamily, fontWeight: 800, fontSize: 86, color: '#fff', ...outline(15), textAlign: 'center', lineHeight: 1.02, marginTop: 18}}>{q}</div>
        {opt('A', a, 0)}
        {opt('B', b, 1)}
        <div style={{fontFamily, fontWeight: 800, fontSize: 50, color: accent, ...outline(10), textAlign: 'center', marginTop: 44}}>Comment A or B</div>
        {handle && <div style={{fontFamily, fontWeight: 600, fontSize: 40, color: '#fff', ...outline(8), textAlign: 'center', marginTop: 6}}>Follow {handle} for the next part</div>}
      </div>
    </AbsoluteFill>
  );
};

export const Episode: React.FC<{slug: string; tl: Timeline | null}> = ({tl}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!tl) return <AbsoluteFill style={{background: INK}} />;
  const t = f / fps;
  const comps = REGISTRY[tl.slug] ?? {};
  const inVote = t >= tl.vote.start;
  let idx = tl.scenes.findIndex((s) => t >= s.start && t < s.start + s.dur);
  if (idx < 0) idx = tl.scenes.length - 1;
  const sc = tl.scenes[idx];
  const st = inVote ? sc.dur : t - sc.start;
  const ln = tl.lines.find((l) => t >= l.start && t < l.end + 0.2) ?? null;
  const Comp = comps[sc.id];
  // quick white flash on every cut
  const sinceCut = t - sc.start;
  const flash = idx > 0 && !inVote ? interpolate(sinceCut, [0, 0.12], [0.55, 0], {extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      {Comp ? <Comp t={st} dur={sc.dur} speaking={ln && t < ln.end ? ln.who : null} line={ln?.text ?? null} /> : null}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {/* soft bottom gradient keeps captions readable on any background */}
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, transparent 72%, rgba(0,0,0,0.45))'}} />
      {f < fps * 2.4 && <IntroCard series={tl.series} part={tl.part} title={tl.title} f={f} fps={fps} accent={tl.accent} />}
      {ln && !inVote && <Caption text={ln.text} name={ln.name} color={ln.color} age={t - ln.start} len={ln.end - ln.start} accent={tl.accent} fps={fps} />}
      {inVote && <VoteCard q={tl.vote.q} a={tl.vote.a} b={tl.vote.b} f={f - Math.round(tl.vote.start * fps)} fps={fps} accent={tl.accent} handle={tl.handle} part={tl.part} />}
      {tl.music && <Audio src={staticFile(tl.music.file)} volume={tl.music.vol} />}
      {tl.lines.filter((l) => l.file).map((l, i) => (
        <Sequence key={'l' + i} from={Math.round(l.start * fps)}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      {tl.sfx.map((s, i) => (
        <Sequence key={'s' + i} from={Math.round(s.at * fps)}>
          <Audio src={staticFile('sfx/' + s.name)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
