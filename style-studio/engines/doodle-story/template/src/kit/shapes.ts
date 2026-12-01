// Ready-made hand-drawn path generators for <Sketch>. All return SVG path strings (or arrays of them).
import {random} from 'remotion';
import type {Stroke} from './sketch';

const r2 = (n: number) => Math.round(n * 10) / 10;
const jit = (seed: string, i: number, amt: number) => (random(`${seed}-${i}`) - 0.5) * 2 * amt;

/** Wobbly closed circle/ellipse, slightly overshooting its start like a real pen. */
export const circle = (cx: number, cy: number, r: number, ry = r, seed = 'c'): string => {
  const pts: string[] = [];
  const n = 28;
  for (let i = 0; i <= n + 2; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const k = 1 + jit(seed, i, 0.025);
    pts.push(`${r2(cx + Math.cos(a) * r * k)} ${r2(cy + Math.sin(a) * ry * k)}`);
  }
  return 'M' + pts.join(' L');
};

/** Slightly wobbly straight line. */
export const line = (x1: number, y1: number, x2: number, y2: number, seed = 'l'): string => {
  const mx = (x1 + x2) / 2 + jit(seed, 1, 6), my = (y1 + y2) / 2 + jit(seed, 2, 6);
  return `M${x1} ${y1} Q${r2(mx)} ${r2(my)} ${x2} ${y2}`;
};

export const rect = (x: number, y: number, w: number, h: number, seed = 'r'): string =>
  `M${x} ${y} L${r2(x + w + jit(seed, 1, 4))} ${r2(y + jit(seed, 2, 4))} L${r2(x + w)} ${r2(y + h)} L${r2(x + jit(seed, 3, 4))} ${r2(y + h + jit(seed, 4, 3))} Z`;

/** Arrow: curved shaft + two head strokes. Returns [shaft, head]. */
export const arrow = (x1: number, y1: number, x2: number, y2: number, bend = 0.15): string[] => {
  const dx = x2 - x1, dy = y2 - y1;
  const cx = (x1 + x2) / 2 - dy * bend, cy = (y1 + y2) / 2 + dx * bend;
  const a = Math.atan2(y2 - cy, x2 - cx), h = 34;
  const p = (ang: number) => `${r2(x2 - Math.cos(ang) * h)} ${r2(y2 - Math.sin(ang) * h)}`;
  return [`M${x1} ${y1} Q${r2(cx)} ${r2(cy)} ${x2} ${y2}`, `M${p(a - 0.5)} L${x2} ${y2} L${p(a + 0.5)}`];
};

export const underline = (x: number, y: number, w: number): string =>
  `M${x} ${y} Q${x + w * 0.5} ${y + 10} ${x + w} ${y - 4} M${x + w * 0.1} ${y + 18} Q${x + w * 0.55} ${y + 26} ${x + w * 0.92} ${y + 14}`;

/** Row of scribbled waves (the sea). */
export const waves = (x: number, y: number, w: number, n = 6, h = 22): string => {
  const step = w / n;
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) d += ` q${step / 2} ${-h * 1.6} ${step} 0`;
  return d;
};

export const star = (cx: number, cy: number, r: number): string => {
  const pts: string[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    pts.push(`${r2(cx + Math.cos(a) * rr)} ${r2(cy + Math.sin(a) * rr)}`);
  }
  return 'M' + pts.join(' L');
};

export const cross = (cx: number, cy: number, r: number): string[] => [line(cx - r, cy - r, cx + r, cy + r, 'x1'), line(cx + r, cy - r, cx - r, cy + r, 'x2')];
export const check = (cx: number, cy: number, r: number): string => `M${cx - r} ${cy} L${cx - r * 0.3} ${cy + r * 0.7} L${cx + r} ${cy - r * 0.8}`;

/** Coin with a symbol drawn inside (₹, $, €...). Returns [rim, inner rim]; draw the symbol with a text stroke. */
export const coin = (cx: number, cy: number, r: number): string[] => [circle(cx, cy, r, r, 'coin'), circle(cx, cy, r * 0.78, r * 0.78, 'coin2')];

/** Simple sail-less boat (hull + planks + mast). */
export const boat = (cx: number, cy: number, w = 520): string[] => {
  const h = w * 0.22, l = cx - w / 2, r = cx + w / 2;
  return [
    `M${l} ${cy - h} Q${cx} ${cy + h * 0.6} ${r} ${cy - h * 1.1} L${r - w * 0.08} ${cy - h * 0.6} Q${cx} ${cy + h * 0.25} ${l + w * 0.06} ${cy - h * 0.6} Z`,
    `M${l + w * 0.06} ${cy - h * 0.6} Q${cx} ${cy - h * 0.05} ${r - w * 0.08} ${cy - h * 0.62}`,
    `M${l + w * 0.1} ${cy - h * 0.3} Q${cx} ${cy + h * 0.2} ${r - w * 0.12} ${cy - h * 0.3}`,
    `M${cx} ${cy - h * 0.25} L${cx + 4} ${cy - h * 3.6}`,
  ];
};

export const sail = (cx: number, top: number, h: number, w: number): string => `M${cx + 6} ${top} Q${cx + w} ${top + h * 0.45} ${cx + 8} ${top + h} Z`;

export const house = (cx: number, base: number, w = 260): string[] => {
  const h = w * 0.7, l = cx - w / 2;
  return [rect(l, base - h, w, h, 'h'), `M${l - 20} ${base - h} L${cx} ${base - h - w * 0.5} L${l + w + 20} ${base - h}`, rect(cx - w * 0.12, base - h * 0.55, w * 0.24, h * 0.55, 'door')];
};

export const sun = (cx: number, cy: number, r: number): string[] => {
  const rays: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    rays.push(`M${r2(cx + Math.cos(a) * r * 1.3)} ${r2(cy + Math.sin(a) * r * 1.3)} L${r2(cx + Math.cos(a) * r * 1.7)} ${r2(cy + Math.sin(a) * r * 1.7)}`);
  }
  return [circle(cx, cy, r, r, 'sun'), rays.join(' ')];
};

export const cloud = (cx: number, cy: number, w = 240): string => {
  const h = w * 0.28;
  return `M${cx - w / 2} ${cy} q${-h * 0.2} ${-h} ${h} ${-h} q${h * 0.3} ${-h * 1.2} ${h * 1.6} ${-h * 0.5} q${h * 1.1} ${-h * 0.7} ${h * 1.4} ${h * 0.5} q${h * 0.9} ${h * 0.1} ${h * 0.4} ${h} Z`;
};

/** Chart axes + a line going up (or down). Returns [axes, trend]. */
export const chart = (x: number, y: number, w: number, h: number, up = true): string[] => {
  const pts = [0, 0.15, 0.3, 0.45, 0.6, 0.78, 1].map((k, i) => {
    const v = up ? k : 1 - k;
    return `${r2(x + 30 + k * (w - 50))} ${r2(y + h - 30 - v * (h - 60) + (i % 2 ? 26 : -10))}`;
  });
  return [`M${x} ${y} L${x} ${y + h} L${x + w} ${y + h}`, 'M' + pts.join(' L')];
};

/** Bar chart from values 0..1. Returns [axes, ...bars]. */
export const bars = (x: number, y: number, w: number, h: number, values: number[]): string[] => {
  const bw = (w - 40) / values.length;
  return [`M${x} ${y} L${x} ${y + h} L${x + w} ${y + h}`, ...values.map((v, i) => rect(x + 25 + i * bw, y + h - v * (h - 20), bw * 0.65, v * (h - 20), 'b' + i))];
};

/** Turn a list of paths into Strokes drawn one after another, starting at `at`, `gap` s apart. */
export const seq = (ds: string[], at: number, opts: Partial<Stroke> & {gap?: number} = {}): Stroke[] => {
  const {gap = 0.15, ...rest} = opts;
  let cur = at;
  return ds.map((d) => {
    const s: Stroke = {d, at: cur, ...rest};
    cur += (rest.dur ?? 0.55) + gap;
    return s;
  });
};
