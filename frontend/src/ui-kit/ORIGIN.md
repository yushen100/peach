# loading.dev 移植

本目录的 `activity-motion.ts` 与 `activity-motion.css` 移植自 [loading.dev](https://github.com/jakubkrehel/loading)（npm 包 `loading-dev` 0.3.6，revision `755235bf7eea3dfb05ec4c3661088e3521ee2d75`），画出五种语义等待动画：Clock、Radar、LinearDots、Gather、Blocks。许可证为 MIT，原文见 `web/vendor/loading-dev-LICENSE.txt`。用户脚本 peach-jav 用的是同一 revision、同一次移植。本目录其余文件与 loading.dev 无关。

不引入 npm 包：上游是运行时注入 `<style>` 的 React 组件，Peach 的遗留层与 React 要共用一份画法。React 的 `ActivityMotion`、`ActivityStatus`、`TaskProgress` 插入同一份 HTML。任务类型、后端阶段与动画的对照只在 `../activity-kinds.ts` 一张表里。

## 上游文件

SHA-256 按 GitHub 原始字节（LF）计算。上游原文锁在 `docs/reference-sources.json` 的 `loading-dev-*` 条目，快照在 `docs/reference-snapshots/upstream/`。

| 上游文件 | revision | SHA-256 |
| --- | --- | --- |
| `src/clock.tsx` | `755235bf` | `426a6472a3613de5c0090702abb14f95fe657c4d944ea5afb51db6a614fdcc10` |
| `src/radar.tsx` | `755235bf` | `850e66cc27b027cd01780d5bac441bc9b11da2e35f60dbef012db5f1af877bb4` |
| `src/linear-dots.tsx` | `755235bf` | `e5ec4ad0e5546000dbad7760f01db5a6f759d3510659540ec541a53e70471bbe` |
| `src/gather.tsx` | `755235bf` | `0e7aa35fcce361b44553a5610b79825500f597e3efd2e125064e7361c5f9e87c` |
| `src/blocks.tsx` | `755235bf` | `af0ab5d80e93071ed7ec6a5843f1aa7da61843d93c03293c2a26f26fde18fb07` |
| `src/motion.ts` | `755235bf` | `8d0179ea3f0a651cb1604f71ddc19b3146735edfae9e7f663e7a3920a4ef2e44` |
| `src/motion.ts`（参考快照） | `cf32eafc` | `eb385b6b7706711884e882ea9c04ca09329a6048b08c9ed4b87854f5173404c7` |
| `LICENSE.md` | `755235bf` | `ed1dfe988fc40511b4845ccd9050a143a2002fee3bedc8064c47fa342b5d8d4f` |

`src/motion.ts` 有两行：移植时取的是 `755235bf` 那一版；`docs/reference-sources.json` 的 `loading-dev-motion` 条目之后跟到了上游 `cf32eafc`，快照与哈希按那一版锁定。升级移植时以参考快照为准，重算本表。

用户脚本仓库 `assets/loading-dev-source.json` 记的是 CRLF 签出后的摘要，同一份文件换行不同，两边的值对不上不代表内容不同。

## 与上游的差异

保留 SVG 路径、形状、周期、关键帧与错相公式。改动如下：

| 上游 | Peach | 原因 |
| --- | --- | --- |
| React 组件 | `activityMotionHtml`、`activityStatusHtml` 输出 HTML 字符串，React 用 `dangerouslySetInnerHTML` 插同一份 | 遗留层与 React 共用一份画法 |
| 内联 `--ld-step` 算错相 | `activity-motion.css` 用 `:nth-child()` 写死展开后的 `animation-delay`；Gather 四块的拉拢方向也写在 CSS 里 | 不写内联样式 |
| `--ld-size` 固定 20px | 按 `data-size` 跟字号走：行内取 `--icon-inline`，区块加倍，封面格按状态字与网格密度取档 | 与同一行的图标等宽 |
| 上游配色 | 取 `--color-accent-500` | 全站强调色 |
| 减少动效时 LinearDots 透明度 .75、Blocks 缩到 .8 | 全局减少动效规则停在静帧；`data-still` 给排队中的卡片同一副静帧；Clock 的静帧换成表盘加指针 | 扇形停下来像饼图，看不出在排队 |

有真实分母的进度不用这些动画：整行进度用 `Progress`，图标大小的进度用 `ProgressRing`，用户刚点下的动作用按钮或输入框里的 Spinner。
