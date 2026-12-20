import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Figure, GlowRing, RED} from './ui';

// Photo de profil : silhouette blanche dans un anneau rouge, fond noir.
export const Avatar: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #2a0508 0%, #050505 62%)'}}>
    <svg width={1080} height={1080} viewBox="0 0 1080 1080">
      <GlowRing cx={540} cy={540} r={380} width={22} />
      <ellipse cx={540} cy={790} rx={190} ry={26} fill={RED} opacity={0.35} style={{filter: 'blur(14px)'}} />
      <Figure x={540} y={790} scale={1.85} />
    </svg>
  </AbsoluteFill>
);
