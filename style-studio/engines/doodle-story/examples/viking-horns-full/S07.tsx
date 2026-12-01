import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {Cutout, Guy} from '../../kit/doodle';
import {rect, circle} from '../../kit/shapes';

// A stage is drawn around Wagner; music notes float out.
const note = (x: number, y: number) => [circle(x, y, 24, 17, 'n' + x), `M${x + 22} ${y} L${x + 22} ${y - 95} Q${x + 55} ${y - 75} ${x + 62} ${y - 40}`];
const S07: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1, 1.08]} focus={[540, 1150]}>
    <Sketch t={t} items={[
      {d: rect(150, 860, 640, 560, 'stage'), at: 0.3, dur: 0.8},
      {d: 'M150 860 Q470 960 790 860', at: 1.15, dur: 0.5, color: COLORS.red, w: 10},
      {d: 'M150 860 Q250 1100 175 1420', at: 1.7, dur: 0.45, color: COLORS.red, w: 12},
      {d: 'M790 860 Q690 1100 765 1420', at: 2.2, dur: 0.45, color: COLORS.red, w: 12},
      ...note(860, 1000).map((d, i) => ({d, at: 2.8 + i * 0.3, dur: 0.3, fill: i ? undefined : COLORS.ink})),
      ...note(900, 1250).map((d, i) => ({d, at: 3.5 + i * 0.3, dur: 0.3, fill: i ? undefined : COLORS.ink})),
    ]} />
    <Cutout x={470} y={1400} s={0.72} t={t} at={0.9}>
      <Guy look={{hair: '#d9d4cc', shirt: '#3b3d4a', pants: '#2b2b33', boots: '#222', build: 'tall', tie: '#f2f2f2'}} t={t} mood="smile" wave />
    </Cutout>
  </Table>
);
export default S07;
