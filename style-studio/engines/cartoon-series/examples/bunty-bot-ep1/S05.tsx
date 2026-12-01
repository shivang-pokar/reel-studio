import React from 'react';
import {SceneProps, Camera, Sky, City, Bubble, INK} from '../../kit/scene';
import {Character} from '../../kit/character';
import {BOSS, BOT} from './cast';

// boss's office at the top floor, scheming; a thought bubble pops
const S05: React.FC<SceneProps> = ({t, dur, speaking}) => (
  <Camera t={t} dur={dur} zoom={[1, 1.1]} pan={[40, 0]} focus={[540, 1100]}>
    <Sky top="#2b6fd6" bottom="#9fd4ff" />
    <City y={1300} t={t} color="#4a5aa8" night={false} />
    <rect x={-200} y={-200} width={130} height={2400} fill="#3a2f55" />
    <rect x={1150} y={-200} width={130} height={2400} fill="#3a2f55" />
    <rect x={-200} y={1380} width={1480} height={700} fill="#3a2f55" stroke={INK} strokeWidth={8} />
    <rect x={160} y={1260} width={760} height={50} rx={12} fill="#6b4a2f" stroke={INK} strokeWidth={8} />
    <Character look={BOT} x={820} y={1420} s={0.9} t={t} mood="happy" pose="wave" />
    <Character look={BOSS} x={380} y={1470} s={1.4} t={t} talking={speaking === 'boss'} mood={speaking === 'boss' ? 'smug' : 'thinking'} pose="think" />
    <Bubble x={640} y={560} t={t - 0.3} text="₹₹₹" thought s={1.1} />
  </Camera>
);
export default S05;
