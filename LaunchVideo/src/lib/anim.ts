// Easing, tweens and springs. Adapted from github.com/Leonxlnx/claude-launchvideo (MIT), retimed for 30 fps.
import { Easing, interpolate, spring, SpringConfig } from 'remotion';

export const FPS = 30;

export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo-out: arrivals, reveals
  outSoft: Easing.bezier(0.22, 1, 0.36, 1), // quint-out: gentle settles
  in: Easing.bezier(0.7, 0, 0.84, 0), // expo-in: departures, implosions
  inOut: Easing.bezier(0.87, 0, 0.13, 1), // expo-in-out: camera whips
  smooth: Easing.bezier(0.65, 0, 0.35, 1), // cubic-in-out: drifts
  swift: Easing.bezier(0.4, 0, 0.2, 1), // UI moves
  cam: Easing.bezier(0.48, 0.1, 0.0, 0.9), // camera: slow start, early peak, long settle
  linear: (t: number) => t,
};

type Ease = (t: number) => number;

/** Clamped tween between two frames. */
export const tw = (frame: number, from: number, to: number, a: number, b: number, ease: Ease = E.out) =>
  interpolate(frame, [from, to], [a, b], { easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** 0..1 progress between two frames. */
export const prog = (frame: number, from: number, to: number, ease: Ease = E.out) => tw(frame, from, to, 0, 1, ease);

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Attack-decay envelope for hits: peaks `attack` frames after t = 0, then decays. */
export const hitPulse = (t: number, attack = 1, tau = 3) =>
  t <= 0 || t > attack + 6 * tau ? 0 : t < attack ? Math.sin((t / attack) * (Math.PI / 2)) : Math.exp(-(t - attack) / tau);

export const SPR: Record<string, Partial<SpringConfig>> = {
  snap: { damping: 18, stiffness: 260, mass: 0.7 },
  pop: { damping: 11, stiffness: 180, mass: 0.6 },
  soft: { damping: 26, stiffness: 120, mass: 1 },
  heavy: { damping: 30, stiffness: 90, mass: 1.4 },
};

export const spr = (frame: number, start: number, cfg: Partial<SpringConfig> = SPR.snap) =>
  frame < start ? 0 : spring({ frame: frame - start, fps: FPS, config: cfg });

/** Deterministic pseudo-random in [0,1). */
export const rand = (seed: number) => {
  let h = Math.imul(seed + 0x9e3779b9, 2654435761);
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
