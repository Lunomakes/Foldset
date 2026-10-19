// The Foldset main window, rebuilt from Sources/NativeSettingsView.swift and Sources/Theme.swift.
// Sizes are in app points; scenes scale the window as a whole.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT } from '../brand/tokens';
import { Check, Ellipsis, EllipsisCircle, FolderIcon, FolderPlus, Gear, Grip, Plus, Question } from './icons';

export const WIN = { w: 1240, h: 800, sidebar: 232, toolbar: 52, createBar: 68 };

export type Status = 'create' | 'exists' | 'blocked' | 'await' | 'checking';

export type Row = {
  name: string;
  final: string;
  status: Status;
  reveal?: number; // 0..1 row enters
  statusIn?: number; // 0..1 status resolves
  caret?: boolean;
  fresh?: number; // 0..1 highlight on a just-edited row
  grow?: number; // 0..1 the row's slot opens (a newly added row)
};

/** Top of each row's slot and the total height, with growing slots. */
export const rowLayout = (rows: Row[]) => {
  const tops: number[] = [];
  let y = 0;
  rows.forEach((r, i) => {
    const g = r.grow ?? 1;
    if (i > 0) y += ROW_GAP * g;
    tops.push(y);
    y += ROW_H * g;
  });
  return { tops, h: y };
};

export const TEMPLATES = [
  { name: '剪辑项目', count: 5, finder: true },
  { name: '简单剪辑', count: 2 },
  { name: '访谈项目', count: 5 },
  { name: '包装项目', count: 4 },
];

export const EDIT_ROWS = ['视频素材', '配音字幕', '音乐音效', '工程文件', '输出成片'];
export const num = (i: number, name: string, digits = 2, sep = '_', start = 1) => String(start + i).padStart(digits, '0') + sep + name;

export const statusStyle = (s: Status) => {
  switch (s) {
    case 'create':
      return { text: '将创建', color: C.ok, dot: 'filled' as const };
    case 'exists':
      return { text: '已存在 · 跳过', color: C.aInk2, dot: 'hollow' as const };
    case 'blocked':
      return { text: '阻止 · 同名文件或链接', color: C.bad, dot: 'stopped' as const };
    case 'await':
      return { text: '待选目标', color: C.aInk3, dot: 'hollow' as const };
    default:
      return { text: '检查中…', color: C.aInk3, dot: 'hollow' as const };
  }
};

export const StatusDot: React.FC<{ kind: 'filled' | 'hollow' | 'stopped'; color: string; size?: number; glow?: number }> = ({ kind, color, size = 9, glow = 0 }) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      flex: 'none',
      display: 'inline-block',
      boxSizing: 'border-box',
      background: kind === 'filled' ? color : 'transparent',
      border: kind === 'filled' ? 'none' : `1.4px ${kind === 'stopped' ? 'dashed' : 'solid'} ${color}`,
      boxShadow: glow > 0 ? `0 0 ${10 * glow}px ${3 * glow}px ${color}66` : undefined,
    }}
  />
);

export const SectionLabel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ font: `600 11.5px ${FONT.sans}`, letterSpacing: 1.4, color: C.aInk3, textTransform: 'uppercase', ...style }}>{children}</span>
);

export const card = (radius = 14, fill = C.surface): React.CSSProperties => ({
  background: fill,
  borderRadius: radius,
  boxShadow: `inset 0 0 0 1px ${C.border}`,
});

export const InverseButton: React.FC<{ press?: number; glow?: number; children: React.ReactNode }> = ({ press = 0, glow = 0, children }) => (
  <div
    style={{
      height: 30,
      padding: '0 16px',
      borderRadius: 15,
      background: C.inverse,
      color: '#111112',
      font: `600 13px ${FONT.sans}`,
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      transform: `scale(${1 - press * 0.06})`,
      boxShadow: glow > 0 ? `0 0 0 ${4 * glow}px rgba(48,209,88,${0.35 * glow})` : undefined,
    }}
  >
    {children}
  </div>
);

export const BorderedButton: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      height: 24,
      padding: '0 11px',
      borderRadius: 6,
      background: 'rgba(255,255,255,0.1)',
      boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.12)',
      color: C.aInk,
      font: `500 13px ${FONT.sans}`,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      ...style,
    }}
  >
    {children}
  </div>
);

export const FolderRow: React.FC<{ row: Row; width?: number | string }> = ({ row, width = '100%' }) => {
  const st = statusStyle(row.status);
  const r = row.reveal ?? 1;
  const si = row.statusIn ?? 1;
  const pending = statusStyle('checking');
  const fresh = row.fresh ?? 0;
  return (
    <div
      style={{
        height: 52,
        width,
        boxSizing: 'border-box',
        padding: '0 12px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        borderRadius: 12,
        background: C.surface,
        boxShadow:
          row.status === 'blocked' && si > 0.5
            ? 'none'
            : `inset 0 0 0 1px ${fresh > 0 ? `rgba(48,209,88,${0.25 + 0.5 * fresh})` : C.border}`,
        outline: row.status === 'blocked' && si > 0.5 ? `1px dashed rgba(255,105,97,0.55)` : undefined,
        outlineOffset: -1,
        opacity: r,
        transform: `translateY(${(1 - r) * 14}px)`,
      }}
    >
      <Grip size={13} style={{ color: C.aInk3 }} />
      <StatusDot kind={si > 0.5 ? st.dot : 'hollow'} color={si > 0.5 ? st.color : pending.color} glow={row.status === 'create' ? Math.max(0, 1 - Math.abs(si - 0.6) * 3) : 0} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <div style={{ font: `500 14px ${FONT.sans}`, color: C.aInk, display: 'flex', alignItems: 'center', height: 18 }}>
          {row.name}
          {row.caret && <span style={{ width: 1.5, height: 16, background: C.aInk, marginLeft: 1 }} />}
        </div>
        <div style={{ font: `400 11.5px ${FONT.mono}`, color: C.aInk2, whiteSpace: 'nowrap' }}>{row.final || '—'}</div>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ font: `400 12.5px ${FONT.sans}`, color: si > 0.5 ? st.color : pending.color, opacity: si > 0.5 ? Math.min(1, (si - 0.5) * 4) : 1, whiteSpace: 'nowrap' }}>
        {si > 0.5 ? st.text : pending.text}
      </div>
      <Ellipsis size={16} style={{ color: C.aInk2 }} />
    </div>
  );
};

export const Counter: React.FC<{ value: number | null; label: string; alert?: boolean; pulse?: number }> = ({ value, label, alert, pulse = 0 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <div style={{ font: `600 26px ${FONT.sans}`, fontVariantNumeric: 'tabular-nums', color: alert ? C.bad : pulse > 0 ? mixColor(C.aInk, C.ok, pulse) : C.aInk, transform: `scale(${1 + pulse * 0.12})`, transformOrigin: 'left bottom' }}>
      {value === null ? '–' : value}
    </div>
    <div style={{ font: `400 12.5px ${FONT.sans}`, color: C.aInk2, whiteSpace: 'nowrap' }}>{label}</div>
  </div>
);

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixColor = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

/** Foldset rule node: the dark card with a bright outline and an inverse mode pill. */
export const EngineNode: React.FC<{ target: string; pill: string; w?: number; h?: number }> = ({ target, pill, w = 190, h = 172 }) => (
  <div
    style={{
      width: w,
      height: h,
      boxSizing: 'border-box',
      borderRadius: 16,
      background: C.canvas,
      boxShadow: `inset 0 0 0 1.5px rgba(242,242,243,0.85), 0 8px 24px rgba(0,0,0,0.35)`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      padding: 16,
    }}
  >
    <Img src={staticFile('icon.png')} style={{ width: 36, height: 32, objectFit: 'contain' }} />
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div style={{ font: `700 19px ${FONT.sans}`, color: C.aInk }}>Foldset</div>
      <div style={{ font: `400 12.5px ${FONT.mono}`, color: C.aInk2, whiteSpace: 'nowrap', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>{target}</div>
    </div>
    <div style={{ font: `600 12px ${FONT.sans}`, color: '#111112', background: C.inverse, borderRadius: 999, padding: '4px 12px', whiteSpace: 'nowrap' }}>{pill}</div>
  </div>
);

export const ROW_H = 52;
export const ROW_GAP = 8;

/** Bezier connectors from the rule node to each row; each draws in with its row. */
export const Connectors: React.FC<{ rows: Row[]; anchorY: number; rowsTop: number; height: number }> = ({ rows, anchorY, rowsTop, height }) => (
  <svg width={56} height={height} style={{ flex: 'none', overflow: 'visible' }}>
    {rows.map((row, i) => {
      const y = rowsTop + rowLayout(rows).tops[i] + ROW_H / 2;
      const st = row.statusIn ?? 1;
      const color = st < 0.5 ? 'rgba(72,72,74,0.6)' : row.status === 'create' ? C.ok : row.status === 'exists' ? C.connector : row.status === 'blocked' ? C.bad : 'rgba(72,72,74,0.6)';
      const dashed = !(row.status === 'exists' && st >= 0.5);
      const draw = row.reveal ?? 1;
      return (
        <g key={i}>
          <clipPath id={`cc${i}`}>
            <rect x={0} y={-10} width={56 * draw} height={height + 20} />
          </clipPath>
          <path
            clipPath={`url(#cc${i})`}
            d={`M0 ${anchorY} C ${56 * 0.6} ${anchorY}, ${56 * 0.4} ${y}, 56 ${y}`}
            stroke={color}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeDasharray={dashed ? '3 4' : undefined}
            fill="none"
          />
        </g>
      );
    })}
  </svg>
);

export type WinState = {
  selected: number;
  title: string;
  rows: Row[];
  pill: string;
  target: string;
  path: string;
  rule: string;
  verdict: string;
  counters: [number | null, number | null, number | null];
  counterPulse?: number;
  sidebarIn?: number; // 0..1
  cardIn?: number; // 0..1
  addHover?: number;
  createPress?: number;
  createGlow?: number;
  selectFlash?: number;
  countLabel?: number;
  headerIcon?: number; // opacity of the sidebar header icon (0 while the flying icon lands)
};

export const defaultState = (): WinState => ({
  selected: 0,
  title: '剪辑项目',
  rows: EDIT_ROWS.map((n, i) => ({ name: n, final: num(i, n), status: 'create' })),
  pill: '编号 · “_”',
  target: '2026-10 品牌短片',
  path: '/Volumes/素材盘/2026-10 品牌短片',
  rule: '按顺序编号：从 01 开始，2 位数，用“_”连接名称。目标里已有的同名文件夹会保留并跳过；同名文件或链接会阻止整次创建，不会覆盖任何内容。',
  verdict: '将在 2026-10 品牌短片 中创建 5 个文件夹。',
  counters: [5, 0, 0],
});

const Sidebar: React.FC<{ s: WinState }> = ({ s }) => {
  const k = s.sidebarIn ?? 1;
  return (
    <div style={{ width: WIN.sidebar, height: '100%', background: '#201F25', boxShadow: `inset -1px 0 0 ${C.border}`, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div style={{ height: WIN.toolbar }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 16px 12px' }}>
        <Img src={staticFile('icon.png')} style={{ width: 28, height: 24, objectFit: 'contain', opacity: s.headerIcon ?? 1 }} />
        <span style={{ font: `600 16px ${FONT.sans}`, color: C.aInk }}>Foldset</span>
      </div>
      <div style={{ padding: '6px 18px 6px' }}>
        <SectionLabel>文件夹模板</SectionLabel>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 10px' }}>
        {TEMPLATES.map((t, i) => {
          const sel = i === s.selected;
          const enter = Math.min(1, Math.max(0, k * 1.6 - i * 0.2));
          return (
            <div
              key={t.name}
              style={{
                height: 34,
                borderRadius: 7,
                padding: '0 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: sel ? `rgba(255,255,255,${0.1 + 0.08 * (s.selectFlash ?? 0)})` : 'transparent',
                opacity: enter,
                transform: `translateX(${(1 - enter) * -10}px)`,
              }}
            >
              <FolderIcon size={16} style={{ color: C.aInk2 }} />
              <span style={{ font: `400 13.5px ${FONT.sans}`, color: C.aInk }}>{t.name}</span>
              <span style={{ flex: 1 }} />
              {t.finder && (
                <span style={{ font: `500 10.5px ${FONT.sans}`, color: C.aInk2, padding: '1px 6px', borderRadius: 99, boxShadow: `inset 0 0 0 1px ${C.border}` }}>Finder</span>
              )}
              <span style={{ font: `400 12px ${FONT.sans}`, color: C.aInk3, fontVariantNumeric: 'tabular-nums' }}>{sel && s.countLabel !== undefined ? s.countLabel : t.count}</span>
            </div>
          );
        })}
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start', color: C.aInk2, font: `400 13px ${FONT.sans}` }}>
        <BorderedButton>
          <Plus size={13} />
          新建模板
        </BorderedButton>
        <div style={{ height: 1, alignSelf: 'stretch', background: C.border }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Gear size={15} />
          设置
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Question size={15} />
          Finder 右键与使用说明
        </div>
      </div>
    </div>
  );
};

export const FlowCard: React.FC<{ s: WinState }> = ({ s }) => {
  const n = s.rows.length;
  const rowsH = rowLayout(s.rows).h;
  const heroH = 172;
  const heroTop = Math.max(0, (Math.min(rowsH, 520) - heroH) / 2);
  const rowsTop = Math.max(0, (heroH - rowsH) / 2);
  const h = Math.max(rowsH + rowsTop, heroTop + heroH);
  return (
    <div style={{ ...card(), padding: 20, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'baseline' }}>
          <span style={{ font: `600 15px ${FONT.sans}`, color: C.aInk }}>{s.title}</span>
          <span style={{ font: `400 12.5px ${FONT.sans}`, color: C.aInk2 }}>{` · 文件夹模板 · ${s.countLabel ?? n} 个文件夹 · Finder 默认`}</span>
        </div>
        <div style={{ font: `400 12.5px/1.5 ${FONT.sans}`, color: C.aInk2 }}>{s.rule}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', height: h }}>
        <div style={{ paddingTop: heroTop, flex: 'none' }}>
          <EngineNode target={s.target} pill={s.pill} />
        </div>
        <Connectors rows={s.rows} anchorY={heroTop + heroH / 2} rowsTop={rowsTop} height={h} />
        <div style={{ flex: 1, position: 'relative', height: h }}>
          {s.rows.map((r, i) => (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: rowsTop + rowLayout(s.rows).tops[i] }}>
              <FolderRow row={r} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingTop: 12, color: s.addHover ? C.aInk : C.aInk2, font: `400 13px ${FONT.sans}` }}>
        <Plus size={13} />
        添加文件夹
      </div>
      <div style={{ height: 1, background: C.border, margin: '16px 0' }} />
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 28 }}>
        <div style={{ flex: 1, font: `400 14px ${FONT.sans}`, color: C.aInk }}>{s.verdict}</div>
        <Counter value={s.counters[0]} label="将创建" pulse={s.counterPulse} />
        <Counter value={s.counters[1]} label="已存在 · 跳过" />
        <Counter value={s.counters[2]} label="阻止" alert={(s.counters[2] ?? 0) > 0} />
      </div>
      <div style={{ height: 1, background: C.border, margin: '16px 0' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ font: `600 13px ${FONT.sans}`, color: C.aInk }}>这次会怎样创建</div>
        {[
          ['hollow', `使用模板「${s.title}」，共 ${n} 个文件夹，单层创建。`],
          ['hollow', `编号：第一个是 ${s.rows[0]?.final ?? '—'}，依次递增。`],
          ['filled', `目标：${s.path}`],
        ].map(([k, t], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <StatusDot kind={k as 'hollow' | 'filled'} color={k === 'filled' ? C.aInk : C.aInk3} />
            <span style={{ font: `400 13px ${FONT.sans}`, color: k === 'filled' ? C.aInk : C.aInk2 }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CreateBar: React.FC<{ s: WinState }> = ({ s }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: WIN.createBar,
      background: C.canvas,
      boxShadow: `inset 0 1px 0 ${C.border}`,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '0 24px',
    }}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ font: `500 13px ${FONT.sans}`, color: C.aInk }}>创建位置</span>
      <span style={{ font: `400 11.5px ${FONT.mono}`, color: C.aInk2 }}>{s.path}</span>
    </div>
    <div style={{ flex: 1 }} />
    <BorderedButton>更换…</BorderedButton>
    <InverseButton press={s.createPress} glow={s.createGlow}>
      <FolderPlus size={15} />
      创建文件夹
    </InverseButton>
  </div>
);

/** Where the "创建文件夹" button's centre sits, in window points. */
export const CREATE_BTN = { x: WIN.w - 24 - 62, y: WIN.h - WIN.createBar / 2 };
/** Where the sidebar header icon's green dot sits, in window points. */
export const SIDEBAR_ICON = { x: 16, y: WIN.toolbar + 4, w: 28, h: 24 };

export const FoldsetWindow: React.FC<{ s: WinState; scrollY?: number; children?: React.ReactNode }> = ({ s, scrollY = 0, children }) => {
  const cardIn = s.cardIn ?? 1;
  return (
    <div
      style={{
        width: WIN.w,
        height: WIN.h,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        background: C.canvas,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.12)',
        display: 'flex',
        fontFamily: FONT.sans,
      }}
    >
      <Sidebar s={s} />
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {/* toolbar */}
        <div style={{ height: WIN.toolbar, display: 'flex', alignItems: 'center', padding: '0 18px 0 20px', boxShadow: `inset 0 -1px 0 ${C.border}`, background: C.canvas, position: 'relative', zIndex: 2 }}>
          <span style={{ font: `700 15px ${FONT.sans}`, color: C.aInk }}>{s.title}</span>
          <span style={{ flex: 1 }} />
          <EllipsisCircle size={19} style={{ color: C.aInk2 }} />
        </div>
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14, transform: `translateY(${-scrollY}px)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: cardIn }}>
            <SectionLabel>创建流程</SectionLabel>
            <StatusDot kind="filled" color={C.ok} />
            <span style={{ font: `400 12.5px ${FONT.sans}`, color: C.aInk3 }}>实时预览，尚未写入任何内容</span>
          </div>
          <div style={{ opacity: cardIn, transform: `translateY(${(1 - cardIn) * 16}px)` }}>
            <FlowCard s={s} />
          </div>
        </div>
        <CreateBar s={s} />
      </div>
      {/* traffic lights */}
      <div style={{ position: 'absolute', left: 18, top: 19, display: 'flex', gap: 8 }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.25)' }} />
        ))}
      </div>
      {children}
    </div>
  );
};

export { Check };
