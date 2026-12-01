// Desk + kraft paper + camera. Everything sits in a 1080x1920 frame.
import React from 'react';
import {AbsoluteFill, Img, interpolate, Easing, staticFile} from 'remotion';

export type SceneProps = {t: number; dur: number; line: string | null};

export const INK = '#2b1d14';
export const LW = 6;
export const COLORS = {
  ink: INK, orange: '#f08a2c', blue: '#4aa6c9', teal: '#3f9e8f', red: '#d9533b', green: '#6aa84f',
  yellow: '#f2c230', skin: '#f6d7b8', brown: '#8a5a35', grey: '#9a948c', white: '#fbf7ef', gold: '#e3b23c',
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Real wooden-desk photo (public/desk.jpg), out of focus, warm side light + vignette. */
export const Desk: React.FC<{t?: number; tone?: 'warm' | 'dark' | 'cool'}> = ({t = 0, tone = 'warm'}) => {
  const grade = tone === 'dark' ? 'brightness(0.62) saturate(1.05)' : tone === 'cool' ? 'brightness(0.8) saturate(0.6) hue-rotate(-8deg)' : 'brightness(0.92) saturate(1.1)';
  return (
    <AbsoluteFill style={{background: '#1a110a', overflow: 'hidden'}}>
      <Img src={staticFile('desk.jpg')} style={{position: 'absolute', left: -40, top: -60, width: 1160, height: 2040, objectFit: 'cover',
        transform: `translate(${Math.sin(t * 0.25) * 10}px, ${Math.cos(t * 0.2) * 8}px)`, filter: grade}} />
      {/* warm key light from top-left, darker bottom-right */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 25% 20%, rgba(255,190,120,0.12), transparent 60%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 52%, transparent 50%, rgba(0,0,0,0.6))'}} />
    </AbsoluteFill>
  );
};

/** A real kraft-paper sheet (public/paper.jpg) lying on the desk, lit from the top-left, with a soft contact shadow. */
export const Paper: React.FC<{x?: number; y?: number; w?: number; h?: number; rot?: number; color?: string; children?: React.ReactNode}> = ({
  x = 540, y = 1180, w = 1000, h = 1060, rot = -1.5, color,
}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, borderRadius: 3,
    boxShadow: '0 40px 70px rgba(0,0,0,0.55), 0 8px 16px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.5)', overflow: 'hidden'}}>
    <Img src={staticFile('paper.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.98) contrast(1.05)'}} />
    {color && <div style={{position: 'absolute', inset: 0, background: color, mixBlendMode: 'multiply', opacity: 0.55}} />}
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(155deg, rgba(255,236,200,0.28), transparent 45%, rgba(40,20,0,0.22))'}} />
  </div>
);

/** Moving film grain, laid over the whole frame — makes it read as a camera image. */
export const Grain: React.FC<{t: number; amount?: number}> = ({t, amount = 0.09}) => (
  <svg width={2680} height={1920} style={{position: 'absolute', left: -800, top: 0, opacity: amount * 0.7, pointerEvents: 'none'}}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 24) % 50} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={2680} height={1920} filter="url(#grain)" />
  </svg>
);

/** Slow documentary camera: zoom and pan over the scene duration. */
export const Camera: React.FC<{t: number; dur: number; zoom?: [number, number]; pan?: [number, number]; focus?: [number, number]; shake?: number; children: React.ReactNode}> = ({
  t, dur, zoom = [1, 1.06], pan = [0, 0], focus = [540, 1150], shake = 0, children,
}) => {
  const p = interpolate(t, [0, Math.max(dur, 0.1)], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const z = zoom[0] + (zoom[1] - zoom[0]) * p;
  const sx = (shake ? Math.sin(t * 53) * 8 * shake : 0) + Math.sin(t * 0.9) * 3;
  const sy = (shake ? Math.cos(t * 47) * 8 * shake : 0) + Math.cos(t * 0.7) * 3;
  return (
    <AbsoluteFill style={{transformOrigin: `${focus[0]}px ${focus[1]}px`, transform: `translate(${pan[0] * p + sx}px, ${pan[1] * p + sy}px) scale(${z})`}}>
      {children}
    </AbsoluteFill>
  );
};

/** Standard scene: desk + paper + camera. Most scenes start with this. */
export const Table: React.FC<SceneProps & {zoom?: [number, number]; pan?: [number, number]; focus?: [number, number]; paper?: string; tone?: 'warm' | 'dark' | 'cool'; rot?: number; children?: React.ReactNode}> = ({
  t, dur, zoom, pan, focus, paper, tone, rot, children,
}) => (
  <AbsoluteFill>
    <Desk t={t} tone={tone} />
    <Camera t={t} dur={dur} zoom={zoom} pan={pan} focus={focus}>
      <Paper color={paper} rot={rot} />
      {children}
    </Camera>
  </AbsoluteFill>
);

/**
 * Low camera across a real desk (like a phone propped on the table): blurred room behind (public/room.jpg),
 * wooden table (public/wood.jpg) and kraft paper (public/paper.jpg) receding in perspective.
 * Stand cut-outs on the paper around y 1450–1650. `horizon` = where the table meets the room.
 */
export const Tabletop: React.FC<{t: number; horizon?: number; children?: React.ReactNode}> = ({t, horizon = 1000, children}) => (
  <AbsoluteFill style={{background: '#140c06', overflow: 'visible'}}>
    <Img src={staticFile('room.jpg')} style={{position: 'absolute', left: -700 + Math.sin(t * 0.3) * 8, top: horizon - 1180, width: 2480, height: 1372, objectFit: 'cover', objectPosition: '50% 50%'}} />
    <AbsoluteFill style={{perspective: '1000px', perspectiveOrigin: `50% ${horizon - 420}px`}}>
      <div style={{position: 'absolute', left: -700, top: horizon, width: 2480, height: 2200, transformOrigin: '50% 0', transform: 'rotateX(74deg)',
        backgroundImage: `url(${staticFile('wood.jpg')})`, backgroundSize: '900px 900px', filter: 'brightness(0.8) saturate(1.1) blur(1.5px)'}} />
      <div style={{position: 'absolute', left: -60, top: horizon + 40, width: 1200, height: 1500, transformOrigin: '50% 0', transform: 'rotateX(74deg) rotateZ(-2deg)',
        backgroundImage: `url(${staticFile('paper.jpg')})`, backgroundSize: 'cover', boxShadow: '0 30px 40px rgba(0,0,0,0.5)'}} />
    </AbsoluteFill>
    {/* depth of field: soften the far edge, warm light from the left */}
    <AbsoluteFill style={{left: -800, right: -800, width: 2680, background: `linear-gradient(to bottom, rgba(20,10,4,0.0) ${horizon - 200}px, rgba(255,200,140,0.10) ${horizon}px, transparent ${horizon + 260}px)`}} />
    <AbsoluteFill style={{left: -800, right: -800, width: 2680, background: 'radial-gradient(ellipse 50% 60% at 40% 45%, rgba(255,190,120,0.10), transparent 65%)'}} />
    {children}
    <AbsoluteFill style={{left: -800, right: -800, width: 2680, background: 'radial-gradient(ellipse 45% 50% at 50% 55%, transparent 60%, rgba(0,0,0,0.5))', pointerEvents: 'none'}} />
  </AbsoluteFill>
);
