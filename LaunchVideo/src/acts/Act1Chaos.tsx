// Act 1 · 0:00 "又一个新项目，又一堆文件夹。"
// A green dot ticks on an empty desktop; hand-made folders rain in, faster and faster, the line slams in,
// then everything implodes back into the dot.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from '../brand/tokens';
import { MacFolder } from '../app/icons';
import { Words } from '../fx/Words';
import { E, hitPulse, mix, prog, rand, spr, SPR, tw } from '../lib/anim';
import { b, BEAT } from '../timeline';

const NAMES = [
  '未命名文件夹', '素材', '最终版', '未命名文件夹 2', '导出', '音乐', '工程', '字幕', '新建文件夹', '最终版 2', '参考',
  '素材 新', '未命名文件夹 3', '配音', '截图', '工程备份', '杂项', '临时', '音乐 副本', '成片', '调色', '最终版（改）',
  '真·最终版', '字幕_改', '封面', '导出 副本', '下载', '临时 2', '备份', '工程备份 2', '待删', '不要删', 'BGM',
  '成片 final', '素材 2', '未命名文件夹 4', '整理一下', '调色 v2', '参考 副本', '备份的备份', '成片 final2', '待删 2',
  '新素材', '未命名文件夹 5',
];

const COLS = 11;
const ROWS = 5;
// every slot on the desk once, in a scrambled order
const SLOTS = Array.from({ length: COLS * ROWS }, (_, i) => i).sort((p, q) => rand(p * 7 + 1) - rand(q * 7 + 1));
const ALL = [...NAMES, '未命名文件夹 6', '新建文件夹 2', '音乐 新', '导出 2', '素材 final', '字幕 v3', '工程 新', '截图 2', '杂项 2', '临时 3', '未命名文件夹 7'];
export const RAIN_FROM = b(1, 2); // 30
export const RAIN_TO = b(3, 2); // 150
/** Landing frame of each folder: sparse at first, then piling up. */
export const RAIN = ALL.map((name, i) => {
  const k = i / (ALL.length - 1);
  const slot = SLOTS[i % SLOTS.length];
  const col = slot % COLS;
  const row = Math.floor(slot / COLS);
  return {
    name,
    land: Math.round(RAIN_FROM + (RAIN_TO - RAIN_FROM) * Math.pow(k, 0.62)),
    x: 6 + col * 174 + (rand(i * 13 + 1) - 0.5) * 70,
    y: 14 + row * 212 + (rand(i * 17 + 5) - 0.5) * 70,
    rot: (rand(i * 31 + 2) - 0.5) * 16,
    ink: rand(i * 5 + 9) > 0.86,
  };
});

export const LINE1 = b(2); // 60
export const SLAM = b(3); // 120
export const IMPLODE = b(3, 2, 1); // 157
export const DOT_IN = 8;

export const Act1Chaos: React.FC = () => {
  const f = useCurrentFrame();
  const imp = prog(f, IMPLODE, b(4) - 1, E.in);
  const slam = prog(f, SLAM, SLAM + 9, E.out);
  const shake = f >= SLAM && f < SLAM + 6 ? Math.sin((f - SLAM) * 2.7) * (6 - (f - SLAM)) * 2.2 : 0;
  // camera drifts back as the pile grows
  const cam = tw(f, 0, IMPLODE, 1.08, 0.97, E.smooth) * (1 - imp) ;
  const deskBlur = tw(f, SLAM, SLAM + 12, 0, 5, E.out) + imp * 18;

  // the dot: pops in, ticks on every beat
  const dotIn = spr(f, DOT_IN, SPR.pop);
  let tick = 0;
  for (let k = 1; k <= 11; k++) tick = Math.max(tick, hitPulse(f - k * BEAT, 1, 3));
  const dotR = 14 * dotIn * (1 + 0.28 * tick) * (1 + 0.6 * prog(f, b(4) - 6, b(4), E.in));

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px) scale(${Math.max(0.0001, cam)})`, transformOrigin: '960px 540px', filter: deskBlur > 0.05 ? `blur(${deskBlur}px)` : undefined, opacity: 1 - imp * 0.6 }}>
        {RAIN.map((r, i) => {
          if (f < r.land - 6) return null;
          const p = spr(f, r.land - 6, SPR.snap);
          const fall = 1 - Math.min(1, p);
          // after the slam the desk dims back so the line reads
          const dim = tw(f, SLAM, SLAM + 10, 1, 0.55, E.out);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: r.x,
                top: r.y,
                width: 170,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                transform: `translateY(${-fall * 70}px) scale(${mix(1.25, 1, Math.min(1, p))}) rotate(${r.rot}deg)`,
                opacity: Math.min(1, p * 1.6) * dim,
              }}
            >
              <MacFolder size={124} tone={r.ink ? 'ink' : 'grey'} style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.10))' }} />
              <span style={{ font: `500 19px ${FONT.sans}`, color: C.ink, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.85)', padding: '1px 6px', borderRadius: 4 }}>{r.name}</span>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* type */}
      <AbsoluteFill
        style={{
          transform: `scale(${1 - imp * 0.85})`,
          transformOrigin: '960px 540px',
          opacity: 1 - imp,
          filter: imp > 0.01 ? `blur(${imp * 20}px)` : undefined,
        }}
      >
        <div style={{ position: 'absolute', top: 130, width: '100%', textAlign: 'center', font: `600 82px ${FONT.display}`, color: C.ink, letterSpacing: -1, textShadow: '0 0 30px #fff, 0 0 60px #fff, 0 0 90px #fff' }}>
          <Words parts={['又一个', '新项目，']} frame={f} start={LINE1} stagger={5} dur={16} />
        </div>
        <div
          style={{
            position: 'absolute',
            top: 560,
            width: '100%',
            textAlign: 'center',
            font: `600 220px ${FONT.display}`,
            letterSpacing: -6,
            color: C.ink,
            opacity: slam,
            transform: `scale(${mix(1.5, 1, slam)})`,
            filter: slam < 1 ? `blur(${(1 - slam) * 24}px)` : undefined,
            textShadow: '0 0 40px #fff, 0 0 80px #fff',
          }}
        >
          又一堆文件夹。
        </div>
      </AbsoluteFill>

      {/* the dot */}
      <div
        style={{
          position: 'absolute',
          left: 960 - dotR,
          top: 540 - dotR,
          width: dotR * 2,
          height: dotR * 2,
          borderRadius: '50%',
          background: C.ok,
          boxShadow: tick > 0.05 ? `0 0 ${18 * tick}px ${4 * tick}px rgba(48,209,88,0.35)` : undefined,
        }}
      />
    </AbsoluteFill>
  );
};
