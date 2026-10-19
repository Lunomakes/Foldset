// Single source of truth for timing. 30 fps, 120 BPM: 1 beat = 15 frames, 1 bar = 60 frames.
// The picture reads these cues; scripts/export-cues.ts hands the same numbers to the soundtrack.
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const BEAT = 15;

/** Absolute frame of a bar (1-based), beat (0..3) and eighth (0..1). */
export const b = (bar: number, beat = 0, eighth = 0) => Math.round(((bar - 1) * 4 + beat) * BEAT + eighth * 7.5);

export const ACT = {
  chaos: { from: 0, dur: b(4) }, // 0s   another project, another pile of folders
  mark: { from: b(4), dur: b(6) - b(4) }, // 6s   Foldset mark, flies into the app
  app: { from: b(6), dur: b(8) - b(6) }, // 10s  the template, a new folder typed, create
  create: { from: b(8), dur: b(10) - b(8) }, // 14s  folders land in Finder
  feat: { from: b(10), dur: b(14) - b(10) }, // 18s  four features, one bar each
  end: { from: b(14), dur: b(17) + 30 - b(14) }, // 26s  tagline, lockup, GitHub
};

export const TOTAL = b(17) + 30; // 33s
