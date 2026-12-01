import React from 'react';
import {SceneProps, Camera, Sky, Burst, Sparkle} from '../../kit/scene';
import {Character} from '../../kit/character';
import {BOT, BOSS, BUNTY} from './cast';

// reveal: the bot pops up between them on a burst; both humans react
const S04: React.FC<SceneProps> = ({t, dur, speaking}) => {
  const rise = Math.min(1, t / 0.5);
  return (
    <Camera t={t} dur={dur} zoom={[1.15, 1.0]} focus={[540, 1100]}>
      <Sky top="#ff7a59" bottom="#ffd25e" />
      <Burst x={540} y={950} t={t} color="#fff3b0" r={1400} />
      <rect x={-200} y={1460} width={1480} height={600} fill="#e2603f" stroke="#16131f" strokeWidth={8} />
      <Character look={BUNTY} x={180} y={1500} s={1.0} t={t} mood="shocked" pose="panic" />
      <Character look={BOSS} x={900} y={1500} s={1.05} t={t} mood="shocked" pose="hold" flip />
      <Character look={BOT} x={540} y={1480 + (1 - rise) * 600} s={1.35} t={t} talking={speaking === 'bot'} mood="smug" pose="hips" />
      <Sparkle x={380} y={600} t={t} at={0.5} s={1.4} color="#fff" />
      <Sparkle x={720} y={540} t={t} at={0.7} s={1.1} color="#fff" />
    </Camera>
  );
};
export default S04;
