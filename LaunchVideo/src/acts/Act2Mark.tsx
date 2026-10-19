// Act 2 · 0:06 Mark. The dot floods the frame graphite, the Foldset icon pops in around it and the dot
// settles into the icon's own status light. The wordmark slides out, the line reads, then the icon flies
// into the app's sidebar while the window opens around it.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, ICON_DOT } from '../brand/tokens';
import { defaultState, FoldsetWindow, WIN } from '../app/FoldsetWindow';
import { Words } from '../fx/Words';
import { E, mix, prog, spr, SPR, tw } from '../lib/anim';
import { BEAT } from '../timeline';
import { LOCK, LOCK_ICON, SIDEBAR_ICON, SIDEBAR_ICON_SCREEN, WIN0 } from '../poses';

export const POP = 3;
export const SLIDE = 14;
export const DESC = 4 * BEAT; // 60
export const FLY = 88;
export const FLY_END = 114;

export const Act2Mark: React.FC = () => {
  const f = useCurrentFrame();
  const flood = prog(f, 0, 14, E.out);

  // icon pops in at the centre, then slides left into the lockup
  const pop = spr(f, POP, SPR.pop);
  const slide = prog(f, SLIDE, SLIDE + 18, E.inOut);
  const fly = prog(f, FLY, FLY_END, E.inOut);
  const lockCx = LOCK_ICON.x + LOCK_ICON.w / 2;
  const lockCy = LOCK_ICON.y + LOCK_ICON.h / 2;
  let cx = mix(960, lockCx, slide);
  let cy = mix(540, lockCy, slide);
  let h = LOCK.iconH * pop;
  // fly into the sidebar header
  const sideCx = SIDEBAR_ICON_SCREEN.x + (SIDEBAR_ICON_SCREEN.h * (LOCK_ICON.w / LOCK_ICON.h)) / 2;
  const sideCy = SIDEBAR_ICON_SCREEN.y + SIDEBAR_ICON_SCREEN.h / 2;
  cx = mix(cx, sideCx, fly);
  cy = mix(cy, sideCy, fly);
  h = mix(h, SIDEBAR_ICON_SCREEN.h, fly);
  const w = h * (LOCK_ICON.w / LOCK_ICON.h);

  // the green dot rides from the centre into the icon's status light, then hands over to it
  const dotX = cx - w / 2 + ICON_DOT.x * w;
  const dotY = cy - h / 2 + ICON_DOT.y * h;
  const dotR = mix(14, ICON_DOT.r * w, prog(f, POP, POP + 10, E.out));
  const dotFade = 1 - prog(f, POP + 10, POP + 16, E.smooth);

  // wordmark slides out from behind the icon, tucks back before the fly
  const wordIn = prog(f, SLIDE + 12, SLIDE + 30, E.out);
  const wordOut = prog(f, FLY - 12, FLY + 2, E.in);
  const word = wordIn * (1 - wordOut);

  // the window opens around the icon as it lands
  const open = prog(f, FLY + 8, FLY_END + 4, E.out);
  const bg = prog(f, FLY + 4, FLY_END + 2, E.inOut);
  const ins = {
    t: SIDEBAR_ICON.y * (1 - open),
    l: SIDEBAR_ICON.x * (1 - open),
    r: (WIN.w - SIDEBAR_ICON.x - SIDEBAR_ICON.w) * (1 - open),
    b: (WIN.h - SIDEBAR_ICON.y - SIDEBAR_ICON.h) * (1 - open),
  };
  const s = { ...defaultState(), selected: -1, title: 'Foldset', sidebarIn: prog(f, FLY + 14, FLY_END + 6, E.out), cardIn: 0, headerIcon: 0 };

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: 'hidden' }}>
      {/* graphite flood from the dot */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 1250 * flood,
          top: 540 - 1250 * flood,
          width: 2500 * flood,
          height: 2500 * flood,
          borderRadius: '50%',
          background: C.canvas,
        }}
      />
      {/* light stage returns for the app */}
      {bg > 0 && (
        <AbsoluteFill
          style={{
            background: C.mist,
            clipPath: `circle(${bg * 2300}px at ${cx}px ${cy}px)`,
          }}
        />
      )}
      {/* app window opening */}
      {open > 0 && (
        <div
          style={{
            position: 'absolute',
            left: WIN0.x,
            top: WIN0.y,
            width: WIN.w,
            height: WIN.h,
            transform: `scale(${WIN0.s})`,
            transformOrigin: '0 0',
            clipPath: `inset(${ins.t}px ${ins.r}px ${ins.b}px ${ins.l}px round ${mix(4, 12, open)}px)`,
          }}
        >
          <FoldsetWindow s={s} />
        </div>
      )}

      {/* wordmark */}
      <div
        style={{
          position: 'absolute',
          left: LOCK_ICON.x + LOCK_ICON.w + LOCK.gap - 8,
          top: LOCK_ICON.y + LOCK_ICON.h / 2 - LOCK.wordSize * 0.62,
          height: LOCK.wordSize * 1.25,
          width: LOCK.wordW + 80,
          overflow: 'hidden',
          clipPath: `inset(0 ${(1 - word) * 100}% 0 0)`,
        }}
      >
        <div
          style={{
            font: `700 ${LOCK.wordSize}px ${FONT.display}`,
            letterSpacing: -3,
            color: C.aInk,
            transform: `translateX(${(1 - word) * -120}px)`,
            paddingLeft: 8,
            opacity: word,
          }}
        >
          Foldset
        </div>
      </div>

      {/* descriptor */}
      <div style={{ position: 'absolute', top: LOCK_ICON.y + LOCK_ICON.h + 64, width: '100%', textAlign: 'center', font: `500 44px ${FONT.display}`, color: C.aInk2, letterSpacing: 2 }}>
        <Words parts={['为创作，', '整理好开场。']} frame={f} start={DESC} stagger={7} dur={16} out={FLY - 16} />
      </div>

      {/* icon */}
      {pop > 0.001 && (
        <Img
          src={staticFile('icon.png')}
          style={{
            position: 'absolute',
            left: cx - w / 2,
            top: cy - h / 2,
            width: w,
            height: h,
            filter: `drop-shadow(0 ${mix(18, 2, fly)}px ${mix(40, 4, fly)}px rgba(0,0,0,${mix(0.45, 0.2, fly)})) blur(${tw(f, POP, POP + 6, 6, 0)}px)`,
            opacity: Math.min(1, pop * 2),
          }}
        />
      )}
      {/* relay dot */}
      {dotFade > 0 && (
        <div style={{ position: 'absolute', left: dotX - dotR, top: dotY - dotR, width: dotR * 2, height: dotR * 2, borderRadius: '50%', background: C.ok, opacity: dotFade }} />
      )}
    </AbsoluteFill>
  );
};
