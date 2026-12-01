// One continuous take, no captions: the hand builds a whole world around the little Viking.
import React from 'react';
import {interpolate, Easing} from 'remotion';
import {SceneProps, Tabletop, Camera, COLORS, INK} from '../../kit/paper';
import {Sketch, Stroke} from '../../kit/sketch';
import {Cutout, Guy, Look} from '../../kit/doodle';
import {waves, circle, sun} from '../../kit/shapes';

const VIKING: Look = {beard: '#e8822f', hat: 'viking', shirt: '#4aa6c9', pants: '#6b7d4f', holding: 'shield'};
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const bump = (t: number, a: number, h: number, d = 0.25) => (t > a && t < a + d ? Math.sin(((t - a) / d) * Math.PI) * h : 0);

// ---- drawings (frame coords) ----
const SEA: Stroke[] = [
  {d: waves(-260, 1520, 1600, 16, 16) + ' L1340 1720 L-260 1720 Z', at: 1.75, dur: 1.35, fill: '#5fb6d9', w: 6},
  {d: waves(120, 1575, 300, 4, 10), at: 3.05, dur: 0.25, color: '#eaf6fb', w: 5},
  {d: waves(640, 1600, 320, 4, 10), at: 3.3, dur: 0.25, color: '#eaf6fb', w: 5},
];
const BOAT: Stroke[] = [
  {d: 'M380 1470 Q640 1500 900 1460 L860 1560 Q640 1600 420 1560 Z', at: 3.6, dur: 0.7, fill: '#9a6a3f'},
  {d: 'M380 1470 Q332 1420 345 1340 Q356 1296 322 1272 Q302 1298 280 1290 Q298 1248 350 1254 Q402 1270 396 1332 Q390 1400 424 1466 Z', at: 4.3, dur: 0.5, fill: '#9a6a3f'},
  {d: 'M332 1268 L334 1272', at: 4.82, dur: 0.1, w: 12},
  {d: 'M900 1462 Q962 1420 946 1360 Q932 1330 906 1350', at: 4.95, dur: 0.3, w: 12, color: '#7a4f2c'},
  {d: 'M404 1506 Q640 1536 884 1496', at: 5.3, dur: 0.25, color: '#5c3a1e', w: 4},
  ...[480, 560, 720, 800].map((x, i): Stroke => ({d: circle(x, 1488, 22, 22, 'sh' + i), at: 5.55 + i * 0.12, dur: 0.12, fill: i % 2 ? COLORS.yellow : COLORS.red, w: 4})),
];
const SAIL: Stroke[] = [
  {d: 'M652 1480 L656 1130', at: 6.3, dur: 0.3, w: 10, color: '#6b4426'},
  {d: 'M545 1165 Q655 1140 765 1165 L760 1395 Q655 1410 550 1395 Z', at: 6.6, dur: 0.6, fill: '#f4ecd8'},
  ...[[572, 612], [652, 692], [732, 760]].map(([a, b], i): Stroke => ({d: `M${a} ${1160 - (i === 1 ? 6 : 0)} L${b} ${1158} L${b - 2} ${1400} L${a + 2} ${1402} Z`, at: 7.25 + i * 0.2, dur: 0.2, fill: COLORS.red, w: 3})),
];
const LAND: Stroke[] = [
  {d: 'M50 1522 L150 1330 L215 1430 L290 1290 L390 1522 Z', at: 8.0, dur: 0.6, fill: '#7d9a6a'},
  {d: 'M128 1374 L150 1330 L172 1372 L160 1364 L150 1380 L140 1366 Z', at: 8.62, dur: 0.15, fill: '#fbf7ef', w: 4},
  {d: 'M262 1346 L290 1290 L318 1346 L304 1336 L290 1352 L276 1338 Z', at: 8.8, dur: 0.15, fill: '#fbf7ef', w: 4},
  ...sun(140, 1110, 46).map((d, i): Stroke => ({d, at: 9.05 + i * 0.3, dur: 0.3, fill: i ? undefined : '#f6a43a', color: i ? '#e8862a' : INK, w: i ? 6 : 5})),
];
const SPIRAL: Stroke = {d: 'M900 1560 a14 14 0 1 1 20 -10 a26 26 0 1 1 -40 -14 a40 40 0 1 1 64 6', at: 9.8, dur: 0.45, color: '#2f8a7c', w: 7};
const GULL: Stroke[] = [
  {d: 'M840 1080 Q862 1052 884 1074 Q906 1052 928 1080', at: 13.0, dur: 0.3, w: 6},
  {d: 'M866 1082 Q884 1100 906 1084 Q890 1074 866 1082 Z', at: 13.32, dur: 0.2, fill: '#fbf7ef', w: 5},
];
// tiny pencil taps beside the Viking (the hand makes them, the Viking flinches)
const TAPS: Stroke[] = [{d: 'M478 1606 l3 2', at: 0.55, dur: 0.12, w: 7}, {d: 'M500 1612 l3 2', at: 0.95, dur: 0.12, w: 7}];

// sea serpent (local coords: 0,0 = water line)
const Serpent: React.FC<{t: number}> = ({t}) => {
  const look = Math.sin(t * 2.2) * 6;
  const neck = 'M60 60 C150 -140 -130 -240 -40 -420';
  return (
    <g>
      <path d="M150 50 Q205 -90 260 50" fill="none" stroke={INK} strokeWidth={84} strokeLinecap="round" />
      <path d="M150 50 Q205 -90 260 50" fill="none" stroke="#3f9e8f" strokeWidth={70} strokeLinecap="round" />
      <path d={neck} fill="none" stroke={INK} strokeWidth={96} strokeLinecap="round" />
      <path d={neck} fill="none" stroke="#3f9e8f" strokeWidth={82} strokeLinecap="round" />
      <path d="M40 40 C120 -130 -110 -230 -30 -400" fill="none" stroke="#bfe3c2" strokeWidth={18} strokeLinecap="round" strokeDasharray="22 18" />
      <ellipse cx={-70} cy={-450} rx={105} ry={62} fill="#3f9e8f" stroke={INK} strokeWidth={7} transform="rotate(-12 -70 -450)" />
      <path d="M-160 -430 Q-110 -405 -40 -418" fill="none" stroke={INK} strokeWidth={6} />
      <circle cx={-150} cy={-448} r={5} fill={INK} />
      {[[-62, -505], [-8, -510]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={30} fill="#fff" stroke={INK} strokeWidth={6} />
          <circle cx={x - 8 + look} cy={y + 6} r={12} fill={INK} />
        </g>
      ))}
    </g>
  );
};

const S01: React.FC<SceneProps> = ({t, dur}) => {
  // Viking: stands on the paper, flinches at the taps, hops into the boat
  const hop = interpolate(t, [5.95, 6.35], [0, 1], {...cl, easing: Easing.inOut(Easing.quad)});
  const vx = 300 + (590 - 300) * hop;
  const vy = 1600 + (1528 - 1600) * hop - Math.sin(hop * Math.PI) * 170 - bump(t, 0.6, 26) - bump(t, 1.0, 26);
  const scared = t > 10.6 && t < 12.6;
  const mood = t < 1.5 ? 'o' : scared ? 'o' : t > 14.2 ? 'grin' : 'smile';
  // serpent rises slowly after the spiral, towers, then sinks
  const rise = interpolate(t, [10.35, 11.9], [520, 0], {...cl, easing: Easing.out(Easing.cubic)}) + interpolate(t, [12.3, 12.9], [0, 560], {...cl, easing: Easing.in(Easing.cubic)});
  // gull flies from where it was drawn to the helmet
  const g = interpolate(t, [13.6, 14.3], [0, 1], {...cl, easing: Easing.inOut(Easing.quad)});
  const gx = 884 + (596 - 884) * g, gy = 1080 + (1140 - 1080) * g - Math.sin(g * Math.PI) * 90;
  const flap = t < 14.3 ? Math.sin(t * 22) * 14 : 0;
  const allStrokes = [...TAPS, ...SEA, ...BOAT, ...SAIL, ...LAND, SPIRAL, ...GULL];
  return (
    <Camera t={t} dur={dur} zoom={[1.16, 1.24]} focus={[540, 1330]}>
      <Tabletop t={t} horizon={1000}>
        <Sketch t={t} items={LAND} hand={false} sound={false} cut />
        <Sketch t={t} items={SAIL} hand={false} sound={false} cut />
        {t > 10.3 && t < 13 && (
          <div style={{position: 'absolute', inset: 0, clipPath: 'inset(0px 0px 380px 0px)', transform: `translateY(${rise}px)`}}>
            <Cutout x={880} y={1540} s={1.2} t={t} sway={0.6}><Serpent t={t} /></Cutout>
          </div>
        )}
        <Cutout x={vx} y={vy} s={0.7} t={t} sway={scared ? 2.5 : 1}>
          <Guy look={VIKING} t={t} mood={mood} />
        </Cutout>
        <Sketch t={t} items={BOAT} hand={false} sound={false} cut />
        <Sketch t={t} items={[...SEA, SPIRAL].map((s) => (t > 10.4 && s === SPIRAL ? {...s, color: 'transparent'} : s))} hand={false} sound={false} cut />
        {/* pink splash where the serpent dives */}
        {t > 12.7 && [[850, 1540], [905, 1530], [955, 1545], [880, 1560]].map(([x, y], i) => {
          const k = interpolate(t, [12.7 + i * 0.06, 13.0 + i * 0.06], [0, 1], cl);
          return <div key={i} style={{position: 'absolute', left: x - 14, top: y - 14 - k * 18, width: 28, height: 28, borderRadius: 99, background: '#f07fb0', border: `4px solid ${INK}`, transform: `scale(${k})`}} />;
        })}
        {/* the gull: drawn, then flies to the helmet */}
        {t < 13.6 ? <Sketch t={t} items={GULL} hand={false} sound={false} cut /> : (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <g transform={`translate(${gx} ${gy})`}>
              <path d={`M-44 0 Q-22 ${-28 - flap} 0 -6 Q22 ${-28 - flap} 44 0`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M-18 2 Q0 20 22 4 Q6 -6 -18 2 Z" fill="#fbf7ef" stroke={INK} strokeWidth={5} />
            </g>
          </svg>
        )}
        {/* the one hand that does all the drawing */}
        <Sketch t={t} items={allStrokes} draw={false} />
      </Tabletop>
    </Camera>
  );
};
export default S01;
