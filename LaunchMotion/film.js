// Foldset launch film. One shape, never cut: a green status dot becomes an input, tabs, the template
// card, a Finder window, the safety check, a Finder list, DaVinci Resolve's media pool, the usage-tag
// panel, the slam words and finally the icon's own status light.
// Every style is a pure function of t inside seek(t). 120 BPM: 1 beat = 0.5 s, 1 bar = 2 s, 15 bars.

export const BPM = 120;
export const DUR = 30;
export const W = 1920;
export const H = 1080;

/* ---------------- springs ---------------- */

export function stepR(tau, { w, z }) {
  if (tau <= 0) return 0;
  if (z >= 1) {
    const x = w * tau;
    return 1 - Math.exp(-x) * (1 + x);
  }
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + ((z * w) / wd) * Math.sin(wd * tau));
}
class Track {
  constructor(v0) {
    this.v0 = v0;
    this.cur = v0;
    this.ev = [];
  }
  to(t, v, sp) {
    if (v !== this.cur) {
      this.ev.push([t, v - this.cur, sp]);
      this.cur = v;
    }
    return this;
  }
  at(t) {
    let v = this.v0;
    for (const [ti, d, sp] of this.ev) v += d * stepR(t - ti, sp);
    return v;
  }
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const outQ = (k) => 1 - Math.pow(1 - clamp(k), 4);
const SP = {
  shape: { w: 22, z: 0.82 },
  soft: { w: 16, z: 1 },
  cam: { w: 9, z: 1 },
  ui: { w: 30, z: 0.86 },
  lead: { w: 34, z: 0.9 },
  trail: { w: 19, z: 0.9 },
  cur: { w: 15, z: 0.95 },
  pop: { w: 26, z: 0.72 },
};
/** enter on a spring, exit short and early */
function vis(t, tin, tout, dOut = 0.12) {
  const e = stepR(t - tin, { w: 26, z: 1 });
  const x = tout == null ? 0 : clamp((t - tout) / dOut);
  const xo = x * x;
  return { o: e * (1 - xo), b: (1 - e) * 10 + xo * 10, dy: (1 - e) * 16 - xo * 10, e };
}
const ap = (el, v, extra = '') => {
  el.style.opacity = v.o.toFixed(4);
  el.style.filter = v.b > 0.05 ? `blur(${v.b.toFixed(2)}px)` : 'none';
  el.style.transform = `translateY(${v.dy.toFixed(2)}px) ${extra}`;
  el.style.visibility = v.o < 0.002 ? 'hidden' : 'visible';
};

/* ---------------- palette ---------------- */

const C = {
  paper: [255, 255, 255, 1],
  ink: [17, 17, 18, 1],
  graphite: [27, 26, 31, 1],
  resolve: [30, 30, 33, 1],
  green: [48, 209, 88, 1],
  violet: [91, 79, 146, 1],
  menu: [247, 247, 249, 1],
};
const rgba = (c) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3].toFixed(3)})`;
const FONT = 'system-ui, "PingFang SC", sans-serif';
const MONO = '"SF Mono", ui-monospace, Menlo, monospace';

/* ---------------- timeline ---------------- */

export const T = {
  dotIn: 0.25,
  dotClick: 1.5,
  type0: 2.0,
  enter: 3.5,
  tabs: 4.0,
  tabClick: 5.0,
  card: 6.0,
  toggle: 6.75,
  create: 8.0,
  land0: 8.5,
  check: 10.0,
  fwin: 12.0,
  rclick: 12.5,
  svc: 13.0,
  pick: 13.25,
  pickClick: 13.5,
  kids: 14.0,
  resolve: 16.0,
  wsClick: 16.5,
  tplClick: 17.5,
  bins: 17.75,
  tags: 20.0,
  unusedClick: 21.0,
  allClick: 22.0,
  trashClick: 22.5,
  slam: 24.0,
  logo: 26.0,
  word: 26.5,
  tagline: 27.25,
  url: 28.0,
};
const NAME = '2026-10 品牌短片';
const TYPE_STEP = 0.125;
const ROWS = ['视频素材', '配音字幕', '音乐音效', '工程文件', '输出成片'];
const TABS = ['剪辑项目', '访谈项目', '包装项目', '简单剪辑'];
const SLAMS = [
  [24.0, '免费', C.ink, C.paper],
  [24.5, '开源', C.green, C.ink],
  [25.0, '完全离线', C.violet, C.paper],
  [25.5, 'macOS 14+', C.paper, C.ink],
  [25.75, 'Finder', C.ink, C.paper],
  [25.875, '达芬奇', C.green, C.ink],
];
const CAPS = [
  [2.0, 4.0, '又一个新项目，'],
  [4.0, 6.0, '选一套模板'],
  [6.0, 8.0, '编号自动排好'],
  [8.0, 10.0, '一键，整套就位'],
  [10.0, 12.0, '已有的，不覆盖'],
  [12.0, 16.0, 'Finder 右键，直接建好'],
  [16.0, 20.0, '达芬奇里，同一套模板'],
  [20.0, 24.0, '没用上的素材，一眼找出来'],
];

/* cues for the soundtrack, from the same constants */
export const CUES = [];
const cue = (t, k, extra = {}) => CUES.push({ t, k, ...extra });
cue(T.dotIn, 'pop');
for (let b = 1; b < 4; b++) cue(b * 0.5, 'tick', { hi: b % 2 });
cue(T.dotClick, 'click');
[...NAME].forEach((ch, i) => ch !== ' ' && cue(T.type0 + i * TYPE_STEP, 'key', { i }));
cue(T.enter, 'enter');
cue(T.tabClick, 'click');
cue(T.tabClick + 0.02, 'swish');
ROWS.forEach((_, i) => cue(T.card + 0.25 + i * 0.125, 'tick', { hi: 1 }));
cue(T.toggle, 'click');
cue(T.toggle + 0.05, 'swish');
ROWS.forEach((_, i) => cue(T.toggle + 0.25 + i * 0.125, 'blip', { n: i }));
cue(T.create, 'click');
cue(T.create, 'drop');
ROWS.forEach((_, i) => cue(T.land0 + i * 0.25, 'land', { n: i }));
[0, 1, 2].forEach((i) => cue(T.check + 0.25 + i * 0.5, 'blip', { n: [4, 1, 0][i], down: i > 0 }));
cue(T.rclick, 'click');
cue(T.svc, 'tick', { hi: 1 });
cue(T.pick, 'tick', { hi: 1 });
cue(T.pickClick, 'click');
ROWS.forEach((_, i) => cue(T.kids + i * 0.125, 'blip', { n: i }));
cue(T.wsClick, 'click');
[0, 1].forEach((i) => cue(T.wsClick + 0.25 * (i + 1), 'tick', { hi: 1 }));
cue(T.tplClick, 'click');
ROWS.forEach((_, i) => cue(T.bins + i * 0.125, 'blip', { n: i }));
cue(T.tags + 0.25, 'odo');
cue(T.unusedClick, 'click');
cue(T.unusedClick + 0.03, 'swish');
cue(T.allClick, 'click');
cue(T.trashClick, 'click');
ROWS.forEach((_, i) => cue(T.trashClick + 0.08 + i * 0.0625, 'tick', { hi: 0 }));
SLAMS.forEach(([t], i) => cue(t, 'slam', { i }));
cue(T.logo, 'logo');
cue(T.word, 'whoosh');
cue(T.url, 'click');
[28.5, 29.0, 29.5].forEach((t, i) => cue(t, 'tick', { hi: (i + 1) % 2 }));
// camera / shape moves for whooshes
[T.tabs, T.card, T.create, T.check, T.fwin, T.resolve, T.tags].forEach((t) => cue(t, 'morph'));

/* ---------------- DOM helpers ---------------- */

const el = (tag, css = {}, parent, html) => {
  const e = document.createElement(tag);
  Object.assign(e.style, css);
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
};
const abs = (css = {}) => ({ position: 'absolute', ...css });
const folderSVG = (w, tone = 'violet') => {
  const t = {
    violet: ['#4A4166', '#3A3350', '#6E63A0', '#544A78'],
    blue: ['#7cc4f8', '#4aa3ec', '#9dd5fb', '#65b6f4'],
    green: ['#2a8f4a', '#1f7a3d', '#3fc46a', '#2fae58'],
  }[tone];
  const id = `g${tone}`;
  return `<svg width="${w}" height="${w * 0.8}" viewBox="0 0 100 80" style="display:block;overflow:visible"><defs>
<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t[2]}"/><stop offset="1" stop-color="${t[3]}"/></linearGradient></defs>
<path d="M6 10c0-3.3 2.7-6 6-6h22c2 0 3.4.8 4.6 2.2L42 10h46c3.3 0 6 2.7 6 6v54c0 3.3-2.7 6-6 6H12c-3.3 0-6-2.7-6-6V10Z" fill="url(#${id}a)"/>
<path d="M6 22c0-3.3 2.7-6 6-6h76c3.3 0 6 2.7 6 6v48c0 3.3-2.7 6-6 6H12c-3.3 0-6-2.7-6-6V22Z" fill="url(#${id}b)"/></svg>`;
};
const lineIcon = (w, color = 'currentColor') =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M3 7.2c0-1.2.9-2.1 2.1-2.1h4l1.9 2h7.9c1.2 0 2.1.9 2.1 2.1v8.6c0 1.2-.9 2.1-2.1 2.1H5.1C3.9 19.9 3 19 3 17.8V7.2Z M3 9.4h18"/></svg>`;
const chevron = (w, color, rot = 0) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="display:block;transform:rotate(${rot}deg)"><path d="M9 5l7 7-7 7"/></svg>`;
const lights = (dim) =>
  ['#FF5F57', '#FEBC2E', '#28C840'].map((c) => `<span style="display:inline-block;width:14px;height:14px;border-radius:7px;margin-right:9px;background:${dim ? 'rgba(255,255,255,.18)' : c}"></span>`).join('');
const bar = (w, c = 'rgba(17,17,20,.10)', h = 12) => `<span style="display:inline-block;width:${w}px;height:${h}px;border-radius:${h / 2}px;background:${c}"></span>`;

/* ---------------- build ---------------- */

const D = {};
const TR = {};

export function build(root) {
  root.innerHTML = '';
  Object.assign(root.style, { position: 'relative', width: W + 'px', height: H + 'px', overflow: 'hidden', background: '#fff', fontFamily: FONT, fontFeatureSettings: '"calt" 0' });
  D.world = el('div', abs({ left: '0', top: '0', width: '0', height: '0', transformOrigin: '0 0' }), root);
  D.hud = el('div', abs({ inset: '0', pointerEvents: 'none' }), root);

  // the one shape
  D.shape = el('div', abs({ overflow: 'hidden', boxSizing: 'border-box' }), D.world);
  const layer = (w, h, anchor = 'center') =>
    el('div', anchor === 'center' ? abs({ left: '50%', top: '50%', width: w + 'px', height: h + 'px', marginLeft: -w / 2 + 'px', marginTop: -h / 2 + 'px' }) : abs({ left: '0', top: '0', width: w + 'px', height: h + 'px' }), D.shape);

  // input
  D.input = layer(680, 96);
  D.inIcon = el('div', abs({ left: '34px', top: '30px', color: '#6E63A0' }), D.input, lineIcon(36));
  D.inPh = el('div', abs({ left: '88px', top: '24px', font: `400 40px ${FONT}`, color: '#A1A1A8', whiteSpace: 'nowrap' }), D.input, '新项目名称');
  D.inTxt = el('div', abs({ left: '88px', top: '24px', font: `500 40px ${FONT}`, color: '#111112', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }), D.input);
  D.inChars = [...NAME].map((ch) => el('span', { display: 'inline-block', whiteSpace: 'pre' }, D.inTxt, ch));
  D.caret = el('span', { display: 'inline-block', width: '3px', height: '44px', background: '#30D158', marginLeft: '3px', borderRadius: '2px' }, D.inTxt);
  D.inKey = el('div', abs({ right: '26px', top: '22px', height: '52px', padding: '0 16px', borderRadius: '14px', background: '#F1F1F4', boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.08)', font: `600 26px ${FONT}`, color: '#55555C', display: 'flex', alignItems: 'center' }), D.input, '↩');

  // tabs
  D.tabs = layer(860, 96);
  D.tabInd = el('div', abs({ top: '12px', height: '72px', borderRadius: '36px', background: '#111112' }), D.tabs);
  D.tabTxt = TABS.map((t, i) => el('div', abs({ left: 30 + i * 200 + 'px', top: '12px', width: '200px', height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `600 30px ${FONT}` }), D.tabs, t));

  // template card (App graphite)
  D.card = layer(860, 640);
  el('div', abs({ left: '44px', top: '40px', display: 'flex', alignItems: 'center', gap: '18px' }), D.card,
    `<span style="width:64px;height:64px;border-radius:18px;background:rgba(142,130,216,.18);display:flex;align-items:center;justify-content:center;color:#B9AFF2">${lineIcon(34)}</span>
     <span style="font:600 36px ${FONT};color:#F2F2F3">剪辑项目</span><span style="font:400 26px ${FONT};color:#98989D">· 5 个文件夹</span>`);
  D.togRow = el('div', abs({ left: '44px', top: '134px', width: '772px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', font: `400 28px ${FONT}`, color: '#F2F2F3' }), D.card, '<span>自动编号</span>');
  D.tog = el('div', abs({ right: '0', top: '6px', width: '84px', height: '44px', borderRadius: '22px', background: '#3A3940' }), D.togRow);
  D.knob = el('div', abs({ top: '4px', height: '36px', borderRadius: '18px', background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.3)' }), D.tog);
  D.rows = ROWS.map((n, i) => {
    const r = el('div', abs({ left: '44px', top: 216 + i * 62 + 'px', width: '772px', height: '54px', borderRadius: '14px', background: '#232227', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.09)', display: 'flex', alignItems: 'center', gap: '16px', padding: '0 20px', boxSizing: 'border-box' }), D.card);
    const dot = el('span', { width: '14px', height: '14px', borderRadius: '7px', boxSizing: 'border-box', border: '2px solid #8E8E93', flex: 'none' }, r);
    const nm = el('span', { position: 'relative', font: `500 28px ${FONT}`, color: '#F2F2F3', width: '260px', height: '36px', display: 'block' }, r);
    const a = el('span', abs({ left: '0', top: '0', whiteSpace: 'nowrap' }), nm, n);
    const b = el('span', abs({ left: '0', top: '0', whiteSpace: 'nowrap', fontFamily: MONO, fontWeight: '500' }), nm, `${String(i + 1).padStart(2, '0')}_${n}`);
    el('span', { flex: '1' }, r);
    const st = el('span', { font: `500 24px ${FONT}`, color: '#30D158' }, r, '将创建');
    return { r, dot, a, b, st };
  });
  D.cardPath = el('div', abs({ left: '44px', top: '558px', font: `400 22px ${MONO}`, color: '#98989D' }), D.card, '/Volumes/素材盘/2026-10 品牌短片');
  D.btn = el('div', abs({ right: '44px', top: '540px', height: '64px', padding: '0 30px', borderRadius: '32px', background: '#F2F2F3', color: '#111112', font: `600 27px ${FONT}`, display: 'flex', alignItems: 'center', gap: '12px' }), D.card, `${lineIcon(28, '#111112')}创建文件夹 <span style="color:#6E6E75;font-weight:500">⌘↩</span>`);

  // Finder window with the created folders
  D.finder = layer(1040, 620);
  el('div', abs({ left: '0', top: '0', width: '1040px', height: '76px', display: 'flex', alignItems: 'center', padding: '0 28px', boxSizing: 'border-box', borderBottom: '1.5px solid #ECECEF' }), D.finder,
    `${lights()}<span style="margin-left:18px;font:600 26px ${FONT};color:#111112">2026-10 品牌短片</span>`);
  D.folders = ROWS.map((n, i) =>
    el('div', abs({ left: 60 + i * 190 + 'px', top: '190px', width: '160px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }), D.finder,
      `<div style="position:relative">${folderSVG(146)}<span style="position:absolute;left:63px;top:58px;width:20px;height:20px;border-radius:10px;background:#30D158;box-shadow:0 0 0 3px rgba(255,255,255,.9)"></span></div>
       <span style="font:500 24px ${FONT};color:#111112;white-space:nowrap">${String(i + 1).padStart(2, '0')}_${n}</span>`),
  );
  D.done = el('div', abs({ left: '0', right: '0', top: '470px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', font: `600 34px ${FONT}`, color: '#111112' }), D.finder);
  el('span', { width: '44px', height: '44px', borderRadius: '22px', background: '#30D158', display: 'flex', alignItems: 'center', justifyContent: 'center' }, D.done,
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0B3A1A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>');
  el('span', {}, D.done, '已创建');
  D.odoDone = odometer(D.done, 1, 36);
  el('span', {}, D.done, '个文件夹');

  // safety check (graphite)
  D.check = layer(860, 420);
  el('div', abs({ left: '44px', top: '38px', font: `600 32px ${FONT}`, color: '#F2F2F3' }), D.check, '创建前，逐项检查');
  D.checkRows = [
    ['filled', '#30D158', '03_音乐音效', '将创建'],
    ['hollow', '#98989D', '01_视频素材', '已存在 · 跳过'],
    ['dashed', '#FF6961', '04_工程文件', '阻止 · 同名文件或链接'],
  ].map(([k, c, n, s], i) => {
    const r = el('div', abs({ left: '44px', top: 112 + i * 92 + 'px', width: '772px', height: '72px', borderRadius: '16px', background: '#232227', boxSizing: 'border-box', border: k === 'dashed' ? '2px dashed rgba(255,105,97,.6)' : '1px solid rgba(255,255,255,.09)', display: 'flex', alignItems: 'center', gap: '18px', padding: '0 24px' }), D.check);
    el('span', { width: '16px', height: '16px', borderRadius: '8px', boxSizing: 'border-box', background: k === 'filled' ? c : 'transparent', border: k === 'filled' ? 'none' : `2.5px ${k === 'dashed' ? 'dashed' : 'solid'} ${c}` }, r);
    el('span', { font: `500 28px ${MONO}`, color: '#F2F2F3' }, r, n);
    el('span', { flex: '1' }, r);
    el('span', { font: `500 26px ${FONT}`, color: c }, r, s);
    return r;
  });

  // Finder list that grows
  D.fwin = layer(720, 640, 'top');
  el('div', abs({ left: '0', top: '0', width: '720px', height: '72px', display: 'flex', alignItems: 'center', padding: '0 26px', boxSizing: 'border-box', borderBottom: '1.5px solid #ECECEF' }), D.fwin,
    `${lights()}<span style="margin-left:18px;font:600 25px ${FONT};color:#111112">项目</span>`);
  const fRow = (name, tone, indent) => {
    const r = el('div', abs({ left: '14px', width: '692px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '14px', padding: `0 18px 0 ${indent ? 64 : 18}px`, boxSizing: 'border-box', font: `400 26px ${FONT}`, color: '#111112', overflow: 'hidden' }), D.fwin);
    const chev = indent ? null : el('span', { flex: 'none' }, r, chevron(16, '#8A8A93'));
    el('span', { flex: 'none' }, r, folderSVG(34, tone));
    el('span', { whiteSpace: 'nowrap' }, r, name);
    if (indent) {
      el('span', { flex: '1' }, r);
      el('span', { width: '12px', height: '12px', borderRadius: '6px', background: '#30D158' }, r);
    }
    return { r, chev };
  };
  D.fParent = fRow('2026-11 访谈', 'blue');
  D.fKids = ROWS.map((n, i) => fRow(`${String(i + 1).padStart(2, '0')}_${n}`, 'violet', true));
  D.fOthers = [fRow('2026-10 品牌短片', 'blue'), fRow('2026-09 发布会', 'blue')];
  // context menu + services submenu (children of the world, not the shape)
  D.menu = el('div', abs({ width: '300px', padding: '10px', boxSizing: 'border-box', borderRadius: '16px', background: 'rgba(248,248,250,.97)', boxShadow: '0 0 0 1px rgba(0,0,0,.12), 0 24px 60px rgba(0,0,0,.18)', transformOrigin: '0 0' }), D.world);
  [120, 180, 0, 140, 100, 160, 0].forEach((w) => el('div', { height: w ? '42px' : '1.5px', margin: w ? '0' : '7px 10px', background: w ? 'none' : 'rgba(0,0,0,.08)', display: 'flex', alignItems: 'center', padding: w ? '0 14px' : '0' }, D.menu, w ? bar(w) : ''));
  D.menuSvc = el('div', { height: '46px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', font: `500 24px ${FONT}` }, D.menu, `服务${chevron(14, 'currentColor')}`);
  D.sub = el('div', abs({ width: '420px', padding: '10px', boxSizing: 'border-box', borderRadius: '16px', background: 'rgba(248,248,250,.98)', boxShadow: '0 0 0 1px rgba(0,0,0,.12), 0 24px 60px rgba(0,0,0,.18)', transformOrigin: '0 100%' }), D.world);
  D.subItems = ['Foldset：按模板创建…', 'Foldset：使用默认模板创建'].map((t) => el('div', { height: '50px', borderRadius: '10px', display: 'flex', alignItems: 'center', padding: '0 16px', font: `500 24px ${FONT}` }, D.sub, t));

  // DaVinci Resolve media pool (dark)
  D.res = layer(1040, 640);
  el('div', abs({ left: '0', top: '0', width: '1040px', height: '60px', display: 'flex', alignItems: 'center', gap: '30px', padding: '0 24px', boxSizing: 'border-box', borderBottom: '1px solid rgba(255,255,255,.08)', font: `500 22px ${FONT}`, color: '#9C9CA6' }), D.res,
    `<span>${lights(true)}</span><span style="color:#E8E8EC;font-weight:600">DaVinci Resolve</span>${bar(40, 'rgba(255,255,255,.14)', 10)}${bar(40, 'rgba(255,255,255,.14)', 10)}`);
  D.ws = el('div', abs({ left: '420px', top: '12px', height: '36px', padding: '0 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', font: `500 22px ${FONT}`, color: '#E8E8EC' }), D.res, '工作区');
  el('div', abs({ left: '0', top: '60px', width: '380px', height: '580px', borderRight: '1px solid rgba(255,255,255,.08)' }), D.res,
    `<div style="position:absolute;left:24px;top:22px;font:600 20px ${FONT};color:#9C9CA6">媒体池</div>
     <div style="position:absolute;left:24px;top:66px;display:flex;align-items:center;gap:12px;font:500 24px ${FONT};color:#E8E8EC">${chevron(13, '#9C9CA6', 90)}${lineIcon(26, '#B9B9C2')}Master</div>`);
  D.bins = ROWS.map((n, i) =>
    el('div', abs({ left: '62px', top: 176 + i * 52 + 'px', display: 'flex', alignItems: 'center', gap: '12px', font: `400 24px ${FONT}`, color: '#E8E8EC', whiteSpace: 'nowrap' }), D.res, `${lineIcon(26, '#30D158')}${String(i + 1).padStart(2, '0')}_${n}`),
  );
  el('div', abs({ left: '410px', top: '86px', width: '606px', height: '400px', borderRadius: '16px', background: 'linear-gradient(135deg,#3B3554 0%,#2A3B33 55%,#1D1C22 100%)' }), D.res);
  [[0, 0.3, '#5B7FD6'], [0.34, 0.66, '#5B7FD6'], [0.7, 0.96, '#5B7FD6'], [0.04, 0.5, '#4FA37A'], [0.55, 0.9, '#4FA37A'], [0, 0.96, '#8E82D8']].forEach(([a, b, c], k) =>
    el('div', abs({ left: 410 + a * 606 + 'px', top: 510 + Math.floor(k / 3 + (k > 4 ? 1 : 0)) * 30 + 'px', width: (b - a) * 606 + 'px', height: '20px', borderRadius: '5px', background: c, opacity: '.75' }), D.res),
  );
  D.resCols = [['脚本'], ['Foldset'], ['剪辑项目', '简单剪辑', '访谈项目', '包装项目']].map((items, ci) => {
    const col = el('div', abs({ width: ci === 2 ? '250px' : '150px', padding: '8px', boxSizing: 'border-box', borderRadius: '14px', background: 'rgba(44,44,49,.98)', boxShadow: '0 0 0 1px rgba(255,255,255,.14), 0 18px 40px rgba(0,0,0,.5)' }), D.world);
    const its = items.map((m) => el('div', { height: '46px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', font: `500 23px ${FONT}`, color: '#E8E8EC' }, col, m + (ci < 2 ? chevron(12, '#E8E8EC') : '')));
    return { col, its };
  });

  // usage tags panel (dark)
  D.tags = layer(1040, 660);
  el('div', abs({ left: '32px', top: '28px', font: `600 26px ${FONT}`, color: '#E8E8EC', display: 'flex', alignItems: 'center' }), D.tags, `${lights(true)}<span style="margin-left:10px">Foldset · 素材列表</span>`);
  D.kInd = el('div', abs({ top: '92px', height: '70px', borderRadius: '14px', background: '#F2F2F3' }), D.tags);
  const KINDS = [['已使用', 128, '#30D158'], ['未使用候选', 37, '#A1A1A8'], ['未导入', 12, '#6E6E78'], ['待核实', 4, '#F5C400']];
  D.kinds = KINDS.map(([t, n, c], i) => {
    const k = el('div', abs({ left: 32 + i * 248 + 'px', top: '92px', width: '232px', height: '70px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', font: `500 24px ${FONT}`, whiteSpace: 'nowrap' }), D.tags);
    const bg = el('div', abs({ inset: '0', borderRadius: '14px', background: 'rgba(255,255,255,.07)', zIndex: '-1' }), k);
    el('span', { width: '13px', height: '13px', borderRadius: '7px', background: c }, k);
    const lbl = el('span', {}, k, t);
    const odo = odometer(k, 3, 26);
    return { k, bg, lbl, odo, n };
  });
  D.files = ['A003_C012_1018.mov', 'A003_C015_1018.mov', 'B001_C004_1019.mov', '采访_机位B_03.wav', 'Drone_0172.mp4'].map((f, i) => {
    const r = el('div', abs({ left: '32px', top: 192 + i * 64 + 'px', width: '976px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px', padding: '0 20px', boxSizing: 'border-box', font: `400 24px ${MONO}`, color: '#E8E8EC' }), D.tags);
    el('span', { width: '13px', height: '13px', borderRadius: '7px', background: '#A1A1A8' }, r);
    el('span', {}, r, f);
    el('span', { flex: '1' }, r);
    el('span', {}, r, bar(140 - i * 14, 'rgba(255,255,255,.12)', 10));
    return r;
  });
  D.tagBtns = ['全选', '移动所选文件到…', '移到废纸篓…'].map((t, i) =>
    el('div', abs({ left: [32, 152, 404][i] + 'px', top: '540px', height: '62px', padding: '0 24px', borderRadius: '14px', display: 'flex', alignItems: 'center', font: `500 24px ${FONT}`, background: i === 2 ? '#F2F2F3' : 'rgba(255,255,255,.10)', color: i === 2 ? '#111112' : '#E8E8EC', whiteSpace: 'nowrap' }), D.tags, t),
  );
  D.trashNote = el('div', abs({ left: '0', right: '0', top: '340px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', font: `600 34px ${FONT}`, color: '#F2F2F3' }), D.tags,
    `<span>已移到废纸篓</span><span style="font:400 24px ${FONT};color:#9C9CA6">从不永久删除，可在废纸篓“放回原处”</span>`);

  // slam words
  D.slam = layer(900, 200);
  D.slamTxt = SLAMS.map(([, w]) => el('div', abs({ inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 104px ${FONT}`, letterSpacing: '-2px', whiteSpace: 'nowrap' }), D.slam, w));

  // logo lockup (world)
  D.icon = el('img', abs({ width: '300px', height: (300 * 538) / 616 + 'px', left: '-150px', top: (-300 * 538) / 616 / 2 + 'px', transformOrigin: '50% 50%' }), D.world);
  D.icon.src = 'assets/icon.png';
  D.icon.style.zIndex = '2';
  D.word = el('div', abs({ left: '0', top: '-92px', font: `700 190px/1 ${FONT}`, letterSpacing: '-6px', color: '#111112', whiteSpace: 'nowrap' }), D.world, 'Foldset');
  D.tagline = el('div', abs({ left: '-600px', width: '1200px', top: '170px', textAlign: 'center', font: `500 50px ${FONT}`, color: '#55555C', letterSpacing: '2px' }), D.world, '为创作，整理好开场');
  D.url = el('div', abs({ left: '-330px', width: '660px', top: '268px', height: '84px', borderRadius: '42px', background: '#111112', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', font: `600 36px ${FONT}` }), D.world,
    `<svg width="40" height="40" viewBox="0 0 16 16"><path fill="#fff" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>github.com/Lunomakes/Foldset`);

  // captions + cursor (screen space)
  D.caps = CAPS.map(([, , s]) => el('div', abs({ left: '0', right: '0', top: '86px', textAlign: 'center', font: `600 58px ${FONT}`, color: '#111112', letterSpacing: '-0.5px' }), D.hud, s));
  D.ripple = el('div', abs({ width: '40px', height: '40px', marginLeft: '-20px', marginTop: '-20px', borderRadius: '50%', border: '3px solid rgba(17,17,18,.35)', boxSizing: 'border-box' }), D.hud);
  D.cursor = el('div', abs({ left: '0', top: '0', transformOrigin: '3px 3px' }), D.hud,
    `<svg width="34" height="48" viewBox="0 0 28 40" style="display:block;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))"><path d="M2 2 L2 30 L9 23.5 L13.6 34 L18 32 L13.4 21.8 L22.5 21.8 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`);
  D.pill = el('div', abs({ left: '26px', top: '40px', padding: '6px 14px', borderRadius: '999px', background: '#111112', color: '#fff', font: `600 22px ${FONT}`, whiteSpace: 'nowrap' }), D.cursor, '你');

  buildTracks();
}

/* odometer: per-digit strips in fixed slots, clipped vertically only */
function odometer(parent, digits, size) {
  const wrap = el('span', { display: 'inline-flex', height: size * 1.2 + 'px', overflow: 'hidden', fontVariantNumeric: 'tabular-nums', lineHeight: size * 1.2 + 'px', font: `700 ${size}px ${FONT}` }, parent);
  const strips = [];
  for (let p = digits - 1; p >= 0; p--) {
    const slot = el('span', { display: 'inline-block', width: size * 0.62 + 'px', textAlign: 'center' }, wrap);
    const s = el('span', { display: 'flex', flexDirection: 'column' }, slot, [...'01234567890'].map((d) => `<span style="height:${size * 1.2}px">${d}</span>`).join(''));
    strips.push({ p, slot, s });
  }
  return { wrap, strips, size };
}
function setOdo(o, v) {
  const lh = o.size * 1.2;
  const iv = Math.floor(v);
  for (const { p, slot, s } of o.strips) {
    const P = Math.pow(10, p);
    const d = (Math.floor(v / P) % 10) + Math.max(0, (v % P) - (P - 1));
    s.style.transform = `translateY(${(-d * lh).toFixed(2)}px)`;
    const show = p === 0 || iv >= P;
    slot.style.display = show ? 'inline-block' : 'none';
  }
}

/* ---------------- tracks ---------------- */

const S = {}; // shape tracks
function buildTracks() {
  const sx = new Track(0), sy = new Track(0), sw = new Track(28), sh = new Track(28), sr = new Track(14);
  const col = [0, 1, 2, 3].map((k) => new Track(C.green[k]));
  const bord = new Track(0);
  const shadow = new Track(0);
  const set = (t, x, y, w, h, r, c, b = 0, sd = 1, sp = SP.shape) => {
    sx.to(t, x, sp); sy.to(t, y, sp); sw.to(t, w, sp); sh.to(t, h, sp); sr.to(t, r, sp);
    c.forEach((v, k) => col[k].to(t, v, { w: 30, z: 1 }));
    bord.to(t, b, SP.soft); shadow.to(t, sd, SP.soft);
  };
  // the dot starts as nothing, pops in
  S.dotPop = T.dotIn;
  set(T.dotClick + 0.02, 0, 0, 680, 96, 48, C.paper, 1, 1);
  set(T.tabs, 0, 0, 860, 96, 48, C.paper, 1, 1);
  set(T.card, 0, 0, 860, 640, 34, C.graphite, 0, 1);
  set(T.create + 0.02, 0, 0, 1040, 620, 28, C.paper, 1, 1);
  set(T.check, 0, 0, 860, 420, 30, C.graphite, 0, 1);
  set(T.fwin, 0, -40, 720, 72 + 14 + 3 * 60 + 14, 22, C.paper, 1, 1);
  set(T.kids - 0.05, 0, 110, 720, 72 + 14 + 8 * 60 + 14, 22, C.paper, 1, 1);
  set(T.resolve, 0, 0, 1040, 640, 24, C.resolve, 0, 1);
  set(T.tags, 0, 0, 1040, 660, 24, C.resolve, 0, 1);
  // slam pills
  const slamW = [380, 380, 620, 640, 470, 470];
  SLAMS.forEach(([t, , bg], i) => set(t, 0, 0, slamW[i], 190, 95, bg, bg === C.paper ? 1 : 0, 1, { w: 34, z: 0.8 }));
  // back to the dot, which becomes the icon's status light
  set(T.logo - 0.08, 0, 0, 30, 30, 15, C.green, 0, 0, { w: 40, z: 0.85 });
  const iconW = 300, iconH = (300 * 538) / 616;
  S.lockX = -350; // icon centre once the wordmark is out
  const ldx = S.lockX - iconW / 2 + (77 / 616) * iconW, ldy = -iconH / 2 + (209 / 538) * iconH;
  set(T.logo + 0.12, 0 - iconW / 2 + (77 / 616) * iconW, ldy, 15, 15, 7.5, C.green, 0, 0, { w: 26, z: 0.9 });
  set(T.word - 0.1, ldx, ldy, 15, 15, 7.5, C.green, 0, 0, { w: 14, z: 1 });
  Object.assign(S, { sx, sy, sw, sh, sr, col, bord, shadow });

  // icon slides with the dot
  S.iconX = new Track(0).to(T.word - 0.1, S.lockX, { w: 14, z: 1 });

  // camera: centre + log zoom
  const cx = new Track(0), cy = new Track(-40), lz = new Track(Math.log(2.4));
  const cam = (t, x, y, z) => { cx.to(t, x, SP.cam); cy.to(t, y, SP.cam); lz.to(t, Math.log(z), SP.cam); };
  const fit = (w, h, cap = 1.7) => Math.min(cap, 1480 / w, 740 / h);
  cam(T.dotClick - 0.1, 0, -60, fit(680, 96));
  cam(T.tabs - 0.15, 0, -60, fit(860, 96));
  cam(T.card - 0.15, 0, -50, fit(860, 640));
  cam(T.create - 0.05, 0, -50, fit(1040, 620));
  cam(T.check - 0.15, 0, -60, fit(860, 420, 1.5));
  cam(T.fwin - 0.15, 120, -40 - 40, fit(1000, 300, 1.25));
  cam(T.kids - 0.2, 0, 110 - 40, fit(720, 600));
  cam(T.resolve - 0.15, 0, -50, fit(1040, 640));
  cam(T.tags - 0.1, 0, -50, fit(1040, 660));
  cam(T.slam - 0.2, 0, 0, 1.7);
  cam(T.logo - 0.1, 0, 0, 2.6);
  cam(T.word - 0.15, 0, 60, 1.0);
  Object.assign(S, { cx, cy, lz });

  // tabs indicator (edge-split), toggle knob, kinds indicator
  const tabX = (i) => 30 + i * 200;
  S.tabL = new Track(tabX(1) + 8).to(T.tabClick, tabX(0) + 8, SP.trail);
  S.tabR = new Track(tabX(1) + 192).to(T.tabClick, tabX(0) + 192, SP.lead);
  S.knobL = new Track(4).to(T.toggle, 44, SP.lead);
  S.knobR = new Track(40).to(T.toggle, 80, SP.trail);
  const kX = (i) => 32 + i * 248;
  S.kL = new Track(kX(0)).to(T.unusedClick, kX(1), SP.trail);
  S.kR = new Track(kX(0) + 232).to(T.unusedClick, kX(1) + 232, SP.lead);
  // Finder list rows grow as the children appear
  S.kidH = ROWS.map((_, i) => new Track(0).to(T.kids + i * 0.125, 60, SP.ui));

  // cursor path (world coords), arriving at each click; targets are measured from the built layout
  const loc = (e, root) => {
    let x = e.offsetWidth / 2, y = e.offsetHeight / 2;
    for (let n = e; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return [x, y];
  };
  const inLayer = (e, layer, [scx, scy], lw, lh) => { const [lx, ly] = loc(e, layer); return [scx - lw / 2 + lx, scy - lh / 2 + ly]; };
  const ax = new Track(560), ay = new Track(300);
  const go = (t, [x, y], lead = 0.34) => { ax.to(t - lead, x, SP.cur); ay.to(t - lead, y, SP.cur); };
  go(T.dotClick, [6, 6], 0.6);
  go(T.type0 + 0.4, [380, 60], 0.2);
  go(T.tabClick, inLayer(D.tabTxt[0], D.tabs, [0, 0], 860, 96));
  go(T.toggle, inLayer(D.tog, D.card, [0, 0], 860, 640));
  go(T.create, inLayer(D.btn, D.card, [0, 0], 860, 640));
  go(T.check - 0.3, [560, 300], 0);
  // the Finder list: shape centre (0,-40), 720 x 280, top-anchored layer
  const fwH = 72 + 14 + 3 * 60 + 14;
  const rowPt = [-360 + 330, -40 - fwH / 2 + 72 + 14 + 28];
  go(T.rclick, rowPt);
  S.menuAt = [rowPt[0] + 4, rowPt[1] + 4];
  const [svcX, svcY] = loc(D.menuSvc, D.menu);
  const svcPt = [S.menuAt[0] + svcX, S.menuAt[1] + svcY];
  go(T.svc, svcPt, 0.3);
  const [, it1Y] = loc(D.subItems[1], D.sub);
  S.subAt = [S.menuAt[0] + 292, svcPt[1] - it1Y];
  go(T.pickClick, [S.subAt[0] + 210, svcPt[1]], 0.3);
  go(T.kids + 0.6, [440, 430], 0);
  const wsPt = inLayer(D.ws, D.res, [0, 0], 1040, 640);
  go(T.wsClick, wsPt);
  S.colAt = [0, 1, 2].map((ci) => [wsPt[0] - 50 + ci * 154, wsPt[1] + 26]);
  const [, i0y] = loc(D.resCols[2].its[0], D.resCols[2].col);
  go(T.tplClick, [S.colAt[2][0] + 125, S.colAt[2][1] + i0y]);
  go(T.unusedClick, inLayer(D.kinds[1].k, D.tags, [0, 0], 1040, 660));
  go(T.allClick, inLayer(D.tagBtns[0], D.tags, [0, 0], 1040, 660));
  go(T.trashClick, inLayer(D.tagBtns[2], D.tags, [0, 0], 1040, 660));
  go(T.slam - 0.2, [760, 520], 0);
  S.ax = ax;
  S.ay = ay;
  S.clicks = [T.dotClick, T.tabClick, T.toggle, T.create, T.rclick, T.pickClick, T.wsClick, T.tplClick, T.unusedClick, T.allClick, T.trashClick];
}

/* ---------------- seek ---------------- */

export function seek(t) {
  // camera
  const cx = S.cx.at(t), cy = S.cy.at(t), z = Math.exp(S.lz.at(t)) * (1 + 0.035 * clamp((t - T.tagline) / (DUR - T.tagline)));
  D.world.style.transform = `translate(960px,540px) scale(${z.toFixed(5)}) translate(${(-cx).toFixed(2)}px,${(-cy).toFixed(2)}px)`;
  const toScr = (x, y) => [960 + (x - cx) * z, 540 + (y - cy) * z];

  // shape
  const pop = stepR(t - S.dotPop, SP.pop);
  const w = S.sw.at(t) * (t < T.dotClick ? pop : 1), h = S.sh.at(t) * (t < T.dotClick ? pop : 1);
  const x = S.sx.at(t), y = S.sy.at(t), r = Math.min(S.sr.at(t), Math.min(w, h) / 2);
  let tick = 0;
  if (t < T.dotClick) for (const b of [0.5, 1.0]) tick = Math.max(tick, t > b ? Math.exp(-(t - b) / 0.08) : 0);
  const ws = w * (1 + 0.25 * tick), hs = h * (1 + 0.25 * tick);
  const c = S.col.map((k) => k.at(t));
  const fade = t > T.word + 0.5 ? clamp(1 - (t - T.word - 0.5) / 0.3) : 1; // the light hands over to the icon's own
  c[3] *= fade;
  Object.assign(D.shape.style, {
    left: (x - ws / 2).toFixed(2) + 'px',
    top: (y - hs / 2).toFixed(2) + 'px',
    width: Math.max(0, ws).toFixed(2) + 'px',
    height: Math.max(0, hs).toFixed(2) + 'px',
    borderRadius: r.toFixed(2) + 'px',
    background: rgba(c),
    boxShadow: `0 ${(30 * S.shadow.at(t)).toFixed(1)}px ${(70 * S.shadow.at(t)).toFixed(1)}px rgba(17,17,20,${(0.12 * S.shadow.at(t)).toFixed(3)}), inset 0 0 0 ${(1.5 * S.bord.at(t)).toFixed(2)}px rgba(17,17,20,0.08)`,
    visibility: t < S.dotPop ? 'hidden' : 'visible',
  });

  // input
  ap(D.input, vis(t, T.dotClick + 0.02, T.tabs - 0.1));
  const typed = Math.floor((t - T.type0) / TYPE_STEP) + 1;
  D.inPh.style.opacity = typed > 0 ? '0' : '1';
  D.inChars.forEach((s, i) => {
    const k = stepR(t - (T.type0 + i * TYPE_STEP), { w: 40, z: 1 });
    s.style.opacity = k.toFixed(3);
    s.style.color = i < typed && t - (T.type0 + i * TYPE_STEP) < 0.2 ? '#1E8E43' : '#111112';
    s.style.transform = `translateY(${((1 - k) * 10).toFixed(2)}px)`;
    s.style.display = t >= T.type0 + i * TYPE_STEP ? 'inline-block' : 'none';
  });
  D.caret.style.opacity = t < T.type0 + 12 * TYPE_STEP ? '1' : Math.floor(t * 4) % 2 ? '0.15' : '1';
  const enterPress = Math.exp(-Math.pow((t - T.enter) / 0.05, 2));
  D.inKey.style.opacity = clamp((t - (T.enter - 0.4)) / 0.15).toFixed(3);
  D.inKey.style.transform = `scale(${1 - 0.12 * enterPress})`;
  D.inKey.style.background = enterPress > 0.3 ? '#30D158' : '#F1F1F4';

  // tabs
  ap(D.tabs, vis(t, T.tabs + 0.02, T.card - 0.1));
  const tl = S.tabL.at(t), tr = S.tabR.at(t);
  Object.assign(D.tabInd.style, { left: tl + 'px', width: Math.max(0, tr - tl) + 'px' });
  const act = t >= T.tabClick + 0.06 ? 0 : 1;
  D.tabTxt.forEach((e, i) => (e.style.color = i === act ? '#fff' : '#55555C'));

  // card
  ap(D.card, vis(t, T.card + 0.02, T.create, 0.08));
  const kl = S.knobL.at(t), kr = S.knobR.at(t);
  Object.assign(D.knob.style, { left: kl + 'px', width: Math.max(0, kr - kl) + 'px' });
  D.tog.style.background = t > T.toggle + 0.05 ? '#30D158' : '#3A3940';
  D.rows.forEach((o, i) => {
    ap(o.r, vis(t, T.card + 0.25 + i * 0.125, null));
    const sw = T.toggle + 0.08 + i * 0.04;
    ap(o.a, vis(t, -1, sw, 0.1));
    ap(o.b, vis(t, sw + 0.06, null));
    const on = t >= T.toggle + 0.25 + i * 0.125;
    o.dot.style.background = on ? '#30D158' : 'transparent';
    o.dot.style.borderColor = on ? '#30D158' : '#8E8E93';
    o.st.style.opacity = on ? '1' : '0';
  });
  const press = (tc) => Math.exp(-Math.pow((t - tc) / 0.05, 2));
  D.btn.style.transform = `scale(${1 - 0.06 * press(T.create)})`;
  D.btn.style.boxShadow = t > T.create - 0.6 ? `0 0 0 ${(6 * clamp((t - T.create + 0.6) / 0.3)).toFixed(1)}px rgba(48,209,88,.35)` : 'none';

  // finder + folders
  ap(D.finder, vis(t, T.create + 0.08, T.check - 0.1));
  D.folders.forEach((f, i) => {
    const tl0 = T.land0 + i * 0.25 - 0.18;
    const k = stepR(t - tl0, { w: 24, z: 0.7 });
    f.style.opacity = clamp(k * 3).toFixed(3);
    f.style.transform = `translateY(${((1 - k) * -120).toFixed(2)}px) scale(${mix(0.6, 1, Math.min(1.05, k)).toFixed(4)})`;
  });
  ap(D.done, vis(t, T.land0 + 0.1, null));
  const landed = ROWS.filter((_, i) => t >= T.land0 + i * 0.25).length;
  setOdo(D.odoDone, landed + (landed < 5 && landed > 0 ? outQ((t - (T.land0 + (landed - 1) * 0.25)) / 0.25) * 0 : 0));

  // check
  ap(D.check, vis(t, T.check + 0.02, T.fwin - 0.1));
  D.checkRows.forEach((r, i) => ap(r, vis(t, T.check + 0.25 + i * 0.5 - 0.05, null)));

  // finder list
  ap(D.fwin, vis(t, T.fwin + 0.02, T.resolve - 0.1));
  let yy = 72 + 14;
  const placeRow = (o, hgt, sel) => {
    hgt = Math.max(0, hgt); // collapsed child rows must not pull the rows below upward
    Object.assign(o.r.style, { top: yy + 'px', height: hgt + 'px', background: sel ? (t < T.pickClick + 0.1 ? '#2F7CF6' : '#E4E4EA') : 'transparent', color: sel && t < T.pickClick + 0.1 ? '#fff' : '#111112' });
    yy += hgt;
  };
  placeRow(D.fParent, 56, true);
  if (D.fParent.chev) D.fParent.chev.style.transform = `rotate(${(90 * stepR(t - T.kids + 0.1, SP.ui)).toFixed(1)}deg)`;
  yy += 4;
  D.fKids.forEach((o, i) => {
    const hk = S.kidH[i].at(t);
    o.r.style.opacity = clamp(hk / 56).toFixed(3);
    placeRow(o, hk - 4, false);
    yy += 4 * clamp(hk / 60);
  });
  D.fOthers.forEach((o) => { placeRow(o, 56, false); yy += 4; });
  // menus
  const mv = vis(t, T.rclick + 0.03, T.pickClick + 0.08, 0.1);
  const [mx, my] = S.menuAt;
  Object.assign(D.menu.style, { left: mx + 'px', top: my + 'px', opacity: mv.o, filter: mv.b > 0.05 ? `blur(${mv.b}px)` : 'none', transform: `scale(${mix(0.94, 1, mv.e)})`, visibility: mv.o < 0.01 ? 'hidden' : 'visible' });
  const svcOn = t >= T.svc - 0.02;
  D.menuSvc.style.background = svcOn ? '#2F7CF6' : 'transparent';
  D.menuSvc.style.color = svcOn ? '#fff' : '#111112';
  const sv = vis(t, T.svc + 0.04, T.pickClick + 0.08, 0.1);
  Object.assign(D.sub.style, { left: S.subAt[0] + 'px', top: S.subAt[1] + 'px', opacity: sv.o, filter: sv.b > 0.05 ? `blur(${sv.b}px)` : 'none', transform: `scale(${mix(0.94, 1, sv.e)})`, visibility: sv.o < 0.01 ? 'hidden' : 'visible' });
  D.subItems.forEach((e, i) => {
    const on = i === 1 && t >= T.pick && !(t > T.pickClick - 0.1 && t < T.pickClick - 0.03);
    e.style.background = on ? '#2F7CF6' : 'transparent';
    e.style.color = on ? '#fff' : '#111112';
  });

  // resolve
  ap(D.res, vis(t, T.resolve + 0.02, T.tags - 0.1));
  D.ws.style.background = t >= T.wsClick && t < T.tplClick + 0.1 ? 'rgba(255,255,255,.16)' : 'transparent';
  D.bins.forEach((b, i) => ap(b, vis(t, T.bins + i * 0.125, null)));
  D.resCols.forEach(({ col, its }, ci) => {
    const v = vis(t, T.wsClick + 0.03 + ci * 0.25, T.tplClick + 0.1, 0.1);
    Object.assign(col.style, { left: S.colAt[ci][0] + 'px', top: S.colAt[ci][1] + 'px', opacity: v.o, filter: v.b > 0.05 ? `blur(${v.b}px)` : 'none', visibility: v.o < 0.01 ? 'hidden' : 'visible' });
    its.forEach((it, k) => {
      const on = k === 0 && (ci < 2 || t >= T.tplClick - 0.4);
      it.style.background = on ? '#2F7CF6' : 'transparent';
    });
  });

  // tags
  ap(D.tags, vis(t, T.tags + 0.02, T.slam - 0.1));
  const ki = t >= T.unusedClick + 0.06 ? 1 : 0;
  const L = S.kL.at(t), R = S.kR.at(t);
  Object.assign(D.kInd.style, { left: L + 'px', width: Math.max(0, R - L) + 'px' });
  D.kinds.forEach((o, i) => {
    o.k.style.color = i === ki ? '#111112' : '#E8E8EC';
    let v = o.n * outQ((t - (T.tags + 0.25)) / 0.9);
    if (i === 1 && t > T.trashClick + 0.1) v = o.n * (1 - outQ((t - T.trashClick - 0.1) / 0.5));
    setOdo(o.odo, Math.max(0, Math.round(v * 1000) / 1000));
  });
  D.files.forEach((f, i) => {
    const v = vis(t, T.unusedClick + 0.25 + i * 0.0625, null);
    const gone = clamp((t - (T.trashClick + 0.08 + i * 0.0625)) / 0.22);
    f.style.opacity = (v.o * (1 - gone)).toFixed(3);
    f.style.filter = v.b + gone * 8 > 0.05 ? `blur(${(v.b + gone * 8).toFixed(2)}px)` : 'none';
    f.style.transform = `translate(${(gone * gone * 260).toFixed(1)}px, ${v.dy.toFixed(2)}px)`;
    f.style.background = t >= T.allClick + 0.02 ? 'rgba(47,124,246,.32)' : 'transparent';
  });
  D.tagBtns.forEach((b, i) => {
    const tc = [T.allClick, null, T.trashClick][i];
    b.style.transform = tc ? `scale(${1 - 0.07 * press(tc)})` : 'none';
    b.style.opacity = clamp((t - (T.unusedClick + 0.5)) / 0.2).toFixed(3);
  });
  ap(D.trashNote, vis(t, T.trashClick + 0.5, null));

  // slam words
  D.slamTxt.forEach((e, i) => {
    const [t0, , bg, fg] = SLAMS[i];
    const t1 = i + 1 < SLAMS.length ? SLAMS[i + 1][0] : T.logo - 0.08;
    const v = vis(t, t0 + 0.02, t1 - 0.06, 0.06);
    e.style.color = rgba(fg);
    ap(e, { ...v, dy: 0 }, `scale(${mix(1.25, 1, v.e).toFixed(4)})`);
  });

  // logo
  const ik = stepR(t - T.logo, { w: 22, z: 0.78 });
  const ix = S.iconX.at(t);
  D.icon.style.opacity = clamp(ik * 2).toFixed(3);
  D.icon.style.transform = `translateX(${ix.toFixed(2)}px) scale(${mix(0.3, 1, ik).toFixed(4)})`;
  D.icon.style.visibility = t < T.logo ? 'hidden' : 'visible';
  const wk = stepR(t - T.word, { w: 14, z: 1 });
  Object.assign(D.word.style, { left: (ix + 190).toFixed(1) + 'px', opacity: clamp(wk * 1.5).toFixed(3), clipPath: `inset(0 ${((1 - wk) * 100).toFixed(2)}% 0 0)`, transform: `translateX(${((1 - wk) * -140).toFixed(2)}px)` });
  ap(D.tagline, vis(t, T.tagline, null));
  ap(D.url, vis(t, T.url, null), `scale(${(1 - 0.05 * press(T.url + 0.25)).toFixed(4)})`);

  // captions
  D.caps.forEach((e, i) => ap(e, vis(t, CAPS[i][0] + 0.08, CAPS[i][1] - 0.1)));

  // cursor
  const [px, py] = toScr(S.ax.at(t), S.ay.at(t));
  const [qx] = toScr(S.ax.at(t - 0.016), S.ay.at(t - 0.016));
  const vx = (px - qx) / 0.016;
  const lean = clamp(-vx * 0.0045, -14, 14);
  let pr = 0, rip = null;
  for (const tc of S.clicks) {
    pr = Math.max(pr, Math.exp(-Math.pow((t - tc) / 0.045, 2)));
    if (t >= tc && t < tc + 0.4) rip = tc;
  }
  const cv = clamp((t - 0.6) / 0.2) * (1 - clamp((t - T.slam) / 0.15));
  Object.assign(D.cursor.style, { transform: `translate(${px.toFixed(2)}px,${py.toFixed(2)}px) rotate(${lean.toFixed(2)}deg) scale(${(1 - 0.16 * pr).toFixed(4)})`, opacity: cv.toFixed(3) });
  D.pill.style.transform = `translateX(${clamp(-vx * 0.012, -30, 30).toFixed(2)}px)`;
  if (rip != null && cv > 0.01) {
    const k = (t - rip) / 0.4;
    Object.assign(D.ripple.style, { left: px + 'px', top: py + 'px', opacity: ((1 - k) * 0.9).toFixed(3), transform: `scale(${(0.4 + k * 1.6).toFixed(3)})` });
  } else D.ripple.style.opacity = '0';
}
