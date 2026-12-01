# BoardUI 实测：页面与模板对照

本文件记录 Peach 各页面对照 BoardUI 组件页、模板与注册表时取得的上游实测值，以及当时的采用与主动差异。它是人工取证笔记，不登记进 `docs/reference-sources.json`。注册表哈希见 [注册表取证记录](boardui-registry-measured.md)；表格与勾选框见 [表格取证](boardui-table-measured.md)；弹窗、菜单与通知见 [浮层取证](boardui-overlays-measured.md)；设置卡与页签见 [设置与页签取证](boardui-settings-tabs.md)。现行规则见 [界面组件契约](../dev/UI_COMPONENT_CONTRACTS.md)，控件总表见 [BoardUI 对照](../dev/BOARD_UI.md)。

## 页签、分段控件、头像与 Chip（2026-09-08）

取证来源：公开注册表 `tabs`、`avatar`、`chip`、`segmented-control`、`sidebar`。

| 位置 | 上游 | Peach 采用与差异 |
| --- | --- | --- |
| 口味维度、复核分类的标签条 | Tabs：1px 基线、2px 蓝线随选中项 `transform`／`width` 各 200ms 滑动；选项左右 10、上下 8、Body 1，选中蓝字 Medium；计数徽标 Caption Medium、左右 4、上下 1、4px 圆角 | 遗留层由 `wireBoardTabs` 接线，按上游字号与间距重排，计数徽标沿用上游两态 |
| 口味页两套证据切换 | Segmented Control：tertiary 轨道内边距 4、圆角 10；选项左右 10、上下 4、圆角 6；滑块 200ms | 遗留层由 `wireBoardSegments` 接线，原生 radio 不变 |
| 排序行的版式切换 | Segmented Control 高 36px | 与同一行的排序键、换批键齐平，取紧凑档：主动差异 |
| 分段滑块的暗色 | 轨道 neutral-925、滑块 neutral-800 | Peach 暗色页面更深，轨道留 tertiary，滑块取主文字色 14% 混进轨道色，必须比轨道亮一档 |
| 无图身份头像 | Avatar `avatar-neutral-background`：亮 neutral-300，暗 `background-primary-default` | 不采用暗色默认值：它与卡面同色，头像看不出边界；改用主文字色 10% 混底 |
| 排名条、雷达图 | Pro 图表源码未取得 | 直接显示终值，没有入场动画：图表异步挂载时已在视口里，从零长一遍会在页面读完后才开始动 |
| 排名行悬停与展开键 | PillTab 悬停 `background-primary-hover` 200ms | 悬停改为主文字色 6% 薄底：暗色 primary-hover 太跳，亮色看不见 |
| 口味页三个面板标题 | Heading 20/26 | 同档，`text-title-2-medium`；卡面内边距统一 20 |
| 复核「跳过」 | Chip blue：亮 200/800，暗 950@60%/300 | 采用 |
| 交集条上已生效的筛选 | Chip subtle + neutral：tertiary 底配次文字色，不描边 | 主动偏离：全站标签以详情面板的标签为基底，走 `--tag-radius`、一圈 `--line` 与移除键，只有填充说明它已生效。上游 Chip 只标状态，Peach 的每一颗都要能就地撤掉，同一个词在卡片、详情、筛选条上要认得出是同一样东西 |
| 侧栏收起键 | 36px、`rounded-2lg`、`foreground-icon-secondary`，收起时与品牌相隔 10px | 使用同款 `RiSideBarFill`，展开时水平翻转，RTL 方向相反；首屏与运行态都用 20px，图标取自已安装的 Remix Icon 包。2026-12-01 复核 [BoardUI 侧栏注册表](https://www.boardui.com/r/sidebar.json)，SHA-256 `d87f4c70086186f81b7cd01790523c07f0d4bc427bc7a74b89891c97d0273dcd` |
| 首页女优与厂牌两排 | 无 Avatar Group；PillTab gray 加 Avatar sm（24px） | 见下文 2026-09-09 |

## 排名列表、批量条与侧栏切换器（2026-09-08）

取证来源：boardui.com 的实时 DOM，`/components/bar-list-card` 与首页侧栏（展开 260px，收起 60px）。

| 位置 | 上游 | Peach 采用与差异 |
| --- | --- | --- |
| 排名行 | 行 36px、圆角 8、无悬停类；填充条 `absolute inset-y-0 left-0`、圆角 8、`chart-6` 14% 透明，只对宽度与颜色做 500ms 过渡 | 圆角 8，填充 15%；去掉行悬停底（与填充条叠在一起显脏）；行高放到能容两行字；填充条无过渡 |
| 「Show N more」 | 40×20 药丸，居中贴底 4px，`border-button-default` 描边、primary 底、xs 阴影，14px 箭头，悬停 primary-hover 150ms；被折起的行不渲染，没有渐隐 | 同尺寸同色；保留底部渐隐与展开时的高度过渡（共用 Collapse）：主动差异，过渡只在点按时挂上 |
| 数据源卡的删除键 | `size-9 rounded-2lg text-foreground-icon-secondary`，只过渡颜色 | 36px、透明底，悬停主文字色 6% 薄底，不位移 |
| 指标卡悬停 | 无对应 | `--surface` 与 `--ground` 在亮色里同为白，悬停用主文字色 6% 混底 |
| 主按钮 | Button 36px、Body Medium | 遗留 `.primary` 进同一副盒子 |
| 灰卡上的控件 | secondary 底上放 primary 白底控件 | 配置页下拉、输入、图标触发键与关注页添加框都白底 |
| 通知状态圆 | Notification 用 Lucide 图标 | 警告态用 `circle-alert` |
| 侧栏切换器 | 32px 圆头像、名字、双向箭头，`gap-2`，悬停在按钮外描 2px 圆环；收起键是 20px 高的图标、无底 | 数据库标识放进 32px tertiary 圆盘，悬停与展开态同一圈线；头部高度与上游相同 |
| 详情页关闭键 | 无对应，参照 YouTube 播放器 | 亮色下也用半透明黑底白字，白底会让悬停的白晕看不出来 |

## 首页两排、复核分页与数据管理页（2026-09-09）

取证来源：公开注册表 `pagination`、`stat-cards`（PlainStatCard）、`avatar` 的正文（当次哈希未取得），以及 `/templates/dashboard` 与 `/templates/finance` 的实时 DOM。

| 位置 | 上游 | Peach 采用与差异 |
| --- | --- | --- |
| 首页女优一排 | Avatar 最大 lg 36px，没有竖排人像格 | 竖排格：48px 圆头像（上游 `size-12` 一级）在上、名字 Caption 在下，不描边；悬停 primary-hover，选中 tertiary 底 |
| 首页厂牌一排 | PillTab gray | 灰药丸放大一档：圆标识在左、名字在右；与描边的标签药丸靠身量、圆标识与无边框区分 |
| 复核队列分页 | Pagination，实测见 [表格取证](boardui-table-measured.md#pagination) | 尺寸与颜色照抄；分组与筛选按整条队列算，卡片只画本页；换分类、分组或筛选回第 1 页 |
| 数据管理页 | dashboard／finance 模板：顶上一排 plain stat card（132px、圆角 16、secondary 底、内边距 16；32px 图标格加 20px 字形；标签 Body Medium 次文字色；读数 `title-1-medium` 24/34；`grid-cols-2 lg:grid-cols-4 gap-4`），下面是图表卡与数据表 | 读数卡一行，窄了折两列再折一列；整张卡是入口按钮，悬停抬主文字色 6% 底（上游卡不可点）；读数下一行是同一份数据的分项 |

## 数据整理子页的模板参考（2026-09-09）

用内置浏览器读取组件目录与 Dashboard 侧栏的模板实时 DOM。作用范围是 `/review`、`/quality-goals`、`/duplicates`、`/junk-files`、`/trash`。Pro 模板只作为公开外观与信息层级参考。

| 参考 | 实际观察与采用范围 |
| --- | --- |
| `/components` | 检查 Foundations、Base、Blocks、Charts、Templates 完整目录；目录覆盖不等于逐组件全部状态验收 |
| `/components/segmented-control` | 单选滑块、方向键移动、Space 选择；适合短的局部视图选择 |
| `/components/tabs` | 下划线面板切换与 PillTab 局部筛选区分；复核分类采用纵向分类，保留面板关联与键盘操作 |
| `/components/data-table` | 结果数、筛选、逐行操作、部分选择、分页分层；复用 Peach 已有选择与分页 |
| `/components/stat-cards` | 紧凑统计与底部比较栏两种结构；子页只有当前任务读数，不引入无实际数据的趋势 |
| `/templates/dashboard` | 面包屑、标题动作、统计与结果工具行；radio 轨道内边距 4px、圆角 10px |
| `/templates/marketing` | 分类筛选与结果表独立；采用局部筛选结构 |
| `/templates/finance` | 汇总指标与交易结果表分层；采用结果标题与操作区归属 |
| `/templates/medical-profile` | 主体信息、指标与提醒分区；复核保留主体、证据、动作分区 |
| `/templates/ai-chat` | 项目侧栏与局部切换；不把局部切换当第二层页面导航；侧栏采用分组标题、展开叶项与尾部计数 |
| `/templates/ai-image-generation` | Gallery、Styles 与图像网格；采用预览优先的卡片结构 |
| `/templates/calendar`、`/templates/ai-profile` | 日历与身份档案，与这五个子页无对应，不采用 |

## 资料页与索引页（2026-09-12）

取证来源：注册表 `tabs`、`avatar`、`chip`、`badge`。`card`、`page-header`、`profile-card` 返回 404，资料卡的形沿用关注管理页已有卡片，不另补猜测。

| 位置 | 上游 | Peach 采用与差异 |
| --- | --- | --- |
| 资料卡 | 未取得 | secondary 底、不描边的填充卡；名字 Title 3、外链为 36px secondary Button；同台艺人收进卡脚 |
| 媒体与观看状态切换 | `tabs.tsx` 是页面级导航的形 | 留在筛选浮层上，用圆形玻璃键组，不取 Tabs；下划线 Tabs 只给索引页切地址 |
| 外链图标 | `avatar.tsx` 只有圆形，站标一档无对应 | 站点圆标与社媒标记不垫底色，收成 `--badge-radius` 圆角方框 |
| 人物、厂牌、事务所、创作者索引 | 索引网格无对应；卡形取 `stat-card`（secondary 底、16px 圆角），名字 Body Medium 14/20、计数 Caption | 一张卡一个对象，悬停抬 6% 主文字色；「载入更多」是 secondary Button |
| 标签页 | 字母表无对应；分组卡取 `stat-card` 形，行取 bar-list 的 36px／8px | 本地与在线是页面级 Tabs；类型、读数、首字跳转收进首页同一块玻璃浮层 |

## 收藏窗口（2026-10-14）

读取注册表 `avatar`、`settings-modal`、`tabs`、`carousel`、`tree-view`。收藏窗口采用设置弹层的 274px 分类栏、614px 面板高度、共用关闭控件和独立滚动正文；React Aria 提供外壳与焦点管理，手机分类栏横滚。收藏使用类型筛选，已有媒体轮播包含视频、缩略图与圆点，因此不引入页面 Tabs、树形层级，也不替换媒体轮播。以上组件均为免费条目，没有 Pro 消费者。

## 目录浏览（2026-10-17）

取得公开 [Tree View](https://www.boardui.com/components/tree-view)、[Breadcrumb](https://www.boardui.com/components/breadcrumb) 与 Direction 注册表源码，逐字复制，哈希见 `frontend/src/react/boardui/ORIGIN.md`；官方实时示例打开超时，交互视觉实测未取得，Peach 桌面与手机行为用临时合成馆藏验收。Tree View 直接使用上游的目录图标、层级线、32px 紧凑行、键盘导航与受控展开；Breadcrumb 使用上游的祖先按钮与当前项。列表视图由 TanStack Table 驱动 BoardUI Table，实现依据 [TanStack 服务端分页](https://tanstack.com/table/latest/docs/framework/react/guide/pagination) 与 [排序](https://tanstack.com/table/latest/docs/framework/react/guide/sorting)，2026-10-17 核对。

## 首次设置页（2026-09-10）

用内置浏览器核对 `/components/auth-card`，并对照注册表 `auth-card`：集中式标题、Logo、表单与底部主按钮，24px 圆角、24/32px 内边距与轻阴影。Peach 的 `pages/auth-card.tsx` 是自组合外框：页面底色上居中一张 secondary 卡、一条 `separator-border`、24px 圆角，最宽 560px，内边距 32px、窄屏 20px；卡头是 40px 站标、`title-2` 标题与一句引言。390px 下单列，无横向溢出；核对用独立只读预览，不提交真实配置、不启动扫描。
