import React from 'react';
import {interpolate, random, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Figure, RED, WHITE} from './ui';
import type {Scene} from './storyboard';

// Scènes illustrées animées, dessinées en code, centrées dans une zone 1080 x 900.
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const glow = (c: string) => ({filter: `drop-shadow(0 0 12px ${c})`});

const House: React.FC = () => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [0, 20], [0, 1], clamp);
  const light = interpolate(f, [18, 26], [0, 1], clamp);
  const len = 2400;
  return (
    <g>
      <path
        d="M240 820 L240 480 L540 260 L840 480 L840 820 Z"
        fill="none"
        stroke={WHITE}
        strokeWidth={8}
        strokeDasharray={len}
        strokeDashoffset={len * (1 - draw)}
        style={glow('#fff')}
      />
      <rect x={470} y={560} width={140} height={120} fill={RED} opacity={light} style={glow(RED)} />
      <g opacity={light}>
        <rect x={300} y={760} width={220} height={40} rx={18} fill="#ddd" />
        <Figure x={720} y={820} scale={0.55} />
      </g>
    </g>
  );
};

const Box: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const boxes = [0, 1, 2, 3, 4].map((i) => {
    const s = spring({frame: f - i * 4, fps, config: {damping: 10}});
    const y = interpolate(s, [0, 1], [-600, 0]);
    const x = 250 + i * 145;
    return (
      <g key={i} transform={`translate(${x} ${560 + y}) rotate(${(i - 2) * 4})`}>
        <rect x={-60} y={-120} width={120} height={240} rx={8} fill="none" stroke={i === 2 ? RED : WHITE} strokeWidth={7} style={glow(i === 2 ? RED : '#fff')} />
        <circle cx={0} cy={-20} r={30} fill="none" stroke={i === 2 ? RED : WHITE} strokeWidth={5} />
      </g>
    );
  });
  return <g>{boxes}</g>;
};

const Coins: React.FC = () => {
  const f = useCurrentFrame();
  const coins = Array.from({length: 26}, (_, i) => {
    const delay = random('d' + i) * 30;
    const x = 200 + random('x' + i) * 680;
    const t = interpolate(f, [delay, delay + 18], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
    const stack = Math.floor(i / 6);
    const y = interpolate(t, [0, 1], [-100, 800 - stack * 26 - random('h' + i) * 40]);
    return <ellipse key={i} cx={x} cy={y} rx={46} ry={16} fill="none" stroke={i % 5 === 0 ? RED : WHITE} strokeWidth={6} style={glow(i % 5 === 0 ? RED : '#fff')} />;
  });
  return <g>{coins}</g>;
};

const Chart: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 40], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const pts = [
    [160, 780],
    [300, 740],
    [420, 760],
    [540, 640],
    [660, 600],
    [760, 420],
    [900, 220],
  ];
  const d = pts.map((pt, i) => `${i ? 'L' : 'M'}${pt[0]} ${pt[1]}`).join(' ');
  const len = 1400;
  const bars = pts.map((pt, i) => {
    const h = interpolate(p, [i / pts.length, Math.min(1, i / pts.length + 0.3)], [0, 820 - pt[1]], clamp);
    return <rect key={i} x={pt[0] - 28} y={820 - h} width={56} height={h} fill="#fff" opacity={0.08} />;
  });
  return (
    <g>
      <line x1={140} y1={820} x2={940} y2={820} stroke={WHITE} strokeWidth={4} opacity={0.6} />
      {bars}
      <path d={d} fill="none" stroke={RED} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={glow(RED)} />
      <circle cx={900} cy={220} r={20 * (p > 0.98 ? 1 : 0)} fill={RED} style={glow(RED)} />
    </g>
  );
};

const Stairs: React.FC = () => {
  const f = useCurrentFrame();
  const steps = 6;
  const p = interpolate(f, [0, 55], [0, steps - 1], clamp);
  const k = Math.floor(p);
  const frac = p - k;
  const hop = Math.sin(frac * Math.PI) * 40;
  const sx = (i: number) => 180 + i * 130;
  const sy = (i: number) => 840 - i * 100;
  return (
    <g>
      {Array.from({length: steps}, (_, i) => (
        <rect key={i} x={sx(i)} y={sy(i)} width={130} height={20} fill={i === steps - 1 ? RED : WHITE} opacity={i <= k + 1 ? 1 : 0.25} style={glow(i === steps - 1 ? RED : '#fff')} />
      ))}
      <Figure x={sx(k) + 65 + frac * 130} y={sy(k) - frac * 100 - hop} scale={0.45} />
    </g>
  );
};

const Crowd: React.FC = () => {
  const f = useCurrentFrame();
  const figs = Array.from({length: 9}, (_, i) => {
    const dir = i % 2 ? 1 : -1;
    const leave = interpolate(f, [10 + i * 2, 50 + i * 2], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
    const x = 160 + i * 95 + dir * leave * 700;
    return (
      <g key={i} opacity={1 - leave * 0.9}>
        <Figure x={x} y={820} scale={0.5} color="#cfcfcf" glow={false} />
      </g>
    );
  });
  return (
    <g>
      {figs}
      <Figure x={540} y={820} scale={0.62} color={RED} />
    </g>
  );
};

const Door: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [8, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <g>
      <rect x={560} y={300} width={240} height={520} fill="#fff" opacity={0.08 + open * 0.8} style={glow('#fff')} />
      <polygon points={`560,300 ${560 + 240 * (1 - open)},${300 + 40 * open} ${560 + 240 * (1 - open)},${820 - 40 * open} 560,820`} fill="#111" stroke={WHITE} strokeWidth={6} />
      <line x1={120} y1={820} x2={960} y2={820} stroke={WHITE} strokeWidth={4} opacity={0.6} />
      <Figure x={300 + open * 120} y={820} scale={0.9} />
    </g>
  );
};

export const SceneView: React.FC<{scene: Scene}> = ({scene}) => {
  const map: Record<Scene, React.FC> = {house: House, box: Box, coins: Coins, chart: Chart, stairs: Stairs, crowd: Crowd, door: Door};
  const C = map[scene];
  return <C />;
};
