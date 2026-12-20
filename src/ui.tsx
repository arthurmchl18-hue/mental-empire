import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';

export const RED = '#ff2a3a';
export const WHITE = '#f5f5f5';
export const FONT = 'MEInter';

export const FontFace: React.FC = () => (
  <style>{`
    @font-face { font-family: ${FONT}; font-weight: 900; src: url(${staticFile('fonts/Inter-Black.otf')}); }
    @font-face { font-family: ${FONT}; font-weight: 800; src: url(${staticFile('fonts/Inter-ExtraBold.otf')}); }
    @font-face { font-family: ${FONT}; font-weight: 500; src: url(${staticFile('fonts/Inter-Medium.otf')}); }
  `}</style>
);

// Fond commun : noir profond, halo rouge discret, vignette.
export const Backdrop: React.FC<{tint?: number}> = ({tint = 0.18}) => (
  <AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 45% at 50% 42%, rgba(120,10,20,${tint}) 0%, rgba(0,0,0,0) 70%)`,
      }}
    />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.85) 100%)'}} />
  </AbsoluteFill>
);

// Silhouette simple et lumineuse (création originale : tête ronde, corps en capsule).
export const Figure: React.FC<{x: number; y: number; scale?: number; color?: string; glow?: boolean; armUp?: boolean}> = ({
  x,
  y,
  scale = 1,
  color = WHITE,
  glow = true,
  armUp = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} style={{filter: glow ? `drop-shadow(0 0 14px ${color})` : undefined}}>
    <circle cx={0} cy={-238} r={26} fill={color} />
    <rect x={-24} y={-204} width={48} height={118} rx={24} fill={color} />
    <rect x={-22} y={-98} width={18} height={98} rx={9} fill={color} />
    <rect x={4} y={-98} width={18} height={98} rx={9} fill={color} />
    <rect x={-40} y={-200} width={16} height={92} rx={8} fill={color} transform="rotate(6 -32 -200)" />
    {armUp ? (
      <rect x={24} y={-200} width={16} height={92} rx={8} fill={color} transform="rotate(-150 32 -200)" />
    ) : (
      <rect x={24} y={-200} width={16} height={92} rx={8} fill={color} transform="rotate(-6 32 -200)" />
    )}
  </g>
);

// Entrée « punch » d'un plan : léger zoom arrière + fondu très court.
export const usePunch = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 180}});
  return {
    scale: interpolate(s, [0, 1], [1.18, 1]),
    opacity: interpolate(frame, [0, 3], [0, 1], {extrapolateRight: 'clamp'}),
    blur: interpolate(s, [0, 1], [14, 0]),
  };
};

// Lente poussée de caméra sur toute la durée du plan.
export const CameraPush: React.FC<{durationInFrames: number; children: React.ReactNode}> = ({durationInFrames, children}) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, durationInFrames], [1, 1.06]);
  return <AbsoluteFill style={{transform: `scale(${z})`}}>{children}</AbsoluteFill>;
};

export const GlowRing: React.FC<{cx: number; cy: number; r: number; progress?: number; width?: number}> = ({
  cx,
  cy,
  r,
  progress = 1,
  width = 10,
}) => {
  const c = 2 * Math.PI * r;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={RED}
      strokeWidth={width}
      strokeLinecap="round"
      strokeDasharray={`${c * progress} ${c}`}
      transform={`rotate(-90 ${cx} ${cy})`}
      style={{filter: `drop-shadow(0 0 18px ${RED}) drop-shadow(0 0 40px ${RED})`}}
    />
  );
};
