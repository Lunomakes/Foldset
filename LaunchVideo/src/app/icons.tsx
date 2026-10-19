// Small line icons standing in for the SF Symbols the app uses. Stroke follows currentColor.
import React from 'react';

type P = { size?: number; style?: React.CSSProperties; stroke?: number };
const svg = (size: number, style: React.CSSProperties | undefined, children: React.ReactNode, vb = 24) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', display: 'block', ...style }}>
    {children}
  </svg>
);

export const FolderIcon: React.FC<P> = ({ size = 16, style, stroke = 1.6 }) =>
  svg(size, style, <path strokeWidth={stroke} d="M3 7.2c0-1.2.9-2.1 2.1-2.1h4l1.9 2h7.9c1.2 0 2.1.9 2.1 2.1v8.6c0 1.2-.9 2.1-2.1 2.1H5.1C3.9 19.9 3 19 3 17.8V7.2Z M3 9.4h18" />);

export const FolderPlus: React.FC<P> = ({ size = 16, style, stroke = 1.8 }) =>
  svg(size, style, <>
    <path strokeWidth={stroke} d="M3 7.2c0-1.2.9-2.1 2.1-2.1h4l1.9 2h7.9c1.2 0 2.1.9 2.1 2.1v3.3 M3 9.4h18 M3 7.2v10.6c0 1.2.9 2.1 2.1 2.1h7.4" />
    <path strokeWidth={stroke} d="M18 14.5v6 M15 17.5h6" />
  </>);

export const Plus: React.FC<P> = ({ size = 14, style, stroke = 1.8 }) => svg(size, style, <path strokeWidth={stroke} d="M12 5v14M5 12h14" />);
export const Gear: React.FC<P> = ({ size = 15, style, stroke = 1.6 }) =>
  svg(size, style, <>
    <circle cx="12" cy="12" r="3.2" strokeWidth={stroke} />
    <path strokeWidth={stroke} d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
    <circle cx="12" cy="12" r="6.6" strokeWidth={stroke} />
  </>);
export const Question: React.FC<P> = ({ size = 15, style, stroke = 1.6 }) =>
  svg(size, style, <>
    <circle cx="12" cy="12" r="9" strokeWidth={stroke} />
    <path strokeWidth={stroke} d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.7v.4" />
    <circle cx="12" cy="16.8" r=".6" fill="currentColor" strokeWidth={1} />
  </>);
export const Ellipsis: React.FC<P> = ({ size = 16, style }) =>
  svg(size, style, <>
    {[6, 12, 18].map((x) => <circle key={x} cx={x} cy="12" r="1.5" fill="currentColor" stroke="none" />)}
  </>);
export const EllipsisCircle: React.FC<P> = ({ size = 18, style, stroke = 1.5 }) =>
  svg(size, style, <>
    <circle cx="12" cy="12" r="9" strokeWidth={stroke} />
    {[8, 12, 16].map((x) => <circle key={x} cx={x} cy="12" r="1.2" fill="currentColor" stroke="none" />)}
  </>);
export const Grip: React.FC<P> = ({ size = 12, style, stroke = 1.8 }) => svg(size, style, <path strokeWidth={stroke} d="M5 8h14M5 12h14M5 16h14" />);
export const Check: React.FC<P> = ({ size = 16, style, stroke = 2.2 }) => svg(size, style, <path strokeWidth={stroke} d="M5 12.5l4.2 4.2L19 7" />);
export const Chevron: React.FC<P> = ({ size = 12, style, stroke = 2 }) => svg(size, style, <path strokeWidth={stroke} d="M9 5l7 7-7 7" />);

export const GitHubMark: React.FC<{ size?: number; color?: string }> = ({ size = 32, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" style={{ display: 'block', flex: 'none' }}>
    <path
      fill={color}
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
    />
  </svg>
);

/** macOS arrow cursor, tip at (0, 0). */
export const Cursor: React.FC<{ x: number; y: number; scale?: number; press?: number; opacity?: number }> = ({ x, y, scale = 1, press = 0, opacity = 1 }) => (
  <svg
    width={28}
    height={40}
    viewBox="0 0 28 40"
    style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale * (1 - press * 0.12)})`, transformOrigin: '2px 2px', opacity, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))', pointerEvents: 'none' }}
  >
    <path d="M2 2 L2 30 L9 23.5 L13.6 34 L18 32 L13.4 21.8 L22.5 21.8 Z" fill="#000" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

/** A Finder-style folder. `tone` picks the palette: paper grey for clutter, violet graphite for Foldset's own. */
export const TONES = {
  grey: ['#D9D9DE', '#C9C9CF', '#E6E6EA', '#D3D3D9'],
  ink: ['#2A2930', '#1B1A1F', '#3A3941', '#2C2B32'],
  violet: ['#4A4166', '#3A3350', '#6E63A0', '#544A78'],
  blue: ['#7cc4f8', '#4aa3ec', '#9dd5fb', '#65b6f4'],
};
export const MacFolder: React.FC<{ size: number; style?: React.CSSProperties; tone?: keyof typeof TONES }> = ({ size, style, tone = 'grey' }) => {
  const [b0, b1, f0, f1] = TONES[tone];
  const id = `f-${tone}`;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" style={{ display: 'block', flex: 'none', overflow: 'visible', ...style }}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b0} />
          <stop offset="1" stopColor={b1} />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={f0} />
          <stop offset="1" stopColor={f1} />
        </linearGradient>
      </defs>
      <path d="M6 10c0-3.3 2.7-6 6-6h22c2 0 3.4.8 4.6 2.2L42 10h46c3.3 0 6 2.7 6 6v54c0 3.3-2.7 6-6 6H12c-3.3 0-6-2.7-6-6V10Z" fill={`url(#${id}b)`} />
      <path d="M6 22c0-3.3 2.7-6 6-6h76c3.3 0 6 2.7 6 6v48c0 3.3-2.7 6-6 6H12c-3.3 0-6-2.7-6-6V22Z" fill={`url(#${id}f)`} />
      <path d="M6.6 22c0-3 2.4-5.4 5.4-5.4h76c3 0 5.4 2.4 5.4 5.4" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" fill="none" />
    </svg>
  );
};
