// Exports every sync point of the film to out/cues.json for the soundtrack generator,
// read from the same constants the picture uses. Run: npx tsx scripts/export-cues.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { ACT, b, FPS, TOTAL } from '../src/timeline';
import { DOT_IN, IMPLODE, LINE1, RAIN, SLAM } from '../src/acts/Act1Chaos';
import { DESC, FLY, FLY_END, POP, SLIDE } from '../src/acts/Act2Mark';
import { ADD_CLICK, CLICK_CREATE, CLICK_SEL, KEYS, RESOLVE6, ROWS_AT, STATUS_AT, STEP } from '../src/acts/Act3App';
import { DROPS, EXIT, HEAD, STRAIGHTEN, TOAST } from '../src/acts/Act4Create';
import { F1, F2, F3, F4, SEG } from '../src/acts/Act5Features';
import { HOP, SWAP, TAG_AT, TICKS, URL_AT, WORDS_AT } from '../src/acts/Act6End';

const M = ACT.mark.from;
const A = ACT.app.from;
const Cr = ACT.create.from;
const Fe = ACT.feat.from;
const En = ACT.end.from;

const cues = {
  fps: FPS,
  total: TOTAL,
  bpm: 120,
  bar: (n: number) => b(n),
  dotIn: DOT_IN,
  beatTicks: Array.from({ length: 11 }, (_, k) => (k + 1) * 15),
  rain: [...RAIN].sort((p, q) => p.land - q.land).map((r) => ({ t: r.land, pan: +((r.x + 75 - 960) / 960).toFixed(2) })),
  line1: LINE1,
  slam: SLAM,
  implode: IMPLODE,
  drop1: M,
  pop: M + POP,
  wordmark: M + SLIDE + 12,
  desc: [M + DESC, M + DESC + 7],
  fly: [M + FLY, M + FLY_END],
  select: A + CLICK_SEL,
  rows: Array.from({ length: 5 }, (_, i) => Math.round(A + ROWS_AT + i * STEP)),
  status: Array.from({ length: 5 }, (_, i) => Math.round(A + STATUS_AT + i * STEP + 2)),
  whip: [A + 42, A + 54],
  add: A + ADD_CLICK,
  keys: KEYS.map((k) => A + k),
  resolve6: A + RESOLVE6 + 2,
  camToBar: [A + 74, A + 92],
  create: A + CLICK_CREATE,
  drop2: Cr,
  landings: DROPS.map((d) => Cr + d + 5),
  straighten: [Cr + STRAIGHTEN, Cr + STRAIGHTEN + 26],
  head: Cr + HEAD,
  toast: Cr + TOAST,
  exit4: [Cr + EXIT, Cr + 120],
  feats: [0, 1, 2, 3].map((k) => Fe + k * SEG),
  f1: [Fe + F1.digits, Fe + F1.sep],
  f2: [0, 1, 2, 3, 4].map((i) => ({ t: Fe + SEG + F2.status + i * F2.step + 2, up: [false, true, false, true, true][i] })),
  f3: { open: Fe + 2 * SEG + 1, hover: Fe + 2 * SEG + F3.hover, sub: Fe + 2 * SEG + F3.sub, pick: Fe + 2 * SEG + F3.pick, click: Fe + 2 * SEG + F3.click, kids: [0, 1, 2, 3, 4].map((i) => Fe + 2 * SEG + F3.kids + i * 3) },
  f4: { menu: Fe + 3 * SEG + F4.menu, pick: Fe + 3 * SEG + F4.pick, bins: [0, 1, 2, 3, 4].map((i) => Fe + 3 * SEG + F4.bins + i * 3), chips: [0, 1, 2].map((i) => Fe + 3 * SEG + F4.chips + i * 4) },
  pull: [En, En + 54],
  words: En + WORDS_AT,
  hop: [En + HOP.from, En + HOP.to],
  swap: [En + SWAP.from, En + SWAP.to],
  lockup: En + SWAP.from + 12,
  tag: En + TAG_AT,
  url: En + URL_AT,
  ticks: TICKS.map((t) => En + t),
};

mkdirSync('out', { recursive: true });
writeFileSync('out/cues.json', JSON.stringify(cues, null, 1));
console.log('wrote out/cues.json');
