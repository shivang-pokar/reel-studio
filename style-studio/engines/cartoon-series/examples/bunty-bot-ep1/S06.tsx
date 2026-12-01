import React from 'react';
import {SceneProps, Camera, Sky, Stars, Moon, City, Chai, INK} from '../../kit/scene';
import {Character} from '../../kit/character';
import {BUNTY, BOT} from './cast';

// night, office emptied, Bunty with a cardboard box; the bot waves from his chair
const S06: React.FC<SceneProps> = ({t, dur, speaking}) => {
  const box = (
    <g>
      <rect x={-90} y={-70} width={180} height={120} rx={6} fill="#c99a5b" stroke={INK} strokeWidth={6} />
      <rect x={-60} y={-110} width={50} height={50} fill="#5fd38a" stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <Camera t={t} dur={dur} zoom={[1.12, 1.0]} pan={[0, -40]} focus={[540, 1200]}>
      <Sky top="#120f33" bottom="#3b2a6b" />
      <Stars t={t} n={50} />
      <Moon x={830} y={330} r={90} />
      <City y={1250} t={t} color="#23264d" />
      <rect x={-200} y={1400} width={1480} height={700} fill="#2a2440" stroke={INK} strokeWidth={8} />
      <rect x={640} y={1200} width={300} height={200} rx={20} fill="#6b4a8f" stroke={INK} strokeWidth={8} />
      <Character look={BOT} x={790} y={1420} s={1.15} t={t} talking={speaking === 'bot'} mood="happy" pose={speaking === 'bot' ? 'wave' : 'idle'} flip />
      <Character look={BUNTY} x={300} y={1450} s={1.3} t={t} talking={speaking === 'bunty'} mood="sad" pose="hold" holding={box} />
      <Chai x={560} y={1440} s={0.7} t={t} />
    </Camera>
  );
};
export default S06;
