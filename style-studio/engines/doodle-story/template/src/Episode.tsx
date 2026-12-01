// doodle-story episode player: scenes on paper + narrator + marker captions at the top + hand-drawn "part 2" end card.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {REGISTRY} from './episodes/registry';
import {Table, INK, SceneProps, Grain} from './kit/paper';
import {Sketch} from './kit/sketch';
import {underline} from './kit/shapes';
import {MARKER} from './kit/fonts';

export type Timeline = {
  slug: string; series: string; intro?: boolean; part: number; title: string; accent: string; handle: string; total: number;
  scenes: {id: string; start: number; dur: number}[];
  lines: {text: string; start: number; end: number; file: string}[];
  sfx: {name: string; at: number; vol: number}[];
  end: {start: number; dur: number; next: string; final?: boolean; vote?: {q: string; a: string; b: string}};
  music?: {file: string; vol: number};
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const shadow = '0 6px 0 rgba(0,0,0,0.55), 0 0 22px rgba(0,0,0,0.55)';

/** Big white marker caption at the top; words appear as they are spoken; *starred* words in the accent colour. */
const Caption: React.FC<{text: string; age: number; len: number; accent: string}> = ({text, age, len, accent}) => {
  const {fps} = useVideoConfig();
  const words = text.split(/\s+/);
  const shown = Math.min(words.length, Math.floor((age / Math.max(len, 0.3)) * words.length * 1.15) + 1);
  const size = words.length <= 4 ? 104 : words.length <= 8 ? 86 : 72;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 130, height: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
      <div style={{fontFamily: MARKER, fontSize: size, lineHeight: 1.12, color: '#fff', textShadow: shadow, textTransform: 'uppercase'}}>
        {words.map((w, i) => {
          const hot = /^\*.*\*[.,!?]*$/.test(w);
          const clean = w.replace(/\*/g, '');
          const k = i < shown ? spring({frame: Math.round((age - (i / words.length) * len / 1.15) * fps), fps, config: {damping: 12, stiffness: 200}}) : 0;
          return (
            <span key={i} style={{display: 'inline-block', marginRight: '0.28em', opacity: i < shown ? 1 : 0, color: hot ? accent : '#fff',
              transform: `scale(${0.6 + 0.4 * k}) rotate(${hot ? -3 : 0}deg)`}}>{clean}</span>
          );
        })}
      </div>
    </div>
  );
};

/** Title for the first ~2 s, then a small "PART N" tape label for the rest of the episode. */
const Intro: React.FC<{series: string; title: string; part: number; t: number; accent: string; final?: boolean}> = ({series, title, part, t, accent, final}) => {
  const {fps} = useVideoConfig();
  const a = spring({frame: Math.round(t * fps), fps, config: {damping: 12}});
  const out = interpolate(t, [1.6, 1.95], [1, 0], clamp);
  return (
    <>
      {t < 2 && (
        <div style={{position: 'absolute', left: 40, right: 40, top: 170, textAlign: 'center', opacity: out, transform: `scale(${0.7 + 0.3 * a})`}}>
          <div style={{fontFamily: MARKER, fontSize: 48, color: accent, textShadow: shadow, letterSpacing: 2}}>{series.toUpperCase()}{final ? '' : ` · PART ${part}`}</div>
          <div style={{fontFamily: MARKER, fontSize: 96, color: '#fff', lineHeight: 1.05, textShadow: shadow, marginTop: 12}}>{title}</div>
        </div>
      )}
      {!final && <div style={{position: 'absolute', left: 36, top: 52, transform: 'rotate(-4deg)', background: 'rgba(240,226,190,0.92)', padding: '6px 22px',
        fontFamily: MARKER, fontSize: 30, color: INK, boxShadow: '0 4px 10px rgba(0,0,0,0.35)', opacity: interpolate(t, [1.8, 2.2], [0, 1], clamp)}}>
        PART {part}
      </div>}
    </>
  );
};

/** End card: the hand writes "Part 2?" and the A/B choice on the paper. */
const EndCard: React.FC<{end: Timeline['end']; part: number; accent: string; handle: string}> = ({end, part, accent, handle}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const v = end.vote;
  const items = end.final ? [
    {text: 'THE END', x: 540, y: 900, size: 160, anchor: 'middle' as const, at: 0.2, dur: 1.0},
    {d: underline(300, 950, 480), at: 1.3, dur: 0.45, color: accent, w: 10},
    {text: end.next, x: 540, y: 1150, size: 62, font: 'hand' as const, anchor: 'middle' as const, at: 1.9, dur: 1.1},
  ] : [
    {text: `PART ${part + 1}?`, x: 540, y: 820, size: 150, anchor: 'middle' as const, at: 0.2, dur: 0.9},
    {d: underline(330, 860, 420), at: 1.15, dur: 0.45, color: accent, w: 9},
    ...(v ? [
      {text: v.q, x: 540, y: 1010, size: 60, font: 'hand' as const, anchor: 'middle' as const, at: 1.6, dur: 0.8},
      {text: `A: ${v.a}`, x: 130, y: 1170, size: 70, font: 'hand' as const, at: 2.45, dur: 0.75, color: '#b8431f'},
      {text: `B: ${v.b}`, x: 130, y: 1300, size: 70, font: 'hand' as const, at: 3.25, dur: 0.75, color: '#1f5f8b'},
    ] : [{text: end.next, x: 540, y: 1100, size: 64, font: 'hand' as const, anchor: 'middle' as const, at: 1.6, dur: 1.1}]),
  ];
  return (
    <AbsoluteFill>
      <Table t={t} dur={end.dur} line={null} zoom={[1.02, 1.08]} rot={1}>
        <Sketch t={t} items={items} />
      </Table>
      <div style={{position: 'absolute', left: 40, right: 40, top: 190, textAlign: 'center', fontFamily: MARKER, fontSize: 82, color: '#fff', textShadow: shadow,
        opacity: interpolate(t, [0.1, 0.5], [0, 1], clamp)}}>
        {end.final ? 'SHARE THIS WITH A FRIEND' : v ? <>COMMENT <span style={{color: accent}}>A</span> OR <span style={{color: accent}}>B</span></> : 'TO BE CONTINUED…'}
      </div>
      {handle && <div style={{position: 'absolute', left: 40, right: 40, top: 1700, textAlign: 'center', fontFamily: MARKER, fontSize: 52, color: '#fff', textShadow: shadow,
        opacity: interpolate(t, [2, 2.5], [0, 1], clamp)}}>FOLLOW {handle.toUpperCase()} {end.final ? 'FOR MORE' : `FOR PART ${part + 1}`}</div>}
    </AbsoluteFill>
  );
};

const SceneHost: React.FC<{Comp: React.FC<SceneProps>; dur: number; line: string | null}> = ({Comp, dur, line}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <Comp t={f / fps} dur={dur} line={line} />;
};

export const Episode: React.FC<{slug: string; tl: Timeline | null}> = ({tl}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!tl) return <AbsoluteFill style={{background: '#1b120b'}} />;
  const t = f / fps;
  const comps = REGISTRY[tl.slug] ?? {};
  const inEnd = t >= tl.end.start;
  const ln = tl.lines.find((l) => t >= l.start && t < l.end + 0.35) ?? null;
  return (
    <AbsoluteFill style={{background: '#1b120b', overflow: tl.end.dur === 0 ? 'visible' : 'hidden'}}>
      {tl.scenes.map((s) => {
        const Comp = comps[s.id];
        return Comp ? (
          <Sequence key={s.id} from={Math.round(s.start * fps)} durationInFrames={Math.max(1, Math.round(s.dur * fps))}>
            <SceneHost Comp={Comp} dur={s.dur} line={ln?.text ?? null} />
          </Sequence>
        ) : null;
      })}
      {tl.end.dur > 0 && <Sequence from={Math.round(tl.end.start * fps)}>
        <EndCard end={tl.end} part={tl.part} accent={tl.accent} handle={tl.handle} />
      </Sequence>}
      {!inEnd && tl.lines.length + (tl.intro !== false ? 1 : 0) > 0 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0.45), transparent 32%)'}} />
          {tl.intro !== false && <Intro series={tl.series} title={tl.title} part={tl.part} t={t} accent={tl.accent} final={!!tl.end.final} />}
          {ln && (t >= 1.9 || tl.intro === false) && <Caption text={ln.text} age={t - ln.start} len={ln.end - ln.start} accent={tl.accent} />}
        </>
      )}
      <Grain t={t} />
      {tl.music && <Audio src={staticFile(tl.music.file)} volume={tl.music.vol} />}
      {tl.lines.filter((l) => l.file).map((l, i) => (
        <Sequence key={'l' + i} from={Math.round(l.start * fps)} layout="none"><Audio src={staticFile(l.file)} /></Sequence>
      ))}
      {tl.sfx.map((s, i) => (
        <Sequence key={'s' + i} from={Math.round(s.at * fps)} layout="none"><Audio src={staticFile('sfx/' + s.name)} volume={s.vol} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
