// Act 5 · 0:18 Four features, one bar each. Words on the left, the feature live on the right.
// 编号 · 已有的不覆盖 · Finder 右键 · DaVinci Resolve 扩展.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from '../brand/tokens';
import { card, Check, Counter, FolderRow, mixColor, Row, SectionLabel, StatusDot, statusStyle } from '../app/FoldsetWindow';
import { Chevron, FolderIcon, MacFolder } from '../app/icons';
import { Words } from '../fx/Words';
import { E, hitPulse, mix, prog, spr, SPR, tw } from '../lib/anim';

export const SEG = 60;
const ROWS5 = ['视频素材', '配音字幕', '音乐音效', '工程文件', '输出成片'];

export const FEATS = [
  { tag: '编号规则', lines: ['编号，', '随你定。'], sub: '起始数字、位数、分隔符，改完即时预览。' },
  { tag: '安全创建', lines: ['已有的，', '不覆盖。'], sub: '同名文件夹自动跳过，原有素材原样保留。' },
  { tag: 'Finder 右键', lines: ['右键，', '就建好。'], sub: '在 Finder 服务菜单里，用默认模板一步创建。' },
  { tag: 'DaVinci Resolve 扩展', lines: ['达芬奇里，', '也一样。'], sub: '可选扩展：同一套模板建媒体夹，标记素材使用状态。' },
];

// local cue frames inside each segment (for the soundtrack)
export const F1 = { digits: 14, sep: 30 };
export const F2 = { status: 8, step: 5 };
export const F3 = { hover: 8, sub: 12, pick: 20, click: 27, kids: 32 };
export const F4 = { menu: 4, pick: 15, bins: 20, chips: 38 };

/* ---------- shared bits ---------- */

const Field: React.FC<{ text: string; w?: number; flash?: number; popup?: boolean }> = ({ text, w = 90, flash = 0, popup }) => (
  <div
    style={{
      minWidth: w,
      height: 24,
      boxSizing: 'border-box',
      padding: '0 8px',
      borderRadius: 6,
      background: popup ? 'rgba(255,255,255,0.1)' : '#1E1D22',
      boxShadow: `inset 0 0 0 1px ${flash > 0 ? `rgba(48,209,88,${0.4 + 0.6 * flash})` : 'rgba(255,255,255,0.12)'}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: popup ? 'space-between' : 'flex-end',
      gap: 10,
      font: `400 13px ${FONT.sans}`,
      color: C.aInk,
    }}
  >
    {text}
    {popup && <Chevron size={9} style={{ transform: 'rotate(90deg)', color: C.aInk2 }} />}
  </div>
);

const SettingRow: React.FC<{ title: string; detail?: string; children: React.ReactNode; last?: boolean }> = ({ title, detail, children, last }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '11px 0', boxShadow: last ? undefined : `inset 0 -1px 0 ${C.border}` }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ font: `400 13.5px ${FONT.sans}`, color: C.aInk }}>{title}</span>
      {detail && <span style={{ font: `400 11px ${FONT.sans}`, color: C.aInk2 }}>{detail}</span>}
    </div>
    <span style={{ flex: 1 }} />
    {children}
  </div>
);

/** A name whose changed characters arrive green and settle to ink. */
const Changed: React.FC<{ from: string; to: string; t: number }> = ({ from, to, t }) => {
  const x = [...from];
  const y = [...to];
  let pre = 0;
  while (pre < Math.min(x.length, y.length) && x[pre] === y[pre]) pre++;
  let suf = 0;
  while (suf < Math.min(x.length, y.length) - pre && x[x.length - 1 - suf] === y[y.length - 1 - suf]) suf++;
  return (
    <>
      {y.map((ch, i) => {
        const changed = i >= pre && i < y.length - suf;
        return (
          <span key={i} style={{ color: changed ? mixColor(C.ok, C.aInk2, Math.min(1, t)) : undefined, fontWeight: changed && t < 0.6 ? 600 : undefined }}>
            {ch}
          </span>
        );
      })}
    </>
  );
};

/* ---------- 1 · numbering ---------- */

const Numbering: React.FC<{ f: number }> = ({ f }) => {
  const d3 = f >= F1.digits;
  const dash = f >= F1.sep;
  const tD = tw(f, F1.digits, F1.digits + 16, 0.001, 1, E.smooth);
  const tS = tw(f, F1.sep, F1.sep + 16, 0.001, 1, E.smooth);
  const name = (i: number, digits: number, sep: string) => String(1 + i).padStart(digits, '0') + sep + ROWS5[i];
  return (
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <SectionLabel>模板设置</SectionLabel>
      <div style={{ ...card(), padding: '4px 20px' }}>
        <SettingRow title="自动编号" detail="按文件夹顺序添加序号">
          <div style={{ width: 38, height: 22, borderRadius: 11, background: C.ok, position: 'relative' }}>
            <span style={{ position: 'absolute', right: 2, top: 2, width: 18, height: 18, borderRadius: 9, background: '#fff' }} />
          </div>
        </SettingRow>
        <SettingRow title="起始序号">
          <Field text="1" />
        </SettingRow>
        <SettingRow title="编号格式">
          <Field text={d3 ? '001, 002, 003' : '01, 02, 03'} w={140} popup flash={hitPulse(f - F1.digits, 1, 6)} />
        </SettingRow>
        <SettingRow title="分隔符" last>
          <Field text={dash ? '-' : '_'} flash={hitPulse(f - F1.sep, 1, 6)} />
        </SettingRow>
      </div>
      <SectionLabel style={{ marginTop: 8 }}>预览</SectionLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ROWS5.slice(0, 4).map((n, i) => {
          const a = name(i, 2, '_');
          const b2 = name(i, 3, '_');
          const c3 = name(i, 3, '-');
          const fin = dash ? <Changed from={b2} to={c3} t={tS} /> : d3 ? <Changed from={a} to={b2} t={tD} /> : a;
          return (
            <div key={i} style={{ ...card(12), height: 46, padding: '0 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <StatusDot kind="filled" color={C.ok} />
              <span style={{ font: `500 14px ${FONT.sans}`, color: C.aInk, width: 90 }}>{n}</span>
              <span style={{ font: `400 14px ${FONT.mono}`, color: C.aInk2 }}>{fin}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- 2 · safety ---------- */

const SAFE: Row['status'][] = ['exists', 'create', 'exists', 'create', 'create'];

const Safety: React.FC<{ f: number }> = ({ f }) => {
  const rows: Row[] = ROWS5.map((n, i) => ({
    name: n,
    final: '0' + (i + 1) + '_' + n,
    status: SAFE[i],
    statusIn: prog(f, F2.status + i * F2.step, F2.status + i * F2.step + 3, E.linear),
  }));
  const done = f >= F2.status + 4 * F2.step + 3;
  const cIn = prog(f, F2.status + 4 * F2.step + 2, F2.status + 4 * F2.step + 12);
  return (
    <div style={{ width: 640, ...card(), padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', paddingBottom: 8 }}>
        <span style={{ font: `600 15px ${FONT.sans}`, color: C.aInk }}>剪辑项目</span>
        <span style={{ font: `400 12.5px ${FONT.sans}`, color: C.aInk2 }}> · 目标：2026-10 品牌短片</span>
      </div>
      {rows.map((r, i) => (
        <FolderRow key={i} row={r} />
      ))}
      <div style={{ height: 1, background: C.border, margin: '10px 0' }} />
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26, opacity: mix(0.35, 1, cIn) }}>
        <div style={{ flex: 1, font: `400 14px ${FONT.sans}`, color: C.aInk }}>{done ? '将在 2026-10 品牌短片 中创建 3 个文件夹。' : '正在检查…'}</div>
        <Counter value={done ? 3 : null} label="将创建" />
        <Counter value={done ? 2 : null} label="已存在 · 跳过" />
        <Counter value={done ? 0 : null} label="阻止" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, opacity: cIn }}>
        <StatusDot kind="hollow" color={C.aInk3} />
        <span style={{ font: `400 13px ${FONT.sans}`, color: C.aInk2 }}>视频素材、音乐音效 已存在：保留其中内容，跳过。</span>
      </div>
    </div>
  );
};

/* ---------- 3 · Finder ---------- */

const MENU = ['打开', '在新标签页中打开', '移到废纸篓', '—', '显示简介', '重新命名', '压缩“2026-11 访谈”', '拷贝', '—', '标签…', '—', '服务'];
const SERVICES = ['Foldset：按模板创建…', 'Foldset：使用默认模板创建'];
const BLUE = '#2F7CF6';

const FinderMenu: React.FC<{ f: number }> = ({ f }) => {
  const open = f < F3.click;
  const subOpen = f >= F3.sub && open;
  const hoverSvc = f >= F3.hover;
  const pick = f >= F3.pick;
  const menuIn = prog(f, 0, 6, E.out);
  const kids = ROWS5;
  return (
    <div style={{ width: 760, height: 480, borderRadius: 12, background: '#fff', overflow: 'visible', position: 'relative', boxShadow: '0 0 0 1px rgba(0,0,0,0.1)' }}>
      <div style={{ height: 46, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', boxShadow: 'inset 0 -1px 0 #E8E8EC', borderRadius: '12px 12px 0 0' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
        ))}
        <span style={{ marginLeft: 16, font: `700 14px ${FONT.sans}`, color: C.ink }}>项目</span>
      </div>
      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', font: `500 11.5px ${FONT.sans}`, color: C.mute2, padding: '0 10px 6px', boxShadow: 'inset 0 -1px 0 #EFEFF2' }}>名称</div>
        {['2026-11 访谈', ...(f >= F3.kids ? kids : []), '2026-10 品牌短片', '2026-09 发布会'].map((t, idx) => {
          const kid = f >= F3.kids && idx >= 1 && idx <= 5;
          const k = kid ? prog(f, F3.kids + (idx - 1) * 3, F3.kids + (idx - 1) * 3 + 6) : 1;
          const sel = idx === 0;
          return (
            <div
              key={t}
              style={{
                height: 34 * (kid ? k : 1),
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: `0 10px 0 ${kid ? 34 : 10}px`,
                borderRadius: 6,
                background: sel ? (open ? BLUE : '#DCDCE2') : 'transparent',
                color: sel && open ? '#fff' : C.ink,
                font: `400 14px ${FONT.sans}`,
                opacity: k,
              }}
            >
              {!kid && <Chevron size={10} style={{ transform: sel && f >= F3.kids ? 'rotate(90deg)' : undefined, color: sel && open ? '#fff' : C.mute2 }} />}
              <MacFolder size={20} tone={kid ? 'violet' : 'blue'} />
              {kid ? String(idx).padStart(2, '0') + '_' + t : t}
              {kid && <span style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: 4, background: C.ok }} />}
            </div>
          );
        })}
      </div>
      {/* context menu */}
      {open && (
        <div
          style={{
            position: 'absolute',
            left: 230,
            top: 96,
            width: 230,
            padding: 5,
            borderRadius: 9,
            background: 'rgba(246,246,248,0.97)',
            boxShadow: '0 0 0 0.5px rgba(0,0,0,0.25), 0 14px 36px rgba(0,0,0,0.22)',
            font: `400 13.5px ${FONT.sans}`,
            color: C.ink,
            opacity: menuIn,
            transform: `scale(${mix(0.96, 1, menuIn)})`,
            transformOrigin: '0 0',
          }}
        >
          {MENU.map((m, i) =>
            m === '—' ? (
              <div key={i} style={{ height: 1, background: 'rgba(0,0,0,0.1)', margin: '4px 8px' }} />
            ) : (
              <div
                key={i}
                style={{
                  height: 24,
                  padding: '0 10px',
                  borderRadius: 5,
                  display: 'flex',
                  alignItems: 'center',
                  background: m === '服务' && hoverSvc ? BLUE : undefined,
                  color: m === '服务' && hoverSvc ? '#fff' : undefined,
                }}
              >
                {m}
                {m === '服务' && <Chevron size={10} style={{ marginLeft: 'auto' }} />}
              </div>
            ),
          )}
          {subOpen && (
            <div
              style={{
                position: 'absolute',
                left: 224,
                bottom: 2,
                width: 260,
                padding: 5,
                borderRadius: 9,
                background: 'rgba(246,246,248,0.98)',
                boxShadow: '0 0 0 0.5px rgba(0,0,0,0.25), 0 14px 36px rgba(0,0,0,0.22)',
                opacity: prog(f, F3.sub, F3.sub + 4),
              }}
            >
              {SERVICES.map((m, i) => {
                const hl = pick && i === 1;
                const blink = f >= F3.click - 3 && f < F3.click && f % 2 === 0;
                return (
                  <div key={m} style={{ height: 26, padding: '0 10px', borderRadius: 5, display: 'flex', alignItems: 'center', background: hl && !blink ? BLUE : undefined, color: hl && !blink ? '#fff' : C.ink }}>
                    {m}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ---------- 4 · DaVinci Resolve ---------- */

const RES_BG = '#1E1E21';
const Resolve: React.FC<{ f: number }> = ({ f }) => {
  const menuOpen = f >= F4.menu && f < F4.pick + 3;
  const picked = f >= F4.pick;
  const bins = ['01_视频素材', '02_配音字幕', '03_音乐音效', '04_工程文件', '05_输出成片'];
  const chips = [
    { t: '已使用', n: 128, c: C.ok },
    { t: '未使用候选', n: 37, c: '#9A9AA1' },
    { t: '待核实', n: 4, c: C.warn },
  ];
  return (
    <div style={{ width: 780, height: 560, borderRadius: 12, background: RES_BG, boxShadow: '0 0 0 1px rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden', fontFamily: FONT.sans }}>
      {/* menu bar */}
      <div style={{ height: 32, display: 'flex', alignItems: 'center', gap: 22, padding: '0 16px', background: '#28282C', font: `400 13px ${FONT.sans}`, color: '#C9C9CE' }}>
        <span style={{ fontWeight: 600 }}>DaVinci Resolve</span>
        <span>文件</span>
        <span>编辑</span>
        <span>片段</span>
        <span style={{ background: menuOpen ? 'rgba(255,255,255,0.14)' : undefined, padding: '2px 6px', borderRadius: 4 }}>工作区</span>
        <span>帮助</span>
      </div>
      <div style={{ display: 'flex', height: 528 }}>
        {/* media pool */}
        <div style={{ width: 360, background: '#232327', boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.06)', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ font: `600 12px ${FONT.sans}`, color: '#9A9AA1', marginBottom: 6 }}>媒体池</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 28, color: '#E4E4E8', font: `400 14px ${FONT.sans}` }}>
            <Chevron size={10} style={{ transform: 'rotate(90deg)', color: '#9A9AA1' }} />
            <FolderIcon size={17} style={{ color: '#B9B9C0' }} />
            Master
          </div>
          {bins.map((t, i) => {
            const k = picked ? prog(f, F4.bins + i * 3, F4.bins + i * 3 + 6) : 0;
            return (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 28 * k, overflow: 'hidden', paddingLeft: 28, color: '#E4E4E8', font: `400 14px ${FONT.sans}`, opacity: k }}>
                <FolderIcon size={17} style={{ color: C.ok }} />
                {t}
              </div>
            );
          })}
        </div>
        {/* usage tags */}
        <div style={{ flex: 1, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ font: `600 12px ${FONT.sans}`, color: '#9A9AA1' }}>Finder 使用状态标记</span>
          {chips.map((c, i) => {
            const k = prog(f, F4.chips + i * 4, F4.chips + i * 4 + 8);
            return (
              <div key={c.t} style={{ display: 'flex', alignItems: 'center', gap: 12, height: 50, padding: '0 16px', borderRadius: 10, background: '#2A2A2F', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)', opacity: k, transform: `translateX(${(1 - k) * 24}px)` }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: c.c }} />
                <span style={{ font: `500 15px ${FONT.sans}`, color: '#E9E9ED' }}>{c.t}</span>
                <span style={{ flex: 1 }} />
                <span style={{ font: `600 20px ${FONT.sans}`, color: '#E9E9ED', fontVariantNumeric: 'tabular-nums' }}>{Math.round(c.n * Math.min(1, k * 1.2))}</span>
              </div>
            );
          })}
          <span style={{ font: `400 12px/1.5 ${FONT.sans}`, color: '#8E8E93', opacity: prog(f, F4.chips + 10, F4.chips + 18) }}>只移到废纸篓，从不永久删除。</span>
        </div>
      </div>
      {/* 工作区 › 脚本 › Foldset */}
      {menuOpen && (
        <div style={{ position: 'absolute', left: 250, top: 30, display: 'flex', gap: 2, font: `400 13.5px ${FONT.sans}`, color: '#E4E4E8', opacity: prog(f, F4.menu, F4.menu + 3) }}>
          {[
            ['脚本'],
            ['Foldset'],
            ['剪辑项目', '简单剪辑', '访谈项目', '包装项目', '—', 'Finder 使用状态标记'],
          ].map((col, ci) => {
            if (ci === 2 && f < F4.menu + 5) return null;
            return (
              <div key={ci} style={{ width: ci === 2 ? 200 : 130, marginTop: ci * 26, padding: 5, borderRadius: 8, background: '#2C2C31', boxShadow: '0 0 0 0.5px rgba(255,255,255,0.15), 0 12px 30px rgba(0,0,0,0.5)', alignSelf: 'flex-start' }}>
                {col.map((m, i) =>
                  m === '—' ? (
                    <div key={i} style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '4px 6px' }} />
                  ) : (
                    <div key={i} style={{ height: 25, padding: '0 9px', borderRadius: 5, display: 'flex', alignItems: 'center', background: (ci < 2 || (ci === 2 && i === 0 && f >= F4.pick - 6)) ? BLUE : undefined }}>
                      {m}
                      {ci < 2 && <Chevron size={9} style={{ marginLeft: 'auto' }} />}
                    </div>
                  ),
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ---------- the act ---------- */

const PANELS = [Numbering, Safety, FinderMenu, Resolve];
const SCALE = [1.42, 1.3, 1.3, 1.3];

export const Act5Features: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor(f / SEG));
  return (
    <AbsoluteFill style={{ background: C.mist, overflow: 'hidden' }}>
      {FEATS.map((ft, k) => {
        const t0 = k * SEG;
        if (f < t0 - 2 || f >= t0 + SEG + 2) return null;
        const lf = f - t0;
        const inP = k === 0 ? spr(lf, 0, SPR.soft) : prog(lf, 0, 12, E.out);
        const outP = prog(lf, SEG - 9, SEG, E.in);
        const Panel = PANELS[k];
        return (
          <React.Fragment key={k}>
            {/* words */}
            <div style={{ position: 'absolute', left: 150, top: 300, width: 700 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, font: `500 26px ${FONT.sans}`, color: C.mute, opacity: prog(lf, 2, 10) * (1 - outP) }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: C.ok, transform: `scale(${1 + hitPulse(lf - 2, 1, 4) * 0.6})` }} />
                <span style={{ font: `500 22px ${FONT.mono}`, color: C.mute2 }}>0{k + 1}</span>
                {ft.tag}
              </div>
              <div style={{ marginTop: 26, font: `600 128px/1.08 ${FONT.display}`, color: C.ink, letterSpacing: -3 }}>
                {ft.lines.map((ln, j) => (
                  <div key={j}>
                    <Words parts={[ln]} frame={lf} start={2 + j * 5} dur={13} out={SEG - 10 + j * 2} outDur={8} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 30, font: `400 30px/1.45 ${FONT.sans}`, color: C.mute, width: 640 }}>
                <Words parts={[ft.sub]} frame={lf} start={12} dur={14} out={SEG - 10} outDur={8} blur={8} />
              </div>
            </div>
            {/* panel */}
            <div
              style={{
                position: 'absolute',
                left: 1330,
                top: 540,
                transform: `translate(-50%, -50%) translate(${k === 0 ? (1 - inP) * 700 : 0}px, ${k === 0 ? 0 : (1 - inP) * 160 - outP * 160}px) scale(${SCALE[k]})`,
                opacity: (k === 0 ? 1 : inP) * (1 - outP),
                filter: `drop-shadow(0 30px 50px rgba(0,0,0,0.2))${outP > 0.01 ? ` blur(${outP * 10}px)` : ''}`,
              }}
            >
              <Panel f={lf} />
            </div>
          </React.Fragment>
        );
      })}
      {/* progress ticks */}
      <div style={{ position: 'absolute', left: 150, bottom: 110, display: 'flex', gap: 10, opacity: 1 - prog(f, 4 * SEG - 9, 4 * SEG, E.in) }}>
        {FEATS.map((_, k) => (
          <span key={k} style={{ width: k === i ? 44 : 14, height: 6, borderRadius: 3, background: k === i ? C.ok : C.line }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

export { Check, statusStyle };
