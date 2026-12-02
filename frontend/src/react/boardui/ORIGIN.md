# BoardUI 源码

普通分段控件、短菜单悬停面、共用弹窗与选择条动效由 `../components/` 组合实现，参数与差异见 `docs/reference-snapshots/fluid-functionalism.md`；本目录副本不承担这些扩展。

任务资源读数由 `../activity/resource-chip.tsx` 组合：普通读数使用 `Chip`，高占用保留 caption 尺寸并使用对应语义色的实色底。上游没有实色强调档，因此扩展位于副本之外。

来源是 BoardUI 的 shadcn 注册表条目 `https://www.boardui.com/r/<条目>.json`，2026-09-15 取得。
许可证为 MIT，原文见 `web/vendor/boardui-LICENSE.txt`。

本目录逐字复制条目里 `files[].content`，相对路径与上游 `path` 相同，上游源码里的
`@/utils/cx` 因此不用改写。这里的文件不做修改：Peach 需要不同的组合或外观时，
在 `../settings/` 这类 Peach 自己的目录里组合，差异写进下表。

`UPSTREAM.sha256` 记着复制时每个文件的 SHA-256，`tests/test_frontend_build.py` 逐文件比对：
改了副本、多出没登记的文件都会红。升级上游时重新复制、重算对应行，并更新下表的条目哈希。

| 条目 | 注册表 JSON 的 SHA-256 | 复制的文件 |
| --- | --- | --- |
| `tooltip`（2026-12-01） | `adff9928cf92bddbbb9a7becd05234abf861e035130eb0d20f87820406fca385` | `components/base/tooltip/tooltip.tsx` |
| `stat-cards`（2026-12-01） | `0ad75d8d51eb5d12cda31b1f929ea872882d82959e87d97a6f0df3662bd0b099` | `components/application/dashboard/stat-cards.tsx` |
| `context-menu`（2026-12-01） | `19aa83dc7b6fdb3780205ae09b5c05b06feac5dd9b85b84712147b8ffc4dd961` | `components/base/context-menu/context-menu.tsx` |
| `pagination`（2026-12-01） | `5be028a8a84b8c5cd013690497b8da1d0f2a2e96297e26780bce177e9f36f614` | `components/base/pagination/pagination.tsx` |
| `combobox`（2026-12-01） | `86aedea7a4c72a67ded6384143caa9aa1a76934178554dd5f77a5fedc30bd905` | `components/base/checkbox/checkbox-glyph.tsx`、`components/base/combobox/combobox.tsx`、`components/base/dropdown/menu-styles.ts` |
| `chip`（2026-12-01） | `4dd841a4b298b23f8e74c548d31a42df559c6ace151215378cdaff2a4d5a72ce` | `components/base/badges/chip.tsx` |
| `accordion`（2026-12-01） | `0403352d05f58466b36ddb22b6e5c1a2d741540a523c854acc12efb529008121` | `components/base/accordion/accordion.tsx` |
| `scroll-fade`（2026-12-01） | `65a2ad2b5ff5030d2a4f178f2e7819416eac6af34466e448aad62d5a94fd3a1a` | `components/foundations/scroll-fade/scroll-fade.tsx` |
| `input`（2026-12-01） | `7d99eac9c1a33623257e410beaeb3af5a2bc261a1c7056742028bed6ecc12fd9` | `components/base/input/hint-text.tsx`、`components/base/input/input.tsx`、`components/base/input/label.tsx` |
| `search-field`（2026-12-01） | `faf5c52907098376ee520792b037f794fb863d2b2adb31ca8b89966bdbc8cc0c` | `components/base/search-field/search-field.tsx` |
| `spinner`（2026-12-01） | `54ff1a77a890b65897e14e61b37c7325761f965f2b5296416807ac5bee328694` | `components/base/spinner/spinner.tsx` |
| `meter`（2026-12-01） | `56ee68659436509dc47e32e033c34ab5fb967da45b2d9e181a266bee36782f78` | `components/base/meter/meter.tsx` |
| `progress`（2026-12-01） | `5e74c3211e7fcb67fd4c35ecda8f733d974e37eb901620941e3be8b25364de10` | `components/base/progress/progress.tsx` |
| `number-field`（2026-12-01） | `2af31a55b7cc069341551979c2f5f91c44da1ef90b97972a33bb48817fff0844` | `components/base/number-field/number-field.tsx` |
| `checkbox-card`（2026-11-28） | `aa758ca42fef03e166f3ac91c1e37e7798123c545607a05fda7915e3d1b225df` | `components/base/checkbox/checkbox-card.tsx` |
| `close-button`（2026-11-28） | `fe3ce18482e68a7a821a02e97a2d2bdfe848f5cb87af7de68f8b48dbc4fbda09` | `components/base/buttons/close-button.tsx` |
| `segmented-control`（2026-11-28） | `6b783664a645c84aa92bdcb3b73abfe4d1ee57f39f97a6dedb5da1318a6e78c1` | `components/base/segmented-control/segmented-control.tsx` |
| `agent-thinking`（2026-11-26） | `b75cb4fc1830b64afdd0198ad8a47efb4cb715e5b59096cacc42029d016d4991` | `components/application/agent-thinking/agent-thinking.tsx` |
| `composer-loader`（2026-11-26） | `304c856a9b3fbeda0a74b55c71d5ff77fc1d47558be4f7c0519ba9babcd46e52` | `components/application/composer-loader/composer-loader.tsx` |
| `agent-log`（2026-11-26） | `be74e01e367f095d7ea4a479d8e4fc2e34513df5d2fbd8bbebea7b790a805de9` | `components/application/agent-log/agent-log.tsx` |
| `template-copy`（2026-11-26） | `f5cdaffde20871106c9db2066a3bcf993f785014248b94502256b498346a77bf` | `components/foundations/template-copy/template-copy.tsx` |
| `date-picker`（2026-11-18） | `36e77d0293daaead84fd939a1104e456904f4be49122185f41a738203cead3bf` | `components/base/date-picker/shared.tsx` |
| `slider`（2026-11-18） | `43e3cff77c2471a6f544f297702151f4ae571e058716584f627a574ce4c09d39` | `components/base/slider/slider.tsx` |
| `kbd`（2026-11-04） | `6a9e105249ff7e1e4abb38625b23d0195546158226b6a071a9965003651b188f` | `components/base/kbd/kbd.tsx` |
| `radio`（2026-10-27） | `e2b75fb0560c2dcceb66ca323680af83ff36f8b2238515712d22af176f48ddbb` | `components/base/radio/radio.tsx` |
| `radio-card`（2026-10-27） | `7ac63768bce4d854890cb3138bf605764436e0f7361cadf82fc9198f309d3d5a` | `components/base/radio/radio-card.tsx` |
| `textarea`（2026-10-22） | `b370013f5257c38d05c5c3b7778e343ff5e42ea8e1fb0ba4db58d818b2730e16` | `components/base/textarea/textarea.tsx` |
| `tree-view`（2026-10-17） | `72b06e3187ae7738bd1eabd46bc15ebe1d2d49be768e44306b266d91206eeb9c` | `components/base/tree-view/tree-view.tsx` |
| `breadcrumb`（2026-10-17） | `15ec77574bb50fd5e37bf6d157905ffe7eb03226585cc77983c0beea92abd811` | `components/base/breadcrumb/breadcrumb.tsx` |
| `direction`（2026-10-17） | `94ff665ff5060ffbbbda89f395882c0236646db74f6b080ab987518fb5fa4592` | `components/foundations/direction/direction.tsx` |
| `avatar`（2026-10-14） | `614f2a384e2d44c0a15df8e3fc42c1648ccd7101f1c8be98911087641ab28aec` | `components/base/avatar/avatar.tsx` |
| `theme` | `436353b1f8466dd56adf3909cb7a871288e0d6f5b067cf03a2f860375d2a013e` | `styles/theme.css` |
| `typography` | `5b7eca25350829755eb15cb474ab009fd1f8b929e62d54182f648b4f2e97bf8e` | `styles/typography.css` |
| `cx` | `d118c2ace1454a92fbfb69ad0d03b2916fece06ef5102ae26dcedaa6da2e390c` | `utils/cx.ts` |
| `button` | `89cc2c176d1d94d481bbfc6e34f233ccf109c10d319533cc7c1e98923b6e7d69` | `components/base/buttons/button.tsx` |
| `time-field`（2026-12-01） | `d46f0a4ed38ad926ecbcc1eea533abbf96c3add17576658970d6d61bf18d2f8a` | `components/base/time-field/time-field.tsx` |
| `checkbox` | `6210fdb4c54aab6dd89db3ae1bc387596a2dbacde62896aecaa2a7e15ece859c` | `components/base/checkbox/{checkbox,checkbox-glyph}.tsx` |
| `settings-modal` | `eb01742ca56daa473f042244176cd697fc20010ab18f680e3a3a8012d69f6c5b` | `components/application/settings/settings-rows.tsx` |
| `switch` | `3412c1910b2fa7f5d17404bf50bd2503e9ca097cf9d741366379cf18e09ebeb6` | `components/base/switch/switch.tsx` |
| `select` | `36a3a2b91508bdb278ecf84d24b35a7324e8be0781677e5bc12d8333eb9ff5ef` | `components/base/select/select.tsx`、`components/base/dropdown/menu-styles.ts` |
| `chevrons` | `b08900e01f7a82dcd38a66f46041a576fcefae667ed7afaba5d177c480ae85b0` | `components/foundations/icons/chevrons.tsx` |
| `use-dismiss-on-outside-press` | `854569e5d2188146c1ebb41ceccc9eaaddb3d4a31b623946e7dd72be650636b1` | `utils/use-dismiss-on-outside-press.ts` |
| `link-button` | `05eb37b3cf1334c153e0702de05fe4989e4359c9c74d5ba55cc552a58e4629bd` | `components/base/buttons/link-button.tsx` |
| `icon-button` | `1441e8301efc6e16e0693194f876ce285ca5fe8d440156a060a9266e012d2c90` | `components/base/buttons/icon-button.tsx` |
| `status-dot`（2026-10-17） | `f39a5df3e93d6e58884fa823c787bf9b94d048de9e2c5884d1e4a6346391fa54` | `components/base/badges/status-dot.tsx` |
| `table` | `fc12a8f2f4012d9e983e0b9bbb10f9fe3288d74046566d2623d60e7056c50d88` | `components/base/table/table.tsx` |

## 没有逐字复制的部分

目录浏览保留首页筛选、排序、卡片和详情结构。树采用 `small` 档和受控展开、选中状态，子目录按需从账本读取。面包屑按钮由 Peach 导航；上游 `next/link` 导入通过构建别名连接 `../components/board-navigation-link.tsx`，只承担原生链接槽，不引入 Next.js。上游目录树需要的 `menu-styles.ts` 继续使用已登记副本。全部依赖已由当前 React、React Aria、Motion 和 Remix Icon 清单覆盖。

| 上游 | 处理 | 原因 |
| --- | --- | --- |
| Notification Center | `../components/board-notification-center.tsx` 采用上游分段筛选、计数、未读和卡片结构，留在 Peach 组件目录适配分类、本地化、通知动作、媒体库玻璃浮层与右对齐重试 | 上游通知类别与文案固定，Peach 统一处理续播、系统问题和任务回执。来源见 `docs/reference-sources.json` 的 `boardui-notification-center` |
| PillTabList | `../components/pill-tab.tsx` 从公开 `tabs` 条目适配，保留上游测量与 300ms 过渡，增加外部集合宿主的 Portal；`pill-aria-tab-list.tsx` 对接 React Aria，灰色面、行高与焦点沿用 Peach 语义样式 | React Aria 的集合只接收选项；装饰层通过 Portal 加入同一宿主，不参与集合。来源、原始 SHA-256 与消费范围见 `docs/reference-snapshots/boardui-settings-tabs.md` |
| 设置行分隔线 | 配置页与设置弹层沿用 `SettingsCard` 的左侧 12px 内缩、右侧通到卡片边缘；`../settings/section.tsx` 的行组标记由 `configuration-page.css` 连接相邻行组 | 设置项由独立组件组合时，组与组之间仍保留一条分隔线；底部操作栏使用通栏线 |
| 闲时任务开关 | `../settings/background-work-settings.tsx` 以设置行的布局和 `Switch` 绑定文字编辑键 | 注册表的 `SettingsRow` 只接受字符串 |
| `globals`（`693885494e6f229637fe118852efbfb3df820dd8d174a2a7e47f65dadfcd96bf`） | 不复制整份；用到的 `check-draw` 动画、根元素的字体平滑和 `.bui-table` 规则（区分列头和正文行头）移入 `../styles.css`，作用域是 `.peach-react` | 整份 `@import "tailwindcss"` 会把 Preflight 和 `html`、`body` 的底色铺到整页，未迁移页面仍由旧样式表绘制。`table` 条目的外观全在 `globals.css` 里（React Aria 的集合组件包不进自定义组件），不搬就只剩一张没有边线和字阶的裸表 |
| `data-table`（`7bb73a6cd099b9b16390e5fe00f8ba2d55b5ef96c1e8f90a056168cd2e3235e6`） | 采用示例的 BoardUI Table 与 TanStack Table，列定义、排序、框选和分页由 Peach 各数据页接入 | Avatar、SegmentedControl 和 StatusDot 已登记，用于对应的单元格与工具栏 |
| Modal | `../components/modal-frame.tsx` 组合 React Aria，过渡取公开 `modal` 条目 | Peach 保留尺寸、遮罩色、Portal 与键盘瞬时关闭。版本见 `docs/reference-sources.json` 的 `boardui-modal` |
| Tailwind Preflight | `../preflight-scoped.css` 逐字包进 `@scope (.peach-react)` | 同上 |
| 深色模式 | 上游读 `<html class="dark">`；`appearance/theme.ts` 的 `applyTheme()` 与 `index.html` 首帧脚本按实际深浅加减这个类 | Peach 的主题选择写在 `data-theme`，跟随系统时不写属性 |
| 与 `web/board.css` 同名的 `--color-*` token | `:root` 上由 `board.css` 定值；`../styles.css` 在 `.peach-react` 与 `.dark .peach-react` 上按 `theme.css` 原文重新声明 | 未迁移页面的颜色保持不变，React 子树读到上游值 |
| 深色的 `--color-border-checkbox-default` | 两份定值都抬到 `neutral-600`，不取上游的 `neutral-700`；`tests/test_frontend_build.py` 的 `LOCAL_TOKEN_VALUES` 记着这一条 | 未选中的勾选框底色就是卡面色，形状全靠那 1px 边线说话。`neutral-700` 压在 `neutral-800` 上只差 11 个 CIE 明度，浅色那一对有 15，低亮度那头的细线当场消失，暗色下看着就是没有框 |
| 深色的 `--color-separator-border` | 两份定值都抬到 `neutral-700`，不取上游的 `neutral-800`；`tests/test_frontend_build.py` 的 `LOCAL_TOKEN_VALUES` 记着这一条 | 深色的 `--color-background-primary-default` 也是 `neutral-800`，两者同色。复核卡的外框、候选块与它下面那段证据之间的线、卡片脚注带的上边线全画在那种面上，明度差是 0.0，不是弱而是没有。`neutral-700` 在卡面上差 11.9，浅色那一对是 9.1；再亮一档就成了抢眼的白线 |
| 主题阴影 | `../styles.css` 在 `@theme` 里把 `--shadow-*` 接到 `--elevation-*`，亮暗两档分别取 `theme.css` 原值 | Tailwind 将阴影字面值编入工具类；通过变量间接引用确保切换主题时生效。卡片靠填充区分层级，阴影只收边 |
| 弹出层的挂载位置 | `../entry.tsx` 用 `react-aria` 的 `UNSAFE_PortalProvider` 把 Popover 渲染进 `body` 末尾一个同样带 `.peach-react` 的容器 | 上游 Popover 渲染到 `body`，落在 token 重声明与 Preflight 的作用域外，读到的是 `board.css` 的值 |
| 焦点环 | 输入框只画 BoardUI 外框上的 `ring`；`web/css/01-base.css` 的全局 `:focus-visible` 排除 `.peach-react` 子树 | 旧样式表排在后面，同特指度时会盖过 `outline-none`，内层输入框多出一圈 |
| 与旧样式表同名的类 | 网格容器放在 flex 父元素里写 `inline-grid`，块级化后按 `display:grid` 计算，类名不和卡片网格撞，也不触发任意值 lint；`../styles.css` 用 `@source not inline("ring")` 不生成注释里扫到的 `ring`；`frontend/test/legacy-class-names.test.ts` 核对产物与旧样式表无同名类 | 旧样式表排在后面，卡片网格那条同名规则会把 `grid-cols-*` 压成一列，生成的 `.ring` 也会落到旧页面的 `.ring` 元素上 |
| 下拉框内前缀 | `../components/select.tsx` 的 `Select` 收一个 `prefix`，经上游的 `renderValue` 在值前面画一段 `text-tertiary` 名称（`aria-hidden`），再补 3px（`sm` 2px）让它与值隔开 8px（`sm` 6px）；`SelectItem` 原样转出 | 工具栏与重复块里的下拉没有字段标签，只看值说不清在选什么；上游 `select` 条目没有前缀槽 |
| 下拉面板宽度 | `../styles.css` 给 `[data-trigger='Select']` 加 `min-width: var(--trigger-width)`；上游的 `w-[266px]` 不动 | 上游面板定宽 266px，表单里通栏的触发框展开后只剩半截；React Aria 的惯例是面板跟触发框同宽，取下限是为了让比 266px 窄的触发框照旧展开到 266px |
| 行内字形 | 带字的 `Button`、`ButtonLink` 与 `LinkButton` 的字形由 `../styles.css` 按结构改取 `--icon-inline`（1.2em）；目录树的文件夹字形经 `TreeViewItem` 的 `iconClassName` 传 `size-(--icon-inline)` | 字形与同行文字按字号一起缩放，各档文字字号不同，上游按档位写死的 20、18、14px 在小字号上显大 |
| 提交键忙态 | Button 配合 ActionSpinner 和 aria-busy | SpinnerGlyph 使用官方 spinner 条目 |
| 行内提示 | `../components/note.tsx` 的 `Note` 按语气取 `status-yellow`、`background-tertiary-error`、`notification-*` token 组合；正文与动作按内容宽度换行，`below` 将动作固定在下方 | 注册表里没有行内 Note 组件；`notification` 条目是带关闭键和动效的浮动通知 |
| 静态指标 | 口味汇总和资源同步使用 StatCards 的 footer 档；时间范围与来源说明显示在卡底 | 当前快照没有同期差值，隐藏比较徽标。可切换页签的统计指标仍由宿主维护操作语义 |
| 文件拖放 | Cookie、封面、头像、历史和书签、反馈、AI 附件、字幕使用统一文件拖放区域或共用拖放事件 | 图片多选、单附件与字幕校验由各入口维护，传输阶段读取请求体字节 |
| 进度条 | 普通任务与读数使用 ProgressBar、ProgressCircle、Meter；带阈值刻度的读数、特殊底色和已有连续动效由 Progress 适配 | 上传采用浏览器字节事件；发完请求体后改为等待处理回执 |
| 空态 | `../components/empty-state.tsx` 用一圈 `separator-border` 框住图标、标题与说明 | 注册表里没有空态组件 |
| 语义等待动画 | `../components/activity-motion.tsx` 按任务阶段显示 Clock、Radar、LinearDots、Gather 或 Blocks。`../components/task-progress.tsx` 将说明与动画或 `ProgressBar` 组合 | 总量已知时显示确定进度，只有阶段信息时使用语义动画。动画来源见 `../../ui-kit/ORIGIN.md` |
| 分区标题与任务卡 | `../activity/activity-page.tsx` 自己用 `title-*` 字阶和 `separator-border` 的圆角框排，失败那张换成 `border-error-default` | 注册表里没有分区标题；卡片条目都带自己的头尾结构与操作区 |
| 汇总行与卡片网格 | `../quality-goals/quality-goals-page.tsx` 的汇总一行用 `title-2-semibold` 配正文字阶排；网格取 `../styles.css` 的 `card-grid`，封面取 `w-card-cover` 与 `aspect-card-cover` | 注册表里没有列表页的汇总行；`auto-fill` 网格与定宽封面在工具类里没有对应档位，写成 `@utility` 与 `@theme` 而不是任意值 |
| 折叠 | 普通说明使用 AccordionItem；可定位设置和行式折叠沿用 details | 设置搜索需要展开并定位具体字段 |
| 图标选择 | `../settings/library-icon-picker.tsx` 用 React Aria 的 `Popover`、`RadioGroup` 组合，面板取 `menu-styles.ts` 的外观 | 注册表里没有网格单选的弹出面板 |
| 二选一切换 | `../scraping/scraping-page.tsx` 提供 Cookie 的两种方式用 React Aria 的 `RadioGroup`，选中项取 `background-tertiary-default` 配 `text-primary` | 同一个字段的两种填法使用表单的单选语义 |
| 选文件 | FileDropField 复用 File Upload 的拖放、选择和拒绝状态，已封装在 Peach 组件层 | 选择 Cookie 后先本地读取，保存时按实际 JSON 请求体上报进度 |
| 分区标题旁的次要内容 | `../settings/section.tsx` 的 `Section` 收一个 `aside`，标题占剩下的宽度、它靠右（来源站点的站标与登录地址） | `SettingsSectionLabel` 只画标题；把外链塞进标题里会进无障碍名称 |
| 站点标识 | `../components/site-mark.tsx` 的 `SiteMark` 读取本站缓存与静态站标，失败时显示通用站点字形；来源凭据与诊断页共用 | `../settings/section.tsx` 的 `SourceMark` 只认雪碧图字形与内嵌 PNG，采集来源的图标是一条服务端地址 |
| 主键带下拉 | `../library-processing/processing-actions.tsx` 的 `ProcessingActions`：扫描与缺图补全共用，触发键是一颗 `iconOnly` 的 `Button`，面板用 React Aria 的 `Popover` + `MenuDialog`，行的外观取 `components/base/dropdown/menu-styles.ts` | `dropdown` 条目的 `DropdownTrigger` 自己就是那颗按钮、外观全由 `className` 给，`@shadcn/lint` 的 `no-restyle` 只放行布局类，套不进 `Button` 的档位 |
| 常驻处理任务 | `../library-processing/library-processing-notice.tsx` 与 `library-processing-dock.tsx` 组合进度、折叠正文、估时和直接控制，Sonner 按目标栈管理位置与持久停留 | 用户要求参考公开 Agent Progress 自行实现，任务由服务端真实阶段推进；取证与领域差异见 `docs/reference-snapshots/processing-task-controls.md` |
| 进度环 | `../components/progress-ring.tsx` 的 `ProgressRing` 使用 `ProgressCircle`，按图标位或前导位设置尺寸 | 更新横幅与扫描采集通知卡共用。总量未知时由任务宿主显示当前阶段的语义动画 |
| 三档处理强度 | `../library-processing/processing-effort.tsx` 基于 React Aria Slider 和已登记的 Button、Popover 组合，最高档 SVG 流光读取强调色色阶 | 用户要求参考 Composer Panel Effort 公开演示重建，六档适配低占用、标准、全速；流光绘制为 Peach 重建方案 |
| 模态弹层遮罩 | `../components/modal-frame.tsx` 用 Peach 的 `--color-scrim`（同旧样式表 `.geist-modal::backdrop` 的黑 60%） | 上游 `modal` 条目使用黑 70% |
| 候选网格 | 同上：一排四张 3:4 的候选，弹层宽度与格子比例取 `../styles.css` 的 `--container-avatar-picker` 与 `--aspect-avatar-choice` | 注册表里没有图片选择网格；这两档在工具类里没有对应档位，写成 `@theme` 而不是任意值 |
| 空态里的去处 | `../components/empty-state.tsx` 的 `EmptyState` 收一个 `actions`，按钮与链接画在说明下面 | 上游没有空态组件；标题、说明和那个去处必须在同一个组件里，散到调用处就会各排各的 |
| 读数兼页签 | `../stats/stats-page.tsx` 的四张读数卡是 React Aria 的 `Tabs`／`TabList`／`Tab`，选中态是一圈 `border-focus-ring` | `tabs` 条目是页面级导航的下划线页签，这里切的是同一页里的四层细节，而且页签本身要显示读数 |
| 径向图 | EvilRadialChart 与可聚焦图例共享高亮 | 渲染真实馆藏分类，沿用 BoardUI 配色 |
| 排行 | 按公开 Leaderboard 示例使用数量、名次和可展开的条目 | 保留作品与实体跳转 |
| 两套证据的切换 | `../taste/taste-page.tsx` 顶上用 React Aria 的 `Tabs`／`TabList`／`Tab` 整块切浏览器记录与 Peach 内部，选中态取 `background-tertiary-default` | 浏览器记录与 Peach 内部记录使用两个独立的内容面板 |
| 雷达图与排行条 | TasteRadar 与 RankedBars 用 EvilCharts 渲染口味数据 | 沿用 BoardUI 图表的语义文字和浮层 |
| 热力图 | ActivityHeat 的热格、坐标轴与读数联动，键盘和指针共用一个浮层 | 统计、口味共用真实数据与漫游焦点 |
| 流向图 | CreatorSankey 用 d3-sankey 计算真实节点和流量 | 按公开 Sankey 示例保留来源与创作者之间的关系 |
