import {Objet3D} from './Objet3D';
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Backdrop, Figure, FONT, GlowRing, RED, usePunch, WHITE} from './ui';
import type {Shot, Scene} from './storyboard';
import {SceneView} from './scenes';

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

// Gros mot seul : lettres qui tombent une à une, décalage rouge façon glitch.
const WordShot: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ring = interpolate(frame, [0, 18], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const size = text.length > 8 ? 150 : 190;
  const glitch = frame % 2 ? 14 : -10;
  const letters = text.split('');
  const row = (color: string, dx: number, op: number) => (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateX(${dx}px)`, opacity: op}}>
      {letters.map((l, i) => {
        const sp = spring({frame: frame - i * 1.5, fps, config: {damping: 12, stiffness: 200}});
        return (
          <span key={i} style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: -2, color, transform: `translateY(${(1 - sp) * -160}px) scale(${0.6 + 0.4 * sp})`, opacity: sp}}>
            {l}
          </span>
        );
      })}
    </div>
  );
  return (
    <AbsoluteFill>
      <Backdrop tint={0.3} />
      <Svg>
        <GlowRing cx={W / 2} cy={H / 2} r={330} progress={ring} width={6} />
      </Svg>
      {frame < 8 ? row(RED, glitch, 0.7) : null}
      {row(WHITE, 0, 1)}
    </AbsoluteFill>
  );
};

// Phrase qui s'écrit mot par mot avec impact, scène animée au-dessus si fournie.
const StatementShot: React.FC<{text: string; highlight?: string; frames: number; scene?: Scene}> = ({text, highlight, frames, scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  const span = frames * 0.6;
  const hiIndex = words.findIndex((w) => w === highlight);
  const hiStart = hiIndex >= 0 ? (hiIndex / words.length) * span : 9999;
  const shake = frame > hiStart && frame < hiStart + 6 ? Math.sin(frame * 3) * 6 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${-shake / 2}px)`}}>
      <Backdrop tint={0.12} />
      {scene ? (
        <Svg>
          <g transform="translate(0 160)">
            <SceneView scene={scene} />
          </g>
        </Svg>
      ) : null}
      <AbsoluteFill style={{background: scene ? 'linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.85) 62%, rgba(0,0,0,0.85) 100%)' : 'radial-gradient(ellipse 80% 40% at 50% 50%, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)'}} />
      <div
        style={{
          position: 'absolute',
          left: 100,
          right: 100,
          top: scene ? 1130 : 0,
          bottom: scene ? 160 : 0,
          display: 'flex',
          flexWrap: 'wrap',
          alignContent: 'center',
          justifyContent: scene ? 'center' : 'flex-start',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: scene ? 84 : 100,
          lineHeight: 1.12,
          letterSpacing: -1,
          textAlign: scene ? 'center' : 'left',
        }}
      >
        {words.map((w, i) => {
          const start = (i / words.length) * span;
          const sp = spring({frame: frame - start, fps, config: {damping: 13, stiffness: 220}});
          const isHi = i === hiIndex;
          const under = interpolate(frame, [start + 4, start + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const pulse = isHi ? 1 + 0.04 * Math.sin((frame - start) / 3) * (frame > start ? 1 : 0) : 1;
          return (
            <span
              key={i}
              style={{
                position: 'relative',
                display: 'inline-block',
                opacity: Math.min(1, sp * 1.5),
                transform: `translateY(${(1 - sp) * 40}px) scale(${(isHi ? 1.6 - 0.6 * sp : 1.25 - 0.25 * sp) * pulse})`,
                filter: `blur(${(1 - sp) * 8}px)`,
                marginRight: 24,
                color: isHi ? RED : WHITE,
                textShadow: isHi ? `0 0 28px ${RED}` : '0 0 18px rgba(255,255,255,0.18)',
              }}
            >
              {w}
              {isHi ? (
                <span style={{position: 'absolute', left: 0, bottom: -6, height: 8, width: `${under * 100}%`, background: RED, boxShadow: `0 0 16px ${RED}`}} />
              ) : null}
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
            y={680 + r * 212}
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

export const ShotView: React.FC<{shot: Shot; frames: number; index?: number}> = ({shot, frames, index = 0}) => {
  switch (shot.type) {
    case 'objet':
      return <Objet3D nom={shot.motif} rouge={shot.rouge} seed={index + 1} frames={frames} />;
    case 'word':
      return <WordShot text={shot.text} />;
    case 'statement':
      return <StatementShot text={shot.text} highlight={shot.highlight} frames={frames} scene={shot.scene} />;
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
