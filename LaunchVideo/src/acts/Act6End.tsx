// Act 6 · 0:26 Pull back over a quilt of templates for every kind of project; it settles into the line
// "为创作，整理好开场" and the green dot lands as its full stop. Then the lockup and the GitHub address.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, ICON_AR, ICON_DOT } from '../brand/tokens';
import { GitHubMark } from '../app/icons';
import { Words } from '../fx/Words';
import { E, hitPulse, mix, prog, rand, spr, SPR, tw } from '../lib/anim';

const PROJECTS: [string, string[]][] = [
  ['访谈项目', ['机位A', '机位B', '录音', '工程文件']],
  ['包装项目', ['参考资料', '设计素材', 'AE工程', '输出']],
  ['简单剪辑', ['视频素材', '配音字幕']],
  ['婚礼跟拍', ['主机位', '航拍', '现场收音', '花絮']],
  ['纪录片', ['采访', '空镜', '档案资料', '字幕']],
  ['广告 TVC', ['分镜', '拍摄素材', '调色', '混音']],
  ['播客', ['音轨', '视频', '封面', '剪辑']],
  ['Vlog', ['素材', '音乐', '封面', '导出']],
  ['直播切片', ['原始录像', '切片', '字幕', '发布']],
  ['发布会', ['主舞台', '大屏素材', '采访', '快剪']],
  ['MV', ['表演', '剧情', '特效', '调色']],
  ['课程录制', ['讲解', '录屏', '课件', '成片']],
  ['产品拍摄', ['静物', '动态', '修图', '交付']],
  ['活动快剪', ['机位', '素材', '音乐', '输出']],
];

const COLS = 9;
const ROWS = 7;
const CW = 300;
const CH = 214;
const GX = 330;
const GY = 244;

export const HOP = { from: 61, to: 75 };
export const WORDS_AT = 60;
export const SWAP = { from: 100, to: 116 };
export const TAG_AT = 120;
export const URL_AT = 128;
export const TICKS = [174, 189];

const LOCK = { iconH: 180, gap: 40, word: 140, wordW: 486 };
const LOCK_ICON = (() => {
  const w = LOCK.iconH * ICON_AR;
  const total = w + LOCK.gap + LOCK.wordW;
  return { x: 960 - total / 2, y: 430 - LOCK.iconH / 2, w, h: LOCK.iconH };
})();

// the line: nine characters in fixed 1em boxes, then the full-stop slot
const LINE = { size: 132, adv: 130, slot: 60, y: 540 };
const LINE_LEFT = 960 - (9 * LINE.adv + LINE.slot) / 2;
const PERIOD = { x: LINE_LEFT + 9 * LINE.adv + 20, y: LINE.y + LINE.size * 0.3 };

const MiniCard: React.FC<{ title: string; items: string[]; dark?: boolean; dot?: boolean }> = ({ title, items, dark, dot }) => (
  <div
    style={{
      width: CW,
      height: CH,
      boxSizing: 'border-box',
      borderRadius: 18,
      padding: '18px 20px',
      background: dark ? C.surface : '#fff',
      boxShadow: dark ? `inset 0 0 0 1px ${C.border}, 0 20px 40px rgba(0,0,0,0.25)` : `0 0 0 1px ${C.line}, 0 10px 24px rgba(0,0,0,0.05)`,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ font: `600 19px ${FONT.sans}`, color: dark ? C.aInk : C.ink }}>{title}</span>
      <span style={{ font: `400 14px ${FONT.sans}`, color: dark ? C.aInk2 : C.mute2 }}>{items.length} 个文件夹</span>
    </div>
    {items.map((it, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, font: `400 15px ${FONT.mono}`, color: dark ? C.aInk2 : C.mute }}>
        <span style={{ width: 7, height: 7, borderRadius: 4, background: dark && dot ? C.ok : dark ? C.aInk3 : C.fog, flex: 'none' }} />
        {String(i + 1).padStart(2, '0')}_{it}
      </div>
    ))}
  </div>
);

export const Act6End: React.FC = () => {
  const f = useCurrentFrame();
  // pull back over the quilt
  const pull = prog(f, 0, 54, E.cam);
  const camS = mix(2.3, 0.86, pull) * mix(1, 0.92, prog(f, 46, 70, E.smooth));
  const recede = prog(f, 44, 62, E.smooth);
  // the dot: sits on the centre card's first row, hops to the full stop, then into the icon
  const hop = prog(f, HOP.from, HOP.to, E.linear);
  const hop2 = prog(f, SWAP.from, SWAP.to - 2, E.inOut);
  const start = { x: 960 - (CW / 2 - 24) * camS, y: 540 + (-CH / 2 + 18 + 30) * camS };
  const iconDot = { x: LOCK_ICON.x + ICON_DOT.x * LOCK_ICON.w, y: LOCK_ICON.y + ICON_DOT.y * LOCK_ICON.h };
  let dx = mix(start.x, PERIOD.x, E.out(hop));
  let dy = mix(start.y, PERIOD.y, hop) - Math.sin(hop * Math.PI) * 260;
  dx = mix(dx, iconDot.x, hop2);
  dy = mix(dy, iconDot.y, hop2) - Math.sin(hop2 * Math.PI) * 120;
  let ticks = 0;
  for (const t of TICKS) ticks = Math.max(ticks, hitPulse(f - t, 1, 4));
  const land = hitPulse(f - HOP.to, 1, 4);
  const dotR = mix(mix(4.5, 13, prog(f, HOP.from, HOP.to)), ICON_DOT.r * LOCK_ICON.w, hop2) * (1 + 0.5 * land + 0.9 * ticks);

  const lineOut = prog(f, SWAP.from - 4, SWAP.from + 8, E.in);
  const lockIn = spr(f, SWAP.from + 6, SPR.soft);
  const wordIn = prog(f, SWAP.from + 10, SWAP.to + 10, E.out);

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: 'hidden' }}>
      {/* quilt */}
      <AbsoluteFill
        style={{
          transform: `scale(${camS})`,
          transformOrigin: '960px 540px',
          opacity: (1 - recede * 0.88) * (1 - prog(f, SWAP.from - 10, SWAP.from + 4, E.smooth)),
          filter: recede > 0.01 ? `blur(${recede * 14}px)` : undefined,
        }}
      >
        {Array.from({ length: COLS * ROWS }, (_, idx) => {
          const c = idx % COLS;
          const r = Math.floor(idx / COLS);
          const dc = c - (COLS - 1) / 2;
          const dr = r - (ROWS - 1) / 2;
          const d = Math.hypot(dc, dr * 1.2);
          const centre = dc === 0 && dr === 0;
          const p = centre ? 1 : spr(f, 2 + d * 4 + rand(idx) * 3, SPR.pop);
          if (p <= 0.001) return null;
          const [title, items] = centre ? ['剪辑项目', ['视频素材', '配音字幕', '音乐音效', '工程文件', '输出成片']] : PROJECTS[(idx * 5) % PROJECTS.length];
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: 960 + dc * GX - CW / 2,
                top: 540 + dr * GY - CH / 2,
                transform: `scale(${mix(0.6, 1, Math.min(p, 1.05))}) translateY(${(1 - Math.min(1, p)) * 40}px)`,
                opacity: Math.min(1, p * 1.5),
              }}
            >
              <MiniCard title={title as string} items={items as string[]} dark={centre} dot={centre && f < HOP.from} />
            </div>
          );
        })}
      </AbsoluteFill>

      {/* the line */}
      <div
        style={{
          position: 'absolute',
          left: LINE_LEFT,
          top: LINE.y - LINE.size * 0.6,
          display: 'flex',
          font: `600 ${LINE.size}px/1.2 ${FONT.display}`,
          color: C.ink,
          opacity: 1 - lineOut,
          transform: `translateY(${-lineOut * 40}px)`,
          filter: lineOut > 0.01 ? `blur(${lineOut * 10}px)` : undefined,
        }}
      >
        <Words parts={[...'为创作，整理好开场']} frame={f} start={WORDS_AT} stagger={1.6} dur={14} partStyle={() => ({ width: LINE.adv, textAlign: 'center' })} />
      </div>

      {/* lockup */}
      {f >= SWAP.from && (
        <>
          <Img
            src={staticFile('icon.png')}
            style={{
              position: 'absolute',
              left: LOCK_ICON.x,
              top: LOCK_ICON.y,
              width: LOCK_ICON.w,
              height: LOCK_ICON.h,
              transform: `scale(${mix(0.4, 1, lockIn)})`,
              opacity: Math.min(1, lockIn * 1.6),
              filter: `drop-shadow(0 16px 30px rgba(40,30,80,0.25))`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: LOCK_ICON.x + LOCK_ICON.w + LOCK.gap - 8,
              top: LOCK_ICON.y + LOCK_ICON.h / 2 - LOCK.word * 0.62,
              width: LOCK.wordW + 60,
              clipPath: `inset(0 ${(1 - wordIn) * 100}% 0 0)`,
            }}
          >
            <div style={{ font: `700 ${LOCK.word}px ${FONT.display}`, letterSpacing: -3, color: C.ink, paddingLeft: 8, transform: `translateX(${(1 - wordIn) * -100}px)` }}>Foldset</div>
          </div>
          <div style={{ position: 'absolute', top: 630, width: '100%', textAlign: 'center', font: `500 34px ${FONT.sans}`, color: C.mute, letterSpacing: 1 }}>
            <Words parts={['免费开源', ' · ', '完全离线', ' · ', '原生 macOS']} frame={f} start={TAG_AT} stagger={2.5} dur={14} />
          </div>
          <div style={{ position: 'absolute', top: 718, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '16px 30px 16px 24px',
                borderRadius: 999,
                background: C.ink,
                color: '#fff',
                font: `600 38px ${FONT.sans}`,
                letterSpacing: 0.2,
                opacity: prog(f, URL_AT, URL_AT + 8),
                transform: `translateY(${tw(f, URL_AT, URL_AT + 16, 26, 0)}px) scale(${tw(f, URL_AT, URL_AT + 16, 0.94, 1)})`,
                boxShadow: '0 18px 40px rgba(0,0,0,0.18)',
              }}
            >
              <GitHubMark size={40} color="#fff" />
              <span style={{ clipPath: `inset(0 ${(1 - prog(f, URL_AT + 4, URL_AT + 22, E.out)) * 100}% 0 0)` }}>github.com/Lunomakes/Foldset</span>
            </div>
          </div>
        </>
      )}

      {/* the relay dot */}
      {f >= HOP.from - 1 && (
        <div style={{ position: 'absolute', left: dx - dotR, top: dy - dotR, width: dotR * 2, height: dotR * 2, borderRadius: '50%', background: C.ok, opacity: f >= SWAP.to + 6 ? 1 - prog(f, SWAP.to + 6, SWAP.to + 14) * (1 - ticks) : 1 }} />
      )}
    </AbsoluteFill>
  );
};
