import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Figure, FONT, FontFace, RED} from './ui';

const glow = (c: string, a = 18, b = 50) => ({filter: `drop-shadow(0 0 ${a}px ${c}) drop-shadow(0 0 ${b}px ${c})`});
const bg = {background: 'radial-gradient(circle at 50% 60%, #3a0609 0%, #0a0202 45%, #000 75%)'};

// A : monogramme « ME » massif, halo rouge.
const Monogram: React.FC = () => (
  <AbsoluteFill style={{...bg, alignItems: 'center', justifyContent: 'center'}}>
    <FontFace />
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 520, letterSpacing: -6, color: '#fff', textShadow: `0 0 40px ${RED}, 0 0 90px ${RED}`}}>
      M<span style={{color: RED}}>E</span>
    </div>
  </AbsoluteFill>
);

// B : silhouette de dos face à des tours géantes illuminées.
const Towers: React.FC = () => {
  const towers = [
    [150, 520, 120], [290, 300, 150], [460, 140, 170], [650, 260, 150], [820, 420, 130],
  ];
  return (
    <AbsoluteFill style={bg}>
      <svg width={1080} height={1080}>
        {towers.map(([x, top, w], i) => (
          <g key={i}>
            <rect x={x} y={top} width={w} height={900 - top} fill="#0d0d0d" stroke={i === 2 ? RED : '#888'} strokeWidth={5} style={i === 2 ? glow(RED, 14, 40) : undefined} />
            {Array.from({length: Math.floor((900 - top) / 60)}, (_, k) => (
              <rect key={k} x={x + 22} y={top + 30 + k * 60} width={w - 44} height={12} fill={i === 2 ? RED : '#fff'} opacity={i === 2 ? 0.8 : 0.18} />
            ))}
          </g>
        ))}
        <rect x={0} y={900} width={1080} height={180} fill="#000" />
        <line x1={0} y1={900} x2={1080} y2={900} stroke="#fff" strokeWidth={4} opacity={0.6} />
        <g style={glow('#fff', 12, 30)}>
          <Figure x={540} y={1010} scale={0.48} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// C : roi des échecs, volume en dégradé, contre-jour rouge, reflet au sol.
const KingShape: React.FC<{fill: string; stroke?: string; sw?: number}> = ({fill, stroke = 'none', sw = 0}) => (
  <g fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round">
    <rect x={521} y={120} width={38} height={120} rx={10} />
    <rect x={486} y={158} width={108} height={36} rx={10} />
    <ellipse cx={540} cy={262} rx={78} ry={24} />
    <path d="M462 272 C470 360 488 430 504 462 L576 462 C592 430 610 360 618 272 Z" />
    <rect x={470} y={458} width={140} height={34} rx={17} />
    <rect x={490} y={496} width={100} height={20} rx={10} />
    <path d="M496 516 C494 610 476 700 430 780 L650 780 C604 700 586 610 584 516 Z" />
    <rect x={392} y={776} width={296} height={40} rx={20} />
    <path d="M372 820 L708 820 C724 820 736 836 736 852 L736 880 L344 880 L344 852 C344 836 356 820 372 820 Z" />
  </g>
);

const King: React.FC<{dark?: boolean}> = ({dark = false}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <svg width={1080} height={1080} viewBox="0 0 1080 1080">
      <defs>
        <radialGradient id="halo" cx="0.5" cy="0.42" r="0.5">
          <stop offset="0" stopColor={RED} stopOpacity={0.75} />
          <stop offset="0.45" stopColor="#5a0610" stopOpacity={0.55} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={dark ? '#050505' : '#3c3c3c'} />
          <stop offset="0.38" stopColor={dark ? '#2a2a2a' : '#d9d9d9'} />
          <stop offset="0.5" stopColor={dark ? '#5a5a5a' : '#ffffff'} />
          <stop offset="0.72" stopColor={dark ? '#1c1c1c' : '#9a9a9a'} />
          <stop offset="1" stopColor={dark ? '#050505' : '#2a2a2a'} />
        </linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id="refl">
          <rect x={0} y={880} width={1080} height={200} fill="url(#fade)" />
        </mask>
      </defs>
      <circle cx={540} cy={470} r={470} fill="url(#halo)" />
      <ellipse cx={540} cy={882} rx={330} ry={34} fill={RED} opacity={0.45} style={{filter: 'blur(18px)'}} />
      <line x1={120} y1={881} x2={960} y2={881} stroke={RED} strokeWidth={2} opacity={0.6} />
      <g mask="url(#refl)" transform="translate(0 1762) scale(1 -1)">
        <KingShape fill="url(#body)" />
      </g>
      <g style={{filter: `drop-shadow(0 0 16px ${RED}) drop-shadow(0 0 46px rgba(255,42,58,0.6))`}}>
        <KingShape fill="url(#body)" stroke={RED} sw={3} />
      </g>
      <rect x={470} y={458} width={140} height={34} rx={17} fill={RED} style={glow(RED, 10, 24)} />
    </svg>
  </AbsoluteFill>
);

// D : silhouette au sommet d'un escalier, lumière rouge au-dessus.
const Summit: React.FC = () => {
  const steps = 7;
  return (
    <AbsoluteFill style={bg}>
      <svg width={1080} height={1080}>
        <circle cx={760} cy={300} r={170} fill={RED} opacity={0.9} style={glow(RED, 40, 120)} />
        {Array.from({length: steps}, (_, i) => (
          <rect key={i} x={120 + i * 95} y={960 - i * 85} width={1080} height={22} fill="#fff" opacity={0.35 + i * 0.09} />
        ))}
        <g style={glow('#fff', 12, 30)}>
          <Figure x={120 + 6 * 95 + 60} y={960 - 6 * 85} scale={0.75} armUp />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const AvatarA = Monogram;
export const AvatarB = Towers;
export const AvatarC = King;
export const AvatarD = Summit;
export const AvatarC2: React.FC = () => <King dark />;
