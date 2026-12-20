import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {MovingBg, Grain} from './backgrounds';
import type {Shot, Bg} from './storyboard';
import {CameraPush, FontFace} from './ui';
import {ShotView} from './shots';
import type {Storyboard} from './storyboard';

const defaultBg = (s: Shot): Bg =>
  s.bg ?? ({word: 'particles', statement: s.type === 'statement' && s.scene ? 'rays' : 'particles', spotlight: 'particles', grid: 'floor', counter: 'particles', ring: 'floor'} as const)[s.type];

// Entrée « whip » : le plan arrive en glissant avec un flou de mouvement.
const Whip: React.FC<{dir: number; children: React.ReactNode}> = ({dir, children}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 6], [1, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{transform: `translateY(${dir * t * 220}px)`, filter: `blur(${t * 16}px)`}}>{children}</AbsoluteFill>;
};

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
      {storyboard.audio ? <Audio src={staticFile(storyboard.audio)} /> : null}
      {storyboard.shots.map((shot, i) => {
        const frames = Math.max(1, Math.round(shot.duration * storyboard.fps));
        const seq = (
          <Sequence key={i} from={from} durationInFrames={frames}>
            <MovingBg bg={defaultBg(shot)} />
            <Whip dir={i % 2 ? 1 : -1}>
              <CameraPush durationInFrames={frames}>
                <ShotView shot={shot} frames={frames} />
              </CameraPush>
            </Whip>
            {i > 0 ? <CutFlash /> : null}
          </Sequence>
        );
        from += frames;
        return seq;
      })}
      <Grain />
    </AbsoluteFill>
  );
};
