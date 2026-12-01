import React from 'react';
import {SceneProps, Camera, Sky, SpeedLines, Laptop, Sparkle, INK} from '../../kit/scene';
import {Character} from '../../kit/character';
import {BOT, BUNTY} from './cast';

// close-up: the bot types at hyper-speed, Bunty peeks in from the side
const S02: React.FC<SceneProps> = ({t, dur, speaking}) => {
  const papers = Math.min(6, Math.floor(t * 2.5));
  return (
    <Camera t={t} dur={dur} zoom={[1.05, 1.15]} pan={[-30, 0]} focus={[540, 1200]}>
      <Sky top="#6a5cff" bottom="#b28dff" />
      <SpeedLines t={t} n={22} />
      {Array.from({length: papers}, (_, i) => (
        <g key={i} transform={`translate(${720 + (i % 2) * 30} ${1120 - i * 28}) rotate(${(i % 3) * 4 - 4})`}>
          <rect x={-110} y={-20} width={220} height={150} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
          <rect x={-80} y={10} width={150} height={12} rx={6} fill="#c8cfdd" />
          <rect x={-80} y={40} width={110} height={12} rx={6} fill="#c8cfdd" />
        </g>
      ))}
      <rect x={-200} y={1260} width={1480} height={800} fill="#3d3570" stroke={INK} strokeWidth={8} />
      <Character look={BOT} x={500} y={1560} s={1.2} t={t} talking={speaking === 'bot'} mood="happy" pose="type" />
      <Laptop x={500} y={1560} s={1.05} t={t * 3} code screen="#5cff9d" />
      <Character look={BUNTY} x={890} y={1480} s={0.95} t={t} talking={speaking === 'bunty'} mood={speaking === 'bunty' ? 'angry' : 'shocked'} pose={speaking === 'bunty' ? 'point' : 'idle'} flip />
      <Sparkle x={300} y={800} t={t} at={1.6} s={1.3} color="#ffd25e" />
    </Camera>
  );
};
export default S02;
