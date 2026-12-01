import React from 'react';
import {SceneProps, Table} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {Cutout, Guy} from '../../kit/doodle';
import {boat, waves, seq} from '../../kit/shapes';
import {VIKING} from './cast';

// Viking pops up; the hand draws his boat and the sea beside him.
const S01: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1.08, 1]} focus={[540, 1200]}>
    <Sketch t={t} items={[
      ...seq(boat(720, 1420, 460), 0.6, {gap: 0.08, dur: 0.5}),
      {d: waves(470, 1470, 520, 7), at: 2.9, dur: 0.9, color: '#3f8fc0', w: 8},
    ]} />
    <Cutout x={280} y={1470} s={0.85} t={t} at={0.15}>
      <Guy look={VIKING} t={t} mood="o" />
    </Cutout>
  </Table>
);
export default S01;
