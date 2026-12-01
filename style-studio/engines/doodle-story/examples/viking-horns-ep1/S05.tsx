import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {Cutout, Guy} from '../../kit/doodle';
import {VIKING} from './cast';

// Cliffhanger: a big question mark is drawn next to a puzzled Viking.
const S05: React.FC<SceneProps> = ({t, dur}) => (
  <Table t={t} dur={dur} zoom={[1, 1.15]} focus={[600, 1150]}>
    <Cutout x={330} y={1520} s={0.95} t={t}>
      <Guy look={{...VIKING, hat: 'helmet', hatColor: '#b9b6ae'}} t={t} mood="worried" />
    </Cutout>
    <Sketch t={t} items={[
      {d: 'M640 930 Q650 760 800 760 Q950 765 945 900 Q940 1010 800 1050 L800 1170', at: 0.4, dur: 1.1, color: COLORS.orange, w: 22},
      {d: 'M790 1290 L805 1300', at: 1.7, dur: 0.2, color: COLORS.orange, w: 34},
    ]} />
  </Table>
);
export default S05;
