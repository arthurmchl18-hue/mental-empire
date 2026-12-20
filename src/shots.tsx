import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Backdrop, Figure, FONT, GlowRing, RED, usePunch, WHITE} from './ui';
import type {Shot} from './storyboard';

const W = 1080;
const H = 1920;

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

const BigText: React.FC<{text: string; size: number; top?: number; color?: string}> = ({text, size, top, color = WHITE}) => {
  const p = usePunch();
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: top ?? undefined,
        bottom: top === undefined ? 0 : undefined,
        height: top === undefined ? '100%' : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: -2,
        color,
        textAlign: 'center',
        lineHeight: 1,
        transform: `scale(${p.scale})`,
        opacity: p.opacity,
        filter: `blur(${p.blur}px)`,
        textShadow: '0 0 30px rgba(255,255,255,0.25)',
      }}
    >
      {text}
    </div>
  );
};

// Gros mot seul, avec un anneau rouge qui se dessine derrière.
const WordShot: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const ring = interpolate(frame, [0, 18], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const size = text.length > 8 ? 150 : 190;
  return (
    <AbsoluteFill>
      <Backdrop tint={0.3} />
      <Svg>
        <GlowRing cx={W / 2} cy={H / 2} r={330} progress={ring} width={6} />
      </Svg>
      <BigText text={text} size={size} />
    </AbsoluteFill>
  );
};

// Phrase alignée à gauche, mot par mot, mot clé en rouge.
const StatementShot: React.FC<{text: string; highlight?: string; frames: number}> = ({text, highlight, frames}) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  const span = frames * 0.55;
  return (
    <AbsoluteFill>
      <Backdrop tint={0.08} />
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 0,
          bottom: 0,
          display: 'flex',
          flexWrap: 'wrap',
          alignContent: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 96,
          lineHeight: 1.12,
          letterSpacing: -1,
        }}
      >
        {words.map((w, i) => {
          const start = (i / words.length) * span;
          const o = interpolate(frame, [start, start + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const y = interpolate(frame, [start, start + 6], [24, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const isHi = highlight && w === highlight;
          return (
            <span
              key={i}
              style={{
                opacity: o,
                transform: `translateY(${y}px)`,
                marginRight: 26,
                color: isHi ? RED : WHITE,
                textShadow: isHi ? `0 0 26px ${RED}` : 'none',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Cône de lumière, silhouette au sol, mot en haut entouré d'un halo rouge.
const SpotlightShot: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const flicker = 0.85 + 0.15 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  const fig = interpolate(frame, [4, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Backdrop tint={0.05} />
      <Svg>
        <defs>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.32 * flicker} />
            <stop offset="1" stopColor="#fff" stopOpacity={0.02} />
          </linearGradient>
          <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff" stopOpacity={0.35 * flicker} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <polygon points={`${W / 2 - 70},0 ${W / 2 + 70},0 ${W / 2 + 330},1400 ${W / 2 - 330},1400`} fill="url(#cone)" />
        <ellipse cx={W / 2} cy={1400} rx={330} ry={50} fill="url(#pool)" />
        <line x1={140} y1={1400} x2={W - 140} y2={1400} stroke={WHITE} strokeWidth={4} opacity={0.8} />
        <g opacity={fig}>
          <Figure x={W / 2} y={1400} scale={1.25} />
        </g>
        <GlowRing cx={W / 2} cy={420} r={120} progress={interpolate(frame, [0, 14], [0, 1], {extrapolateRight: 'clamp'})} width={5} />
      </Svg>
      <BigText text={text} size={text.length > 8 ? 120 : 140} top={350} />
    </AbsoluteFill>
  );
};

// Grille de silhouettes : toutes grises sauf « red » en rouge.
const GridShot: React.FC<{title: string; caption?: string; red: number}> = ({title, caption, red}) => {
  const frame = useCurrentFrame();
  const cols = 4;
  const rows = 5;
  const figs = [];
  const redIdx = new Set<number>(red ? [13] : []);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const o = interpolate(frame, [i * 0.8, i * 0.8 + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const isRed = redIdx.has(i) && frame > 22;
      figs.push(
        <g key={i} opacity={o}>
          <Figure
            x={240 + c * 200}
            y={720 + r * 230}
            scale={0.78}
            color={isRed ? RED : '#d8d8d8'}
            glow={isRed}
          />
        </g>,
      );
    }
  }
  return (
    <AbsoluteFill>
      <Backdrop tint={0.12} />
      <Svg>{figs}</Svg>
      <BigText text={title} size={title.length > 12 ? 96 : 130} top={260} color={RED} />
      {caption ? (
        <div style={{position: 'absolute', bottom: 190, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 60, color: "#d0d0d0"}}>
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

// Compteur qui monte, anneau rouge, légende.
const CounterShot: React.FC<{from: number; to: number; prefix?: string; suffix?: string; caption?: string; frames: number}> = ({
  from,
  to,
  prefix = '',
  suffix = '',
  caption,
  frames,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [2, frames * 0.65], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const value = from + (to - from) * t;
  return (
    <AbsoluteFill>
      <Backdrop tint={0.25} />
      <Svg>
        <GlowRing cx={W / 2} cy={H / 2} r={380} progress={t} width={8} />
      </Svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
        <div style={{fontWeight: 900, fontSize: 150, color: WHITE, letterSpacing: -3, textShadow: '0 0 30px rgba(255,255,255,0.25)'}}>
          {prefix}
          {fmt(value)}
          {suffix}
        </div>
        {caption ? <div style={{fontWeight: 500, fontSize: 56, color: '#bdbdbd', marginTop: 20}}>{caption}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

// Anneau en pointillés qui tourne autour d'un mot, silhouette à côté.
const RingShot: React.FC<{label: string; caption?: string}> = ({label, caption}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 16}});
  const rot = frame * 2.2;
  const r = 300;
  const dashes = Array.from({length: 36}, (_, i) => i);
  return (
    <AbsoluteFill>
      <Backdrop tint={0.2} />
      <Svg>
        <g transform={`rotate(${rot} ${W / 2 + 60} ${H / 2})`} opacity={s}>
          {dashes.map((i) => {
            const a = (i / dashes.length) * Math.PI * 2;
            const x = W / 2 + 60 + Math.cos(a) * r;
            const y = H / 2 + Math.sin(a) * r;
            return (
              <rect
                key={i}
                x={x - 9}
                y={y - 22}
                width={18}
                height={44}
                rx={6}
                fill={i % 3 === 0 ? RED : WHITE}
                transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`}
                style={{filter: i % 3 === 0 ? `drop-shadow(0 0 10px ${RED})` : undefined}}
              />
            );
          })}
        </g>
        <line x1={60} y1={1420} x2={W - 60} y2={1420} stroke={WHITE} strokeWidth={4} opacity={0.7} />
        <Figure x={180} y={1420} scale={1} />
      </Svg>
      <div style={{position: 'absolute', left: 60, right: -60, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: WHITE, transform: `scale(${0.6 + 0.4 * s})`}}>
        {label}
      </div>
      {caption ? (
        <div style={{position: 'absolute', top: 300, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, color: WHITE}}>
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const ShotView: React.FC<{shot: Shot; frames: number}> = ({shot, frames}) => {
  switch (shot.type) {
    case 'word':
      return <WordShot text={shot.text} />;
    case 'statement':
      return <StatementShot text={shot.text} highlight={shot.highlight} frames={frames} />;
    case 'spotlight':
      return <SpotlightShot text={shot.text} />;
    case 'grid':
      return <GridShot title={shot.title} caption={shot.caption} red={shot.red ?? 0} />;
    case 'counter':
      return <CounterShot {...shot} frames={frames} />;
    case 'ring':
      return <RingShot label={shot.label} caption={shot.caption} />;
  }
};
