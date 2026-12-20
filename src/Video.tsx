import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {CameraPush, FontFace} from './ui';
import {ShotView} from './shots';
import type {Storyboard} from './storyboard';

// Flash très bref à chaque coupe, comme dans la référence.
const CutFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 3], [0.35, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#ff2a3a', opacity: o, mixBlendMode: 'screen'}} />;
};

export const Video: React.FC<{storyboard: Storyboard}> = ({storyboard}) => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <FontFace />
      {storyboard.shots.map((shot, i) => {
        const frames = Math.round(shot.duration * storyboard.fps);
        const seq = (
          <Sequence key={i} from={from} durationInFrames={frames}>
            <CameraPush durationInFrames={frames}>
              <ShotView shot={shot} frames={frames} />
            </CameraPush>
            {i > 0 ? <CutFlash /> : null}
          </Sequence>
        );
        from += frames;
        return seq;
      })}
    </AbsoluteFill>
  );
};
