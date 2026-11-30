# BoardUI 实测：弹窗、菜单与通知

本文件记录 BoardUI Modal、Dropdown 菜单、Notification 与媒体库菜单的源码和实测，以及 Peach 当时据此做的采用与差异。它是人工取证笔记，不登记进 `docs/reference-sources.json`；Modal 的上游原文由该表的 `boardui-modal` 锁定在 `upstream/boardui-modal.json`。现行规则见 [界面组件契约](../dev/UI_COMPONENT_CONTRACTS.md)「动效」与「表单与浮层」。

## Modal

2026-11-25 核对 [Modal 文档](https://www.boardui.com/zh-hans/components/modal) 与锁定注册表 [`upstream/boardui-modal.json`](upstream/boardui-modal.json)，两者给出同一行为：遮罩独立淡入淡出；面板以 300ms 在「不透明、原尺寸、清晰」与「透明、0.85 倍、4px 模糊」之间过渡；减少动态效果时保留淡入淡出。

Peach 共用 `ModalFrame`，使用上游常规参数与语义遮罩色（`--color-scrim`，黑 60%；上游黑 70%），沿用 Portal、键盘瞬时过渡与站内减少动态效果规则。

## Dropdown 菜单开合

2026-09-08 读取公开注册表 `dropdown` 里的 `components/base/dropdown/menu-styles.ts`：`MENU_POPOVER_SURFACE` 写 `transition duration-150 ease-out`，`data-[entering]` 与 `data-[exiting]` 都是 `opacity-0 scale-95 blur-[2px]`；缩放原点按 `data-[placement]`，bottom 用 `origin-top-left`，top 用 `origin-bottom-left`，left／right 用 `origin-right`／`origin-left`。同一份配方由 Select 与 Dropdown 共用。

| 上游 | Peach |
| --- | --- |
| 150ms ease-out，透明度、scale .95、2px 模糊一起进出 | 同值，`web/board.css` 的 `board-menu-in`／`board-menu-out` 两组关键帧 |
| React Aria 在 entering／exiting 期间挂 data 属性 | 遗留菜单进场由 CSS 按 `:not([hidden])` 起；退场加 `leaving`，`dismissMenu` 等动画结束再隐藏 |
| 原点按 placement | `wireAnchoredMenu` 写 `data-placement`（bottom／top／right）；向上开的菜单原点在下沿 |
| 只有 Dropdown 与 Select 两种面板 | 全站下拉共用同一份：锚定菜单、Select、上下文卡、媒体库菜单、搜索建议、通知中心菜单等 |
| `shadow-dropdown` 与 `--color-border-button-default` 的具体值未取得 | 面板边框、投影沿用 Board 层已有写法 |

## Notification 与 Toast

2026-09-08 读取公开注册表 `notification` 里的 `components/base/notification/notification.tsx`：卡片 `p-4 pr-11`、`rounded-2xl`、`border-border-button-default`、`bg-background-primary-default`、`shadow-dropdown`；40px 圆形状态图标；标题 `text-body-medium`，说明 `text-body-regular text-text-secondary`；关闭键 `top-3 right-3`；3px 蓝色倒计时条；退场 `opacity 0 / y 8 / scale .96 / blur 3px`，180ms ease-out；进场只在传了 `introDelay` 时才有；视口栈 `min(400px,100vw-24px)`、间距 12px，位置变化走 spring。

| Peach 控件 | 处理 | 依据 |
| --- | --- | --- |
| Toast（操作回执、撤销） | 栈用 [Sonner](https://sonner.emilkowal.ski/)（`frontend/src/react/toaster.tsx`）：进退场、堆叠、悬停展开、滑动关闭与悬停暂停计时照它；面、线、阴影取 Notification 的量纲，圆角用浮层档，不画状态圆和倒计时条 | 用户指定 Sonner；回执的面与菜单、教程卡是同一种浮层 |
| Toast 的正文与动作 | 单段正文，最多一个「撤销」，用 Sonner 的动作键；撤销结果按同一个 id 写回同一条 | Peach 的回执只有一句话 |
| Toast 的位置 | 右下角；安装后教程卡在屏上时，栈的底边抬到卡上沿之上 | 两块都在右下角，回执不压教程 |
| 成功态颜色 | 勾用主色 | `notification-success-*` 的值未取得 |
| Note（字段、任务面板旁的持久反馈） | 保留，不改成 Notification | Notification 是浮在视口角上、会自动消失的栈；这些反馈要留在发生位置，失败还要带重试入口 |
| Banner（页面级问题与恢复动作） | 保留 | 注册表里没有 Announcement 的对应源码 |

## 媒体库菜单与主题切换

媒体库入口适配公开 `DashboardUserMenu`：265px 面板、16px 圆角、10px 内边距，桌面在右侧 8px、手机在下方展开，150ms ease-out 淡入、缩放 .95 与 2px 模糊。侧向弹出的菜单在上游贴在侧栏右缘外 8px；Peach 侧栏收起时触发钮只有 32px，菜单从侧栏右缘起算，不压到侧栏上。

主题切换参考公开 `theme-toggle.json`：200ms 滑块与 820ms 柔边扩散，缓动 `cubic-bezier(.16,1,.3,1)`，减少动态效果时直接切换。
