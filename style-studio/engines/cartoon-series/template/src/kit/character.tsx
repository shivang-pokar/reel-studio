// cartoon-series character — one parametric SVG puppet. Keep every cast member on-model
// by defining their `look` once in the episode's cast.ts and reusing it in every scene.
import React from 'react';
import {INK, LW} from './scene';

export type Look = {
  build?: 'regular' | 'chubby' | 'tall' | 'kid' | 'robot';
  outfit: string; // shirt / kurta / fur colour
  pants?: string;
  skin?: string; // defaults to outfit for animals/robots
  hair?: 'none' | 'short' | 'side' | 'spiky' | 'curly' | 'long' | 'bun' | 'ponytail';
  hairColor?: string;
  facial?: 'none' | 'mustache' | 'beard' | 'stubble';
  glasses?: 'none' | 'round' | 'square' | 'shades';
  tie?: string; // tie colour
  bindi?: boolean;
  ears?: 'human' | 'cat' | 'dog' | 'bear' | 'bunny' | 'none';
  nose?: 'button' | 'long' | 'snout' | 'beak' | 'none';
  hat?: 'none' | 'cap' | 'beanie' | 'crown' | 'chef' | 'hardhat' | 'antenna' | 'grad';
  hatColor?: string;
  tail?: boolean;
  blush?: boolean;
  logo?: string; // 1–3 chars printed on the shirt
};
export type Mood = 'happy' | 'neutral' | 'excited' | 'scared' | 'angry' | 'sad' | 'shocked' | 'smug' | 'sleepy' | 'thinking';
export type Pose = 'idle' | 'wave' | 'cheer' | 'point' | 'hips' | 'panic' | 'hold' | 'think' | 'facepalm' | 'type' | 'shrug';

type Props = {
  look: Look;
  x: number;
  y: number; // feet line
  s?: number;
  flip?: boolean; // face left
  t: number;
  talking?: boolean;
  mood?: Mood;
  pose?: Pose;
  walk?: boolean;
  run?: boolean;
  jump?: number; // 0..1 progress of a hop
  gaze?: number; // pupils -1..1
  holding?: React.ReactNode; // drawn at the front hand
};

const deg = (d: number) => (d * Math.PI) / 180;

export const Character: React.FC<Props> = ({look, x, y, s = 1, flip, t, talking, mood = 'neutral', pose = 'idle', walk, run, jump = 0, gaze = 0, holding}) => {
  const isBot = look.build === 'robot';
  const L: Look = {build: 'regular', hair: isBot ? 'none' : 'short', facial: 'none', glasses: 'none', ears: 'human', nose: isBot ? 'none' : 'button', hat: 'none', blush: true, ...look};
  const skin = L.skin ?? (L.ears !== 'human' && L.ears !== 'none' ? L.outfit : '#e0a77a');
  const robot = L.build === 'robot';
  const dims = {
    regular: {w: 120, h: 190, head: 118, leg: 70},
    chubby: {w: 160, h: 180, head: 120, leg: 60},
    tall: {w: 100, h: 240, head: 108, leg: 90},
    kid: {w: 100, h: 130, head: 125, leg: 50},
    robot: {w: 130, h: 180, head: 115, leg: 70},
  }[L.build ?? 'regular'];
  const speed = run ? 16 : walk ? 9 : 0;
  const cyc = Math.sin(t * speed);
  const breathe = Math.sin(t * 2.1) * 4;
  const bob = speed ? Math.abs(cyc) * (run ? -22 : -12) : breathe;
  const hop = -Math.sin(Math.min(1, Math.max(0, jump)) * Math.PI) * 140;
  const jitter = mood === 'scared' ? Math.sin(t * 55) * 4 : 0;
  const tilt = mood === 'thinking' ? 6 : mood === 'smug' ? -5 : talking ? Math.sin(t * 3) * 3 : 0;
  const blink = (t * 0.9 + x * 0.001) % 3.4 < 0.11;
  const mouthAmt = talking ? Math.max(0, Math.sin(t * 21) * 0.6 + Math.sin(t * 13.7) * 0.5) : 0;

  const torsoTop = -dims.leg - dims.h;
  const headCY = torsoTop - dims.head * 0.82 + bob * 0.5;

  // arm angles from straight down, [back, front]; positive swings toward the face side
  const swing = speed ? cyc * (run ? 55 : 30) : 0;
  // arm angle in degrees from straight down, swinging OUTWARD from the body (90 = horizontal, 180 = straight up)
  const P: Record<Pose, [number, number]> = {
    idle: [10 + swing, 10 - swing],
    wave: [12, 150 + Math.sin(t * 10) * 22],
    cheer: [160 + Math.sin(t * 8) * 10, 160 - Math.sin(t * 8) * 10],
    point: [10, 90],
    hips: [-30, -30],
    panic: [150 + Math.sin(t * 28) * 15, 150 + Math.cos(t * 28) * 15],
    hold: [-55, -55],
    think: [12, -150],
    facepalm: [12, -168],
    type: [-60 + Math.sin(t * 25) * 8, -60 + Math.cos(t * 25) * 8],
    shrug: [110, 110],
  };
  const [aBack, aFront] = P[pose];
  const armLen = robot ? 125 : 130;

  const arm = (side: 1 | -1, ang: number, front: boolean) => {
    const sx = side * dims.w * 0.78, sy = torsoTop + 30 + bob;
    const bend = pose === 'think' || pose === 'facepalm' ? 0.62 : 1;
    const ex = sx + side * Math.sin(deg(ang)) * armLen * bend;
    const ey = sy + Math.cos(deg(ang)) * armLen * bend;
    const mx = (sx + ex) / 2 + side * 18, my = (sy + ey) / 2;
    const col = robot ? '#9aa3b8' : L.outfit;
    return (
      <g key={`${side}${front}`}>
        <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} stroke={INK} strokeWidth={38 + LW * 2} strokeLinecap="round" fill="none" />
        <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} stroke={col} strokeWidth={38} strokeLinecap="round" fill="none" />
        <circle cx={ex} cy={ey} r={24} fill={robot ? '#c8cfdd' : skin} stroke={INK} strokeWidth={LW} />
        {front && holding && <g transform={`translate(${ex} ${ey})`}>{holding}</g>}
      </g>
    );
  };

  const legs = () => [-1, 1].map((sd) => {
    const a = speed ? cyc * sd * (run ? 38 : 24) : 0;
    const lx = sd * dims.w * 0.4;
    return (
      <g key={sd} transform={`rotate(${a} ${lx} ${-dims.leg})`}>
        <rect x={lx - 24} y={-dims.leg - 10} width={48} height={dims.leg + 6} rx={18} fill={L.pants ?? '#2f3550'} stroke={INK} strokeWidth={LW} />
        <path d={`M ${lx - 30} 0 Q ${lx - 30} -26 ${lx} -26 L ${lx + 22 + sd * 0} -26 Q ${lx + 48} -24 ${lx + 48} 0 Z`} fill={robot ? '#5b6378' : '#1f1b2b'} stroke={INK} strokeWidth={LW - 2} />
      </g>
    );
  });

  const torso = () => {
    const w = dims.w, top = torsoTop + bob, bot = -dims.leg + 6;
    const col = robot ? '#c8cfdd' : L.outfit;
    return (
      <g>
        <path d={`M ${-w} ${bot} L ${-w * 0.92} ${top + 40} Q ${-w * 0.9} ${top} ${-w * 0.5} ${top} L ${w * 0.5} ${top} Q ${w * 0.9} ${top} ${w * 0.92} ${top + 40} L ${w} ${bot} Z`} fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        {!robot && <path d={`M -34 ${top} L 0 ${top + 34} L 34 ${top}`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
        {L.tie && <path d={`M -14 ${top + 30} L 14 ${top + 30} L 22 ${top + 130} L 0 ${top + 155} L -22 ${top + 130} Z`} fill={L.tie} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
        {robot && <rect x={-60} y={top + 50} width={120} height={70} rx={14} fill="#2b2f40" stroke={INK} strokeWidth={5} />}
        {robot && [0, 1, 2].map((i) => <circle key={i} cx={-34 + i * 34} cy={top + 85} r={11} fill={(Math.floor(t * 4) + i) % 3 === 0 ? '#5cff9d' : '#3d4a5c'} />)}
        {L.logo && <text x={0} y={top + 120} textAnchor="middle" fontSize={56} fontWeight={800} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke" fontFamily="Fredoka, sans-serif">{L.logo}</text>}
      </g>
    );
  };

  const hy = headCY;
  const R = dims.head;

  const eyes = () => [-1, 1].map((sd) => {
    const ex = sd * R * 0.36, ey = hy - 8;
    if (robot) return <rect key={sd} x={ex - 26} y={ey - 18} width={52} height={blink ? 6 : 36} rx={8} fill="#5cff9d" stroke={INK} strokeWidth={5} />;
    if (blink || mood === 'sleepy') return <path key={sd} d={`M ${ex - 22} ${ey} q 22 14 44 0`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
    if ((mood === 'happy' || mood === 'excited') && !talking) return <path key={sd} d={`M ${ex - 22} ${ey + 8} q 22 -30 44 0`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />;
    const big = mood === 'shocked' || mood === 'scared' || mood === 'excited';
    const rx = big ? 30 : 24, ry = big ? 36 : 29;
    const px = gaze * 9 + (mood === 'thinking' ? 8 : 0), py = mood === 'thinking' ? -10 : 3;
    const brow = mood === 'angry' ? sd * 14 : mood === 'sad' || mood === 'scared' ? sd * -12 : mood === 'smug' ? (sd > 0 ? -10 : 6) : 0;
    return (
      <g key={sd}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={LW - 2} />
        <circle cx={ex + px} cy={ey + py} r={big ? 10 : 13} fill={INK} />
        <circle cx={ex + px + 5} cy={ey + py - 5} r={4.5} fill="#fff" />
        {mood !== 'neutral' && mood !== 'happy' && <path d={`M ${ex - 26} ${ey - ry - 14 + brow} L ${ex + 26} ${ey - ry - 14 - brow}`} stroke={L.hairColor ?? INK} strokeWidth={11} strokeLinecap="round" />}
      </g>
    );
  });

  const mouth = () => {
    const my = hy + R * 0.45;
    if (robot) return <rect x={-40} y={my - 8} width={80} height={talking ? 10 + mouthAmt * 22 : 12} rx={6} fill="#2b2f40" stroke={INK} strokeWidth={4} />;
    if (mouthAmt > 0.12 || mood === 'shocked' || mood === 'scared' || mood === 'excited') {
      const h = mood === 'shocked' ? 34 : mood === 'excited' ? 28 : 10 + mouthAmt * 26;
      const w = mood === 'shocked' ? 26 : 32;
      return (
        <g>
          <path d={`M ${-w} ${my - 4} Q 0 ${my - 10} ${w} ${my - 4} Q ${w} ${my + h} 0 ${my + h} Q ${-w} ${my + h} ${-w} ${my - 4} Z`} fill="#6b2233" stroke={INK} strokeWidth={LW - 2} />
          <ellipse cx={0} cy={my + h * 0.65} rx={w * 0.5} ry={h * 0.25} fill="#ff8095" />
        </g>
      );
    }
    if (mood === 'sad' || mood === 'scared') return <path d={`M -28 ${my + 12} q 28 -22 56 0`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
    if (mood === 'angry') return <path d={`M -28 ${my + 4} q 28 -10 56 0`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
    if (mood === 'smug') return <path d={`M -22 ${my + 2} q 30 16 50 -12`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
    if (mood === 'thinking') return <path d={`M -16 ${my + 4} h 30`} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
    return <path d={`M -32 ${my - 4} Q 0 ${my + 34} 32 ${my - 4} Z`} fill="#6b2233" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  };

  const hairBack = () => {
    const c = L.hairColor ?? '#2a1c16';
    if (L.hair === 'long') return <path d={`M ${-R * 1.05} ${hy + R * 1.1} Q ${-R * 1.25} ${hy - R * 1.2} 0 ${hy - R * 1.12} Q ${R * 1.25} ${hy - R * 1.2} ${R * 1.05} ${hy + R * 1.1} Z`} fill={c} stroke={INK} strokeWidth={LW} />;
    if (L.hair === 'ponytail') return <path d={`M ${R * 0.7} ${hy - R * 0.6} Q ${R * 1.6 + Math.sin(t * 4) * 10} ${hy - R * 0.2} ${R * 1.2} ${hy + R * 0.9} Q ${R * 1.05} ${hy} ${R * 0.6} ${hy - R * 0.3} Z`} fill={c} stroke={INK} strokeWidth={LW} />;
    if (L.hair === 'bun') return <circle cx={0} cy={hy - R * 1.08} r={R * 0.42} fill={c} stroke={INK} strokeWidth={LW} />;
    return null;
  };

  const hairFront = () => {
    const c = L.hairColor ?? '#2a1c16';
    const top = hy - R;
    switch (L.hair) {
      case 'short': return <path d={`M ${-R * 0.98} ${hy - R * 0.15} Q ${-R * 1.05} ${top - 30} 0 ${top - 26} Q ${R * 1.05} ${top - 30} ${R * 0.98} ${hy - R * 0.15} Q ${R * 0.7} ${top + 40} 0 ${top + 34} Q ${-R * 0.7} ${top + 40} ${-R * 0.98} ${hy - R * 0.15} Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
      case 'side': return <path d={`M ${-R} ${hy - R * 0.1} Q ${-R * 1.05} ${top - 36} ${R * 0.2} ${top - 30} Q ${R * 1.1} ${top - 20} ${R} ${hy - R * 0.2} Q ${R * 0.8} ${top + 30} ${R * 0.1} ${top + 26} Q ${-R * 0.3} ${top + 70} ${-R} ${hy - R * 0.1} Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
      case 'spiky': return <path d={`M ${-R} ${hy - R * 0.2} L ${-R * 0.9} ${top - 70} L ${-R * 0.45} ${top - 20} L ${-R * 0.1} ${top - 95} L ${R * 0.25} ${top - 25} L ${R * 0.7} ${top - 85} L ${R * 0.75} ${top - 10} L ${R} ${hy - R * 0.2} Q 0 ${top + 50} ${-R} ${hy - R * 0.2} Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
      case 'curly': return <g>{Array.from({length: 9}, (_, i) => { const a = deg(-170 + i * 20); return <circle key={i} cx={Math.cos(a) * R * 0.95} cy={hy + Math.sin(a) * R * 0.95} r={R * 0.3} fill={c} stroke={INK} strokeWidth={LW - 2} />; })}</g>;
      case 'long':
      case 'bun':
      case 'ponytail': return <path d={`M ${-R * 0.98} ${hy - R * 0.05} Q ${-R * 1.05} ${top - 34} 0 ${top - 28} Q ${R * 1.05} ${top - 34} ${R * 0.98} ${hy - R * 0.05} Q ${R * 0.6} ${top + 20} ${R * 0.05} ${top + 40} Q ${-R * 0.6} ${top + 20} ${-R * 0.98} ${hy - R * 0.05} Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
      default: return null;
    }
  };

  const ears = () => {
    const e = L.ears;
    if (e === 'none' || robot) return robot ? [-1, 1].map((sd) => <rect key={sd} x={sd * R - 14 - (sd < 0 ? 12 : -12)} y={hy - 30} width={28} height={60} rx={8} fill="#9aa3b8" stroke={INK} strokeWidth={LW - 2} />) : null;
    if (e === 'human') return [-1, 1].map((sd) => <ellipse key={sd} cx={sd * R * 0.98} cy={hy + 6} rx={22} ry={30} fill={skin} stroke={INK} strokeWidth={LW - 2} />);
    if (e === 'bunny') return [-1, 1].map((sd) => <ellipse key={sd} cx={sd * R * 0.45} cy={hy - R * 1.55} rx={R * 0.26} ry={R * 0.8} fill={skin} stroke={INK} strokeWidth={LW} transform={`rotate(${sd * 8 + Math.sin(t * 3 + sd) * 5} ${sd * R * 0.45} ${hy - R * 0.85})`} />);
    if (e === 'cat') return [-1, 1].map((sd) => <path key={sd} d={`M ${sd * R * 0.3} ${hy - R * 0.85} L ${sd * R * 0.85} ${hy - R * 1.45} L ${sd * R * 0.95} ${hy - R * 0.35} Z`} fill={skin} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />);
    if (e === 'dog') return [-1, 1].map((sd) => <ellipse key={sd} cx={sd * R * 1.02} cy={hy + 10} rx={R * 0.3} ry={R * 0.68} fill={L.hairColor ?? '#7a4a2a'} stroke={INK} strokeWidth={LW} transform={`rotate(${sd * -14 + Math.sin(t * 4) * 4} ${sd * R} ${hy - R * 0.5})`} />);
    return [-1, 1].map((sd) => <circle key={sd} cx={sd * R * 0.8} cy={hy - R * 0.78} r={R * 0.34} fill={skin} stroke={INK} strokeWidth={LW} />);
  };

  const face = () => (
    <g>
      {L.bindi && <circle cx={0} cy={hy - R * 0.5} r={9} fill="#e0243d" />}
      {eyes()}
      {L.glasses !== 'none' && (
        <g fill={L.glasses === 'shades' ? '#16131f' : 'none'} stroke={INK} strokeWidth={8}>
          {[-1, 1].map((sd) => L.glasses === 'round'
            ? <circle key={sd} cx={sd * R * 0.36} cy={hy - 8} r={40} />
            : <rect key={sd} x={sd * R * 0.36 - 44} y={hy - 42} width={88} height={64} rx={12} />)}
          <path d={`M -8 ${hy - 12} h 16`} />
        </g>
      )}
      {L.nose === 'button' && <ellipse cx={0} cy={hy + R * 0.18} rx={14} ry={11} fill="#c97b5a" opacity={0.9} />}
      {L.nose === 'long' && <path d={`M -6 ${hy - 4} Q 30 ${hy + 40} -4 ${hy + 44}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {L.nose === 'snout' && <g><ellipse cx={0} cy={hy + R * 0.3} rx={R * 0.42} ry={R * 0.3} fill="#fbe9d7" stroke={INK} strokeWidth={LW - 2} /><ellipse cx={0} cy={hy + R * 0.18} rx={18} ry={13} fill={INK} /></g>}
      {L.nose === 'beak' && <path d={`M -26 ${hy + 8} L 0 ${hy + 50} L 26 ${hy + 8} Z`} fill="#ffab3d" stroke={INK} strokeWidth={LW - 2} strokeLinejoin="round" />}
      {L.facial === 'mustache' && <path d={`M 0 ${hy + R * 0.34} q -30 -12 -56 10 q 30 4 56 -4 q 26 8 56 4 q -26 -22 -56 -10 Z`} fill={L.hairColor ?? '#2a1c16'} stroke={INK} strokeWidth={4} />}
      {L.facial === 'beard' && <path d={`M ${-R * 0.9} ${hy + 4} Q ${-R * 0.8} ${hy + R * 1.2} 0 ${hy + R * 1.15} Q ${R * 0.8} ${hy + R * 1.2} ${R * 0.9} ${hy + 4} Q ${R * 0.5} ${hy + R * 0.75} 0 ${hy + R * 0.32} Q ${-R * 0.5} ${hy + R * 0.75} ${-R * 0.9} ${hy + 4} Z`} fill={L.hairColor ?? '#2a1c16'} stroke={INK} strokeWidth={LW - 2} />}
      {L.facial === 'stubble' && Array.from({length: 14}, (_, i) => <circle key={i} cx={-60 + (i % 7) * 20} cy={hy + R * 0.62 + Math.floor(i / 7) * 16} r={3} fill={INK} opacity={0.35} />)}
      {mouth()}
      {L.blush && !robot && [-1, 1].map((sd) => <ellipse key={sd} cx={sd * R * 0.62} cy={hy + R * 0.3} rx={20} ry={11} fill="#ff6f8a" opacity={0.4} />)}
      {(mood === 'scared' || mood === 'shocked') && <path d={`M ${R * 0.9} ${hy - R * 0.7} q 20 34 0 46 q -20 -12 0 -46`} fill="#8fdcff" stroke={INK} strokeWidth={4} />}
      {mood === 'angry' && <path d={`M ${R * 0.6} ${hy - R * 1.05} l 26 0 l -13 -13 z M ${R * 0.73} ${hy - R * 1.05} l 0 26`} stroke="#ff3d55" strokeWidth={8} fill="none" />}
    </g>
  );

  const hat = () => {
    const c = L.hatColor ?? '#ff5a5f';
    const top = hy - R;
    switch (L.hat) {
      case 'cap': return <g><path d={`M ${-R * 0.98} ${top + 46} Q 0 ${top - 90} ${R * 0.98} ${top + 46} Z`} fill={c} stroke={INK} strokeWidth={LW} /><path d={`M ${R * 0.3} ${top + 42} q 110 -4 150 26 q -70 16 -150 4 Z`} fill={c} stroke={INK} strokeWidth={LW} /></g>;
      case 'beanie': return <g><path d={`M ${-R} ${top + 60} Q 0 ${top - 110} ${R} ${top + 60} Z`} fill={c} stroke={INK} strokeWidth={LW} /><rect x={-R} y={top + 36} width={R * 2} height={34} rx={14} fill={c} stroke={INK} strokeWidth={LW} /><circle cx={0} cy={top - 42} r={26} fill="#fff" stroke={INK} strokeWidth={LW} /></g>;
      case 'crown': return <path d={`M -80 ${top + 26} L -92 ${top - 60} L -42 ${top - 14} L 0 ${top - 84} L 42 ${top - 14} L 92 ${top - 60} L 80 ${top + 26} Z`} fill="#ffd25e" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
      case 'chef': return <g><rect x={-80} y={top - 26} width={160} height={66} fill="#fff" stroke={INK} strokeWidth={LW} />{[[-50, -56, 48], [24, -84, 60], [70, -40, 40]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={top + cy} r={r} fill="#fff" stroke={INK} strokeWidth={LW} />)}</g>;
      case 'hardhat': return <g><path d={`M ${-R * 0.95} ${top + 50} Q 0 ${top - 100} ${R * 0.95} ${top + 50} Z`} fill="#ffc83d" stroke={INK} strokeWidth={LW} /><rect x={-R * 1.15} y={top + 40} width={R * 2.3} height={26} rx={12} fill="#ffc83d" stroke={INK} strokeWidth={LW} /></g>;
      case 'antenna': return <g><line x1={0} y1={top + 10} x2={0} y2={top - 80} stroke={INK} strokeWidth={8} /><circle cx={0} cy={top - 90} r={20} fill={Math.sin(t * 6) > 0 ? '#ff5a5f' : '#ffd25e'} stroke={INK} strokeWidth={5} /></g>;
      case 'grad': return <g><rect x={-70} y={top - 10} width={140} height={50} fill="#16131f" stroke={INK} strokeWidth={4} /><path d={`M -150 ${top - 10} L 0 ${top - 70} L 150 ${top - 10} L 0 ${top + 40} Z`} fill="#2b2f40" stroke={INK} strokeWidth={LW} strokeLinejoin="round" /><path d={`M 100 ${top - 10} q 10 50 0 90`} stroke="#ffd25e" strokeWidth={8} fill="none" /></g>;
      default: return null;
    }
  };

  return (
    <g transform={`translate(${x + jitter} ${y + hop}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4 - hop / s} rx={dims.w * 1.1} ry={20} fill="#000" opacity={0.2} />
      {L.tail && <path d={`M ${-dims.w * 0.7} ${-dims.leg - 40} q -110 -20 -90 -150 q 6 -20 26 -10`} stroke={INK} strokeWidth={34 + LW * 2} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 5) * 8} ${-dims.w * 0.7} ${-dims.leg - 40})`} />}
      {L.tail && <path d={`M ${-dims.w * 0.7} ${-dims.leg - 40} q -110 -20 -90 -150 q 6 -20 26 -10`} stroke={L.outfit} strokeWidth={34} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 5) * 8} ${-dims.w * 0.7} ${-dims.leg - 40})`} />}
      {legs()}
      {arm(1, aBack, false)}
      {torso()}
      <g transform={`rotate(${tilt} 0 ${hy + R})`}>
        {hairBack()}
        {ears()}
        {robot
          ? <rect x={-R} y={hy - R * 0.9} width={R * 2} height={R * 1.8} rx={R * 0.35} fill="#c8cfdd" stroke={INK} strokeWidth={LW} />
          : <ellipse cx={0} cy={hy} rx={R} ry={R * 1.02} fill={skin} stroke={INK} strokeWidth={LW} />}
        <ellipse cx={-R * 0.4} cy={hy - R * 0.5} rx={R * 0.2} ry={R * 0.13} fill="#fff" opacity={0.22} />
        {hairFront()}
        {face()}
        {hat()}
      </g>
      {arm(-1, aFront, true)}
    </g>
  );
};
