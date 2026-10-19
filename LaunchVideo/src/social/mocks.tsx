// Simplified, abstract Finder and DaVinci Resolve surfaces for the posters.
// Only what the point needs is labelled; the rest is reduced to soft bars.
import React from 'react';
import { FONT } from '../brand/tokens';
import { Chevron, FolderIcon, MacFolder, TONES } from '../app/icons';
import { darkGlass, glass, P } from './glass';

const Bar: React.FC<{ w: number; h?: number; c?: string; style?: React.CSSProperties }> = ({ w, h = 12, c = 'rgba(17,17,20,0.10)', style }) => (
  <span style={{ display: 'inline-block', width: w, height: h, borderRadius: h / 2, background: c, flex: 'none', ...style }} />
);

const Lights: React.FC<{ dim?: boolean }> = ({ dim }) => (
  <div style={{ display: 'flex', gap: 9 }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
      <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: dim ? 'rgba(255,255,255,0.18)' : c }} />
    ))}
  </div>
);

/* ---------------- Finder ---------------- */

export type FRow = {
  name: string;
  tone?: keyof typeof TONES;
  selected?: boolean;
  indent?: boolean;
  open?: boolean;
  dot?: string; // status dot on the right
  hollow?: boolean;
  note?: string; // right-hand text
  tag?: string; // Finder tag colour before the name
  file?: boolean;
};

export const FinderList: React.FC<{ w: number; h: number; title: string; rows: FRow[]; sidebar?: boolean; tags?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, title, rows, sidebar = true, tags, style, children }) => (
  <div style={{ ...glass(26, 0.78), width: w, height: h, position: 'relative', display: 'flex', overflow: 'visible', ...style }}>
    {sidebar && (
      <div style={{ width: 200, borderRight: '1.5px solid rgba(17,17,20,0.06)', padding: '26px 22px', display: 'flex', flexDirection: 'column', gap: 18, background: 'rgba(240,240,245,0.45)', borderRadius: '26px 0 0 26px' }}>
        <Lights />
        <div style={{ height: tags ? 0 : 10 }} />
        {(tags ? [92, 70] : [92, 70, 84, 60]).map((bw, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bar w={18} h={14} c="rgba(47,124,246,0.35)" style={{ borderRadius: 4 }} />
            <Bar w={bw} />
          </div>
        ))}
        {tags && (
          <>
            <div style={{ height: 4 }} />
            <span style={{ font: `600 17px ${FONT.sans}`, color: P.mute }}>标签</span>
            {[
              ['#30D158', '已使用'],
              ['#A1A1A8', '未使用候选'],
              ['#F5C400', '待核实'],
            ].map(([c, t]) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, font: `400 18px ${FONT.sans}`, color: P.ink }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
                {t}
              </div>
            ))}
          </>
        )}
      </div>
    )}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <div style={{ height: 70, display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px', borderBottom: '1.5px solid rgba(17,17,20,0.06)' }}>
        {!sidebar && <Lights />}
        <Chevron size={16} style={{ transform: 'scaleX(-1)', color: P.mute }} />
        <span style={{ font: `600 22px ${FONT.sans}`, color: P.ink }}>{title}</span>
      </div>
      <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {rows.map((r, i) => (
          <div
            key={i}
            style={{
              height: 50,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: `0 16px 0 ${r.indent ? 52 : 14}px`,
              background: r.selected ? P.blue : 'transparent',
              color: r.selected ? '#fff' : P.ink,
              font: `400 22px ${FONT.sans}`,
            }}
          >
            {!r.indent && !r.file && <Chevron size={12} style={{ color: r.selected ? '#fff' : P.mute, transform: r.open ? 'rotate(90deg)' : undefined }} />}
            {r.file ? (
              <svg width={24} height={30} viewBox="0 0 24 30" style={{ flex: 'none' }}>
                <path d="M3 2.5h12l6.5 6.5v18.5H3Z" fill="#F4F4F7" stroke="rgba(17,17,20,0.28)" strokeWidth={1.5} strokeLinejoin="round" />
                <path d="M15 2.5V9h6.5" fill="none" stroke="rgba(17,17,20,0.28)" strokeWidth={1.5} strokeLinejoin="round" />
                <path d="M9 14.5v7l5.5-3.5Z" fill="rgba(17,17,20,0.35)" />
              </svg>
            ) : (
              <MacFolder size={30} tone={r.tone ?? 'blue'} />
            )}
            {r.tag && <span style={{ width: 13, height: 13, borderRadius: 7, background: r.tag, flex: 'none' }} />}
            <span style={{ whiteSpace: 'nowrap' }}>{r.name}</span>
            <span style={{ flex: 1 }} />
            {r.note && <span style={{ font: `400 19px ${FONT.sans}`, color: r.selected ? 'rgba(255,255,255,0.8)' : P.mute, whiteSpace: 'nowrap' }}>{r.note}</span>}
            {r.dot && (
              <span style={{ width: 13, height: 13, borderRadius: 7, boxSizing: 'border-box', background: r.hollow ? 'transparent' : r.dot, border: r.hollow ? `2.4px solid ${r.dot}` : 'none', flex: 'none' }} />
            )}
          </div>
        ))}
      </div>
    </div>
    {children}
  </div>
);

/** Finder icon view: big folders in a grid. */
export const FinderIcons: React.FC<{ w: number; h: number; title: string; items: { name: string; badge?: 'new' | 'kept' }[]; cols?: number; style?: React.CSSProperties }> = ({ w, h, title, items, cols = 3, style }) => (
  <div style={{ ...glass(26, 0.8), width: w, height: h, display: 'flex', flexDirection: 'column', ...style }}>
    <div style={{ height: 70, display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px', borderBottom: '1.5px solid rgba(17,17,20,0.06)' }}>
      <Lights />
      <span style={{ marginLeft: 8, font: `600 22px ${FONT.sans}`, color: P.ink }}>{title}</span>
    </div>
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, alignContent: 'center', rowGap: 26, padding: '10px 20px' }}>
      {items.map((it) => (
        <div key={it.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <MacFolder size={118} tone={it.badge === 'kept' ? 'blue' : 'violet'} style={{ filter: 'drop-shadow(0 10px 16px rgba(46,36,100,0.18))' }} />
            {it.badge && (
              <span
                style={{
                  position: 'absolute',
                  left: 59 - 10,
                  top: 54 - 10,
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  boxSizing: 'border-box',
                  background: it.badge === 'new' ? P.green : '#fff',
                  border: it.badge === 'kept' ? '3px solid #A1A1A8' : '2.5px solid #fff',
                }}
              />
            )}
          </div>
          <span style={{ font: `500 21px ${FONT.sans}`, color: P.ink, whiteSpace: 'nowrap' }}>{it.name}</span>
        </div>
      ))}
    </div>
  </div>
);

/** Context menu with the Services submenu open on a Foldset item. */
export const ServicesMenu: React.FC<{ style?: React.CSSProperties; pick?: number }> = ({ style, pick = 1 }) => (
  <div style={{ position: 'absolute', ...style }}>
    <div style={{ ...glass(16, 0.86), width: 262, padding: 8 }}>
      {[110, 170, 0, 120, 90, 150, 0, 80].map((bw, i) =>
        bw === 0 ? (
          <div key={i} style={{ height: 1.5, background: 'rgba(17,17,20,0.08)', margin: '6px 10px' }} />
        ) : (
          <div key={i} style={{ height: 38, display: 'flex', alignItems: 'center', padding: '0 14px' }}>
            <Bar w={bw} h={11} />
          </div>
        ),
      )}
      <div style={{ height: 1.5, background: 'rgba(17,17,20,0.08)', margin: '6px 10px' }} />
      <div style={{ height: 42, borderRadius: 9, display: 'flex', alignItems: 'center', padding: '0 14px', background: P.blue, color: '#fff', font: `500 21px ${FONT.sans}` }}>
        服务
        <Chevron size={13} style={{ marginLeft: 'auto' }} />
      </div>
    </div>
    <div style={{ ...glass(16, 0.9), position: 'absolute', left: 250, bottom: -14, width: 366, padding: 8 }}>
      {['Foldset：按模板创建…', 'Foldset：使用默认模板创建'].map((t, i) => (
        <div key={t} style={{ height: 46, borderRadius: 9, display: 'flex', alignItems: 'center', padding: '0 16px', font: `500 21px ${FONT.sans}`, background: i === pick ? P.blue : 'transparent', color: i === pick ? '#fff' : P.ink }}>
          {t}
        </div>
      ))}
    </div>
  </div>
);

/* ---------------- DaVinci Resolve (abstract) ---------------- */

const RD = { ink: '#E8E8EC', ink2: '#9C9CA6', line: 'rgba(255,255,255,0.08)' };

export const ResolveWindow: React.FC<{ w: number; h: number; bins: { name: string; on?: number }[]; menu?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, bins, menu, style, children }) => (
  <div style={{ ...darkGlass(24), width: w, height: h, position: 'relative', overflow: 'visible', display: 'flex', flexDirection: 'column', ...style }}>
    {/* menu bar */}
    <div style={{ height: 56, display: 'flex', alignItems: 'center', gap: 26, padding: '0 22px', borderBottom: `1px solid ${RD.line}`, font: `500 19px ${FONT.sans}`, color: RD.ink2 }}>
      <Lights dim />
      <span style={{ color: RD.ink, fontWeight: 600 }}>DaVinci Resolve</span>
      <Bar w={36} h={10} c="rgba(255,255,255,0.14)" />
      <Bar w={36} h={10} c="rgba(255,255,255,0.14)" />
      <span style={{ padding: '4px 10px', borderRadius: 7, background: menu ? 'rgba(255,255,255,0.16)' : undefined, color: menu ? RD.ink : RD.ink2 }}>工作区</span>
      <Bar w={36} h={10} c="rgba(255,255,255,0.14)" />
    </div>
    <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
      {/* media pool */}
      <div style={{ width: 330, borderRight: `1px solid ${RD.line}`, padding: '20px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ font: `600 17px ${FONT.sans}`, color: RD.ink2, marginBottom: 8 }}>媒体池</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 40, font: `500 20px ${FONT.sans}`, color: RD.ink }}>
          <Chevron size={11} style={{ transform: 'rotate(90deg)', color: RD.ink2 }} />
          <FolderIcon size={22} style={{ color: '#B9B9C2' }} />
          Master
        </div>
        {bins.map((b) => (
          <div key={b.name} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 40, paddingLeft: 32, font: `400 20px ${FONT.sans}`, color: RD.ink, opacity: b.on ?? 1 }}>
            <FolderIcon size={22} style={{ color: P.green }} />
            {b.name}
          </div>
        ))}
      </div>
      {/* viewer + timeline, abstract */}
      <div style={{ flex: 1, padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ flex: 1, borderRadius: 14, background: 'linear-gradient(135deg, #3B3554 0%, #2A3B33 55%, #1D1C22 100%)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {[
            [[0, 0.32, '#5B7FD6'], [0.36, 0.7, '#5B7FD6'], [0.74, 0.95, '#5B7FD6']],
            [[0.05, 0.5, '#4FA37A'], [0.55, 0.88, '#4FA37A']],
            [[0, 0.95, '#8E82D8']],
          ].map((track, ti) => (
            <div key={ti} style={{ position: 'relative', height: 20 }}>
              {(track as [number, number, string][]).map(([a, b, c], k) => (
                <span key={k} style={{ position: 'absolute', left: `${a * 100}%`, width: `${(b - a) * 100}%`, height: 20, borderRadius: 5, background: c, opacity: 0.75 }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
    {children}
  </div>
);

/** 工作区 → 脚本 → Foldset → templates, cascading. */
export const ResolveMenu: React.FC<{ style?: React.CSSProperties; pick?: number }> = ({ style, pick = 0 }) => {
  const col = (items: string[], hl: number, w: number, top: number, arrows: boolean) => (
    <div style={{ ...darkGlass(14, 0.94), width: w, padding: 7, marginTop: top, alignSelf: 'flex-start' }}>
      {items.map((m, i) =>
        m === '—' ? (
          <div key={i} style={{ height: 1, background: 'rgba(255,255,255,0.12)', margin: '6px 8px' }} />
        ) : (
          <div key={i} style={{ height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', padding: '0 13px', font: `500 20px ${FONT.sans}`, color: RD.ink, background: i === hl ? P.blue : undefined }}>
            {m}
            {arrows && <Chevron size={11} style={{ marginLeft: 'auto' }} />}
          </div>
        ),
      )}
    </div>
  );
  return (
    <div style={{ position: 'absolute', display: 'flex', gap: 4, ...style }}>
      {col(['脚本'], 0, 120, 0, true)}
      {col(['Foldset'], 0, 140, 0, true)}
      {col(['剪辑项目', '简单剪辑', '访谈项目', '包装项目', '—', 'Finder 使用状态标记'], pick, 270, 0, false)}
    </div>
  );
};

/** The extension's media list window: categories, files, actions. */
export const MediaList: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => {
  const kinds: [string, number, string][] = [
    ['已使用', 128, '#30D158'],
    ['未使用候选', 37, '#A1A1A8'],
    ['未导入', 12, '#6E6E78'],
    ['待核实', 4, '#F5C400'],
  ];
  const files = ['A003_C012_1018.mov', 'A003_C015_1018.mov', 'B001_C004_1019.mov', '采访_机位B_03.wav', 'Drone_0172.mp4'];
  return (
    <div style={{ ...darkGlass(24, 0.9), width: w, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 16, ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Lights dim />
        <span style={{ font: `600 20px ${FONT.sans}`, color: RD.ink }}>Foldset · 素材列表</span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {kinds.map(([t, n, c], i) => (
          <div
            key={t}
            style={{
              flex: 1,
              height: 46,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              font: `500 18px ${FONT.sans}`,
              color: i === 1 ? '#111' : RD.ink,
              background: i === 1 ? '#F2F2F3' : 'rgba(255,255,255,0.07)',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
            {t} {n}
          </div>
        ))}
      </div>
      <div style={{ borderRadius: 12, background: 'rgba(255,255,255,0.04)', boxShadow: `inset 0 0 0 1px ${RD.line}`, padding: '6px 0' }}>
        {files.map((f, i) => (
          <div key={f} style={{ height: 46, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', background: i < 3 ? 'rgba(47,124,246,0.28)' : undefined, font: `400 19px ${FONT.mono}`, color: RD.ink }}>
            <span style={{ width: 11, height: 11, borderRadius: 6, background: '#A1A1A8', flex: 'none' }} />
            {f}
            <span style={{ flex: 1 }} />
            <Bar w={110 - i * 9} h={9} c="rgba(255,255,255,0.12)" />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {['全选', '移动所选文件到…', '移到废纸篓…'].map((t, i) => (
          <div key={t} style={{ height: 44, padding: '0 18px', borderRadius: 10, display: 'flex', alignItems: 'center', font: `500 18px ${FONT.sans}`, color: i === 2 ? '#111' : RD.ink, background: i === 2 ? '#F2F2F3' : 'rgba(255,255,255,0.10)' }}>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
};
