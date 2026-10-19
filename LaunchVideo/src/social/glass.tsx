// Shared look for the social posters: blurred brand-colour mesh, film grain, frosted glass, type.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT } from '../brand/tokens';

export const PW = 1080;
export const PH = 1440;

export const P = {
  ink: '#121214',
  ink2: '#4F4F57',
  mute: '#8A8A93',
  violet: '#5B4F92',
  violet2: '#8E82D8',
  green: '#30D158',
  greenInk: '#1E8E43',
  blue: '#2F7CF6',
  wire: '#2FB457',
};

type Blob = { x: number; y: number; r: number; c: string; o?: number };

/** Soft mesh of blurred colour fields over warm paper, plus grain. */
export const Backdrop: React.FC<{ blobs: Blob[]; base?: string }> = ({ base = '#FFFFFF' }) => (
  <AbsoluteFill style={{ background: base, overflow: 'hidden' }}>
  </AbsoluteFill>
);

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => (
  <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity }}>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

/** Frosted light glass. */
export const glass = (radius = 28, alpha = 0.55): React.CSSProperties => ({
  borderRadius: radius,
  background: `rgba(255,255,255,${alpha})`,
  backdropFilter: 'blur(28px) saturate(170%)',
  WebkitBackdropFilter: 'blur(28px) saturate(170%)',
  boxShadow: '0 20px 50px rgba(17,17,20,0.08), 0 2px 6px rgba(17,17,20,0.05), inset 0 0 0 1.5px rgba(17,17,20,0.07)',
});

/** Frosted dark glass (for the Resolve-like panels). */
export const darkGlass = (radius = 24, alpha = 0.86): React.CSSProperties => ({
  borderRadius: radius,
  background: `rgba(26,25,31,${alpha})`,
  backdropFilter: 'blur(24px) saturate(140%)',
  WebkitBackdropFilter: 'blur(24px) saturate(140%)',
  boxShadow: '0 30px 70px rgba(20,16,40,0.28), inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1px 0 rgba(255,255,255,0.14)',
});

/** A small frosted label, the posters' callout. */
export const Chip: React.FC<{ dot?: string; hollow?: boolean; children: React.ReactNode; style?: React.CSSProperties; size?: number }> = ({ dot, hollow, children, style, size = 26 }) => (
  <div style={{ ...glass(999, 0.72), display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.55}px ${size * 0.95}px`, font: `500 ${size}px ${FONT.sans}`, color: P.ink, whiteSpace: 'nowrap', ...style }}>
    {dot && (
      <span style={{ width: size * 0.5, height: size * 0.5, borderRadius: '50%', flex: 'none', boxSizing: 'border-box', background: hollow ? 'transparent' : dot, border: hollow ? `2.5px solid ${dot}` : 'none' }} />
    )}
    {children}
  </div>
);

/** Headline with an optional highlighted phrase (violet → green). */
export const Headline: React.FC<{ lines: (string | { hl: string })[][]; size?: number; style?: React.CSSProperties; align?: 'left' | 'center' }> = ({ lines, size = 88, style, align = 'left' }) => (
  <div style={{ font: `600 ${size}px/1.16 ${FONT.display}`, letterSpacing: -1, color: P.ink, textAlign: align, ...style }}>
    {lines.map((ln, i) => (
      <div key={i}>
        {ln.map((part, j) =>
          typeof part === 'string' ? (
            <span key={j}>{part}</span>
          ) : (
            <span key={j}>
              {part.hl}
            </span>
          ),
        )}
      </div>
    ))}
  </div>
);

export const Sub: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ font: `400 34px/1.5 ${FONT.sans}`, color: P.ink2, ...style }}>{children}</div>
);

/** Dashed green wire between two points, with dots at both ends. */
export const Wire: React.FC<{ d: string; from: [number, number]; to: [number, number]; arrow?: boolean }> = ({ d, from, to, arrow }) => (
  <svg width={PW} height={PH} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
    <path d={d} stroke={P.wire} strokeWidth={3.2} strokeDasharray="8 10" strokeLinecap="round" fill="none" />
    <circle cx={from[0]} cy={from[1]} r={8} fill={P.green} stroke="#fff" strokeWidth={4} />
    {arrow ? null : <circle cx={to[0]} cy={to[1]} r={8} fill={P.green} stroke="#fff" strokeWidth={4} />}
  </svg>
);
