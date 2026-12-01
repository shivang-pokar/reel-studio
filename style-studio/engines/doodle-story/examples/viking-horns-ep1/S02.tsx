import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {Cutout, Guy} from '../../kit/doodle';
import {circle, arrow} from '../../kit/shapes';
import {VIKING} from './cast';

// Close on the Viking; the hand circles the horns and adds a question mark.
const S02: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1, 1.12]} focus={[520, 1000]}>
    <Cutout x={520} y={1560} s={1.25} t={t} at={0.1}>
      <Guy look={VIKING} t={t} mood="grin" />
    </Cutout>
    <Sketch t={t} items={[
      {d: circle(520, 870, 260, 120, 'horns'), at: 2.0, dur: 0.9, color: COLORS.red, w: 10},
      ...arrow(900, 700, 800, 820).map((d, i) => ({d, at: 3.0 + i * 0.4, dur: 0.4, color: COLORS.red, w: 9})),
      {text: '?', x: 920, y: 690, size: 170, at: 3.9, dur: 0.4, color: COLORS.red},
    ]} />
  </Table>
);
export default S02;
