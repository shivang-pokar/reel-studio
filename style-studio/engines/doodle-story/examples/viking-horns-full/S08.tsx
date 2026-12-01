import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';

// The hand draws a plain helmet, then ADDS the horns — the moment the myth was made.
const S08: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1.02, 1.14]} focus={[540, 1150]} rot={-2}>
    <Sketch t={t} items={[
      {d: 'M330 1330 Q540 980 750 1330 Z', at: 0.3, dur: 0.9, fill: '#b9b6ae'},
      {d: 'M310 1335 Q540 1300 770 1335', at: 1.25, dur: 0.4, w: 10},
      {d: 'M370 1180 Q215 1120 250 930 Q300 1080 410 1110 Z', at: 2.2, dur: 0.8, fill: '#f4ecd8'},
      {d: 'M710 1180 Q865 1120 830 930 Q780 1080 670 1110 Z', at: 3.1, dur: 0.8, fill: '#f4ecd8'},
      {text: '+ HORNS!', x: 540, y: 1520, size: 80, anchor: 'middle', at: 4.1, dur: 0.6, color: COLORS.red},
    ]} />
  </Table>
);
export default S08;
