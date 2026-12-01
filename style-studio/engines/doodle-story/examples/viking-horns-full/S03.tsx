import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {circle, underline} from '../../kit/shapes';

// The hand draws the one real helmet (round, with an eye guard) and writes "1".
const helmet = [
  'M330 1250 Q540 880 750 1250 Z',
  'M330 1250 Q540 1210 750 1250',
  'M540 905 L540 1240',
  'M430 1250 Q445 1345 520 1330 L540 1240 L560 1330 Q635 1345 650 1250',
];
const S03: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1.04, 1]} paper="#cfae84" rot={1.2}>
    <Sketch t={t} items={[
      {d: helmet[0], at: 0.4, dur: 1.0, fill: '#b9b6ae'},
      {d: helmet[1], at: 1.45, dur: 0.4},
      {d: helmet[2], at: 1.9, dur: 0.35},
      {d: helmet[3], at: 2.3, dur: 0.8, fill: '#8d8a82'},
      {d: circle(840, 900, 95, 95, 'one'), at: 3.2, dur: 0.6, color: COLORS.red, w: 9},
      {text: '1', x: 812, y: 945, size: 130, at: 3.85, dur: 0.3, color: COLORS.red},
      {text: 'GJERMUNDBU, 1943', x: 540, y: 1480, size: 54, font: 'hand', anchor: 'middle', at: 4.3, dur: 0.9},
      {d: underline(330, 1500, 420), at: 5.25, dur: 0.4},
    ]} />
  </Table>
);
export default S03;
