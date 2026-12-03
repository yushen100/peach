# 界面组件契约

[English](../../dev/UI_COMPONENT_CONTRACTS.md) · **简体中文**

本文件是界面现行规则的唯一来源：某个需求用哪个组件、哪个 token，各种状态怎么表现。读者是改页面与控件的贡献者和维护者，按当前任务读对应章节即可。为什么这样定、怎样算好见 [设计准则](DESIGN_GUIDELINES.md)；Peach 控件对应 BoardUI 哪个条目、主动差异与证据见 [BoardUI 对照](BOARD_UI.md)；怎么起一份给人看的预览见 [界面验收预览](UI_PREVIEW.md)；智能体的执行流程见 [界面技能](../../../.claude/skills/peach-web-ui/SKILL.md)。术语见 [术语表](GLOSSARY.md)。

## 适用组件体系

React 页面使用 BoardUI 的组件、颜色与尺寸（[ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md)），保留既定蓝色主动作和原始组件约束。遗留 Geist 层的 `--ink`、`--ground`、`--tungsten` 与 DOM class 只约束使用这些词汇的既有控件，不覆盖 BoardUI token。

下表的 Switch、Toggle 与 DOM helper 名称要结合体系理解：BoardUI Switch 是布尔输入，遗留 Switch 是 radio 分段器。修改既有控件时复用其实现，不为满足另一体系的命名重写。涉及数值、媒体比例与取景时，以当前实现及对应测试为准。

## 按用户任务查实现

| 用户任务 | 交互与实现 | 对应检查 |
| --- | --- | --- |
| 从后台提醒找到受影响的下载 | [后台问题](../../../src/peach/background_issues.py)和[任务中心](../../../frontend/src/react/activity/downloads-panel.tsx)使用同一恢复对账条件。刷新时保留当前查询结果。 | [问题汇总](../../../tests/test_background_issues.py)、[下载列表](../../../frontend/test/react/downloads-panel.test.tsx) |
| 从覆盖数字找到作品 | [统计查询](../../../src/peach/web_stats.py)对汇总与明细使用同一条件。[作品明细](../../../frontend/src/react/stats/stats-work-table.tsx)与首页共用封面和署名，跨页保留框选。最近看过的条目可打开对应的馆藏作品或帖子。 | [统计交互](../../../frontend/test/react/stats.test.tsx) |
| 在手机上比对资料 | [复核卡片](../../../frontend/src/react/review/review-card.tsx)将当前值、候选与来源放在同一卡片，窄屏时可在正文内展开。 | [复核交互](../../../frontend/test/react/review.test.tsx) |
| 配置来源或纠正输入 | [来源表单](../../../frontend/src/react/scraping/custom-sources.tsx)在首次配置时说明如何试查。提交时定位首个错误并保留输入。 | [来源配置](../../../frontend/test/react/custom-sources.test.tsx) |
| 判断助手答复的来源 | [帮助接口](../../../src/peach/web_ai_help.py)区分模型生成的答复和随附指南摘录，[帮助面板](../../../frontend/src/react/search/assistant-help.tsx)在答案旁标明来源。 | [助手查询](../../../tests/test_ai_library.py) |
| 用键盘或点击调整顺序 | [偏好排序列表](../../../frontend/src/react/components/ordered-preference-list.tsx)提供移动操作。 | [导航排序](../../../frontend/test/react/navigation-order.test.tsx) |

## 组件选择

| 需求 | 使用 | 不要使用 |
| --- | --- | --- |
| 字段、卡片、分区旁的持久反馈 | Note | Toast、空状态 |
| 页面／系统级问题与恢复动作 | Banner | Note |
| 短暂操作回执 | Toast | 持久 Note |
| 写操作前的确认 | `confirmModal()` | 原生 `confirm()`、Toast |
| 一个主动作加 1–4 个近亲做法 | Split Button（主动作在左，第一项菜单项与它同名同事） | 把变体摊平成并排按钮、把破坏性动作当主动作 |
| 表格列、侧栏导航等的重排 | 拖动：表格列用 `DataTableFrame` 的 `reorderable`，侧栏用 `useSidebarReorder` | 上下移动按钮 |
| 已知总量的进行状态 | 整行宽用 Progress；图标大小的位置（状态行前导、横幅、通知卡图标位）用 ProgressRing | 装饰性蓝条、各写一套圆环 |
| 用户触发动作等待结果 | Spinner | 旋转原操作图标、语义动画 |
| 后台任务仍在推进、没有分母 | 按语义选 loading.dev 动画（`frontend/src/activity-kinds.ts` 一张表），后台任务整体用 `TaskProgress` | Spinner、假百分比、三颗点 |
| 整页或大区块首次等待内容结构 | Skeleton | Spinner、语义动画 |
| 跳到有独立地址的页面 | 带 `href` 的链接，当前页用 `aria-current` | 选中按钮、缺少内容面板的 Tabs |
| 在同一区域切换内容面板 | Tabs 与对应的 `tabpanel` | 把显示方式或筛选条件画成面板导航 |
| 2–3 个互斥视图 | `SegmentedRadioGroup` 或遗留 Switch（radio） | Toggle |
| 布尔开关 | BoardUI Switch 或遗留 Toggle | radio 分段器 |
| 同一动作出现在菜单、行内或批量工具栏 | 多选用顶栏的方框勾，打开详情用信息图标，加入稍后看用带加号的书签。移入回收站、恢复和定位文件分别用垃圾桶、回转箭头和打开的文件夹 | 用播放三角或站外链接标记站内详情 |
| 先选中条目，稍后一起处理 | Checkbox 或报告选中状态的卡片键 | 在多选模式仍把同一键标为打开详情 |
| 搜索后只提交候选值 | Combobox，输入保留焦点并报告当前候选 | 把额外行内操作嵌进选项 |
| 一排普通操作，分别 Tab 到达 | 按钮组。只有共用一个 Tab 停靠点并支持组内方向键时才用 Toolbar | 只给按钮容器加 `role="toolbar"` |
| 无布局高度变化的菜单 | Menu／Listbox，开合按「动效」一节 | Collapse 动画、另写一份菜单动效 |
| 带搜索语义的输入 | Search Input（搜索图标前缀；搜索中原位换 Spinner） | 无图标裸输入 |
| 全屏命令／设置覆盖层 | 有锁定证据的 Dialog motion | 把同一动画套给普通菜单 |
| 展开正文或分组 | Collapse（外置按钮控制用 `CollapseRegion`，原生详情用 `Disclosure`） | 自造 easing |
| 一组输入／候选及其底部动作 | Fieldset | 自造卡片 Footer |
| 固定高度区域中的溢出内容 | Scroller | 页面级滚动或嵌套滚动区 |
| 没有数据或结果 | Empty State（图标、标题、说明同组） | 裸灰字或把说明拆到组件外 |
| 图标含义与补充说明 | Tooltip | 让浮层撑宽页面 |

## 组件与视觉

- React 页面优先扩展现有 BoardUI 组合件；遗留 DOM 页面复用 `frontend/src/ui-kit/`，不为同一语义复制一次性 class 与模板。
- 控件高度只取四档 token，同一行的同类控件同档；与文字同行的图标用 `--icon-inline`；下拉不点开也要看得出在选什么。档位、混排规则与坏例只在 [设计准则](DESIGN_GUIDELINES.md) 第 2、10、11 节写全。
- React 使用 BoardUI 语义 token，遗留样式使用对应 `:root` token；新增 token 须说明现有词汇无法表达的语义。
- 字重只有 400／500／600 三档，标题按既定层级选择 medium 或 semibold；圆角只用 `--badge-radius`／`--control-radius`／`--surface-radius`／`--floating-radius`／`--pill-radius` 加 `50%` 与 `0`，带边框容器里的头尾条用 `calc(… - 1px)` 保持同心。两者的字面值由 `tests/test_web_ui.py` 拒绝，归属判据见 `:root` 注释。
- 遗留 Geist 层单色优先：`--tungsten` 只给焦点环、链接、进度／数据与 Toggle 开态，其它选择器引用它由 `tests/test_web_ui.py` 拒绝。主动作用 `--ink` 底 `--ground` 字，每屏最多一个。标题悬停下划线不变蓝，计数徽章中性灰。证据见 [`vercel-geist-semantics-measured.md`](../../reference-snapshots/vercel-geist-semantics-measured.md)。
- 遗留层选中态只有填充：一律 `--hover` 底 `--ink` 字，不加边框、不加 `inset` 线、不加字重。同一排横向互斥选项的未选中项悬停只提文字色到 `--ink`；没有选中态的按钮与孤立开关悬停照旧抬填充。侧栏导航（`.edge`／`.dnav`）相反：悬停抬填充，当前项握着文字与图标色。
- 遗留层按钮悬停只抬填充：次级到 `color-mix(in srgb,var(--ink) 8%,var(--ground))`，主动作到 `color-mix(in srgb,var(--ink) 88%,var(--ground))`，边框与文字色不动。主动作的悬停规则要自己写上 `color:var(--ground)`，否则同组更宽的通用悬停会落成白字白底。禁用走 `--surface` 底、`--border-15` 边、`--muted` 字，不用 `opacity`；按下不加 `scale`。
- `outline:0`／`outline:none` 只允许出现在同一规则给出替代焦点样式的地方（`box-shadow` 或子元素 outline），或输入框由带 `:focus-within` 的容器接管焦点时。
- 「增加对比度」关闭透明与折射，系统降低透明度偏好也使用实色；折射只作用于导航背景，不扭曲文字。
- 紧凑控件扩大点击区：借用周围留白或自身内边距向外扩，不改变可见尺寸（表格选择框、筛选按钮、弹窗关闭键、目录树箭头、搜索历史删除键等）。
- 按钮的前置图标只在图标指向对象（来源站点、当前选中项、平台）或形态方向（触发器右侧的 `chevron-down`）时出现；文字已经把动词说完的不加。图标键必须给 `aria-label`，名称点出动作和对象，不描述图标形状。判据见 [`vercel-geist-button-icons.md`](../../reference-snapshots/vercel-geist-button-icons.md)。
- 一枚字形只代表一个意思，同一个意思也只有一枚字形：文件类型取 `file-*`，本地取 `hard-drive`，订阅源取 `rss`，往下接一页取 `chevron-down`，原地换一批取 `shuffle`，`refresh-cw` 只归「去问一遍来源有没有更新」；筛不出结果与一次比对没有发现是两个空态，不共用一枚。没有使用者的 symbol 从 `scripts/vendor_web_dependencies.ts` 的名单和雪碧图里一起删，用户点名保留的备用件在名单旁说明用途。
- 界面优先显示读数、当前状态与可执行动作，省略无助于决策的实现细节。费用、估算限制、隐私上传同意与不可逆操作的范围必须保留；单位跟随数字。

## 字阶与间距

字阶是字号、行高、字重一组，取 BoardUI 的 `text-*` 工具类（定义在 `frontend/src/react/boardui/styles/typography.css`），不拼混合档（如 13/20）。

| 用途 | 字阶 |
| --- | --- |
| 正文、表格单元格 | `body-medium`；状态文字 `body-regular` |
| 次要文字、明确选择的紧凑表格档 | `body-2-*`，整档使用 |
| 说明、辅助文字 | `caption-1-*` |
| 管理页同级分区标题、小型浮卡标题、弹窗标题 | `title-2-medium`；加载态与内容态共用同一档 |
| 页面主读数 | `title-1-*` |

- 表格单元格内边距与上游 Table 相同（见 [表格取证](../../reference-snapshots/boardui-table-measured.md)）。表头与「待加入」这类正常状态必须可读，不按禁用文字处理。
- 小型浮卡：正文内边距 20px，分组间距 16px，图文与操作组间距 8px。
- 手机上可编辑的输入用 16px 字号，避免浏览器缩放；输入焦点环占用的外侧空间计入标题行留白。
- 管理页单面板分区的标题放在面板内，不在框外重复；多卡片分组可用框外标题。框内分组标题保留上下留白，框外标题的紧凑间距只用于独立卡片布局。
- 同一行里的输入框和按钮共用 `--control-h`，不各写一个像素数：差值往往来自窄屏防缩放规则只抬了其中一个。

## 头像

- 无图头像的圆盘、首字母与默认人像按同一组件检查。背景用主文字色 10% 混入承载面的中性色，不直接取与行背景相同的 `background-primary-default` 或 `background-tertiary-default`，也不取上游 Avatar 的暗色默认值；前景用 `text-primary`，不套禁用色、三级文字色或整体透明度。
- 24px 头像复用 Avatar `sm` 的字阶，默认人像图形 16px；照片、首字母与缺省图标保持相同外框。
- 正常、悬停与选中行中的无图头像都要检查深浅主题：首字母与头像底色至少 4.5:1，承载身份含义的人像图形至少 3:1，圆盘也要能从承载面辨认（[WCAG 文字对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)、[非文字对比度](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)）。尺寸相同、用了语义 token 或背景有色差都不能代替前景对比度核对；不能把「数据未取得」当作动作禁用而降低前景对比度。
- 复用上游头像组件时同时带入 Peach 的暗色适配，不只复制结构和上游默认值。

## 动效

- 没有直接证据不得新增动效；减少动态效果由全局 `@media (prefers-reduced-motion:reduce)` 统一关闭，不逐处补。
- **菜单开合**：Board 层全站下拉共用一份，150ms ease-out，透明度、scale .95 与 2px 模糊一起进出，缩放原点按展开方向。遗留菜单经 `presentMenu`／`dismissMenu` 开合，`dismissMenu` 等退场动画结束再隐藏，读到动画被关就直接隐藏；不另写一份。遗留 Geist 层不加菜单动画。证据见 [浮层取证](../../reference-snapshots/boardui-overlays-measured.md#dropdown-菜单开合)。
- **弹窗**：共用 `ModalFrame`，遮罩独立淡入淡出，面板按 BoardUI Modal 的常规参数进出；减少动态效果时保留淡入淡出；键盘关闭瞬时完成。
- **折叠**：`CollapseRegion` 与 `Disclosure` 共用 `frontend/src/ui-kit/collapse.ts` 的高度过渡与反向点击保护；箭头用同一元素旋转（`CollapseChevron`）。
- **排序方向**：数据表、关注管理与实体／关注页排序共用 `IconSwap`（遗留层 `iconSwapHtml`）的双图标结构与 `--motion-swap`；键盘操作即时更新。
- **窄屏筛选框**：760px 及以下，首页与资料页的共享筛选框向下滚时随页面离开顶部，向上滚时恢复吸顶；同一方向累计 8px 才切换，用 `--board-motion` 过渡，文档占位不变，减少动态效果时即时切换。页面顶端、键盘焦点、输入与展开菜单期间筛选保持可见；桌面维持吸顶。
- **窄屏搜索框**：从图标的真实矩形弹性形变为搜索框，反向从当前可见矩形接续；不用裁切或透明度代替形变（[取证](../../reference-snapshots/liquid-gooey-search-measured.md)）。
- 统计图、排名条与雷达图直接显示终值，没有入场动画；只有高亮那一段的浓淡走过渡。

## 等待与回执

- 等待按顺序判断：有真实分母就画确定进度（整行宽 `Progress`，图标大小的位置 `ProgressRing`）；没有分母、是用户刚点下的那一下（保存、定位、换页键、搜索框查询）用 Spinner，等待留在触发点；其余后台推进按做的事选 loading.dev 语义动画：排队与等外部 Clock，搜索、检查与探测 Radar，传输 LinearDots（也兼做语义不明的通用后台推进），写入入库 Gather，整理与分析 Blocks。任务类型与后端阶段到动画只查 `frontend/src/activity-kinds.ts`，不在调用处另起判断。
- Progress 必须有真实 `value/max`、可见单位与 `aria-valuemin/max/now`；分隔线放在完整指标（含进度条）之后。已知总量的任务只显示一套进度与处理数量。估算出来的分母在文案里写明「估算」。
- Spinner 只反馈用户直接触发的动作，触发器统一调用 `setActionBusy()`（React 用 `busyProps`）：写入 `aria-busy=true` 与 `aria-disabled=true`、视觉变灰、拦截重复触发，同时保持可聚焦；请求等待期不用原生 `disabled`，它只留给缺输入、无权限等动作确实不可执行的状态。Spinner 与语义动画保留可见状态文字；Skeleton 只保留给辅助技术的状态名。三者都尊重减少动态效果：语义动画与骨架微光停在静帧。
- 后台任务的进度提示全站一套结构 `TaskProgress`：一行说明，加横条或语义动画，失败时同一位置换成 `Note`；独立任务带框，卡片或分区里的任务用所在容器。遗留层不能直接用 React 组件时，只给出要画的内容，由页面用同一组件画。
- 语义动画与小环形的尺寸跟所在那一行的字号走：行内与旁边的图标同为 `--icon-inline`，区块正中的等待大一档，封面格按卡片角标的档并随网格密度变；颜色取强调色。封面网格里只有正在抓的卡片在动，排队的卡片是静止的 Clock。
- 「换一批」描线、资源同步「检查文件」与链接检查键的忙态动画是按钮自带的例外；沉浸页等媒体加载与播放器缓冲共用一枚转圈。
- 用户写操作只在服务端终态成功后调用共享 `actionReceipt()` 发一条过去时 Toast；可由安全逆操作完整恢复的状态提供 8 秒「撤销」，永久删除、凭据、保存到数据库等不伪造撤销。仅打开面板、菜单或 Dialog 不算操作完成，不发 Toast；失败除短 Toast 外仍在原位置保留原因与重试入口。
- 同一次页面进入只呈现一段等待态；深链启动与页面取数复用同一个 Skeleton，不从 Spinner 再切换成其他等待态。
- 页面顶边的换页进度条（`frontend/src/navigation-progress.ts`）属于壳，不算页面的等待态：壳在取某一页首屏、或屏上组件在等第一份数据时亮，200ms 内画完不出现，出现后至少停 400ms。它是不定进度，不报百分比，也不替代 Skeleton。
- Skeleton 只覆盖真正等待的内容区；静态标题、导航与能同步得到的筛选控件立即显示。骨架复用最终容器的类名、宽度、列数与对齐方式：卡片网格横向铺满，居中面板仍居中，不用一列通用占位替代不同页面结构；筛选骨架复用就绪控件的尺寸、间距、图标与当前选项。
- 骨架里的占位不接指针、没有悬停反馈（`web/css/09-skeleton.css` 一处关掉），显示门槛同时约束容器、后代与伪元素；要等数据才能执行的键用原生 `disabled` 加 `data-skeleton-action`，呈全站共用的禁用面（`--surface` 底、`--border-15` 环、`--muted` 字、not-allowed），不用 opacity，也不伪装成可点的最终档。
- 分页末尾、空页与「没有更多内容」是中性终止状态，用可关闭 Note；只有需要恢复或处理的故障才进入红色 error Note。
- 上一次跑完的结果不常态显示：进页面就铺开会被读成现在的状态；只有仍在进行的任务才自动接管页面。

## 表单与浮层

- 遗留 Switch 分段器共享 radio `name`、初始一个 `checked` 并支持键盘；布尔状态使用对应体系的布尔控件，BoardUI Switch 不采用 radio 契约。
- 下拉的用途按 [设计准则](DESIGN_GUIDELINES.md) 第 10 节标明；用前缀或上方标签时，无障碍名称由 `aria-label` 承担。
- 菜单每项包含与入口相同的图标和文字，菜单内部滚动、`overscroll-behavior:contain`，不把浏览器页面撑出滚动条。遗留锚定菜单一律走 `wireAnchoredMenu`：高度压到触发钮那一侧真正剩下的空间（上沿是 `--topH` 顶栏下缘），装不下就在菜单内滚，不横跨触发钮；页面滚动关掉菜单，菜单自身的滚动不关。
- 只读查询（搜索、筛选）不配提交按钮：回车即执行，忙态落在表单自己身上（`form[aria-busy]` 加前缀原位换 Spinner）。有副作用的提交必须有按钮，回车同样能提交。表单里还有别的字段时浏览器不做隐式提交，回车要自己接管 `requestSubmit()` 并跳过 `isComposing`。判据见 [`vercel-forms-submit-affordance.md`](../../reference-snapshots/vercel-forms-submit-affordance.md)。
- 数值偏好共用 `NumberSetting`。超出范围时在输入框下方显示错误并阻止保存。单位与输入框通过无障碍说明关联。可选设置重新启用时恢复上次合法值，异步加载后也沿用读取结果。
- 字段错误替换框下的提示，包在 `role="alert"` 里由 `aria-describedby` 挂在框上，页面上只有一份，框体随 `aria-invalid` 转 danger 色；整表一句与提交失败用 `ErrorText`。
- 确认弹层一律走 `confirmModal()`：原生 `<dialog>` 承载，标题是陈述句，正文先说后果并点名涉及的两个值，主按钮是与标题同一动词的「动词+名词」，取消键写「取消」，成功 Toast 与主按钮的动词一一对应。写入交给 `onConfirm`，忙态落在主按钮上，失败时弹层不关、原因留在正文下方等重试。危险确认初始聚焦取消键。判据见 [`vercel-geist-modal-measured.md`](../../reference-snapshots/vercel-geist-modal-measured.md)。
- 单个文件移入回收站用普通单击，成功后提供撤销。批量移入回收站在范围确认弹窗中长按执行。永久删除、整份资料、完整来源及大范围清理的执行键用共用长按控件（`confirmModal` 的 `holdToConfirm`，底层 `attachHoldToConfirm`）：按住时红色填充显示两秒进度，提前松开 200ms 复位，按满两秒才提交；键盘支持按住 Enter 或空格两秒。同一档案的三个删除范围用 `choices`，每项展示后果与长按执行键，取消键在右侧；未提交时点击遮罩或按 Escape 关闭，同时取消长按。取消想要、移除列表成员、单条搜索历史、作品标签、别名、已选项、保存的筛选与未保存的设置行用普通单击。参考见 [长按删除取证](../../reference-snapshots/emil-hold-to-delete.md)。
- 弹窗共用标题栏、正文与操作栏。标题用 `title-2-medium`；普通弹窗右上用 32px 圆角方形关闭键，设置与同布局的收藏窗口用 BoardUI Settings Modal 的圆形关闭键（`SettingsDialogClose`）。正文单独滚动；内容滚进标题下方时投影，只有固定操作栏遮住尚未滚完的正文时才显示底部阴影，回到对应边缘时阴影立即收起。长表单用间距和语义分组组织内容，分隔线用于表格和列表内部。
- 同一浮卡内的设置、批量选择属于子页：标题左侧返回，恢复进入前的主界面状态与焦点；关闭整个浮卡的 `×` 只留在主界面。返回设置不保存草稿，返回批量选择停止后续提交，已提交的任务继续处理；原生 Escape 与返回同义。
- 全站 `title` 提示由 `frontend/src/board-tooltip.ts` 共用：完整可见的文字不复述，截断原文、图标名称与补充说明可查看；指针可以从触发器移入提示；弹窗里的提示留在对应 dialog 内。
- 目录筛选条里的选项筛选复用 `FilterDropdown`，表格列筛选用 `TableColumnFilter`，两者的列表共用 `FilterMenuScroll`，内容内边距留在滚动区内。上排从左到右放视图或状态切换与快捷标签；下排默认把下拉筛选放到排序前，统一字阶，竖线放在图标工具与文字控件之间。艺人和厂牌选项复用列筛选的头像与标识。支持筛选的排序项在同一菜单显示筛选条件和升降序。
- 筛选浮层里的文字操作（全选、重复文件批量规则、清除筛选、标签管理）共用 `FilterActionButton`（BoardUI `Button` 小号档）；选中态用主动作表面，危险操作用 danger 变体。
- Fieldset 的正文统一 20px 内边距；标题条与底部操作条同为 `--fieldset-bar-h`、竖直居中、左 20px 右 16px。标题放在框体里，不用原生 `<legend>`：它会在上边框开缺口，同组卡片内容高度不同时缺口也跟着不齐。同组卡片必须同高，变化内容只放一个纵向 Scroller。

## 设置与管理页

- 设置页的保存键统一叫「保存配置」，用 BoardUI `Button` 的 `primary`，回执为「已保存配置」。草稿移除和打开确认框的入口用 `secondary`；永久删除、覆盖数据等高风险动作只在最终确认用 `danger`。
- 设置标题与控件在桌面同排，宽度不足时换行。单位紧邻对应的数值框。关闭搜索记录后不读取或记入搜索记录，关闭相关推荐后不请求该模块。
- 设置分组坐在灰卡上；卡里再分块（如媒体目录）用白底加分隔线色描边，不与外层卡同色。设置行保留左侧 12px 内缩、右侧通栏的分隔线，相邻行组由共享样式补齐边界，底部操作栏用通栏线。边框保持占位，状态切换不改变行高。
- 导航按用途定位：页面分区在正文上方；配置、复核与设置弹窗的分类目录在桌面左侧，窄屏移到正文上方；图表维度与显示方式用内容附近的分段控件。目录选中态用填充，未选中项悬停只提亮文字。
- 管理页头依次是一级导航、面包屑、页面标题，页内分类放在标题之后；面包屑保留上级链接与当前页语义。
- 管理导航、关注管理、复核分类、配置分区、JAV 与索引页、搜索补全类别共用 `PillTabList` 的选中层，保留各自的路由、tab 语义与方向键；减少动态效果时关闭选中层过渡。
- 侧栏底部按明暗、配色、设置排列，展开时横排、收起时竖排，视觉顺序与键盘焦点顺序一致。
- 工具栏分组：标题与计数同组；列设置、排序与业务动作各自成组，按可用宽度整组换行；列设置的两枚按钮、排序框与方向键各自保持成组。分页范围与分页操作分组排列，页码可在中间折行，上一页与下一页保持同行。作品列表与关注卡片复用同一分组原则，全选与收起保持成组。
- 批量操作浮窗（`SelectionDock`）出现时，页面滚动区按浮窗高度、底部间距与控件间隔预留空间，底部分页与下拉仍可滚到可点击的位置；关闭浮窗后释放预留空间。
- 首次设置、登录与错误页的控件全部是 BoardUI 组件，外框是 `frontend/src/react/pages/auth-card.tsx`。卡里的输入框与分段轨道用 tertiary，文件夹行与次级按钮用 primary；路径行的输入框与图标按钮同高；忙态与防重复走 `busyProps`。一级分组之间是留白加一条 `separator-border`，第一组紧跟卡头不画线；一级分组标题用 `body-semibold`，字段标签用 BoardUI `Label`，说明用 `body-2-regular` 次级文字色。

## 数据表

- 普通表格的表头与正文单元格使用 `text-body-medium`，上下内边距 10px，左右 12px。表头上下和相邻正文行之间各画 1px 分隔线。馆藏作品行的封面为 68 × 38px，行高随署名等内容增长。加载骨架沿用相同单元格尺寸。
- 需要全集排序、分页、跨页选择与批量操作的数据表复用 TanStack Table、BoardUI Table、`DataTableFrame` 与 `SelectionDock`；少量静态关系沿用简单表格，不强加分页与选择。
- 所有数据表共用 `TableColumnControls` 与 `useTablePreferences`：显示列、恢复默认显示、重置列宽，以及鼠标与键盘调整列宽（聚焦分隔线按 Enter 进入调整，左右方向键改宽度，Enter 或 Tab 结束）。各表单独保存偏好；身份列与勾选列保留，其余列可隐藏，隐藏列仍可排序。
- 主要名称列默认承接剩余宽度；表头与行分隔线铺满外框，右侧余量由独立空白列承接，不参与偏好保存。重置列宽恢复自适应。名称、路径、地址与结果正文按单元格可用宽度折行或省略；路径与地址随列宽重算中间省略，完整原文保留在提示与无障碍名称中。
- 桌面与手机都在表格内横向滚动，不扩大页面宽度；鼠标按住非控件区域可左右拖动表格，滚轮维持浏览器行为，拖动不触发行选择。
- 表头「全选」只统计对应范围内仍存在且可选的行：关注来源与 JAV 订阅源选当前页，别名与通用管理表选筛选后的全集。同一页的多张表互斥选择，只保留一份批量栏。表格链接只占文字或图标本身的范围，管理表的空白处用于选择行。
- 馆藏表格只在手动开启多选后显示勾选框，底部「取消」清空选择并退出多选。评分单元格与详情共用 `RatingStars`：点击星星保存，再点当前星级取消；保存失败时在原单元格显示原因与重试，成功回执提供撤销。
- 分页栏用 `DataTableFooter`，提供每页条数选择，默认 20 条，每个列表记住自己的条数；改条数、排序或版式回到第一页，筛选后的总数决定页数。
- 选中行铺一层蓝色薄底，不描蓝线。

## 空状态

- 页面没有数据时告诉用户下一步去哪，不只写一句「暂无」。React 用 `EmptyState`，遗留层用 `emptyStateHtml`；标题、说明与操作同处组件内，操作位于说明下方、居中排列，窄屏可换行。全页空态与上方工具条统一留 16px，外面不另套空卡片。
- 关注列表与关注更新的空状态提供「添加关注」主按钮；馆藏、标签和实体索引中的关注入口直达 `/subscriptions?tab=add`。馆藏已有「添加内容」主按钮时，关注入口为次按钮。
- 统计空状态提供对应入口：内容标签和标签来源前往数据管理补全资料，观看记录前往馆藏，存储来源前往配置添加媒体目录；统计分区操作用次按钮。
- 筛选无结果保留现有筛选恢复入口。任务记录、高清目标、无重复文件、无复核候选、垃圾文件与回收站为空属于正常状态，不要求用户启动任务或制造内容。来源搜索、详情推荐与图表中的局部空结果保留说明。

## 媒体与页面状态

- 播放器控制条的窄屏折叠按播放器自身宽度判定（`ResizeObserver` 观察 `player.el()`），不用媒体查询：同一视口下影院模式与普通视图的播放器宽度差一大截。门槛与提示外观见 [`youtube-player-controls-user-screenshot.md`](../../reference-snapshots/youtube-player-controls-user-screenshot.md)。
- 任何先请求再重绘整页的入口都必须绑定导航代际；只比较 `location.pathname` 防不住「离开后快速返回同一路径」的旧响应。
