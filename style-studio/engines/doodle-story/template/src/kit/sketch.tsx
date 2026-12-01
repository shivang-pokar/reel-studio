// The heart of the look: lines that draw themselves while a real hand (public/hand.png) moves the pencil along them.
import React from 'react';
import {Audio, Easing, Img, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import {getLength, getPointAtLength} from '@remotion/paths';
import {INK, LW} from './paper';
import {MARKER, HANDWRITING} from './fonts';

/** One thing the hand draws. Either a path `d` or a `text`. Times are seconds from scene start. */
export type Stroke = {
  d?: string;
  text?: string; x?: number; y?: number; size?: number; font?: 'marker' | 'hand'; anchor?: 'start' | 'middle';
  at: number;
  dur?: number;          // drawing time (default: from length, ~900 px/s)
  color?: string;        // line colour (default INK)
  w?: number;            // line width (default LW)
  fill?: string;         // colour filled in (pencil-crayon look) after the outline is done
  hand?: boolean;        // false = draws itself without the hand (default true)
};

// Hand photo: 1250x840 cut-out, pencil tip at (1233, 810).
const HAND_W = 1250, HAND_H = 840, TIP_X = 1233, TIP_Y = 810;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Prepared = Stroke & {len: number; dur: number; end: number; tw: number};

const prep = (s: Stroke): Prepared => {
  if (s.text) {
    const size = s.size ?? 90;
    const tw = s.text.length * size * (s.font === 'hand' ? 0.42 : 0.6);
    const dur = s.dur ?? Math.max(0.5, s.text.length * 0.09);
    return {...s, len: 0, tw, dur, end: s.at + dur};
  }
  const len = s.d ? getLength(s.d) : 0;
  const dur = s.dur ?? Math.min(2.2, Math.max(0.35, len / 900));
  return {...s, len, tw: 0, dur, end: s.at + dur};
};

const startX = (s: Prepared) => (s.anchor === 'middle' ? (s.x ?? 0) - s.tw / 2 : (s.x ?? 0));

/** Where the pencil tip is on stroke s at progress p (local coords). */
const tipAt = (s: Prepared, p: number): [number, number] => {
  if (s.text) return [startX(s) + s.tw * p, (s.y ?? 0) + Math.sin(p * 40) * (s.size ?? 90) * 0.12];
  const L = Math.max(0, Math.min(s.len - 0.01, s.len * p));
  let pt: {x: number; y: number} | null = null;
  try { pt = getPointAtLength(s.d!, L); } catch { pt = null; }
  if (!pt) { try { pt = getPointAtLength(s.d!, 0); } catch { pt = null; } }
  return pt ? [pt.x, pt.y] : [s.x ?? 540, s.y ?? 1150];
};

/** Wobbly hand-drawn line filter: re-seeded 8x per second so lines "boil" like stop-motion. */
const Boil: React.FC<{id: string; t: number; amount?: number}> = ({id, t, amount = 2}) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={2} seed={Math.floor(t * 8) % 9} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={amount} xChannelSelector="R" yChannelSelector="G" result="d" />
    {/* graphite / coloured-pencil grain: knock tiny holes in the stroke */}
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={1} seed={3} result="g" />
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 0.15" result="ga" />
    <feComposite in="d" in2="ga" operator="in" />
  </filter>
);

let uid = 0;

/** Which side the arm comes from. 'right' (default) mirrors the photo so the hand enters from the right like most drawing reels. */
export const HAND_SIDE: {side: 'left' | 'right'} = {side: 'right'};
const offDir = () => (HAND_SIDE.side === 'right' ? 1 : -1);
export const handOff = (p: [number, number]): [number, number] => [p[0] + offDir() * 1150, p[1] + 420];

/** The real hand holding the pencil, tip placed at frame point (x, y). */
export const Hand: React.FC<{x: number; y: number; t: number; s?: number; lift?: number; opacity?: number}> = ({x, y, t, s = 0.95, lift = 0, opacity = 1}) => {
  const wob = Math.sin(t * 19) * 0.7;
  const sc = s * (1 + lift * 0.05);
  const m = HAND_SIDE.side === 'right';
  const sx = (m ? -1 : 1) * (24 + lift * 20);
  return (
    <Img src={staticFile('hand.png')} style={{
      position: 'absolute', left: x - TIP_X * sc, top: y - TIP_Y * sc - lift * 18, width: HAND_W * sc, height: HAND_H * sc, opacity,
      transformOrigin: `${TIP_X * sc}px ${TIP_Y * sc}px`, transform: `${m ? 'scaleX(-1) ' : ''}rotate(${wob}deg)`,
      filter: `drop-shadow(${sx}px ${34 + lift * 26}px ${18 + lift * 10}px rgba(20,10,0,0.42)) sepia(0.12) saturate(1.08) brightness(1.03)`,
      pointerEvents: 'none',
    }} />
  );
};

/**
 * Draws `items` in order (by their `at` times) with the hand following the pencil tip.
 * `x, y, s` move/scale the whole drawing (the hand follows). Coordinates inside items are in a 1080x1920 frame.
 */
export const Sketch: React.FC<{t: number; items: Stroke[]; x?: number; y?: number; s?: number; hand?: boolean; sound?: boolean; boil?: number; handScale?: number}> = ({
  t, items, x = 0, y = 0, s = 1, hand = true, sound = true, boil = 2, handScale, draw = true, cut = false,
}) => {
  const {fps} = useVideoConfig();
  const [id] = React.useState(() => `boil${++uid}`);
  const its = items.map(prep);
  const map = ([px, py]: [number, number]): [number, number] => [x + px * s, y + py * s];

  // ---- where is the hand? ----
  const path = its.filter((i) => i.hand !== false && t >= 0).sort((a, b) => a.at - b.at);
  let hp: [number, number] | null = null, lift = 0;
  if (hand && path.length) {
    const first = path[0], last = path[path.length - 1];
    const off = handOff;
    const p0 = map(tipAt(first, 0));
    const pe = map(tipAt(last, 1));
    if (t < first.at - 0.5 || t > last.end + 0.7) hp = null;
    else if (t < first.at) {
      const k = interpolate(t, [first.at - 0.5, first.at], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      const o = off(p0); hp = [o[0] + (p0[0] - o[0]) * k, o[1] + (p0[1] - o[1]) * k]; lift = 1 - k;
    } else if (t > last.end) {
      const k = interpolate(t, [last.end, last.end + 0.7], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
      const o = off(pe); hp = [pe[0] + (o[0] - pe[0]) * k, pe[1] + (o[1] - pe[1]) * k]; lift = k;
    } else {
      for (let i = 0; i < path.length; i++) {
        const c = path[i];
        if (t >= c.at && t <= c.end) { hp = map(tipAt(c, (t - c.at) / c.dur)); break; }
        const n = path[i + 1];
        if (n && t > c.end && t < n.at) {
          const a = map(tipAt(c, 1)), b = map(tipAt(n, 0));
          const gap = n.at - c.end;
          if (gap > 1.6) { // put the pencil down for a moment: retreat and come back
            const mid = c.end + gap / 2;
            const k = t < mid ? interpolate(t, [c.end, c.end + 0.6], [0, 1], clamp) : interpolate(t, [n.at - 0.6, n.at], [1, 0], clamp);
            const base = t < mid ? a : b; const o = off(base);
            hp = [base[0] + (o[0] - base[0]) * k, base[1] + (o[1] - base[1]) * k]; lift = k;
          } else {
            const k = interpolate(t, [c.end, n.at], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
            hp = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; lift = Math.sin(k * Math.PI);
          }
          break;
        }
      }
    }
  }

  return (
    <>
      {draw && <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: cut ? `url(#${id}cut)` : undefined}}>
        <defs>
          <Boil id={id} t={t} amount={boil} />
          {cut && (
            <filter id={`${id}cut`} x="-10%" y="-10%" width="120%" height="120%">
              <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="fat" />
              <feFlood floodColor="#f2e8d5" /><feComposite in2="fat" operator="in" result="edge" />
              <feOffset in="fat" dx={3} dy={5} result="fo" /><feFlood floodColor="#8f7050" /><feComposite in2="fo" operator="in" result="thick" />
              <feGaussianBlur in="fat" stdDeviation={10} result="b" /><feOffset in="b" dx={18} dy={14} result="o" />
              <feFlood floodColor="rgba(25,12,0,0.45)" /><feComposite in2="o" operator="in" result="sh" />
              <feMerge><feMergeNode in="sh" /><feMergeNode in="thick" /><feMergeNode in="edge" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          )}
          {its.filter((i) => i.text).map((i, k) => (
            <clipPath key={k} id={`${id}c${k}`}>
              <rect x={startX(i) - 20} y={(i.y ?? 0) - (i.size ?? 90) * 1.2} height={(i.size ?? 90) * 1.7}
                width={20 + i.tw * interpolate(t, [i.at, i.end], [0, 1], clamp) + 10} />
            </clipPath>
          ))}
        </defs>
        <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round">
          {/* colour fills first, under the outlines */}
          {its.filter((i) => i.d && i.fill).map((i, k) => (
            <path key={'f' + k} d={i.d} fill={i.fill} stroke="none" opacity={interpolate(t, [i.end, i.end + 0.35], [0, 0.95], clamp)} />
          ))}
          {its.filter((i) => i.d).map((i, k) => {
            const p = interpolate(t, [i.at, i.end], [0, 1], clamp);
            if (p <= 0) return null;
            return <path key={'s' + k} d={i.d} fill="none" stroke={i.color ?? INK} strokeWidth={i.w ?? LW} strokeDasharray={i.len} strokeDashoffset={i.len * (1 - p)} />;
          })}
          {its.map((i, k) => (i.text && t >= i.at ? (
            <text key={'t' + k} x={startX(i)} y={i.y} fontSize={i.size ?? 90} fontFamily={i.font === 'hand' ? HANDWRITING : MARKER}
              fill={i.color ?? INK} clipPath={`url(#${id}c${its.filter((j) => j.text).indexOf(i)})`}>{i.text}</text>
          ) : null))}
        </g>
      </svg>}
      {hp && <Hand x={hp[0]} y={hp[1]} t={t} lift={lift} s={handScale} />}
      {sound && its.filter((i) => i.hand !== false).map((i, k) => (
        <Sequence key={'a' + k} from={Math.round(i.at * fps)} durationInFrames={Math.max(1, Math.round(i.dur * fps))} layout="none">
          <Audio src={staticFile('sfx/pencil.wav')} loop volume={0.32} />
        </Sequence>
      ))}
    </>
  );
};

/** Hand that just points/taps at a spot (no drawing) between `from` and `to` seconds. */
export const Point: React.FC<{t: number; x: number; y: number; from: number; to: number; taps?: number}> = ({t, x, y, from, to, taps = 0}) => {
  if (t < from - 0.5 || t > to + 0.6) return null;
  const k = t < from ? interpolate(t, [from - 0.5, from], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)})
    : t > to ? interpolate(t, [to, to + 0.6], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)}) : 1;
  const tap = taps && t >= from && t <= to ? Math.max(0, Math.sin((t - from) * Math.PI * 2 * taps / Math.max(0.3, to - from))) : 0;
  return <Hand x={x + offDir() * 1150 * (1 - k)} y={y + 420 * (1 - k) - tap * 14} t={t} lift={1 - k + tap * 0.5} />;
};
