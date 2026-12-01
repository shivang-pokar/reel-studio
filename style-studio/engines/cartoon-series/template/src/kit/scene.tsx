// cartoon-series scene kit — backgrounds, places and props, drawn in SVG.
// Canvas 1080x1920 (9:16). Every scene draws inside <Camera>.
import React from 'react';

export const INK = '#16131f';
export const LW = 8;

export type SceneProps = {
  t: number; // seconds since this scene started
  dur: number; // scene length (s)
  speaking: string | null; // cast id talking right now
  line: string | null;
};

const ease = (u: number) => u * u * (3 - 2 * u);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
let _id = 0;
const useId = (p: string) => React.useMemo(() => `${p}_${++_id}`, [p]);

/** Camera: zoom from→to, pan [dx,dy], optional shake (0..1). Never leave a shot static. */
export const Camera: React.FC<{
  t: number; dur: number; zoom?: [number, number]; pan?: [number, number]; focus?: [number, number]; shake?: number; children: React.ReactNode;
}> = ({t, dur, zoom = [1, 1.07], pan = [0, 0], focus = [540, 1150], shake = 0, children}) => {
  const e = ease(clamp01(t / Math.max(0.1, dur)));
  const z = zoom[0] + (zoom[1] - zoom[0]) * e;
  const sx = shake * (Math.sin(t * 47) * 10 + Math.sin(t * 31) * 6);
  const sy = shake * Math.cos(t * 39) * 8;
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${focus[0] + pan[0] * e + sx} ${focus[1] + pan[1] * e + sy}) scale(${z}) translate(${-focus[0]} ${-focus[1]})`}>
        {children}
      </g>
    </svg>
  );
};

export const Sky: React.FC<{top: string; bottom: string}> = ({top, bottom}) => {
  const id = useId('sky');
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id})`} />
    </>
  );
};

export const Stars: React.FC<{t: number; n?: number; maxY?: number}> = ({t, n = 60, maxY = 1000}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = (i * 263 + 41) % 1200 - 60;
      const y = (i * 157 + 23) % maxY;
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7));
      const r = 2 + (i % 4);
      return i % 7 === 0
        ? <path key={i} d={`M ${x} ${y - r * 3} L ${x + r} ${y} L ${x} ${y + r * 3} L ${x - r} ${y} Z`} fill="#fff" opacity={a} />
        : <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={a} />;
    })}
  </g>
);

export const Sun: React.FC<{x: number; y: number; r?: number; t?: number; color?: string}> = ({x, y, r = 105, t = 0, color = '#ffd25e'}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${t * 12})`}>
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={-9} y={-r - 60} width={18} height={40} rx={9} fill={color} opacity={0.8} transform={`rotate(${i * 30})`} />
      ))}
    </g>
    <circle r={r} fill={color} stroke={INK} strokeWidth={LW} />
    <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.22} fill="#fff" opacity={0.35} />
  </g>
);

export const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 80}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.7} fill="#fff6d6" opacity={0.12} />
    <circle r={r} fill="#fff6d6" stroke={INK} strokeWidth={LW} />
    <circle cx={-r * 0.3} cy={-r * 0.15} r={r * 0.17} fill="#e9dfb8" />
    <circle cx={r * 0.28} cy={r * 0.32} r={r * 0.11} fill="#e9dfb8" />
  </g>
);

export const Cloud: React.FC<{x: number; y: number; s?: number; t?: number; speed?: number; color?: string}> = ({x, y, s = 1, t = 0, speed = 14, color = '#fff'}) => {
  const cx = ((x + t * speed + 400) % 1700) - 400;
  return (
    <g transform={`translate(${cx} ${y}) scale(${s})`}>
      <path d="M -150 40 Q -170 -20 -100 -30 Q -90 -100 -10 -90 Q 50 -140 110 -70 Q 180 -70 170 0 Q 200 40 150 50 Z" fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    </g>
  );
};

export const Hills: React.FC<{y: number; colors?: string[]}> = ({y, colors = ['#9bd67a', '#6fbf5f', '#4ea350']}) => (
  <g>
    {colors.map((c, i) => {
      const yy = y + i * 100, o = i * 260;
      return <path key={i} d={`M -300 ${yy} C ${-100 + o} ${yy - 170}, ${250 + o} ${yy - 170}, ${450 + o} ${yy} S ${950 + o} ${yy + 40}, 1400 ${yy - 60} V 2300 H -300 Z`} fill={c} stroke={INK} strokeWidth={LW} />;
    })}
  </g>
);

export const Ground: React.FC<{y: number; color?: string; dots?: string}> = ({y, color = '#8ccf68', dots}) => (
  <g>
    <rect x={-300} y={y} width={1680} height={2400 - y} fill={color} stroke={INK} strokeWidth={LW} />
    {dots && Array.from({length: 22}, (_, i) => <ellipse key={i} cx={(i * 211) % 1200 - 60} cy={y + 50 + ((i * 97) % 400)} rx={26} ry={9} fill={dots} opacity={0.6} />)}
  </g>
);

export const Road: React.FC<{y: number; t?: number; speed?: number}> = ({y, t = 0, speed = 0}) => (
  <g>
    <rect x={-300} y={y} width={1680} height={2400 - y} fill="#4b4d5c" stroke={INK} strokeWidth={LW} />
    <rect x={-300} y={y} width={1680} height={30} fill="#c9c3b5" stroke={INK} strokeWidth={LW} />
    {Array.from({length: 10}, (_, i) => (
      <rect key={i} x={((i * 220 - t * speed) % 2200 + 2200) % 2200 - 400} y={y + 190} width={120} height={20} rx={10} fill="#ffe28a" />
    ))}
  </g>
);

export const City: React.FC<{y: number; t?: number; color?: string; night?: boolean}> = ({y, t = 0, color = '#3a3f6e', night = true}) => (
  <g>
    {[[-80, 420, 190], [110, 600, 160], [270, 330, 200], [470, 680, 170], [640, 460, 190], [830, 560, 160], [990, 380, 200]].map(([x, h, w], i) => (
      <g key={i}>
        <rect x={x} y={y - h} width={w} height={h + 600} fill={color} stroke={INK} strokeWidth={LW} />
        {i % 3 === 1 && <rect x={x + w / 2 - 4} y={y - h - 70} width={8} height={70} fill={INK} />}
        {Array.from({length: Math.floor(h / 80) * 3}, (_, k) => {
          const on = night && Math.sin(k * 5.1 + i * 2.3 + Math.floor(t * 0.8)) > -0.1;
          return <rect key={k} x={x + 20 + (k % 3) * ((w - 40) / 3)} y={y - h + 34 + Math.floor(k / 3) * 80} width={(w - 40) / 3 - 14} height={40} rx={6} fill={on ? '#ffd86b' : night ? '#2a2e55' : '#bfe3ff'} />;
        })}
      </g>
    ))}
  </g>
);

/** Indoor room: wall + skirting + floor with perspective boards. */
export const Room: React.FC<{wall?: string; floor?: string; floorY?: number; pattern?: boolean}> = ({wall = '#ffe1c2', floor = '#c2895c', floorY = 1400, pattern = true}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={floorY + 300} fill={wall} />
    {pattern && Array.from({length: 40}, (_, i) => <circle key={i} cx={(i % 8) * 160 - 40} cy={Math.floor(i / 8) * 280 + 60} r={10} fill="#000" opacity={0.05} />)}
    <rect x={-300} y={floorY - 36} width={1680} height={36} fill="#fff" stroke={INK} strokeWidth={LW} />
    <rect x={-300} y={floorY} width={1680} height={900} fill={floor} stroke={INK} strokeWidth={LW} />
    {Array.from({length: 9}, (_, i) => <line key={i} x1={-300 + i * 210} y1={floorY} x2={-700 + i * 310} y2={2200} stroke={INK} strokeWidth={4} opacity={0.22} />)}
  </g>
);

export const Window: React.FC<{x: number; y: number; w?: number; h?: number; night?: boolean; t?: number}> = ({x, y, w = 320, h = 380, night, t = 0}) => {
  const id = useId('win');
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#1d2257' : '#6cc3ff'} />
          <stop offset="1" stopColor={night ? '#55408a' : '#d6f0ff'} />
        </linearGradient>
        <clipPath id={id + 'c'}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x - 20} y={y - 20} width={w + 40} height={h + 40} rx={18} fill="#fff" stroke={INK} strokeWidth={LW} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
      <g clipPath={`url(#${id}c)`}>
        {night ? <circle cx={x + w * 0.72} cy={y + h * 0.28} r={34} fill="#fff6d6" /> : <Cloud x={x - 100} y={y + h * 0.35} s={0.45} t={t} speed={20} />}
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={LW} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={INK} strokeWidth={LW} />
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={INK} strokeWidth={LW} />
    </g>
  );
};

export const Tree: React.FC<{x: number; y: number; s?: number; t?: number; color?: string; kind?: 'round' | 'pine' | 'palm'}> = ({x, y, s = 1, t = 0, color = '#4fb256', kind = 'round'}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 1.3 + x * 0.01) * 2})`}>
    {kind === 'palm' ? (
      <>
        <path d="M -14 0 Q -30 -200 20 -400 L 44 -396 Q 0 -200 18 0 Z" fill="#a9733f" stroke={INK} strokeWidth={LW} />
        {[-150, -100, -40, 30, 90, 150].map((a, i) => (
          <path key={i} d="M 30 -400 q 90 -50 190 20 q -100 -10 -190 -20 Z" fill={color} stroke={INK} strokeWidth={LW - 2} strokeLinejoin="round" transform={`rotate(${a + Math.sin(t * 2 + i) * 4} 30 -400)`} />
        ))}
      </>
    ) : kind === 'pine' ? (
      <>
        <rect x={-20} y={-90} width={40} height={95} fill="#8a5a3a" stroke={INK} strokeWidth={LW} />
        {[0, 1, 2].map((k) => <path key={k} d={`M ${-160 + k * 34} ${-80 - k * 120} L 0 ${-330 - k * 120} L ${160 - k * 34} ${-80 - k * 120} Z`} fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />)}
      </>
    ) : (
      <>
        <path d="M -24 0 L -18 -190 L 18 -190 L 24 0 Z" fill="#8a5a3a" stroke={INK} strokeWidth={LW} />
        <path d="M -150 -230 Q -190 -380 -60 -400 Q 0 -480 80 -400 Q 200 -380 160 -240 Q 140 -150 0 -170 Q -140 -150 -150 -230 Z" fill={color} stroke={INK} strokeWidth={LW} />
        <circle cx={-60} cy={-340} r={30} fill="#fff" opacity={0.2} />
      </>
    )}
  </g>
);

export const House: React.FC<{x: number; y: number; s?: number; wall?: string; roof?: string; lit?: boolean}> = ({x, y, s = 1, wall = '#ffd59b', roof = '#e8573f', lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-180} y={-270} width={360} height={270} fill={wall} stroke={INK} strokeWidth={LW} />
    <path d="M -230 -255 L 0 -450 L 230 -255 Z" fill={roof} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <rect x={-50} y={-160} width={100} height={160} rx={50} fill="#7c4f33" stroke={INK} strokeWidth={LW} />
    {[-125, 125].map((wx) => <rect key={wx} x={wx - 38} y={-220} width={76} height={76} rx={10} fill={lit ? '#ffe07a' : '#9fd4ff'} stroke={INK} strokeWidth={LW} />)}
  </g>
);

export const Desk: React.FC<{x: number; y: number; w?: number; color?: string}> = ({x, y, w = 480, color = '#d39a63'}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={40} rx={10} fill={color} stroke={INK} strokeWidth={LW} />
    <rect x={x - w / 2 + 26} y={y + 40} width={30} height={230} fill={color} stroke={INK} strokeWidth={LW} />
    <rect x={x + w / 2 - 56} y={y + 40} width={30} height={230} fill={color} stroke={INK} strokeWidth={LW} />
  </g>
);

/** Laptop open on a surface; `glow` shows a lit screen, `code` draws scrolling code lines. */
export const Laptop: React.FC<{x: number; y: number; s?: number; t?: number; code?: boolean; screen?: string}> = ({x, y, s = 1, t = 0, code, screen = '#7cd3ff'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 -200 L 150 -200 L 150 -10 L -150 -10 Z" fill="#3d4256" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <rect x={-130} y={-182} width={260} height={156} rx={6} fill={screen} />
    {code && Array.from({length: 6}, (_, i) => {
      const w = 60 + ((i * 53 + Math.floor(t * 4)) % 140);
      return <rect key={i} x={-112 + (i % 2) * 20} y={-168 + i * 24} width={w} height={11} rx={5} fill={['#16131f', '#ff6b8a', '#2f6b3f'][i % 3]} opacity={0.7} />;
    })}
    <path d="M -190 0 L 190 0 L 160 -14 L -160 -14 Z" fill="#b9bfd3" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
  </g>
);

export const Phone: React.FC<{x?: number; y?: number; s?: number; screen?: string; t?: number; ping?: boolean}> = ({x = 0, y = 0, s = 1, screen = '#7cd3ff', t = 0, ping}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${ping ? Math.sin(t * 40) * 6 : 0})`}>
    <rect x={-40} y={-75} width={80} height={150} rx={16} fill="#2b2f40" stroke={INK} strokeWidth={LW - 2} />
    <rect x={-30} y={-62} width={60} height={118} rx={8} fill={screen} />
    {ping && <circle cx={34} cy={-70} r={20} fill="#ff4d6a" stroke={INK} strokeWidth={4} />}
  </g>
);

/** Cup of chai with rising steam. */
export const Chai: React.FC<{x?: number; y?: number; s?: number; t?: number}> = ({x = 0, y = 0, s = 1, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-18, 6].map((sx, i) => (
      <path key={i} d={`M ${sx} -70 q ${14 + Math.sin(t * 3 + i) * 8} -30 0 -60 q -14 -30 0 -60`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
    ))}
    <path d="M -45 -60 L 45 -60 L 35 10 L -35 10 Z" fill="#f4f1ea" stroke={INK} strokeWidth={LW - 2} strokeLinejoin="round" />
    <ellipse cx={0} cy={-60} rx={45} ry={10} fill="#c9844a" stroke={INK} strokeWidth={4} />
    <path d="M 42 -45 q 34 6 22 34 q -8 10 -26 4" fill="none" stroke={INK} strokeWidth={7} />
  </g>
);

export const Car: React.FC<{x: number; y: number; s?: number; t?: number; color?: string; flip?: boolean}> = ({x, y, s = 1, t = 0, color = '#ff5a5f', flip}) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t * 14)) * -4}) scale(${flip ? -s : s} ${s})`}>
    <path d="M -230 -40 L -230 -120 Q -220 -150 -170 -150 L -110 -150 L -50 -230 L 110 -230 L 170 -150 L 220 -140 Q 240 -130 240 -100 L 240 -40 Z" fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <path d="M -30 -210 L 90 -210 L 135 -155 L -75 -155 Z" fill="#bfe8ff" stroke={INK} strokeWidth={LW - 2} />
    {[-140, 150].map((wx) => (
      <g key={wx} transform={`translate(${wx} -40) rotate(${t * 600})`}>
        <circle r={52} fill={INK} />
        <circle r={22} fill="#d8d8e0" />
        <rect x={-4} y={-22} width={8} height={44} fill={INK} />
      </g>
    ))}
  </g>
);

export const Building: React.FC<{x: number; y: number; w?: number; h?: number; color?: string; sign?: string; signColor?: string}> = ({x, y, w = 420, h = 700, color = '#7a8cff', sign, signColor = '#ffd25e'}) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={color} stroke={INK} strokeWidth={LW} />
    {Array.from({length: Math.floor((h - 200) / 110) * 3}, (_, k) => (
      <rect key={k} x={x - w / 2 + 40 + (k % 3) * ((w - 80) / 3)} y={y - h + 150 + Math.floor(k / 3) * 110} width={(w - 80) / 3 - 20} height={70} rx={8} fill="#d6f0ff" stroke={INK} strokeWidth={5} />
    ))}
    <rect x={x - 60} y={y - 160} width={120} height={160} fill="#3d4256" stroke={INK} strokeWidth={LW} />
    {sign && (
      <g>
        <rect x={x - w / 2 + 30} y={y - h + 30} width={w - 60} height={80} rx={14} fill={signColor} stroke={INK} strokeWidth={LW} />
        <text x={x} y={y - h + 86} textAnchor="middle" fontSize={50} fontWeight={800} fill={INK} fontFamily="Fredoka, sans-serif">{sign}</text>
      </g>
    )}
  </g>
);

/** Speed / action lines streaking horizontally. */
export const SpeedLines: React.FC<{t: number; color?: string; n?: number}> = ({t, color = '#fff', n = 20}) => (
  <g opacity={0.65}>
    {Array.from({length: n}, (_, i) => {
      const y = (i * 97) % 1920;
      const x = ((i * 311 + t * 2800) % 1800) - 400;
      return <rect key={i} x={x} y={y} width={200 + (i % 3) * 90} height={9} rx={5} fill={color} />;
    })}
  </g>
);

/** Radial "shock" burst behind a reveal. */
export const Burst: React.FC<{x: number; y: number; t: number; color?: string; r?: number}> = ({x, y, t, color = '#ffd25e', r = 520}) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 20})`} opacity={0.85}>
    {Array.from({length: 16}, (_, i) => (
      <path key={i} d={`M 0 0 L ${r} -60 L ${r} 60 Z`} fill={i % 2 ? color : 'transparent'} transform={`rotate(${i * 22.5})`} />
    ))}
  </g>
);

/** Little sparkle that pops in at `at` seconds. */
export const Sparkle: React.FC<{x: number; y: number; t: number; at?: number; s?: number; color?: string}> = ({x, y, t, at = 0, s = 1, color = '#fff'}) => {
  const u = clamp01((t - at) / 0.5);
  if (u <= 0 || u >= 1) return null;
  const k = Math.sin(u * Math.PI) * s;
  return <path transform={`translate(${x} ${y}) scale(${k}) rotate(${u * 90})`} d="M 0 -50 Q 8 -8 50 0 Q 8 8 0 50 Q -8 8 -50 0 Q -8 -8 0 -50 Z" fill={color} stroke={INK} strokeWidth={5} />;
};

/** Thought / speech bubble with an emoji-ish icon or short text inside. */
export const Bubble: React.FC<{x: number; y: number; t: number; text: string; thought?: boolean; s?: number}> = ({x, y, t, text, thought, s = 1}) => {
  const pop = clamp01(t / 0.25);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * pop)})`} opacity={pop}>
      {thought
        ? [0, 1].map((i) => <circle key={i} cx={-90 - i * 40} cy={110 + i * 50} r={20 - i * 7} fill="#fff" stroke={INK} strokeWidth={5} />)
        : <path d="M -60 70 L -110 150 L -10 80 Z" fill="#fff" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
      <rect x={-170} y={-90} width={340} height={170} rx={80} fill="#fff" stroke={INK} strokeWidth={LW} />
      <text x={0} y={20} textAnchor="middle" fontSize={text.length > 6 ? 54 : 84} fontWeight={800} fill={INK} fontFamily="Fredoka, sans-serif">{text}</text>
    </g>
  );
};
