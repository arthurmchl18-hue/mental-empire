import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {RED} from './ui';
import type {Bg} from './storyboard';

const W = 1080;
const H = 1920;

// Sol en perspective qui défile vers la caméra, horizon rouge.
const Floor: React.FC = () => {
  const frame = useCurrentFrame();
  const horizon = 1080;
  const lines = [];
  for (let i = 0; i < 14; i++) {
    const t = ((i + (frame * 0.06) % 1) / 14) ** 2.2;
    const y = horizon + t * (H - horizon);
    lines.push(<line key={'h' + i} x1={0} x2={W} y1={y} y2={y} stroke="#fff" strokeOpacity={0.05 + t * 0.25} strokeWidth={1 + t * 2} />);
  }
  for (let i = -10; i <= 10; i++) {
    lines.push(<line key={'v' + i} x1={W / 2 + i * 18} y1={horizon} x2={W / 2 + i * 260} y2={H} stroke="#fff" strokeOpacity={0.12} strokeWidth={1.5} />);
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="hz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RED} stopOpacity={0} />
          <stop offset="0.5" stopColor={RED} stopOpacity={0.35} />
          <stop offset="1" stopColor={RED} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={horizon - 160} width={W} height={320} fill="url(#hz)" />
      {lines}
    </svg>
  );
};

// Poussière lumineuse qui monte lentement.
const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  const dots = Array.from({length: 90}, (_, i) => {
    const x = random('x' + i) * W + Math.sin(frame / 40 + i) * 20;
    const speed = 1 + random('s' + i) * 3;
    const y = (((random('y' + i) * H - frame * speed) % H) + H) % H;
    const r = 1.5 + random('r' + i) * 3.5;
    const red = random('c' + i) > 0.8;
    return <circle key={i} cx={x} cy={y} r={r} fill={red ? RED : '#fff'} opacity={0.15 + random('o' + i) * 0.45} />;
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'blur(0.6px)'}}>
      {dots}
    </svg>
  );
};

// Anneaux qui s'ouvrent depuis le centre, effet tunnel.
const Tunnel: React.FC = () => {
  const frame = useCurrentFrame();
  const rings = Array.from({length: 5}, (_, i) => {
    const t = ((i / 5 + frame / 170) % 1);
    const r = 40 + t ** 1.8 * 1300;
    return <circle key={i} cx={W / 2} cy={H / 2} r={r} fill="none" stroke={i % 3 === 0 ? RED : '#fff'} strokeOpacity={(1 - t) * 0.12} strokeWidth={2 + t * 4} />;
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {rings}
    </svg>
  );
};

// Faisceaux de lumière qui balaient depuis le haut.
const Rays: React.FC = () => {
  const frame = useCurrentFrame();
  const beams = Array.from({length: 5}, (_, i) => {
    const a = Math.sin(frame / 35 + i * 1.3) * 18 + (i - 2) * 14;
    return (
      <polygon
        key={i}
        points={`${W / 2 - 18},-40 ${W / 2 + 18},-40 ${W / 2 + 140},${H} ${W / 2 - 140},${H}`}
        fill={i === 2 ? RED : '#fff'}
        opacity={i === 2 ? 0.06 : 0.03}
        transform={`rotate(${a} ${W / 2} -40)`}
      />
    );
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'blur(18px)'}}>
      {beams}
    </svg>
  );
};

// Grain de film animé, très léger.
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={W / 2} height={H / 2} style={{position: 'absolute', inset: 0, width: W, height: H, opacity: 0.09, mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={frame % 12} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  );
};

export const MovingBg: React.FC<{bg: Bg}> = ({bg}) => (
  <AbsoluteFill>
    {bg === 'floor' ? <Floor /> : null}
    {bg === 'particles' ? <Particles /> : null}
    {bg === 'tunnel' ? <Tunnel /> : null}
    {bg === 'rays' ? <Rays /> : null}
    {bg !== 'particles' ? (
      <AbsoluteFill style={{opacity: 0.5}}>
        <Particles />
      </AbsoluteFill>
    ) : null}
  </AbsoluteFill>
);
