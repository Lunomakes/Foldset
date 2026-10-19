# Foldset 发布短片

33 秒、1920×1080、30 fps 的 Foldset 发布短片。画面用 [Remotion](https://www.remotion.dev)（React → 帧）按 `Sources/` 中的 SwiftUI 界面重建，配乐和音效由 `scripts/soundtrack.py` 用振荡器与噪声合成，不使用素材库。

风格、动态模糊管线与部分合成器代码参考并改编自 [Leonxlnx/claude-launchvideo](https://github.com/Leonxlnx/claude-launchvideo)（MIT）。

## 分镜

| 时间 | 段落 | 内容 |
| --- | --- | --- |
| 0:00 | 又一堆文件夹 | 绿点在空桌面上走秒，“未命名文件夹”“最终版 2”越落越快，“又一堆文件夹。”砸下，全部收回绿点。 |
| 0:06 | 标志 | 绿点铺开石墨底色，Foldset 图标弹出，绿点落进图标的状态灯；字标滑出，“为创作，整理好开场。” |
| 0:10 | App | 图标飞进侧栏，窗口展开；选中“剪辑项目”，流程卡逐行显示“将创建”；新增“调色”，点“创建文件夹”。 |
| 0:14 | 创建 | 绿色收回成点，六个文件夹按八分音符落进 Finder；“已创建 6 个文件夹，跳过 0 个已有文件夹。” |
| 0:18 | 功能 | 编号规则 · 已有的不覆盖 · Finder 右键 · DaVinci Resolve 扩展，每个一小节。 |
| 0:26 | 结尾 | 各类项目模板铺开后退场，“为创作，整理好开场”，绿点落成句号；标志与 `github.com/Lunomakes/Foldset`。 |

## 渲染

需要 Node.js、ffmpeg，以及装有 `numpy scipy soundfile pyloudnorm` 的 Python 虚拟环境 `.venv`。

```bash
npm install
python3 -m venv .venv && .venv/bin/pip install numpy scipy soundfile pyloudnorm
npm run studio          # 预览
zsh scripts/render.sh   # 成片：cues → 配乐 → 清晰帧 → 动态模糊子帧 → 累积 → 混流
```

成片输出到 `out/Foldset-launch-1080p30.mp4`（H.264 + AAC 320 kb/s，响度 −14 LUFS）。

## 结构

```
src/timeline.ts        时间基准：30 fps、120 BPM，1 拍 = 15 帧
src/app/               重建的 Foldset 窗口与图标
src/acts/              六个段落
src/lib/               缓动、弹簧、镜头（用 CSS zoom 缩放，3D 下文字保持清晰）
scripts/export-cues.ts 把画面时间点导出给配乐
scripts/soundtrack.py  合成配乐与音效
scripts/measure.py     判断每帧是否需要动态模糊采样
scripts/accumulate.py  浮点累积子帧，只量化一次
```
