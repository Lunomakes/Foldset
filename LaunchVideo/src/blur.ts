// Temporal motion blur done like a film camera (approach from github.com/Leonxlnx/claude-launchvideo, MIT):
// an output frame is the average of n renders spread across a 180° shutter, centred on the frame's time.
// n per frame comes from scripts/measure.py (on-screen change in the sharp render). Averaging happens
// outside the browser in floating point (scripts/accumulate.py), so gradients are quantized only once.
import { ACT, TOTAL } from './timeline';

export const SHUTTER = 180;
const ACTS = Object.values(ACT);

/** The n sub-frame times that make up output frame f (never crossing into another act). */
export const sampleTimes = (f: number, n: number): number[] => {
  if (n <= 1) return [f];
  const a = ACTS.find((x) => f >= x.from && f < x.from + x.dur)!;
  const span = SHUTTER / 360;
  const lo = a.from;
  const hi = a.from + a.dur - 1e-3;
  return Array.from({ length: n }, (_, i) => Math.min(hi, Math.max(lo, f + span * ((i + 0.5) / n - 0.5))));
};

export const subframes = (groups: number[]) => {
  const out: { f: number; t: number }[] = [];
  for (let f = 0; f < TOTAL; f++) for (const t of sampleTimes(f, groups[f] ?? 1)) out.push({ f, t });
  return out;
};
