import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {Cutout, Guy} from '../../kit/doodle';
import {check, circle} from '../../kit/shapes';
import {VIKING} from './cast';

// The real Viking: plain iron helmet, happy, and the hand ticks it.
const S10: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1.05, 1.12]} focus={[480, 1150]}>
    <Cutout x={420} y={1560} s={1.1} t={t} at={0.1} hop={t > 2.7 && t < 3.6}>
      <Guy look={{...VIKING, hat: 'helmet', hatColor: '#9a9790'}} t={t} mood="grin" wave={t > 2.6} />
    </Cutout>
    <Sketch t={t} items={[
      {d: circle(820, 960, 110, 110, 'ok'), at: 2.0, dur: 0.55, color: COLORS.green, w: 9},
      {d: check(820, 960, 60), at: 2.6, dur: 0.35, color: COLORS.green, w: 14},
      {text: 'REAL', x: 820, y: 1160, size: 70, anchor: 'middle', at: 3.1, dur: 0.4, color: COLORS.green},
    ]} />
  </Table>
);
export default S10;
