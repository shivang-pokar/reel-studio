import React from 'react';
import {SceneProps, Camera, Room, INK} from '../../kit/scene';
import {Character} from '../../kit/character';
import {BOSS, BUNTY} from './cast';

// boss bursts through the door holding the report; low angle, slight shake on entry
const S03: React.FC<SceneProps> = ({t, dur, speaking}) => {
  const enter = Math.min(1, t / 0.6);
  const bossX = 1300 - 590 * (1 - Math.pow(1 - enter, 3));
  const report = (
    <g transform="rotate(-12)">
      <rect x={-60} y={-90} width={120} height={160} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
      <rect x={-40} y={-60} width={80} height={10} rx={5} fill="#ffd25e" />
      <rect x={-40} y={-30} width={60} height={10} rx={5} fill="#c8cfdd" />
    </g>
  );
  return (
    <Camera t={t} dur={dur} zoom={[1.1, 1.0]} focus={[540, 1300]} shake={t < 0.5 ? 0.8 : 0}>
      <Room wall="#cfe6ff" floor="#8f6a4f" floorY={1440} />
      <rect x={700} y={560} width={300} height={880} rx={10} fill="#7c4f33" stroke={INK} strokeWidth={8} />
      <rect x={1000} y={560} width={90} height={880} fill="#5a3a26" stroke={INK} strokeWidth={8} transform={`skewY(${-12 * enter})`} />
      <rect x={150} y={420} width={330} height={110} rx={16} fill="#5b4a8f" stroke={INK} strokeWidth={8} />
      <text x={315} y={495} textAnchor="middle" fontSize={56} fontWeight={800} fill="#fff" fontFamily="sans-serif">CABIN</text>
      <Character look={BUNTY} x={280} y={1470} s={1.2} t={t} talking={speaking === 'bunty'} mood={speaking === 'bunty' ? 'smug' : 'scared'} pose={speaking === 'bunty' ? 'hips' : 'panic'} />
      <Character look={BOSS} x={bossX} y={1480} s={1.35} t={t} talking={speaking === 'boss'} mood="excited" pose="hold" walk={enter < 1} flip holding={report} />
    </Camera>
  );
};
export default S03;
