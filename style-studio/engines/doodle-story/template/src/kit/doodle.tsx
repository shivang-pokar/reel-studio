// Paper cut-out doodle characters that stand up on the paper (white cut edge + shadow), like the reference reel.
import React from 'react';
import {spring, useVideoConfig} from 'remotion';
import {INK, LW, COLORS} from './paper';

let uid = 0;

/**
 * A paper cut-out standing on the sheet. Children are SVG in local coords: (0,0) = feet, up is negative y
 * (draw within x -320..320, y -760..40). Pops up from the paper at `at` seconds.
 */
export const Cutout: React.FC<{x: number; y: number; s?: number; t: number; at?: number; flip?: boolean; sway?: number; hop?: boolean; children: React.ReactNode}> = ({
  x, y, s = 1, t, at = 0, flip, sway = 1, hop, children,
}) => {
  const {fps} = useVideoConfig();
  const [id] = React.useState(() => `cut${++uid}`);
  const up = spring({frame: Math.round((t - at) * fps), fps, config: {damping: 11, stiffness: 140}});
  if (t < at) return null;
  const rot = Math.sin(t * 1.7) * 1.6 * sway;
  const jump = hop ? Math.abs(Math.sin(t * 6)) * 40 : 0;
  const W = 680, H = 820;
  return (
    <svg width={W * s} height={H * s} viewBox={`${-W / 2} ${-H + 60} ${W} ${H}`}
      style={{position: 'absolute', left: x - (W * s) / 2, top: y - (H - 60) * s - jump, overflow: 'visible',
        transformOrigin: `50% ${((H - 60) / H) * 100}%`, transform: `perspective(1400px) rotateX(${(1 - up) * 82}deg) rotate(${rot}deg) scaleX(${flip ? -1 : 1})`}}>
      <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          {/* coloured-pencil texture over the drawing (static, so lines stay crisp) */}
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={7} result="tx" />
          <feColorMatrix in="tx" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.5 0 0 0 0.3" result="txa" />
          <feComposite in="txa" in2="SourceAlpha" operator="in" result="speck" />
          <feMerge result="inkTex"><feMergeNode in="SourceGraphic" /><feMergeNode in="speck" /></feMerge>
          {/* cream cut edge + cardboard thickness + soft cast shadow */}
          <feMorphology in="SourceAlpha" operator="dilate" radius={10} result="fat" />
          <feFlood floodColor="#f2e8d5" />
          <feComposite in2="fat" operator="in" result="edge" />
          <feOffset in="fat" dx={4} dy={7} result="fatOff" />
          <feFlood floodColor="#8f7050" />
          <feComposite in2="fatOff" operator="in" result="thick" />
          <feGaussianBlur in="fat" stdDeviation={12} result="blur" />
          <feOffset in="blur" dx={22} dy={16} result="off" />
          <feFlood floodColor="rgba(25,12,0,0.5)" />
          <feComposite in2="off" operator="in" result="shadow" />
          <feMerge><feMergeNode in="shadow" /><feMergeNode in="thick" /><feMergeNode in="edge" /><feMergeNode in="inkTex" /></feMerge>
        </filter>
      </defs>
      <ellipse cx={0} cy={18} rx={170} ry={22} fill="rgba(30,15,0,0.25)" style={{filter: 'blur(8px)'}} />
      <g filter={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round">{children}</g>
    </svg>
  );
};

export type Look = {
  skin?: string; shirt?: string; pants?: string; boots?: string;
  beard?: string;               // beard colour (big bushy doodle beard)
  hair?: string;                // hair colour (messy tuft)
  hat?: 'viking' | 'crown' | 'cap' | 'top' | 'helmet' | 'turban' | 'none'; hatColor?: string;
  glasses?: boolean; tie?: string;
  holding?: 'shield' | 'coin' | 'sign' | 'phone' | 'none'; sign?: string;
  build?: 'round' | 'tall' | 'kid';
};
export type Mood = 'o' | 'smile' | 'grin' | 'frown' | 'worried' | 'angry';

/** A big-headed doodle person (like the Viking in the reference). Use inside <Cutout>. */
export const Guy: React.FC<{look: Look; t: number; mood?: Mood; talking?: boolean; wave?: boolean}> = ({look, t, mood = 'smile', talking, wave}) => {
  const {skin = COLORS.skin, shirt = COLORS.teal, pants = '#6b7d4f', boots = COLORS.brown} = look;
  const b = look.build ?? 'round';
  const hy = b === 'tall' ? -470 : b === 'kid' ? -330 : -420; // head centre
  const hr = b === 'kid' ? 92 : 108;
  const bodyTop = hy + hr - 10, bodyW = b === 'round' ? 120 : 95;
  const blink = (t % 3.4) > 3.25;
  const st = {stroke: INK, strokeWidth: LW};
  const mo = talking ? Math.abs(Math.sin(t * 13)) : 0;
  const armWave = wave ? Math.sin(t * 9) * 25 : 0;
  const ey = hy - 18;
  return (
    <g>
      {/* legs + boots */}
      <path d={`M-38 ${-120} L-42 -30 M38 ${-120} L42 -30`} {...st} strokeWidth={22} stroke={pants} />
      <path d={`M-38 ${-120} L-42 -30 M38 ${-120} L42 -30`} fill="none" {...st} strokeWidth={LW} opacity={0} />
      <path d="M-70 -2 Q-72 -38 -40 -40 Q-20 -40 -18 -2 Z" fill={boots} {...st} />
      <path d="M70 -2 Q72 -38 40 -40 Q20 -40 18 -2 Z" fill={boots} {...st} />
      {/* tunic */}
      <path d={`M${-bodyW * 0.6} ${bodyTop} Q0 ${bodyTop - 14} ${bodyW * 0.6} ${bodyTop} L${bodyW} -110 Q0 -92 ${-bodyW} -110 Z`} fill={shirt} {...st} />
      {look.tie && <path d={`M0 ${bodyTop + 4} L-14 ${bodyTop + 30} L0 ${bodyTop + 120} L14 ${bodyTop + 30} Z`} fill={look.tie} {...st} strokeWidth={4} />}
      {/* arms */}
      <path d={`M${-bodyW * 0.62} ${bodyTop + 30} Q${-bodyW - 40} ${bodyTop + 90} ${-bodyW - 30} ${bodyTop + 150}`} fill="none" {...st} strokeWidth={26} stroke={shirt} />
      <circle cx={-bodyW - 30} cy={bodyTop + 158} r={20} fill={skin} {...st} />
      <path d={`M${bodyW * 0.62} ${bodyTop + 30} Q${bodyW + 40} ${bodyTop + (wave ? -10 : 90)} ${bodyW + 30 + armWave} ${bodyTop + (wave ? -70 : 150)}`} fill="none" {...st} strokeWidth={26} stroke={shirt} />
      <circle cx={bodyW + 30 + armWave} cy={bodyTop + (wave ? -78 : 158)} r={20} fill={skin} {...st} />
      {/* held item (left hand) */}
      {look.holding === 'shield' && (
        <g transform={`translate(${-bodyW - 40} ${bodyTop + 120})`}>
          <circle r={82} fill="#7a5134" {...st} />
          <circle r={58} fill="#a87a52" {...st} strokeWidth={4} />
          <circle r={18} fill={COLORS.grey} {...st} strokeWidth={4} />
        </g>
      )}
      {look.holding === 'coin' && (
        <g transform={`translate(${-bodyW - 40} ${bodyTop + 120})`}>
          <circle r={54} fill={COLORS.gold} {...st} />
          <text x={0} y={18} textAnchor="middle" fontSize={56} fontWeight={700} fill={INK}>₹</text>
        </g>
      )}
      {look.holding === 'phone' && <rect x={-bodyW - 72} y={bodyTop + 100} width={60} height={104} rx={12} fill="#333" {...st} />}
      {look.holding === 'sign' && (
        <g transform={`translate(${-bodyW - 40} ${bodyTop - 40})`}>
          <path d="M0 0 L0 200" {...st} strokeWidth={10} stroke={COLORS.brown} />
          <rect x={-120} y={-110} width={240} height={120} fill={COLORS.white} {...st} />
          <text x={0} y={-35} textAnchor="middle" fontSize={44} fontWeight={700} fill={INK}>{look.sign ?? ''}</text>
        </g>
      )}
      {/* head */}
      <circle cx={0} cy={hy} r={hr} fill={skin} {...st} />
      {look.hair && <path d={`M${-hr * 0.8} ${hy - hr * 0.45} Q${-hr * 0.5} ${hy - hr * 1.25} 0 ${hy - hr * 0.95} Q${hr * 0.4} ${hy - hr * 1.3} ${hr * 0.85} ${hy - hr * 0.4} Q${hr * 0.3} ${hy - hr * 0.75} ${-hr * 0.8} ${hy - hr * 0.45} Z`} fill={look.hair} {...st} />}
      {/* eyes */}
      {blink
        ? <path d={`M-48 ${ey} h22 M26 ${ey} h22`} {...st} />
        : <><circle cx={-36} cy={ey} r={10} fill={INK} /><circle cx={36} cy={ey} r={10} fill={INK} /></>}
      {mood === 'angry' && <path d={`M-58 ${ey - 34} L-18 ${ey - 20} M58 ${ey - 34} L18 ${ey - 20}`} {...st} />}
      {mood === 'worried' && <path d={`M-58 ${ey - 22} L-20 ${ey - 34} M58 ${ey - 22} L20 ${ey - 34}`} {...st} />}
      {look.glasses && <path d={`M-66 ${ey} a30 26 0 1 0 60 0 a30 26 0 1 0 -60 0 M6 ${ey} a30 26 0 1 0 60 0 a30 26 0 1 0 -60 0 M-6 ${ey} h12`} fill="none" {...st} strokeWidth={5} />}
      {/* beard (drawn over the lower face, mouth sits inside it) */}
      {look.beard && (
        <g>
          <path d={`M${-hr * 0.98} ${hy + 4} Q${-hr * 1.05} ${hy + hr * 1.35} 0 ${hy + hr * 1.55} Q${hr * 1.05} ${hy + hr * 1.35} ${hr * 0.98} ${hy + 4} Q${hr * 0.5} ${hy + hr * 0.42} 0 ${hy + hr * 0.25} Q${-hr * 0.5} ${hy + hr * 0.42} ${-hr * 0.98} ${hy + 4} Z`} fill={look.beard} {...st} />
          {[-60, -30, 0, 30, 60].map((dx, i) => (
            <path key={i} d={`M${dx} ${hy + hr * 0.55} q${(i % 2 ? 8 : -8)} ${hr * 0.4} ${dx * 0.1} ${hr * 0.75}`} fill="none" stroke="rgba(60,30,10,0.45)" strokeWidth={4} />
          ))}
          <path d={`M-52 ${hy + 22} Q-20 ${hy + 6} 0 ${hy + 24} Q20 ${hy + 6} 52 ${hy + 22}`} fill={look.beard} {...st} strokeWidth={5} />
        </g>
      )}
      {/* mouth */}
      {(() => {
        const my = look.beard ? hy + 48 : hy + 42;
        if (talking || mood === 'o') return <ellipse cx={0} cy={my} rx={12 + mo * 6} ry={8 + mo * 14} fill={INK} />;
        if (mood === 'grin') return <path d={`M-40 ${my - 6} Q0 ${my + 40} 40 ${my - 6} Z`} fill={INK} {...st} strokeWidth={4} />;
        if (mood === 'frown' || mood === 'angry' || mood === 'worried') return <path d={`M-28 ${my + 12} Q0 ${my - 12} 28 ${my + 12}`} fill="none" {...st} />;
        return <path d={`M-30 ${my - 4} Q0 ${my + 22} 30 ${my - 4}`} fill="none" {...st} />;
      })()}
      {/* hats */}
      {look.hat === 'viking' && (
        <g>
          <path d={`M${-hr * 1.02} ${hy - hr * 0.25} Q0 ${hy - hr * 1.55} ${hr * 1.02} ${hy - hr * 0.25} Z`} fill={look.hatColor ?? '#b9b6ae'} {...st} />
          <path d={`M${-hr * 1.02} ${hy - hr * 0.25} Q0 ${hy - hr * 0.42} ${hr * 1.02} ${hy - hr * 0.25}`} fill="none" {...st} strokeWidth={14} stroke="#8d8a82" />
          <path d={`M0 ${hy - hr * 1.15} L0 ${hy - hr * 0.3}`} {...st} strokeWidth={4} />
          <path d={`M${-hr * 0.85} ${hy - hr * 0.75} Q${-hr * 1.55} ${hy - hr * 0.95} ${-hr * 1.35} ${hy - hr * 1.75} Q${-hr * 1.15} ${hy - hr * 1.15} ${-hr * 0.62} ${hy - hr * 1.02} Z`} fill="#f4ecd8" {...st} />
          <path d={`M${hr * 0.85} ${hy - hr * 0.75} Q${hr * 1.55} ${hy - hr * 0.95} ${hr * 1.35} ${hy - hr * 1.75} Q${hr * 1.15} ${hy - hr * 1.15} ${hr * 0.62} ${hy - hr * 1.02} Z`} fill="#f4ecd8" {...st} />
        </g>
      )}
      {look.hat === 'crown' && <path d={`M${-hr * 0.75} ${hy - hr * 0.7} L${-hr * 0.8} ${hy - hr * 1.45} L${-hr * 0.35} ${hy - hr * 1.05} L0 ${hy - hr * 1.6} L${hr * 0.35} ${hy - hr * 1.05} L${hr * 0.8} ${hy - hr * 1.45} L${hr * 0.75} ${hy - hr * 0.7} Z`} fill={look.hatColor ?? COLORS.gold} {...st} />}
      {look.hat === 'cap' && <path d={`M${-hr * 0.95} ${hy - hr * 0.35} Q0 ${hy - hr * 1.5} ${hr * 0.95} ${hy - hr * 0.35} Z M${hr * 0.5} ${hy - hr * 0.4} L${hr * 1.6} ${hy - hr * 0.3} L${hr * 0.9} ${hy - hr * 0.2}`} fill={look.hatColor ?? COLORS.red} {...st} />}
      {look.hat === 'top' && <path d={`M${-hr * 1.1} ${hy - hr * 0.7} L${hr * 1.1} ${hy - hr * 0.7} L${hr * 0.7} ${hy - hr * 0.8} L${hr * 0.7} ${hy - hr * 2} L${-hr * 0.7} ${hy - hr * 2} L${-hr * 0.7} ${hy - hr * 0.8} Z`} fill={look.hatColor ?? '#2b2b2b'} {...st} />}
      {look.hat === 'helmet' && <path d={`M${-hr * 1.05} ${hy - hr * 0.2} Q0 ${hy - hr * 1.6} ${hr * 1.05} ${hy - hr * 0.2} L${hr * 1.25} ${hy - hr * 0.15} L${-hr * 1.25} ${hy - hr * 0.15} Z`} fill={look.hatColor ?? COLORS.yellow} {...st} />}
      {look.hat === 'turban' && <path d={`M${-hr * 1.02} ${hy - hr * 0.3} Q${-hr * 1.1} ${hy - hr * 1.45} 0 ${hy - hr * 1.4} Q${hr * 1.1} ${hy - hr * 1.45} ${hr * 1.02} ${hy - hr * 0.3} Q0 ${hy - hr * 0.6} ${-hr * 1.02} ${hy - hr * 0.3} Z`} fill={look.hatColor ?? COLORS.orange} {...st} />}
    </g>
  );
};
