import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch, Stroke} from '../../kit/sketch';
import {arrow} from '../../kit/shapes';

// One horned helmet becomes three: the myth spreads.
const helmet = (cx: number, cy: number, s: number, at: number): Stroke[] => [
  {d: `M${cx - 120 * s} ${cy} Q${cx} ${cy - 200 * s} ${cx + 120 * s} ${cy} Z`, at, dur: 0.45, fill: '#b9b6ae'},
  {d: `M${cx - 95 * s} ${cy - 70 * s} Q${cx - 190 * s} ${cy - 110 * s} ${cx - 165 * s} ${cy - 215 * s} Q${cx - 140 * s} ${cy - 130 * s} ${cx - 70 * s} ${cy - 110 * s} Z`, at: at + 0.5, dur: 0.3, fill: '#f4ecd8'},
  {d: `M${cx + 95 * s} ${cy - 70 * s} Q${cx + 190 * s} ${cy - 110 * s} ${cx + 165 * s} ${cy - 215 * s} Q${cx + 140 * s} ${cy - 130 * s} ${cx + 70 * s} ${cy - 110 * s} Z`, at: at + 0.85, dur: 0.3, fill: '#f4ecd8'},
];
const S09: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1.1, 1]} rot={1}>
    <Sketch t={t} items={[
      ...helmet(540, 1050, 1, 0.3),
      ...arrow(450, 1100, 290, 1300).map((d, i) => ({d, at: 1.6 + i * 0.25, dur: 0.25})),
      ...arrow(630, 1100, 790, 1300).map((d, i) => ({d, at: 2.15 + i * 0.25, dur: 0.25})),
      ...helmet(250, 1500, 0.8, 2.8),
      ...helmet(830, 1500, 0.8, 4.0),
      {text: 'MYTH', x: 540, y: 1660, size: 90, anchor: 'middle', at: 5.2, dur: 0.5, color: COLORS.red},
    ]} />
  </Table>
);
export default S09;
