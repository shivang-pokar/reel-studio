import React from 'react';
import {SceneProps, Table, COLORS} from '../../kit/paper';
import {Sketch} from '../../kit/sketch';
import {Cutout, Guy} from '../../kit/doodle';
import {cross} from '../../kit/shapes';
import {VIKING} from './cast';

// Hand crosses out the horns; the Viking's helmet loses them.
const S04: React.FC<SceneProps> = ({t, dur}) => {
  const hornless = t > 1.4;
  return (
    <Table t={t} dur={dur} zoom={[1, 1.1]} focus={[540, 1100]} tone="dark">
      <Cutout x={540} y={1600} s={1.15} t={t} sway={hornless ? 1 : 0.3}>
        <Guy look={{...VIKING, hat: hornless ? 'helmet' : 'viking', hatColor: '#b9b6ae'}} t={t} mood={hornless ? 'smile' : 'worried'} />
      </Cutout>
      {!hornless && <Sketch t={t} items={cross(540, 880, 230).map((d, i) => ({d, at: 0.3 + i * 0.45, dur: 0.4, color: COLORS.red, w: 16}))} />}
    </Table>
  );
};
export default S04;
