import React from 'react';
import {AbsoluteFill, Composition, staticFile} from 'remotion';
import {Episode, Timeline} from './Episode';

export const FPS = 30;

const meta = async ({props}: {props: {slug: string; tl: Timeline | null}}) => {
  const tl: Timeline = await fetch(staticFile(`episodes/${props.slug}/timeline.json`)).then((r) => r.json());
  return {durationInFrames: Math.ceil(tl.total * FPS), props: {...props, tl}};
};

/**
 * 16:9 version: shows the same 1080x1920 stage, framed wide around the action.
 * `wy` = top of the visible band in stage coordinates, `wh` = its height (default: room + table + drawings).
 */
const Wide: React.FC<{slug: string; tl: Timeline | null; wy?: number; wh?: number}> = ({slug, tl, wy = 560, wh = 1360}) => {
  const s = 1080 / wh;
  const x = (1920 - 1080 * s) / 2;
  return (
    <AbsoluteFill style={{background: '#140c06', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${x}px, ${-wy * s}px) scale(${s})`}}>
        <Episode slug={slug} tl={tl} />
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="Episode" component={Episode} fps={FPS} width={1080} height={1920} durationInFrames={FPS * 10}
      defaultProps={{slug: 'demo', tl: null as Timeline | null}} calculateMetadata={meta} />
    <Composition id="Wide" component={Wide} fps={FPS} width={1920} height={1080} durationInFrames={FPS * 10}
      defaultProps={{slug: 'demo', tl: null as Timeline | null, wy: 560, wh: 1360}} calculateMetadata={meta} />
  </>
);
