// Six summary cards, in Simplified Chinese (the app's language) and English.
// Facts follow README.md, Assets/Info.plist and Integrations/DaVinciResolve/README.md.
import { CardData } from './ChainCard';

export const ZH: CardData[] = [
  {
    kicker: '原生 macOS 文件夹模板工具',
    title: '开新项目，文件夹一键就位',
    sub: '把剪辑、访谈、包装里反复搭的目录存成模板，选好位置就能一键创建。',
    source: { icon: 'template', title: '选择模板', meta: '剪辑项目 · 5 个文件夹' },
    center: { meta: '创建文件夹 · ⌘↩' },
    outs: [
      { tone: 'ok', tag: '已创建 5 个', title: '2026-10 品牌短片', chips: ['01_视频素材', '02_配音字幕', '03_音乐音效', '04_工程文件', '05_输出成片'] },
      { tone: 'violet', tag: '直接建在目标里', title: '不多套一层', lines: ['文件夹直接建在你选的位置，不会再包一层模板名。', '预置 4 套模板，开箱即用。'] },
    ],
  },
  {
    kicker: '模板与编号',
    title: '模板随你改，编号自动排',
    sub: '模板可以新建、改名、复制、删除；编号的起始数字、位数和分隔符，都能按你的项目习惯调整。',
    source: { icon: 'settings', title: '编号设置', meta: '起始 1 · 3 位 · 分隔符 “-”' },
    center: { meta: '实时预览 · 尚未写入' },
    outs: [
      { tone: 'ok', tag: '预览', title: '名称实时更新', chips: ['001-视频素材', '002-配音字幕', '003-音乐音效'] },
      { tone: 'violet', tag: '排序', title: '拖动手柄', lines: ['拖动每行左侧手柄调整顺序，编号跟着变。'] },
      { tone: 'ink', tag: '默认模板', title: '指定一套', lines: ['供 Finder 右键“使用默认模板创建”。'] },
    ],
    note: '修改自动保存在本机，删除模板不会影响已创建的文件夹。',
  },
  {
    kicker: '安全创建',
    title: '已有的不覆盖，有冲突就停',
    sub: '创建前逐项检查目标文件夹，每个文件夹会被怎样处理都写得清清楚楚，确认后再创建。',
    source: { icon: 'folder', title: '目标文件夹', meta: '2026-10 品牌短片 · 已有素材' },
    center: { meta: '逐项检查' },
    outs: [
      { tone: 'ok', tag: '将创建', title: '缺的补上', lines: ['只新建目标里还没有的文件夹。'] },
      { tone: 'mute', hollow: true, tag: '已存在 · 跳过', title: '原样保留', lines: ['同名文件夹跳过，里面的素材不动。'], progress: 0.6 },
      { tone: 'bad', dashed: true, tag: '阻止', title: '整组停下', lines: ['遇到同名文件或链接，整组不创建，不覆盖。'], progress: 0.25 },
    ],
    note: '中途失败会保留已创建的目录，不自动删除或回滚。',
  },
  {
    kicker: 'Finder 右键',
    title: '右键目标文件夹，直接建好',
    sub: '在 Finder 中右键一个文件夹，打开“服务”，有两种用法。',
    source: { icon: 'finder', title: '右键 → 服务', meta: '2026-11 访谈' },
    center: { meta: 'Finder 服务菜单' },
    outs: [
      { tone: 'violet', tag: '按模板创建…', title: '挑一套再建', lines: ['弹出窗口选择模板，确认后创建。'] },
      { tone: 'ok', tag: '使用默认模板创建', title: '一步建好', lines: ['用默认模板静默创建，只在失败时提示。'] },
    ],
    note: '没看到这两项？在“系统设置 → 键盘 → 键盘快捷键 → 服务”中启用。',
  },
  {
    kicker: 'DaVinci Resolve 扩展（可选）',
    title: '达芬奇里，也用同一套模板',
    sub: '在 Foldset“设置 → 扩展 → DaVinci Resolve”中一键安装；安装、更新或卸载前请先退出 Resolve。',
    source: { icon: 'resolve', title: '工作区 → 脚本 → Foldset', meta: 'DaVinci Resolve' },
    center: { meta: '读取同一份模板' },
    outs: [
      { tone: 'ok', tag: '点模板名称', title: '建子媒体夹', chips: ['01_视频素材', '02_配音字幕', '03_音乐音效'], lines: ['建在当前选中的媒体夹下'] },
      {
        tone: 'warn',
        tag: 'Finder 使用状态标记',
        title: '给素材打标签',
        tags: [
          { tone: 'ok', label: '绿色 · 已使用' },
          { tone: 'mute', label: '灰色 · 未使用候选' },
          { tone: 'warn', label: '黄色 · 待核实' },
        ],
      },
    ],
    note: '已在 Resolve Studio 21.1 验证。只移到废纸篓，从不永久删除。',
  },
  {
    kicker: '下载与安装',
    title: '免费开源，完全离线',
    sub: '无账号、无网络请求、无第三方依赖。适用于 Apple 芯片 Mac，macOS\u00a014 或更高版本。',
    source: { icon: 'github', title: 'GitHub Releases', meta: 'Foldset-<版本>-arm64.dmg' },
    center: { meta: '拖进“应用程序”' },
    outs: [
      { tone: 'warn', tag: '首次打开被拦截？', title: '放行一次', lines: ['系统设置 → 隐私与安全性 → 仍要打开。'] },
      { tone: 'ok', tag: 'MIT 开源', title: '源码公开', lines: ['github.com/', 'Lunomakes/Foldset'] },
    ],
    note: '应用未经 Apple 公证，请只从仓库 Releases 下载，并可用 .sha256 核对。',
  },
];

export const EN: CardData[] = [
  {
    kicker: 'Folder templates for macOS',
    title: 'New project? Folders in one click.',
    sub: 'Save the folder structure you rebuild for every edit, interview or motion job as a template. Pick a place, create.',
    source: { icon: 'template', title: 'Pick a template', meta: 'Edit project · 5 folders' },
    center: { meta: 'Create folders · ⌘↩' },
    outs: [
      { tone: 'ok', tag: '5 created', title: '2026-10 Brand film', chips: ['01_Footage', '02_VO & Subs', '03_Music & SFX', '04_Project', '05_Exports'] },
      { tone: 'violet', tag: 'Right where you want', title: 'No extra layer', lines: ['Folders land directly in the location you picked.', 'Four starter templates.'] },
    ],
  },
  {
    kicker: 'Templates & numbering',
    title: 'Your templates, auto-numbered.',
    sub: 'Create, rename, duplicate or delete templates. Set the start number, digits and separator.',
    source: { icon: 'settings', title: 'Numbering', meta: 'start 1 · 3 digits · “-”' },
    center: { meta: 'Live preview · nothing written' },
    outs: [
      { tone: 'ok', tag: 'Preview', title: 'Names update live', chips: ['001-Footage', '002-VO & Subs', '003-Music'] },
      { tone: 'violet', tag: 'Order', title: 'Drag to sort', lines: ['Drag a row’s handle; numbers follow.'] },
      { tone: 'ink', tag: 'Default', title: 'Pick one', lines: ['Used by the Finder quick action.'] },
    ],
    note: 'Changes save locally. Deleting a template never touches folders you created.',
  },
  {
    kicker: 'Safe by design',
    title: 'Never overwrites. Stops on conflicts.',
    sub: 'Every folder is checked against the destination first, and the result is spelled out before you create.',
    source: { icon: 'folder', title: 'Destination', meta: '2026-10 Brand film · has media' },
    center: { meta: 'Checks every folder' },
    outs: [
      { tone: 'ok', tag: 'Will create', title: 'Fills the gaps', lines: ['Only folders that are missing.'] },
      { tone: 'mute', hollow: true, tag: 'Exists · skip', title: 'Left as is', lines: ['Same-name folders and their media stay untouched.'], progress: 0.6 },
      { tone: 'bad', dashed: true, tag: 'Blocked', title: 'Whole set stops', lines: ['A same-name file or link blocks it all. Nothing overwritten.'], progress: 0.25 },
    ],
    note: 'If something fails midway, what was created stays. No auto-delete, no rollback.',
  },
  {
    kicker: 'Finder quick action',
    title: 'Right-click a folder. Done.',
    sub: 'In Finder, right-click the destination folder and open Services. Two ways to go.',
    source: { icon: 'finder', title: 'Right-click → Services', meta: '2026-11 Interview' },
    center: { meta: 'Finder Services menu' },
    outs: [
      { tone: 'violet', tag: 'Create from template…', title: 'Choose, then create', lines: ['A small window lets you pick the template.'] },
      { tone: 'ok', tag: 'Create with default', title: 'One step', lines: ['Uses your default template silently; only speaks up on failure.'] },
    ],
    note: 'Missing? Enable it in System Settings → Keyboard → Keyboard Shortcuts → Services.',
  },
  {
    kicker: 'DaVinci Resolve extension (optional)',
    title: 'Same templates, inside Resolve.',
    sub: 'Install from Foldset Settings → Extensions → DaVinci Resolve. Quit Resolve first.',
    source: { icon: 'resolve', title: 'Workspace → Scripts → Foldset', meta: 'DaVinci Resolve' },
    center: { meta: 'Reads the same templates' },
    outs: [
      { tone: 'ok', tag: 'Click a template', title: 'Create bins', chips: ['01_Footage', '02_VO & Subs', '03_Music & SFX'], lines: ['Inside the selected bin'] },
      {
        tone: 'warn',
        tag: 'Finder usage tags',
        title: 'Tag your media',
        tags: [
          { tone: 'ok', label: 'Green · used' },
          { tone: 'mute', label: 'Gray · unused candidate' },
          { tone: 'warn', label: 'Yellow · to verify' },
        ],
      },
    ],
    note: 'Verified on Resolve Studio 21.1. Moves to Trash only, never deletes permanently.',
  },
  {
    kicker: 'Download',
    title: 'Free, open source, fully offline.',
    sub: 'No account, no network requests, no third-party code. For Apple silicon Macs on macOS\u00a014 or later.',
    source: { icon: 'github', title: 'GitHub Releases', meta: 'Foldset-<version>-arm64.dmg' },
    center: { meta: 'Drag to Applications' },
    outs: [
      { tone: 'warn', tag: 'Blocked on first launch?', title: 'Allow it once', lines: ['System Settings → Privacy & Security → Open Anyway.'] },
      { tone: 'ok', tag: 'MIT licensed', title: 'Source on GitHub', lines: ['github.com/', 'Lunomakes/Foldset'] },
    ],
    note: 'The app UI is in Simplified Chinese. Not notarized: download only from the repo’s Releases.',
  },
];
