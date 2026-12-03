# BoardUI 对照

[English](../../dev/BOARD_UI.md) · **简体中文**

这份文档登记 Peach 界面控件与 [BoardUI](https://www.boardui.com/) 条目的对应关系：每个控件照哪份上游、是原样复制还是改了样式或自写、主动偏离了什么、为什么，证据在哪个取证文件。读者是改界面的贡献者与维护者；代码注释写「登记在 BOARD_UI」的，从这里的对照表找到证据。

四份界面文档的分工：

| 文档 | 回答的问题 |
| --- | --- |
| [设计准则](DESIGN_GUIDELINES.md) | 为什么这样做、怎样算好 |
| [界面组件契约](UI_COMPONENT_CONTRACTS.md) | 用哪个组件、哪个 token、什么状态怎么表现（现行规则的唯一来源） |
| 本文件 | Peach 控件对应 BoardUI 哪个条目，主动差异与理由 |
| [界面验收预览](UI_PREVIEW.md) | 怎么起一份给人看的界面预览 |

这里不写组件选择规则，也不写实测像素与上游哈希：前者在组件契约，后者在 `docs/reference-snapshots/` 的取证文件。术语（主动差异、未取得、遗留层等）见 [术语表](GLOSSARY.md)。

## 采用原则

- **逐字复制，不改副本。** BoardUI 的公开实现建在 React Aria 上，按 [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md) 把注册表条目的源码逐字复制进 `frontend/src/react/boardui/`，由 `UPSTREAM.sha256` 逐文件核对。需要不同的组合或外观时，在 Peach 自己的目录组合，差异写进 `frontend/src/react/boardui/ORIGIN.md`。
- **遗留页走视觉层。** 没有改成 React 的页面由 `frontend/src/ui-kit/` 的共享 HTML 控件与原生键盘行为承担适配。`web/board.css` 是盖在 `web/css/` 上的视觉层，随页面一起加载，没有开关：尺寸、颜色和布局的底稿在 `web/css/`，`board.css` 只做覆盖，选择器权重必须压得过底稿，改样式时两份一起读。
- **采用视觉与组件语义，不搬框架。** Peach 保留 Vite、FastAPI 与现有媒体行为；视频播放器、照片灯箱、沉浸队列这类没有 Board 等价物的交互保持专用实现，只统一外围卡片与控件。
- **Pro 只作外观参考。** Pro 模板与图表只参考公开外观与信息层级，不取用收费源码；自有图表不宣称来自 Pro，也不承诺 Pro 更新权益。
- **证据不足写「未取得」。** 拿不到的上游行为、取值或源码写「未取得」，不用猜测顶替；取证分级见 [`peach-reference-evidence`](../../../.claude/skills/peach-reference-evidence/SKILL.md)。

## 许可

- BoardUI 免费源码按官网声明的 MIT 条款使用，许可原文在 `web/vendor/boardui-LICENSE.txt`，复制范围与条目哈希见 `frontend/src/react/boardui/ORIGIN.md`。
- Remix Icon 按包内的 Remix Icon License 登记（`web/vendor/remixicon-LICENSE.txt`、`web/vendor/remixicon-ORIGIN.md`）；官网所写的 Apache 2.0 不代替实际包许可证。
- 全部第三方组件与许可的总表见仓库根 [`THIRD_PARTY_NOTICES.zh-CN.md`](../../../THIRD_PARTY_NOTICES.zh-CN.md)。

## 控件对照表

采用方式：**原样**＝逐字复制的 BoardUI 条目直接使用；**改样式**＝复用上游结构或参数，外观或行为按 Peach 调整；**自写**＝上游没有对应源码，参照公开外观自行实现。证据列链接的文件都在 `docs/reference-snapshots/`。

| Peach 控件 | BoardUI 条目 | 采用方式 | 主动差异与理由 | 证据 |
| --- | --- | --- | --- | --- |
| `Button`；遗留层 `.primary` | Button | 原样（React）；改样式（遗留层） | 左右内边距加宽：中文字比拉丁字宽，四边等距时两侧字贴边；按下不跟上游的缩放，换渐变已经读得出按下 | [Button 实测](../../reference-snapshots/boardui-pro-access-card-measured.md) |
| `IconButton`；筛选浮层 `FilterIconButton` | Icon Button | 原样；筛选浮层用包装件 | 纯图标键清除默认内边距；收藏入口、换一批与资料更新共用同一包装件 | [注册表记录](../../reference-snapshots/boardui-registry-measured.md) |
| `LinkButton`、`ButtonLink` | Link Button | 原样 | 外链保持外链字形与蓝字；带字按钮的字形改取 `--icon-inline`，随字号缩放 | [注册表记录](../../reference-snapshots/boardui-registry-measured.md) |
| BoardUI `Input`、`HintText` | Input | 原样 | 用 `errorMessage` 将校验错误关联到输入框 | [`upstream/boardui-input.json`](../../reference-snapshots/upstream/boardui-input.json) |
| 带单位数值设置（`NumberSetting`） | Number Field、Switch | 原样组件加 Peach 校验 | 单位跟在数字框后，范围错误显示在下方。可选设置关闭时隐藏数字框，再打开时恢复上次合法值 | [数值设置](../../../frontend/src/react/settings-panel/number-setting.tsx) |
| BoardUI `Switch`；遗留 Toggle | Switch | 原样；改样式（遗留层） | 保留 checkbox 与 switch 语义 | [注册表记录](../../reference-snapshots/boardui-registry-measured.md) |
| `SegmentedRadioGroup`；遗留 Switch（radio 分段） | Segmented Control | 改样式 | 暗色滑块比轨道亮一档：Peach 暗色页面更深，上游取值会与轨道同色；与排序键同行时取紧凑档 | [页面对照](../../reference-snapshots/boardui-pages-measured.md)、[设置与页签](../../reference-snapshots/boardui-settings-tabs.md) |
| `Select`（`frontend/src/react/components/select.tsx`） | Select | 原样外加前缀 | 收一个文字 `prefix`，工具栏里的下拉不点开也看得出在选什么；面板最小宽度跟随触发框 | `frontend/src/react/boardui/ORIGIN.md` |
| BoardUI `Checkbox`；遗留 `.ui-pcheck` | Checkbox | 原样；改样式（遗留层） | 暗色未选边线抬一档，否则暗色下看不出框；遗留层用雪碧图模拟描线动画 | [表格与勾选框](../../reference-snapshots/boardui-table-measured.md#checkbox-与-checkbox-card) |
| `CheckboxCard`（关注来源行） | Checkbox Card | 原样 | 勾选框在左，行右侧留给动作键；选中行描焦点环色边 | [表格与勾选框](../../reference-snapshots/boardui-table-measured.md#checkbox-与-checkbox-card) |
| `RadioCard`、`Radio`（复核候选） | Radio Card、Radio | 原样 | 依据展开用单选卡之外的折叠正文，不会选中来源 | [复核卡片](../../reference-snapshots/boardui-review-cards.md) |
| `BoardTabs`、`PillTabList`（管理导航、页面分区、复核分类、配置分区、搜索补全类别） | Tabs（PillTab） | 改样式 | 灰色选中面用 Peach 中性色；React Aria 集合通过 Portal 挂装饰层；保留 Peach 的路由、tab 语义与方向键 | [设置与页签](../../reference-snapshots/boardui-settings-tabs.md) |
| 遗留下划线页签（`wireBoardTabs`、`wireBoardSegments`） | Tabs、Segmented Control | 改样式 | 按上游字号、间距与计数徽标重排 | [页面对照](../../reference-snapshots/boardui-pages-measured.md) |
| 设置弹层、收藏窗口（`settings-rows.tsx`、`SettingsDialogClose`） | Settings Modal | 原样（设置行）；改样式（外壳） | 导航用玻璃材质；收藏窗口复用设置弹层布局，不引入页面 Tabs 与树形层级 | [设置与页签](../../reference-snapshots/boardui-settings-tabs.md)、[页面对照](../../reference-snapshots/boardui-pages-measured.md#收藏窗口2026-10-14) |
| `ModalFrame` | Modal | 改样式 | 遮罩用 Peach 语义色 `--color-scrim`；保留 Portal 与键盘瞬时关闭 | [浮层取证](../../reference-snapshots/boardui-overlays-measured.md#modal) |
| 菜单面板（锚定菜单、Select、上下文卡、媒体库菜单、搜索建议、通知中心菜单） | Dropdown（`menu-styles.ts`） | 原样参数 | 全站下拉共用同一份开合动效；面板边框与投影沿用 Board 层写法（上游值未取得） | [浮层取证](../../reference-snapshots/boardui-overlays-measured.md#dropdown-菜单开合) |
| Toast（`frontend/src/react/toaster.tsx`） | Notification 的面加 Sonner 的栈 | 自写 | 不画状态圆与倒计时条；单段正文、最多一个撤销；成功态用主色（上游 token 未取得） | [浮层取证](../../reference-snapshots/boardui-overlays-measured.md#notification-与-toast) |
| `BoardNotificationCenter` | Notification Center | 改样式 | 接入 Peach 的通知分类、本地化、导航与右侧重试 | [`upstream/boardui-notification-center.json`](../../reference-snapshots/upstream/boardui-notification-center.json) |
| `Note`、Banner | 无（Announcement 未取得） | 自写 | 持久反馈留在发生位置，失败带重试入口，不改成会自动消失的通知 | [浮层取证](../../reference-snapshots/boardui-overlays-measured.md#notification-与-toast) |
| 全站提示（`frontend/src/board-tooltip.ts`） | Tooltip | 改样式 | 用原生 Popover 定位；保留含义与键盘焦点可见性 | [注册表记录](../../reference-snapshots/boardui-registry-measured.md) |
| `DataTableFrame`、`DataTable`（TanStack Table 驱动） | Table；Data Table 只读不抄 | 原样（Table）加自组合 | 选中行铺蓝色薄底；不采用紧凑档分段器；行不可聚焦，焦点落在格内控件 | [表格与勾选框](../../reference-snapshots/boardui-table-measured.md) |
| 索引搜索、标签候选 | Search Field、ComboBox | 原样 | 索引搜索按输入过滤，标签从候选列表选取 | [上游条目](../../../frontend/src/react/boardui/ORIGIN.md) |
| 作品行菜单 | Context Menu | 原样加 Peach 行操作 | 右键和长按均可打开菜单，多选与打开详情沿用各页面动作 | [上游条目](../../../frontend/src/react/boardui/ORIGIN.md) |
| 上传与容量读数 | File Upload、Progress、Meter | Peach 拖放组件与上游读数组合 | 各入口校验允许的文件类型和数量。上传进度按请求体字节计算，文件传完后等待服务器确认 | [上游条目](../../../frontend/src/react/boardui/ORIGIN.md) |
| `Pagination`、`DataTableFooter` | Pagination | 原样加本地化 | `TemplateCopyProvider` 提供页码的读屏名称；上一页和下一页也使用当前语言 | [表格与勾选框](../../reference-snapshots/boardui-table-measured.md#pagination) |
| `Chip`；筛选条上的标签 | Chip、Badge | 原样（Chip）；自写（标签） | 已生效的筛选以详情面板标签为基底，带移除键：每一颗都要能就地撤掉，跨页面认得出是同一个词 | [页面对照](../../reference-snapshots/boardui-pages-measured.md) |
| BoardUI `Avatar`；身份头像 | Avatar | 原样加暗色例外 | 无图头像底色不用上游暗色默认值，它与卡面同色 | [页面对照](../../reference-snapshots/boardui-pages-measured.md) |
| 侧栏与切换器 | Sidebar | 改样式 | 数据库标识放进圆盘，悬停与展开态同一圈线；移动端使用遮罩 | [页面对照](../../reference-snapshots/boardui-pages-measured.md#排名列表批量条与侧栏切换器2026-09-08) |
| `StatCard`、`PlainStat`、`SnapshotStat` | Stat Cards | 原样（静态读数）加 Peach 组合 | 口味汇总和资源同步使用页脚说明来源或范围。带操作的指标卡保留入口，没有历史对比时隐藏涨跌 | [页面对照](../../reference-snapshots/boardui-pages-measured.md#首页两排复核分页与数据管理页2026-09-09) |
| `ExpandableRanking` 与排行条 | Bar List（Pro 未取得） | 自写 | 保留底部渐隐与展开高度过渡；直接显示终值，没有入场动画 | [页面对照](../../reference-snapshots/boardui-pages-measured.md) |
| 统计与口味图表（径向、雷达、热力、流向） | Radial、Radar、Heatmap、Sankey（Pro 未取得） | 自写 | 依据公开文档实现，至少三个有效维度才绘制雷达；实现与依赖见 ORIGIN | [注册表记录](../../reference-snapshots/boardui-registry-measured.md#charts-公开行为) |
| 目录树与面包屑 | Tree View、Breadcrumb、Direction | 原样 | 面包屑按钮走 Peach 导航；不引入 Next.js | [页面对照](../../reference-snapshots/boardui-pages-measured.md#目录浏览2026-10-17) |
| 首次设置、登录、错误页外框（`frontend/src/react/pages/auth-card.tsx`） | Auth Card | 自写（参照公开外观） | 登录卡最宽 400px，首次设置表单最宽 560px。卡面在亮色用 `background-primary-default`、暗色用 `background-secondary-default`，保留路径选择、访问模式和密码表单 | [页面对照](../../reference-snapshots/boardui-pages-measured.md#首次设置页2026-09-10) |
| 扫描与采集键（`ProcessingActions`） | Split Button 外观、`menu-styles.ts` | 自写 | 触发键是 `iconOnly` 的 `Button`，面板用 React Aria `Popover`；`DropdownTrigger` 套不进 `Button` 的档位 | `frontend/src/react/boardui/ORIGIN.md` |
| 常驻处理任务、三档处理强度 | Agent Progress、Composer Panel Effort（公开演示） | 自写 | 进度由服务端真实阶段推进，不把计时当作完成 | [扫描任务控件](../../reference-snapshots/processing-task-controls.md) |
| 安装后教程卡 | NotificationViewport、Announcement；RareUI Task List | 自写 | 任务按实际状态自动打勾，不可手动勾选 | [安装后教程](../../reference-snapshots/rareui-boardui-post-setup-tutorial.md) |
| AI 助手对话与输入区 | Multi-agent Chat、Composer Attachments；参考 Chat Starter、Questionnaire、Web Search、Agent Progress、Task List 的公开页面 | 自写 | 推荐回复来自当轮模型响应，数字键只在推荐回复区域内生效；查询轨迹按实际请求状态变化 | [Multi-agent Chat](../../reference-snapshots/boardui-multi-agent-chat.md)、[对话附件](../../reference-snapshots/boardui-composer-attachments.md) |
| 窄屏搜索框形变 | 无（参照 liquid-gooey） | 自写 | 轮廓弹性形变，不用裁切或透明度代替 | [搜索形变](../../reference-snapshots/liquid-gooey-search-measured.md) |
| 视频播放器、照片灯箱、沉浸队列 | 无直接替代 | 自写 | 保留专用交互，只统一外围卡片与控件 | — |

## 上游没有、Peach 自写的控件

下列控件在 BoardUI 注册表里没有对应源码，由 Peach 在 `frontend/src/react/components/` 等目录自写；每一项的实现位置与原因见 `frontend/src/react/boardui/ORIGIN.md`「没有逐字复制的部分」。

- 反馈与等待：`Note`、`TaskProgress`、语义等待动画、`EmptyState`、Toast 栈和骨架。确定进度使用 BoardUI 的横条或圆环。
- 结构与折叠：`Fieldset`、设置分区、`CollapseRegion`、覆盖式滚动条。`Disclosure` 在普通说明中使用 `AccordionItem`，可定位设置和行式折叠使用原生 `details`。
- 选择与操作：`SelectionDock`、图标选择弹层、二选一切换、`ProcessingActions`、三档处理强度。
- 数据展示：读数兼页签、排行、径向图、雷达图与排行条、热力图、流向图。
- 媒体：视频播放器、照片灯箱、沉浸队列、媒体轮播。

## 怎么更新

1. 对齐或升级某个上游条目前，按 [`peach-reference-evidence`](../../../.claude/skills/peach-reference-evidence/SKILL.md) 取证：先取实时行为与源码，取不到写「未取得」。
2. 实测数值、上游哈希与对照过程写进 `docs/reference-snapshots/` 的同主题取证文件（BoardUI 用 `boardui-*`），可变上游原文由 `docs/reference-sources.json` 锁定。
3. 逐字复制的条目按 `frontend/src/react/boardui/ORIGIN.md` 重新复制、重算 `UPSTREAM.sha256`。
4. 本文件只更新对照表的一行：采用方式、主动差异与理由、证据链接。现行界面规则改在 [界面组件契约](UI_COMPONENT_CONTRACTS.md)。
