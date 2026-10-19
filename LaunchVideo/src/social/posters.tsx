// Xiaohongshu / X posters, 1080 x 1440 (3:4), rendered at 2x: one cover and five features.
// Simplified Chinese first; English follows once the layout is approved.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { FONT } from '../brand/tokens';
import { defaultState, FoldsetWindow } from '../app/FoldsetWindow';
import { Check, Cursor, FolderIcon, GitHubMark, MacFolder } from '../app/icons';
import { Backdrop, Chip, darkGlass, glass, Headline, P, Sub, Wire } from './glass';
import { FinderIcons, FinderList, MediaList, ResolveMenu, ResolveWindow, ServicesMenu } from './mocks';

const LAV = '#CBC2FF';
const LAV2 = '#E4DEFF';
const MINT = '#BDF0CE';
const MINT2 = '#DDF7E5';

const Icon: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile('icon.png')} style={{ width: size, height: size * (538 / 616), objectFit: 'contain', ...style }} />
);

const Page: React.FC<{ blobs: Parameters<typeof Backdrop>[0]['blobs']; children: React.ReactNode }> = ({ blobs, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT.sans, fontFeatureSettings: '"calt" 0' }}>
    <Backdrop blobs={blobs} />
    {children}
  </AbsoluteFill>
);

/* ---------------- cover ---------------- */

export const Cover: React.FC = () => {
  const s = defaultState();
  return (
    <Page
      blobs={[
        { x: 160, y: 240, r: 560, c: LAV },
        { x: 980, y: 980, r: 600, c: MINT },
        { x: 260, y: 1300, r: 420, c: LAV2 },
        { x: 560, y: 400, r: 420, c: '#FFFFFF', o: 0.85 },
      ]}
    >
      <div style={{ position: 'absolute', top: 104, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Chip dot={P.green} size={26}>
          原生 macOS 文件夹模板工具
        </Chip>
        <div style={{ marginTop: 34, font: `700 196px/1 ${FONT.display}`, letterSpacing: -6, color: P.ink }}>Foldset</div>
        <div style={{ marginTop: 34, font: `500 48px ${FONT.display}`, color: P.ink, letterSpacing: 1 }}>— 剪辑项目文件夹，一键就位 —</div>
      </div>
      {/* sticker */}
      <div
        style={{
          ...glass(999, 0.5),
          position: 'absolute',
          left: 70,
          top: 548,
          padding: '18px 34px',
          background: '#E4F8EA',
          boxShadow: 'inset 0 0 0 1.5px rgba(30,142,67,0.18)',
          font: `600 32px ${FONT.sans}`,
          color: '#145C2C',
          transform: 'rotate(-7deg)',
          zIndex: 5,
        }}
      >
        达芬奇也能用！
      </div>

      {/* collage */}
      <div style={{ position: 'absolute', left: 40, top: 640, transform: 'rotate(-6deg) scale(0.58)', transformOrigin: '0 0', borderRadius: 12, boxShadow: '0 50px 110px rgba(30,20,70,0.35)' }}>
        <FoldsetWindow s={s} />
      </div>
      <div style={{ position: 'absolute', left: 716, top: 560, transform: 'rotate(7deg)' }}>
        <div style={{ ...darkGlass(22, 0.9), width: 300, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ font: `600 17px ${FONT.sans}`, color: '#9C9CA6' }}>媒体池</span>
          {['01_视频素材', '02_配音字幕', '03_音乐音效'].map((b) => (
            <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 10, font: `400 20px ${FONT.sans}`, color: '#E8E8EC', height: 34 }}>
              <FolderIcon size={21} style={{ color: P.green }} />
              {b}
            </div>
          ))}
        </div>
      </div>
      <FinderIcons
        w={560}
        h={410}
        title="2026-10 品牌短片"
        items={['01_视频素材', '02_配音字幕', '03_音乐音效', '04_工程文件', '05_输出成片', '06_调色'].map((n) => ({ name: n, badge: 'new' as const }))}
        style={{ position: 'absolute', left: 470, top: 790, transform: 'rotate(4deg)' }}
      />
      <Chip style={{ position: 'absolute', left: 96, top: 1100, transform: 'rotate(-3deg)' }} size={27}>
        <span style={{ width: 30, height: 30, borderRadius: 15, background: P.green, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B3A1A' }}>
          <Check size={20} stroke={2.8} />
        </span>
        已创建 6 个文件夹
      </Chip>

      {/* bottom badge */}
      <div style={{ position: 'absolute', bottom: 64, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...glass(30, 0.62), display: 'flex', alignItems: 'center', gap: 18, padding: '16px 30px 16px 20px' }}>
          <Icon size={78} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ font: `700 30px ${FONT.display}`, color: P.ink }}>Foldset</span>
            <span style={{ font: `400 22px ${FONT.sans}`, color: P.ink2 }}>免费开源 · 完全离线 · Finder 与达芬奇</span>
          </div>
        </div>
      </div>
    </Page>
  );
};

/* ---------------- 1 · one click ---------------- */

export const FeatCreate: React.FC = () => (
  <Page
    blobs={[
      { x: 980, y: 200, r: 520, c: LAV },
      { x: 80, y: 1180, r: 560, c: MINT },
      { x: 600, y: 760, r: 380, c: '#FFFFFF', o: 0.7 },
    ]}
  >
    <div style={{ position: 'absolute', left: 84, top: 112, right: 84 }}>
      <Headline lines={[['选好模板，'], ['整套文件夹', { hl: '一键建好' }]]} />
      <Sub style={{ marginTop: 22 }}>编号自动排好，已有的文件夹不覆盖。</Sub>
    </div>

    {/* template */}
    <div style={{ ...glass(30, 0.62), position: 'absolute', left: 84, top: 490, width: 470, padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
        <span style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(110,99,160,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: P.violet }}>
          <FolderIcon size={30} stroke={1.9} />
        </span>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ font: `600 29px ${FONT.display}`, color: P.ink }}>剪辑项目</span>
          <span style={{ font: `400 20px ${FONT.sans}`, color: P.mute }}>文件夹模板 · 5 个文件夹</span>
        </div>
      </div>
      {['视频素材', '配音字幕', '音乐音效', '工程文件', '输出成片'].map((n, i) => (
        <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, font: `400 22px ${FONT.mono}`, color: P.ink2 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: P.violet2 }} />
          {String(i + 1).padStart(2, '0')}_{n}
        </div>
      ))}
      <div style={{ marginTop: 6, alignSelf: 'flex-start', padding: '8px 16px', borderRadius: 999, background: P.ink, color: '#fff', font: `600 19px ${FONT.sans}` }}>编号 · 起始 1 · 2 位 · “_”</div>
    </div>

    {/* Foldset node */}
    <div style={{ ...glass(40, 0.7), position: 'absolute', left: 714, top: 560, width: 280, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 30px 70px rgba(46,36,100,0.18), inset 0 0 0 2px rgba(255,255,255,0.9)' }}>
      <Icon size={124} />
      <span style={{ font: `700 30px ${FONT.display}`, color: P.ink }}>Foldset</span>
      <span style={{ font: `500 20px ${FONT.sans}`, color: P.mute }}>创建文件夹 ⌘↩</span>
    </div>

    <Wire d="M 554 685 C 620 685, 650 685, 714 685" from={[554, 685]} to={[714, 685]} />
    <Wire d="M 854 810 C 854 880, 640 870, 640 962" from={[854, 810]} to={[640, 962]} />

    <FinderIcons
      w={912}
      h={320}
      title="2026-10 品牌短片"
      items={[
        { name: '01_视频素材', badge: 'kept' },
        { name: '02_配音字幕', badge: 'new' },
        { name: '03_音乐音效', badge: 'new' },
        { name: '04_工程文件', badge: 'new' },
        { name: '05_输出成片', badge: 'new' },
      ]}
      cols={5}
      style={{ position: 'absolute', left: 84, top: 962 }}
    />
    <div style={{ position: 'absolute', left: 84, top: 1318, display: 'flex', gap: 14 }}>
      <Chip dot={P.green} size={23}>新建 4 个</Chip>
      <Chip dot="#A1A1A8" hollow size={23}>已存在的跳过，素材不动</Chip>
      <Chip dot="#FF5F57" size={23}>同名文件就整组停下</Chip>
    </div>
  </Page>
);

/* ---------------- 2 · Finder ---------------- */

export const FeatFinder: React.FC = () => (
  <Page
    blobs={[
      { x: 100, y: 260, r: 500, c: '#CFE3FF' },
      { x: 1000, y: 820, r: 520, c: LAV },
      { x: 200, y: 1300, r: 460, c: MINT2 },
    ]}
  >
    <div style={{ position: 'absolute', left: 84, top: 112, right: 84 }}>
      <Headline lines={[['Finder ', { hl: '右键' }, '，'], ['直接建好']]} />
      <Sub style={{ marginTop: 22 }}>右键目标文件夹 → 服务 → 使用默认模板创建，一步完成。</Sub>
    </div>
    <FinderList
      w={560}
      h={330}
      sidebar={false}
      title="项目"
      rows={[
        { name: '2026-11 访谈', selected: true },
        { name: '2026-10 品牌短片' },
        { name: '2026-09 发布会' },
        { name: '2026-08 婚礼跟拍' },
      ]}
      style={{ position: 'absolute', left: 84, top: 500 }}
    />
    <ServicesMenu style={{ left: 392, top: 560 }} />
    <div style={{ position: 'absolute', left: 382, top: 574 }}>
      <Cursor x={0} y={0} scale={1.2} />
    </div>
    <Wire d="M 900 952 C 900 1040, 660 1030, 660 1106" from={[900, 952]} to={[660, 1106]} />
    <div style={{ ...glass(28, 0.7), position: 'absolute', left: 300, top: 1106, width: 696, padding: '24px 30px', display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 14, columnGap: 20 }}>
      <div style={{ gridColumn: '1 / 3', display: 'flex', alignItems: 'center', gap: 12, font: `600 24px ${FONT.sans}`, color: P.ink, marginBottom: 4 }}>
        <MacFolder size={34} tone="blue" />
        2026-11 访谈
        <span style={{ marginLeft: 'auto', font: `500 20px ${FONT.sans}`, color: P.greenInk }}>已按默认模板建好</span>
      </div>
      {['01_视频素材', '02_配音字幕', '03_音乐音效', '04_工程文件', '05_输出成片'].map((n) => (
        <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10, font: `400 21px ${FONT.sans}`, color: P.ink }}>
          <MacFolder size={28} tone="violet" />
          {n}
          <span style={{ width: 10, height: 10, borderRadius: 5, background: P.green, marginLeft: 4 }} />
        </div>
      ))}
    </div>
    <div style={{ position: 'absolute', left: 84, right: 84, bottom: 46, font: `400 22px ${FONT.sans}`, color: P.mute }}>没看到这一项？在“系统设置 → 键盘 → 键盘快捷键 → 服务”中启用。</div>
  </Page>
);

/* ---------------- 3 · Resolve bins ---------------- */

export const FeatResolveBins: React.FC = () => (
  <Page
    blobs={[
      { x: 960, y: 260, r: 520, c: MINT },
      { x: 90, y: 860, r: 520, c: LAV },
      { x: 900, y: 1340, r: 420, c: LAV2 },
    ]}
  >
    <div style={{ position: 'absolute', left: 84, top: 112, right: 84 }}>
      <Headline lines={[['在', { hl: '达芬奇' }, '里，'], ['用同一套模板']]} />
      <Sub style={{ marginTop: 22 }}>工作区 → 脚本 → Foldset，点一下模板名，媒体夹就建好。</Sub>
    </div>
    <ResolveWindow
      w={912}
      h={700}
      menu
      bins={['01_视频素材', '02_配音字幕', '03_音乐音效', '04_工程文件', '05_输出成片'].map((n) => ({ name: n }))}
      style={{ position: 'absolute', left: 84, top: 500 }}
    />
    <ResolveMenu style={{ left: 440, top: 552 }} />
    <div style={{ position: 'absolute', left: 84, top: 1238, display: 'flex', flexWrap: 'wrap', gap: 14, width: 912 }}>
      <Chip dot={P.green} size={24}>在 Foldset 里改模板，菜单自动同步</Chip>
      <Chip dot="#A1A1A8" hollow size={24}>已有同名媒体夹会跳过</Chip>
    </div>
    <div style={{ position: 'absolute', left: 84, right: 84, bottom: 46, font: `400 22px ${FONT.sans}`, color: P.mute }}>可选扩展，在“设置 → 扩展 → DaVinci Resolve”中安装，已在 Studio 21.1 验证。</div>
  </Page>
);

/* ---------------- 4 · usage tags ---------------- */

export const FeatResolveTags: React.FC = () => (
  <Page
    blobs={[
      { x: 120, y: 240, r: 500, c: MINT },
      { x: 1000, y: 700, r: 520, c: LAV },
      { x: 300, y: 1320, r: 460, c: '#FFF1C7', o: 0.9 },
    ]}
  >
    <div style={{ position: 'absolute', left: 84, top: 112, right: 84 }}>
      <Headline lines={[['没用上的素材，'], [{ hl: '一眼找出来' }]]} />
      <Sub style={{ marginTop: 22 }}>按使用状态给源文件打 Finder 标签，筛出未用素材，批量移走，给磁盘腾出空间。</Sub>
    </div>
    <MediaList w={800} style={{ position: 'absolute', left: 84, top: 540 }} />
    <FinderList
      w={520}
      h={350}
      title="Brand_Film_Rushes"
      tags
      rows={[
        { name: 'A001_C002.mov', file: true, tag: '#30D158' },
        { name: 'A003_C012.mov', file: true, tag: '#A1A1A8' },
        { name: 'B001_C004.mov', file: true, tag: '#A1A1A8' },
        { name: '采访_B_03.wav', file: true, tag: '#F5C400' },
      ]}
      style={{ position: 'absolute', left: 476, top: 990 }}
    />
    <div style={{ position: 'absolute', left: 84, top: 1050, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
      <Chip dot={P.green} size={23}>只移到废纸篓</Chip>
      <Chip dot={P.green} size={23}>从不永久删除</Chip>
      <Chip dot={P.green} size={23}>可恢复上次移动</Chip>
    </div>
    <div style={{ position: 'absolute', left: 84, right: 84, bottom: 46, font: `400 22px ${FONT.sans}`, color: P.mute }}>“未使用候选”只针对当前项目和所选范围，删除前请自行核对。</div>
  </Page>
);

/* ---------------- 5 · free & offline ---------------- */

export const FeatOpen: React.FC = () => {
  const orbit: [string, number, number, number][] = [
    ['MIT 开源', 110, 640, -5],
    ['Apple 芯片 Mac', 700, 610, 5],
    ['macOS 14 及以上', 92, 1000, 4],
    ['无账号 · 不联网', 690, 1010, -4],
  ];
  return (
    <Page
      blobs={[
        { x: 540, y: 820, r: 460, c: LAV },
        { x: 120, y: 260, r: 420, c: MINT2 },
        { x: 980, y: 1260, r: 460, c: MINT },
        { x: 540, y: 820, r: 220, c: '#FFFFFF', o: 0.6 },
      ]}
    >
      <div style={{ position: 'absolute', top: 120, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Headline align="center" size={96} lines={[['免费开源，', { hl: '完全离线' }]]} />
        <Sub style={{ marginTop: 22, textAlign: 'center' }}>
          无账号、无网络请求、无第三方依赖，
          <br />
          模板只保存在你的 Mac 上。
        </Sub>
      </div>
      <div style={{ position: 'absolute', left: 540 - 220, top: 830 - 220, width: 440, height: 440, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={290} style={{ filter: 'drop-shadow(0 26px 40px rgba(40,30,90,0.35))' }} />
      </div>
      {orbit.map(([t, x, y, r]) => (
        <Chip key={t} dot={P.green} size={28} style={{ position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)` }}>
          {t}
        </Chip>
      ))}
      <div style={{ position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 36px 20px 28px', borderRadius: 999, background: P.ink, color: '#fff', font: `600 36px ${FONT.sans}`, boxShadow: '0 20px 50px rgba(17,17,20,0.25)' }}>
          <GitHubMark size={40} color="#fff" />
          github.com/Lunomakes/Foldset
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1300, width: '100%', textAlign: 'center', font: `400 22px ${FONT.sans}`, color: P.mute }}>
        首次打开被拦截：系统设置 → 隐私与安全性 → 仍要打开
      </div>
    </Page>
  );
};

export const POSTERS = [Cover, FeatCreate, FeatFinder, FeatResolveBins, FeatResolveTags, FeatOpen];
