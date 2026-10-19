// Summary cards for Xiaohongshu and X: a light, vertical chain (source → Foldset → outcomes),
// after the node-and-dashed-wire layout of the reference. 1080 x 1350 (4:5), rendered at 2x.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { FONT } from '../brand/tokens';
import { FolderIcon, Gear, GitHubMark, MacFolder } from '../app/icons';

export const CARD_W = 1080;
export const CARD_H = 1350;

const L = {
  bg: '#F6F6F8',
  card: '#FFFFFF',
  border: '#E3E3E8',
  ink: '#111112',
  ink2: '#55555C',
  mute: '#8A8A92',
  wire: '#2FB457',
  dot: '#30D158',
};

export type Tone = 'ok' | 'mute' | 'bad' | 'warn' | 'violet' | 'ink';
const TONE: Record<Tone, { fg: string; dot: string }> = {
  ok: { fg: '#1E8E43', dot: '#30D158' },
  mute: { fg: '#6E6E75', dot: '#A1A1A8' },
  bad: { fg: '#D9363E', dot: '#FF5F57' },
  warn: { fg: '#A77B00', dot: '#F5C400' },
  violet: { fg: '#5B4F92', dot: '#7B6CC4' },
  ink: { fg: '#111112', dot: '#111112' },
};

export type IconKind = 'template' | 'folder' | 'finder' | 'resolve' | 'github' | 'settings';
export type Out = {
  tone: Tone;
  tag: string;
  title: string;
  lines?: string[];
  chips?: string[];
  tags?: { tone: Tone; label: string }[];
  dashed?: boolean;
  hollow?: boolean;
  progress?: number;
};
export type CardData = {
  kicker: string;
  title: string;
  sub: string;
  source: { icon: IconKind; title: string; meta: string };
  center: { meta: string };
  outs: Out[];
  note?: string;
};

const Tile: React.FC<{ kind: IconKind; size: number }> = ({ kind, size }) => {
  const base: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: size * 0.26,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 'none',
    boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)',
  };
  switch (kind) {
    case 'template':
      return (
        <div style={{ ...base, background: '#EEEAFB', color: '#5B4F92' }}>
          <FolderIcon size={size * 0.56} stroke={1.8} />
        </div>
      );
    case 'folder':
      return (
        <div style={{ ...base, background: '#F1EFF8' }}>
          <MacFolder size={size * 0.66} tone="violet" />
        </div>
      );
    case 'finder':
      return (
        <div style={{ ...base, background: '#EAF4FE' }}>
          <MacFolder size={size * 0.66} tone="blue" />
        </div>
      );
    case 'resolve':
      return (
        <div style={{ ...base, background: '#1F1F23', color: '#30D158' }}>
          <FolderIcon size={size * 0.54} stroke={1.8} />
        </div>
      );
    case 'github':
      return (
        <div style={{ ...base, background: '#111112' }}>
          <GitHubMark size={size * 0.56} color="#fff" />
        </div>
      );
    default:
      return (
        <div style={{ ...base, background: '#F0F0F3', color: '#55555C' }}>
          <Gear size={size * 0.56} stroke={1.7} />
        </div>
      );
  }
};

const Dot: React.FC<{ tone: Tone; hollow?: boolean; dashed?: boolean; size?: number }> = ({ tone, hollow, dashed, size = 14 }) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      flex: 'none',
      boxSizing: 'border-box',
      background: hollow || dashed ? 'transparent' : TONE[tone].dot,
      border: hollow || dashed ? `2.4px ${dashed ? 'dashed' : 'solid'} ${TONE[tone].dot}` : 'none',
    }}
  />
);

// chain geometry, inside a 936-wide box
const BOX_W = 936;
const SRC = { w: 660, h: 124, y: 0 };
const CEN = { w: 380, h: 184, y: 182 };
const OUT_Y = 450;
const OUT_H = 322;
const GAP = 22;

const OutCard: React.FC<{ o: Out; w: number }> = ({ o, w }) => {
  const t = TONE[o.tone];
  return (
    <div
      style={{
        width: w,
        height: OUT_H,
        boxSizing: 'border-box',
        borderRadius: 26,
        background: L.card,
        border: o.dashed ? `2px dashed ${t.dot}` : `2px solid ${L.border}`,
        padding: '22px 24px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Dot tone={o.tone} hollow={o.hollow} dashed={o.dashed} />
        <span style={{ font: `600 21px ${FONT.sans}`, color: t.fg, whiteSpace: 'nowrap' }}>{o.tag}</span>
      </div>
      <div style={{ font: `600 27px/1.25 ${FONT.display}`, color: L.ink, letterSpacing: -0.3 }}>{o.title}</div>
      {o.lines?.map((ln, i) => (
        <div key={i} style={{ font: `400 21px/1.45 ${FONT.sans}`, color: L.ink2 }}>
          {ln}
        </div>
      ))}
      {o.chips && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {o.chips.map((c) => (
            <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, font: `400 20px ${FONT.mono}`, color: L.ink2, whiteSpace: 'nowrap' }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: t.dot, flex: 'none' }} />
              {c}
            </div>
          ))}
        </div>
      )}
      {o.tags && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {o.tags.map((g) => (
            <div key={g.label} style={{ display: 'flex', alignItems: 'center', gap: 10, font: `500 21px ${FONT.sans}`, color: L.ink }}>
              <span style={{ width: 16, height: 16, borderRadius: 8, background: TONE[g.tone].dot, flex: 'none' }} />
              {g.label}
            </div>
          ))}
        </div>
      )}
      <div style={{ flex: 1 }} />
      <div style={{ height: 5, borderRadius: 3, background: '#EDEDF0', overflow: 'hidden' }}>
        <div style={{ width: `${(o.progress ?? 1) * 100}%`, height: '100%', background: t.dot, opacity: o.tone === 'mute' ? 0.6 : 1 }} />
      </div>
    </div>
  );
};

const Chain: React.FC<{ d: CardData }> = ({ d }) => {
  const n = d.outs.length;
  const ow = (BOX_W - GAP * (n - 1)) / n;
  const ox = (i: number) => i * (ow + GAP) + ow / 2;
  const cx = BOX_W / 2;
  const srcBottom = SRC.y + SRC.h;
  const cenBottom = CEN.y + CEN.h;
  const dash = '7 9';
  return (
    <div style={{ position: 'relative', width: BOX_W, height: OUT_Y + OUT_H }}>
      <svg width={BOX_W} height={OUT_Y + OUT_H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* source -> Foldset */}
        <path d={`M${cx} ${srcBottom} L${cx} ${CEN.y - 14}`} stroke={L.wire} strokeWidth={3} strokeDasharray={dash} strokeLinecap="round" fill="none" />
        <path d={`M${cx - 11} ${CEN.y - 18} L${cx} ${CEN.y - 2} L${cx + 11} ${CEN.y - 18} Z`} fill={L.wire} />
        {/* Foldset -> outcomes */}
        {d.outs.map((_, i) => {
          const x = ox(i);
          const mid = (cenBottom + OUT_Y) / 2;
          return (
            <g key={i}>
              <path d={`M${cx} ${cenBottom} C ${cx} ${mid + 10}, ${x} ${mid - 10}, ${x} ${OUT_Y}`} stroke={L.wire} strokeWidth={3} strokeDasharray={dash} strokeLinecap="round" fill="none" />
              <circle cx={x} cy={OUT_Y} r={8} fill={L.dot} stroke={L.bg} strokeWidth={4} />
            </g>
          );
        })}
        <circle cx={cx} cy={srcBottom} r={8} fill={L.dot} stroke={L.bg} strokeWidth={4} />
        <circle cx={cx} cy={cenBottom} r={9} fill={L.dot} stroke={L.bg} strokeWidth={4} />
      </svg>

      {/* source */}
      <div
        style={{
          position: 'absolute',
          left: (BOX_W - SRC.w) / 2,
          top: SRC.y,
          width: SRC.w,
          height: SRC.h,
          boxSizing: 'border-box',
          borderRadius: 28,
          background: L.card,
          border: `2px solid ${L.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '0 30px',
        }}
      >
        <Tile kind={d.source.icon} size={72} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 12, height: 12, borderRadius: 6, background: L.dot, flex: 'none' }} />
            <span style={{ font: `600 30px ${FONT.display}`, color: L.ink, whiteSpace: 'nowrap' }}>{d.source.title}</span>
          </div>
          <span style={{ font: `400 22px ${FONT.sans}`, color: L.mute, whiteSpace: 'nowrap' }}>{d.source.meta}</span>
        </div>
      </div>

      {/* Foldset */}
      <div
        style={{
          position: 'absolute',
          left: (BOX_W - CEN.w) / 2,
          top: CEN.y,
          width: CEN.w,
          height: CEN.h,
          boxSizing: 'border-box',
          borderRadius: 30,
          background: L.card,
          border: `2.5px solid ${L.ink}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          boxShadow: '0 18px 40px rgba(17,17,18,0.08)',
        }}
      >
        <Img src={staticFile('icon.png')} style={{ width: 84, height: 74, objectFit: 'contain' }} />
        <span style={{ font: `700 32px ${FONT.display}`, color: L.ink }}>Foldset</span>
        <span style={{ font: `400 21px ${FONT.sans}`, color: L.mute, whiteSpace: 'nowrap' }}>{d.center.meta}</span>
      </div>

      {/* outcomes */}
      {d.outs.map((o, i) => (
        <div key={i} style={{ position: 'absolute', left: i * (ow + GAP), top: OUT_Y }}>
          <OutCard o={o} w={ow} />
        </div>
      ))}
    </div>
  );
};

export const ChainCard: React.FC<{ d: CardData; index: number; total: number; lang: 'zh' | 'en' }> = ({ d, index, total, lang }) => (
  <AbsoluteFill style={{ background: L.bg, fontFamily: FONT.sans, fontFeatureSettings: '"calt" 0' }}>
    {/* soft paper light */}
    <AbsoluteFill style={{ background: 'radial-gradient(1100px 700px at 50% 0%, #FFFFFF 0%, rgba(255,255,255,0) 70%)' }} />
    <div style={{ position: 'absolute', left: 72, right: 72, top: 64, bottom: 140, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, font: `500 22px ${FONT.sans}`, color: L.ink2 }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: L.dot }} />
        <span style={{ font: `500 22px ${FONT.mono}`, color: L.mute }}>{String(index).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        <span>{d.kicker}</span>
      </div>
      <div style={{ marginTop: 22, font: `600 ${lang === 'zh' ? 64 : 60}px/1.16 ${FONT.display}`, color: L.ink, letterSpacing: lang === 'zh' ? -0.5 : -1.5 }}>{d.title}</div>
      <div style={{ marginTop: 18, font: `400 29px/1.5 ${FONT.sans}`, color: L.ink2 }}>{d.sub}</div>
      <div style={{ flex: 1, minHeight: 40 }} />
      <Chain d={d} />
      {d.note && (
        <div style={{ marginTop: 26, display: 'flex', gap: 10, font: `400 21px/1.45 ${FONT.sans}`, color: L.mute }}>
          <span style={{ flex: 'none', width: 24, height: 24, borderRadius: 12, border: `1.8px solid ${L.mute}`, boxSizing: 'border-box', font: `600 15px/20px ${FONT.sans}`, textAlign: 'center', marginTop: 2 }}>i</span>
          <span>{d.note}</span>
        </div>
      )}
      <div style={{ flex: 1 }} />
    </div>
    <div style={{ position: 'absolute', left: 72, right: 72, bottom: 52, display: 'flex', alignItems: 'center', gap: 12, borderTop: `1.5px solid ${L.border}`, paddingTop: 22 }}>
      <Img src={staticFile('icon.png')} style={{ width: 40, height: 35, objectFit: 'contain' }} />
      <span style={{ font: `700 26px ${FONT.display}`, color: L.ink }}>Foldset</span>
      <span style={{ flex: 1 }} />
      <GitHubMark size={24} color={L.ink} />
      <span style={{ font: `500 22px ${FONT.sans}`, color: L.ink }}>github.com/Lunomakes/Foldset</span>
    </div>
  </AbsoluteFill>
);
