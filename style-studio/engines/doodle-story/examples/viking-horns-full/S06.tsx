import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {underline, circle} from '../../kit/shapes';

// The hand writes the year big.
const S06: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1.12, 1.02]} rot={1.5}>
    <Sketch t={t} items={[
      {text: 'GERMANY', x: 540, y: 1000, size: 90, font: 'hand', anchor: 'middle', at: 0.4, dur: 0.7},
      {text: '1876', x: 540, y: 1260, size: 240, anchor: 'middle', at: 1.3, dur: 0.9, color: COLORS.red},
      {d: underline(300, 1310, 480), at: 2.3, dur: 0.4, color: COLORS.red, w: 9},
      {d: circle(540, 1180, 330, 210, 'yr'), at: 2.8, dur: 0.7, w: 5},
    ]} />
  </Table>
);
export default S06;
