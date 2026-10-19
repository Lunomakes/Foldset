// Act 4 · 0:14 Created. The green field irises down to the dot over a Finder window laid flat like a
// tabletop; the six folders drop in on the eighth notes, the camera straightens, the result line reads.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from '../brand/tokens';
import { Chevron, MacFolder } from '../app/icons';
import { Check } from '../app/FoldsetWindow';
import { Words } from '../fx/Words';
import { E, hitPulse, mix, prog, spr, SPR, tw } from '../lib/anim';

export const FOLDERS = ['01_视频素材', '02_配音字幕', '03_音乐音效', '04_工程文件', '05_输出成片', '06_调色'];
export const DROP_FROM = 16;
export const DROP_STEP = 7.5;
export const DROPS = FOLDERS.map((_, i) => Math.round(DROP_FROM + i * DROP_STEP));
export const STRAIGHTEN = 58;
export const HEAD = 76;
export const TOAST = 86;
export const EXIT = 108;

const FW = 1240;
const FH = 760;

const Sidebar: React.FC = () => (
  <div style={{ width: 210, background: '#EEEEF0', boxShadow: 'inset -1px 0 0 #DCDCE0', padding: '64px 14px 0', display: 'flex', flexDirection: 'column', gap: 4, font: `400 14px ${FONT.sans}`, color: C.ink }}>
    <div style={{ font: `600 11.5px ${FONT.sans}`, color: C.mute2, padding: '0 8px 4px' }}>个人收藏</div>
    {['最近使用', '应用程序', '桌面', '文稿', '下载'].map((t) => (
      <div key={t} style={{ padding: '5px 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 14, height: 11, borderRadius: 3, boxShadow: `inset 0 0 0 1.4px ${C.mute2}` }} />
        {t}
      </div>
    ))}
    <div style={{ font: `600 11.5px ${FONT.sans}`, color: C.mute2, padding: '14px 8px 4px' }}>位置</div>
    <div style={{ padding: '5px 8px', display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.07)', borderRadius: 6 }}>
      <span style={{ width: 14, height: 10, borderRadius: 2, boxShadow: `inset 0 0 0 1.4px ${C.mute}` }} />
      素材盘
    </div>
  </div>
);

export const Act4Create: React.FC = () => {
  const f = useCurrentFrame();
  const iris = prog(f, 0, 13, E.out);
  const st = prog(f, STRAIGHTEN, STRAIGHTEN + 26, E.cam);
  const rx = mix(54, 0, st);
  const rz = mix(-28, 0, st);
  const sc = mix(1.1, 0.86, st);
  const ty = mix(40, 66, st);
  let dotPulse = 0;
  for (const d of DROPS) dotPulse = Math.max(dotPulse, hitPulse(f - d - 5, 1, 4));
  const dotR = 14 * (1 + 0.35 * dotPulse) * (1 - prog(f, STRAIGHTEN, STRAIGHTEN + 10, E.in));
  const created = DROPS.filter((d) => f >= d + 5).length;
  const exit = prog(f, EXIT, 120, E.in);

  return (
    <AbsoluteFill style={{ background: C.mist, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateX(${-exit * 420}px)`, opacity: 1 - exit, filter: exit > 0.01 ? `blur(${exit * 12}px)` : undefined }}>
      <AbsoluteFill style={{ perspective: 2400, perspectiveOrigin: '960px 500px' }}>
        {/* scale via zoom (crisp text under 3D, see lib/camera.ts) */}
        <div
          style={{
            position: 'absolute',
            left: 960 - (FW * sc) / 2,
            top: 540 - (FH * sc) / 2,
            width: FW * sc,
            height: FH * sc,
            transformStyle: 'preserve-3d',
            transform: `translateY(${ty}px) rotateX(${rx}deg) rotateZ(${rz}deg)`,
          }}
        >
        <div style={{ position: 'relative', width: FW, height: FH, zoom: sc, transformStyle: 'preserve-3d' } as React.CSSProperties}>
          {/* the window slab */}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: '#fff', overflow: 'hidden', display: 'flex', boxShadow: '0 0 0 1px rgba(0,0,0,0.12), 0 50px 100px rgba(0,0,0,0.16)' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', boxShadow: 'inset 0 -1px 0 #E6E6EA', color: C.mute }}>
                <Chevron size={14} style={{ transform: 'scaleX(-1)' }} />
                <Chevron size={14} style={{ opacity: 0.4 }} />
                <span style={{ font: `700 15px ${FONT.sans}`, color: C.ink }}>2026-10 品牌短片</span>
                <span style={{ flex: 1 }} />
                <span style={{ font: `400 13px ${FONT.sans}`, color: C.mute2 }}>{created} 项</span>
              </div>
              <div style={{ flex: 1 }} />
              <div style={{ height: 30, display: 'flex', alignItems: 'center', gap: 6, padding: '0 16px', boxShadow: 'inset 0 1px 0 #EDEDF0', font: `400 12px ${FONT.sans}`, color: C.mute }}>
                素材盘 <Chevron size={9} /> 2026-10 品牌短片
              </div>
            </div>
          </div>
          {/* folders, each dropped from above the table */}
          {FOLDERS.map((name, i) => {
            const p = spr(f, DROPS[i], SPR.snap);
            if (f < DROPS[i]) return null;
            const col = i % 3;
            const row = Math.floor(i / 3);
            const x = 210 + 40 + col * 330;
            const y = 52 + 60 + row * 290;
            const land = hitPulse(f - DROPS[i] - 5, 1, 6);
            return (
              <div
                key={name}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: 310,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  transform: `translateZ(${2 + (1 - p) * 520}px)`,
                  opacity: Math.min(1, p * 3),
                }}
              >
                <div style={{ position: 'relative' }}>
                  <MacFolder size={170} tone="violet" style={{ filter: `drop-shadow(0 ${10 + (1 - p) * 40}px ${16 + (1 - p) * 30}px rgba(40,30,80,${0.22 * (0.5 + p * 0.5)}))` }} />
                  <span style={{ position: 'absolute', right: 14, top: 40, width: 16, height: 16, borderRadius: 8, background: C.ok, transform: `scale(${Math.min(1, prog(f, DROPS[i] + 4, DROPS[i] + 9, E.out)) * (1 + land * 0.5)})`, boxShadow: `0 0 0 3px #fff` }} />
                </div>
                <span style={{ font: `500 21px ${FONT.sans}`, color: C.ink }}>{name}</span>
              </div>
            );
          })}
        </div>
        </div>
      </AbsoluteFill>

      {/* the relay dot holds the centre while the folders land */}
      {dotR > 0.2 && iris >= 1 && <div style={{ position: 'absolute', left: 960 - dotR, top: 540 - dotR, width: dotR * 2, height: dotR * 2, borderRadius: '50%', background: C.ok }} />}

      {/* headline */}
      <div style={{ position: 'absolute', top: 78, width: '100%', textAlign: 'center', font: `600 76px ${FONT.display}`, color: C.ink, letterSpacing: -1 }}>
        <Words parts={['一次点击，', '全部就位。']} frame={f} start={HEAD} stagger={6} dur={16} />
      </div>

      {/* result, as the app reports it */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 66,
          display: 'flex',
          justifyContent: 'center',
          opacity: prog(f, TOAST, TOAST + 10),
          transform: `translateY(${tw(f, TOAST, TOAST + 14, 24, 0)}px)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: 999, background: C.canvas, color: C.aInk, font: `500 24px ${FONT.sans}`, boxShadow: '0 16px 40px rgba(0,0,0,0.18)' }}>
          <span style={{ width: 30, height: 30, borderRadius: 15, background: C.ok, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B2E14' }}>
            <Check size={20} stroke={2.6} />
          </span>
          已创建 6 个文件夹，跳过 0 个已有文件夹。
        </div>
      </div>

      </AbsoluteFill>
      {/* green field irises down onto the dot */}
      {iris < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 960 - mix(2300, 14, iris),
            top: 540 - mix(2300, 14, iris),
            width: mix(2300, 14, iris) * 2,
            height: mix(2300, 14, iris) * 2,
            borderRadius: '50%',
            background: C.ok,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
