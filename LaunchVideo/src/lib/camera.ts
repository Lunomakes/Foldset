import { E, prog } from './anim';

export type Cam = { fx: number; fy: number; s: number; rx: number; ry: number };
type Key = { at: number; to: number; cam: Cam; ease?: (t: number) => number };

/** Camera moves: holds `start`, then each key tweens from the previous pose between `at` and `to`. */
export const camAt = (f: number, start: Cam, keys: Key[]): Cam => {
  let cur = start;
  for (const k of keys) {
    const p = prog(f, k.at, k.to, k.ease ?? E.cam);
    if (p <= 0) break;
    const n = k.cam;
    cur = {
      fx: cur.fx + (n.fx - cur.fx) * p,
      fy: cur.fy + (n.fy - cur.fy) * p,
      s: cur.s * Math.pow(n.s / cur.s, p),
      rx: cur.rx + (n.rx - cur.rx) * p,
      ry: cur.ry + (n.ry - cur.ry) * p,
    };
  }
  return cur;
};

/**
 * Puts window point (fx, fy) at the screen centre. The scale is applied with CSS zoom on the inner box so text is
 * laid out at its final size: Chromium rasterizes 3D-transformed layers before scaling, which would blur it.
 */
export const camBoxes = (c: Cam, w: number, h: number): { outer: React.CSSProperties; inner: React.CSSProperties } => ({
  outer: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: w * c.s,
    height: h * c.s,
    transformOrigin: `${c.fx * c.s}px ${c.fy * c.s}px`,
    transform: `translate(${960 - c.fx * c.s}px, ${540 - c.fy * c.s}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg)`,
  },
  inner: { width: w, height: h, zoom: c.s } as React.CSSProperties,
});

/** Screen position of window point (x, y) for an unrotated camera. */
export const toScreen = (c: Cam, x: number, y: number) => ({ x: 960 + (x - c.fx) * c.s, y: 540 + (y - c.fy) * c.s });
