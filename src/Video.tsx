import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {MovingBg, Grain} from './backgrounds';
import type {Shot, Bg} from './storyboard';
import {CameraPush, FontFace} from './ui';
import {ShotView} from './shots';
import {SousTitres} from './SousTitres';
import type {Storyboard} from './storyboard';

const defaultBg = (s: Shot): Bg | null =>
  s.type === 'objet' ? null : s.bg ?? ({word: 'particles', statement: s.type === 'statement' && s.scene ? 'rays' : 'particles', spotlight: 'particles', grid: 'floor', counter: 'particles', ring: 'floor'} as const)[s.type];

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

// Voix off : soit le fichier entier, soit ses morceaux enchaînés (blancs raccourcis).
const Voix: React.FC<{src: string; segments?: [number, number][]; fps: number}> = ({src, segments, fps}) => {
  if (!segments) return <Audio src={staticFile(src)} />;
  let at = 0;
  return (
    <>
      {segments.map(([a, b], i) => {
        const debut = Math.round(at * fps);
        const n = Math.max(1, Math.round((b - a) * fps));
        at += b - a;
        return (
          <Sequence key={i} from={debut} durationInFrames={n}>
            <Audio src={staticFile(src)} startFrom={Math.round(a * fps)} endAt={Math.round(a * fps) + n} />
          </Sequence>
        );
      })}
    </>
  );
};

export const Video: React.FC<{storyboard: Storyboard}> = ({storyboard}) => {
  let from = 0;
  // Pendant les plans qui affichent déjà un grand texte, pas de sous-titre.
  const plages: [number, number][] = [];
  let t0 = 0;
  for (const s of storyboard.shots) {
    if (s.type !== 'objet') plages.push([t0, t0 + s.duration]);
    t0 += s.duration;
  }
  const masquer = (t: number) => plages.some(([a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <FontFace />
      {storyboard.audio ? <Voix src={storyboard.audio} segments={storyboard.segments} fps={storyboard.fps} /> : null}
      {storyboard.musique ? <Audio src={staticFile(storyboard.musique)} volume={0.16} /> : null}
      {storyboard.shots.map((shot, i) => {
        const frames = Math.max(1, Math.round(shot.duration * storyboard.fps));
        const seq = (
          <Sequence key={i} from={from} durationInFrames={frames}>
            {defaultBg(shot) ? <MovingBg bg={defaultBg(shot)!} /> : null}
            {shot.type === 'objet' ? (
              <ShotView shot={shot} frames={frames} index={i} />
            ) : (
              <Whip dir={i % 2 ? 1 : -1}>
                <CameraPush durationInFrames={frames}>
                  <ShotView shot={shot} frames={frames} index={i} />
                </CameraPush>
              </Whip>
            )}
            {i > 0 && shot.type !== 'objet' ? <CutFlash /> : null}
          </Sequence>
        );
        from += frames;
        return seq;
      })}
      {storyboard.mots ? <SousTitres mots={storyboard.mots} masquer={masquer} /> : null}
      <Grain />
    </AbsoluteFill>
  );
};
