// Un seul mot à l'écran, synchronisé avec la voix (comme les vidéos de référence).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Mot} from './storyboard';
import {FONT, RED} from './ui';

export const SousTitres: React.FC<{mots: Mot[]; masquer: (t: number) => boolean}> = ({mots, masquer}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = -1;
  for (let k = 0; k < mots.length && mots[k].t <= t + 0.02; k++) i = k;
  if (i < 0 || masquer(t)) return null;
  const m = mots[i];
  const fin = i + 1 < mots.length ? mots[i + 1].t : m.t + 0.8;
  if (t > fin + 0.3) return null;
  const local = t - m.t;
  const pop = interpolate(local, [0, 0.08], [0.82, 1], {extrapolateRight: 'clamp'});
  const mot = m.w.replace(/[«»"“”]/g, '').replace(/[.,;:!?…]+$/, '').toUpperCase();
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 400}}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: mot.length > 11 ? 74 : 92,
          letterSpacing: 1,
          color: m.rouge ? RED : '#fff',
          transform: `scale(${pop})`,
          textShadow: m.rouge ? `0 0 28px ${RED}` : '0 0 24px rgba(255,255,255,0.45), 0 4px 18px rgba(0,0,0,0.9)',
        }}
      >
        {mot}
      </div>
    </AbsoluteFill>
  );
};
