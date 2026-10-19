import React from 'react';
import { E, prog } from '../lib/anim';

/**
 * Segment-by-segment reveal: each segment rises, sharpens from blur and fades in.
 * Chinese has no spaces, so callers pass the segments (phrases or single characters).
 */
export const Words: React.FC<{
  parts: string[];
  frame: number;
  start: number;
  stagger?: number;
  dur?: number;
  rise?: number;
  blur?: number;
  out?: number;
  outDur?: number;
  style?: React.CSSProperties;
  partStyle?: (i: number) => React.CSSProperties;
}> = ({ parts, frame, start, stagger = 3, dur = 14, rise = 0.3, blur = 12, out, outDur = 9, style, partStyle }) => (
  <span style={{ display: 'inline-flex', flexWrap: 'nowrap', whiteSpace: 'pre', ...style }}>
    {parts.map((w, i) => {
      const p = prog(frame, start + i * stagger, start + i * stagger + dur, E.out);
      const q = out === undefined ? 0 : prog(frame, out + i * (stagger / 2), out + i * (stagger / 2) + outDur, E.in);
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            transform: `translateY(${(1 - p) * rise - q * rise * 0.8}em)`,
            filter: p < 1 || q > 0 ? `blur(${(1 - p) * blur + q * blur}px)` : undefined,
            opacity: p * (1 - q),
            ...(partStyle ? partStyle(i) : {}),
          }}
        >
          {w}
        </span>
      );
    })}
  </span>
);
