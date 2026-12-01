import React from 'react';
import {SceneProps, Camera, Room, Window, Desk, Laptop, Chai, Sparkle} from '../../kit/scene';
import {Character} from '../../kit/character';
import {BUNTY} from './cast';

// wide office shot, push in on Bunty staring at his laptop
const S01: React.FC<SceneProps> = ({t, dur, speaking}) => (
  <Camera t={t} dur={dur} zoom={[1, 1.18]} focus={[420, 1250]}>
    <Room wall="#ffe1c2" floor="#c2895c" floorY={1420} />
    <Window x={640} y={560} t={t} />
    <rect x={120} y={640} width={260} height={180} rx={12} fill="#fff" stroke="#16131f" strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={150 + i * 56} y={790 - (i + 1) * 32} width={36} height={(i + 1) * 32} fill={['#ff5a5f', '#ffd25e', '#4fb0ff', '#5fd38a'][i]} />)}
    <Desk x={640} y={1200} w={560} />
    <Laptop x={700} y={1200} t={t} code />
    <Chai x={500} y={1200} s={0.8} t={t} />
    <Character look={BUNTY} x={330} y={1440} s={1.35} t={t} talking={speaking === 'bunty'} mood="shocked" pose="panic" gaze={1} />
    <Sparkle x={800} y={960} t={t} at={2.2} s={1.2} color="#ffd25e" />
    <Sparkle x={620} y={940} t={t} at={2.4} s={0.9} />
  </Camera>
);
export default S01;
