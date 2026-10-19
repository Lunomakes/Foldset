// Shared geometry for the seams between acts (a seam is a match, not a cut).
import { ICON_AR } from './brand/tokens';
import { WIN } from './app/FoldsetWindow';

/** The app window when Act 3 begins: centred, scale 1.18. */
export const WIN0 = { s: 1.18, x: 960 - (WIN.w * 1.18) / 2, y: 540 - (WIN.h * 1.18) / 2 };

/** The sidebar header icon inside the window (img box 28 x 24, contained). */
const iconBoxW = 28;
const iconH = 24;
const iconW = iconH * ICON_AR;
export const SIDEBAR_ICON = { x: 16 + (iconBoxW - iconW) / 2, y: WIN.toolbar + 4, w: iconW, h: iconH };

/** Same icon on screen at WIN0. */
export const SIDEBAR_ICON_SCREEN = {
  x: WIN0.x + SIDEBAR_ICON.x * WIN0.s,
  y: WIN0.y + SIDEBAR_ICON.y * WIN0.s,
  h: SIDEBAR_ICON.h * WIN0.s,
};

/** The lockup in Act 2: icon + wordmark centred. */
export const LOCK = { iconH: 190, gap: 44, wordW: 540, wordSize: 150 };
export const LOCK_ICON = (() => {
  const w = LOCK.iconH * ICON_AR;
  const total = w + LOCK.gap + LOCK.wordW;
  return { x: 960 - total / 2, y: 540 - LOCK.iconH / 2 - 20, w, h: LOCK.iconH };
})();
