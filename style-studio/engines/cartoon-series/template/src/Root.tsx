import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Episode, Timeline} from './Episode';

export const FPS = 30;

export const Root: React.FC = () => (
  <Composition
    id="Episode"
    component={Episode}
    fps={FPS}
    width={1080}
    height={1920}
    durationInFrames={FPS * 10}
    defaultProps={{slug: 'demo', tl: null as Timeline | null}}
    calculateMetadata={async ({props}) => {
      const tl: Timeline = await fetch(staticFile(`episodes/${props.slug}/timeline.json`)).then((r) => r.json());
      return {durationInFrames: Math.ceil(tl.total * FPS), props: {...props, tl}};
    }}
  />
);
