// Act 3 · 0:10 The app. Pick "剪辑项目": the flow card builds, every folder resolves to "将创建".
// The camera dives in, a sixth folder "调色" is typed, then the cursor presses 创建文件夹 and green floods out.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C } from '../brand/tokens';
import { CREATE_BTN, defaultState, EDIT_ROWS, FoldsetWindow, num, Row, WIN } from '../app/FoldsetWindow';
import { Cursor } from '../app/icons';
import { E, hitPulse, mix, prog, tw } from '../lib/anim';
import { Cam, camAt, camBoxes, toScreen } from '../lib/camera';

export const CLICK_SEL = 9;
export const ROWS_AT = 14;
export const STATUS_AT = 30;
export const STEP = 3.75;
export const ADD_CLICK = 50;
export const KEYS = [57, 62];
export const RESOLVE6 = 67;
export const CLICK_CREATE = 105;

const CAM0: Cam = { fx: WIN.w / 2, fy: WIN.h / 2, s: 1.18, rx: 0, ry: 0 };
const CAM_KEYS = [
  { at: 4, to: 44, cam: { fx: 700, fy: 400, s: 1.3, rx: 8, ry: -10 } },
  { at: 42, to: 54, cam: { fx: 820, fy: 470, s: 1.95, rx: 3, ry: -4 }, ease: E.inOut },
  { at: 74, to: 92, cam: { fx: 1000, fy: 712, s: 1.95, rx: 0, ry: 0 }, ease: E.inOut },
];

// cursor path in window points: [frame, x, y]
const PATH: [number, number, number][] = [
  [0, 760, 640],
  [CLICK_SEL - 1, 118, 138],
  [ADD_CLICK - 12, 300, 430],
  [ADD_CLICK - 1, 300, 506],
  [74, 520, 600],
  [CLICK_CREATE - 4, CREATE_BTN.x - 20, CREATE_BTN.y + 2],
];
const cursorAt = (f: number) => {
  for (let i = 1; i < PATH.length; i++) {
    const [f0, x0, y0] = PATH[i - 1];
    const [f1, x1, y1] = PATH[i];
    if (f <= f1) {
      const p = prog(f, f0 + (i === 1 ? 0 : 4), f1, E.inOut);
      return { x: mix(x0, x1, p), y: mix(y0, y1, p) };
    }
  }
  const last = PATH[PATH.length - 1];
  return { x: last[1], y: last[2] };
};

export const buildState = (f: number) => {
  const s = defaultState();
  const selected = f >= CLICK_SEL;
  s.selected = selected ? 0 : -1;
  s.title = selected ? '剪辑项目' : 'Foldset';
  s.cardIn = prog(f, CLICK_SEL + 1, CLICK_SEL + 13, E.out);
  s.selectFlash = hitPulse(f - CLICK_SEL, 1, 4);
  const rows: Row[] = EDIT_ROWS.map((n, i) => ({
    name: n,
    final: num(i, n),
    status: 'create',
    reveal: prog(f, ROWS_AT + i * STEP, ROWS_AT + i * STEP + 9, E.out),
    statusIn: prog(f, STATUS_AT + i * STEP, STATUS_AT + i * STEP + 4, E.linear),
  }));
  // the sixth folder
  if (f >= ADD_CLICK) {
    const typed = f >= KEYS[1] ? '调色' : f >= KEYS[0] ? '调' : '';
    rows.push({
      name: typed,
      final: typed ? num(5, typed) : '',
      status: 'create',
      grow: prog(f, ADD_CLICK, ADD_CLICK + 7, E.out),
      reveal: prog(f, ADD_CLICK + 2, ADD_CLICK + 9, E.out),
      statusIn: prog(f, RESOLVE6, RESOLVE6 + 4, E.linear),
      caret: f < RESOLVE6 && Math.floor(f / 8) % 2 === 0 ? true : f >= KEYS[0] && f < RESOLVE6,
      fresh: tw(f, RESOLVE6, RESOLVE6 + 20, 1, 0, E.smooth) * (f >= KEYS[0] ? 1 : 0),
    });
  }
  const six = f >= RESOLVE6 + 2;
  s.rows = rows;
  s.countLabel = six ? 6 : 5;
  s.counters = [six ? 6 : 5, 0, 0];
  s.counterPulse = hitPulse(f - RESOLVE6 - 2, 1, 5);
  s.verdict = `将在 2026-10 品牌短片 中创建 ${six ? 6 : 5} 个文件夹。`;
  s.addHover = f >= ADD_CLICK - 4 && f < ADD_CLICK + 4 ? 1 : 0;
  s.createPress = hitPulse(f - CLICK_CREATE + 1, 1, 3);
  s.createGlow = prog(f, CLICK_CREATE - 10, CLICK_CREATE, E.out);
  return s;
};

export const Act3App: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, CAM0, CAM_KEYS);
  const box = camBoxes(cam, WIN.w, WIN.h);
  const s = buildState(f);
  const cur = cursorAt(f);
  const pressAt = (k: number) => hitPulse(f - k + 1, 1, 3);
  const press = Math.max(pressAt(CLICK_SEL), pressAt(ADD_CLICK), pressAt(CLICK_CREATE));
  const btn = toScreen(cam, CREATE_BTN.x, CREATE_BTN.y);
  const flood = prog(f, CLICK_CREATE + 1, 120, E.in);
  const shadow = 0.22;
  return (
    <AbsoluteFill style={{ background: C.mist, overflow: 'hidden' }}>
      <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: '960px 540px' }}>
        <div style={{ ...box.outer, borderRadius: 12 * cam.s, boxShadow: `0 40px 90px rgba(0,0,0,${shadow}), 0 8px 20px rgba(0,0,0,0.12)` }}>
          <div style={box.inner}>
            <FoldsetWindow s={s}>
              <Cursor x={cur.x} y={cur.y} press={press} scale={0.85} opacity={tw(f, 0, 4, 0, 1) * (1 - prog(f, CLICK_CREATE + 4, CLICK_CREATE + 8))} />
            </FoldsetWindow>
          </div>
        </div>
      </AbsoluteFill>
      {flood > 0 && (
        <div
          style={{
            position: 'absolute',
            left: btn.x - 2400 * flood,
            top: btn.y - 2400 * flood,
            width: 4800 * flood,
            height: 4800 * flood,
            borderRadius: '50%',
            background: C.ok,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
