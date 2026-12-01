# BoardUI 实测：表格、分页与勾选框

本文件记录 BoardUI Table、Data Table、Pagination、Checkbox 与 Checkbox Card 的实时 DOM、计算样式和注册表源码实测，以及 Peach 当时据此做的采用与差异。它是人工取证笔记，不登记进 `docs/reference-sources.json`。注册表哈希与样式资源版本见 [注册表取证记录](boardui-registry-measured.md)；现行组件规则见 [界面组件契约](../dev/UI_COMPONENT_CONTRACTS.md)。

## Table 与 Data Table

取证来源：[Table](https://www.boardui.com/components/table) 与 [Data Table](https://www.boardui.com/components/data-table) 的实时 DOM 与样式表（2026-09-08、2026-09-13），以及公开注册表 `table`、`data-table`。2026-09-20 再次读取 Data Table 的实时 DOM 与计算样式。

| 上游实测 | Peach 采用与差异 |
| --- | --- |
| 实时表格 `role="grid"`；`th`／`td` 内边距 `--spacing`×3／×2.5，实测 10px 12px，`vertical-align:middle` | 同值 |
| 字阶 `text-body-medium`，实测 14/20、500；表头 `--color-text-tertiary`，正文 `--color-text-primary` | 同值；Board 层用同名 token，遗留层用 `--muted`／`--ink` |
| 表格摆在 `--color-background-primary-default` 面上；表头 `--color-background-secondary-default` 底，上下各一条 `--color-separator-border` | 同值；外框不用 `--ground`，因为 Board 层把它定成 secondary，会与表头同色 |
| `tbody tr` 只有一条下边线，悬停不换底（实测 `rgba(0,0,0,0)`）；浅色与暗色的行分隔线都可见 | 同值 |
| 可排序列头 24px 实心向下三角（`ChevronSortDown`），升序时旋转 180 度 | 同一字形；可排序表头接入工具栏已有的排序 |
| 紧凑行高 45px；`bui-table-sm` 紧凑档（10px 6px、`text-body-2-medium`）与表尾 Normal／Compact 分段器 | 不采用分段器：视图开关本身就是密度选择 |
| 选中行 `background-secondary-default`，未选行透明；复选框选中后 `tr` 无 `data-selected` | 选中行铺一层蓝色薄底，不描蓝线 |
| 行焦点 `data-focus-visible` 内嵌 2px 焦点环 | 未采用：Peach 的行不可聚焦，焦点落在格子里的控件上 |
| 表头首格全选复选框，带 indeterminate | 关注来源与 JAV 订阅源表头提供「全选本页」 |
| 分页底部 Previous／Next | 采用，见下节 |
| 表格 `min-w-[1000px]`，外层 `overflow-x-auto` | 外层横向滚动，窄屏不折叠列 |

Peach 复制进仓库的是 `table` 条目；`data-table` 是只有示例的 `registry:block`，只读不抄，原因见 `frontend/src/react/boardui/ORIGIN.md`。`listbox` 一类 React 列表登记到本站已有的覆盖式滚动条，不另画滚动条。

## Pagination

2026-09-13 实测 [Table 分页](https://www.boardui.com/components/table)：上一页／下一页位于两端，页码居中；按钮高 32px、圆角 8px、14px 字号，前后按钮内边距 6px 8px，分页区域间距 8px。点击下一页后当前页变为 2。

2026-09-09 读取 `pagination.tsx`：`nav` 两端对齐 `gap-2`；Previous／Next 是 32px 次级小键（圆角 8、内边距 6/8、带箭头）；页码 `size-8 rounded-lg`、Body Medium；当前页 border-button 描边、primary 底、xs 阴影，并标 `aria-current="page"`；其余页码次文字色，悬停 secondary-hover；两侧折成「…」各留一个邻页；只有一页时不渲染；没有过渡。

Peach 照抄尺寸与颜色，保留 Lucide 箭头与中文标签，手机页码独占第二排。

## Checkbox 与 Checkbox Card

取证来源：公开注册表 `checkbox`（`checkbox-glyph.tsx`）、`checkbox-card`（`checkbox-card.tsx`），以及 2026-09-08 站点样式表里的 `check-draw`、`--shadow-checkbox-selected`、`--shadow-xs` 与 token 定义。2026-09-10 另读实时 `/components/checkbox` 的 CSS。

| 上游 | Peach 采用与差异 |
| --- | --- |
| CheckboxCard：10px 圆角、1px `border-button-default`、左 16／右 20／上下 12 内边距，悬停 `background-primary-hover` 150ms，整卡可点 | 用于关注列表的每条来源行；勾选框在左，因为行右侧是检查、移除两枚动作键；选中行沿用焦点环色的边，上游只亮勾选框 |
| Checkbox 16px、4px 圆角；未选 `border-checkbox-default`（亮 neutral-300、暗 neutral-700）加 `shadow-xs`；悬停边线到 neutral-400／500，底不变 | 遗留层 `.ui-pcheck` 同值；暗色边线抬到 neutral-600，理由见 ORIGIN |
| 选中 blue-500→600 渐变加 `inset 0 2px 0 0 #ffffff40, inset 0 0 0 1px accent-500`；悬停渐变提到 400→500 | 同值，渐变取 `--board-blue` |
| 勾 2px 圆头，16px SVG、`pathLength=1`，`check-draw` 200ms `cubic-bezier(.65,0,.35,1)`，`stroke-dashoffset` 从 1px 到 0；减少动态效果时直接显示完整勾线；150ms 只负责背景、边框与阴影 | 遗留层的勾是雪碧图 `check`，无法写 `pathLength`，按路径实长 23 写 dasharray；其余同值；首次设置页使用同一勾线与渐变 |
| 页面上卡片摆在 primary 面上 | 关注列表整段是一张 `--ground` 卡，作者卡是 primary 面，来源行才是 CheckboxCard，这样悬停的 primary-hover 不与底同色 |
