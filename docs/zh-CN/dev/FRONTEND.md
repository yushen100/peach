# 前端结构与开发

[English](../../dev/FRONTEND.md) · **简体中文**

本文写给改 `frontend/` 的贡献者：主界面由哪几部分组成、它们怎么配合，共享状态怎么写，目录与构建产物在哪，以及改完代码后怎么构建、提交和新增页面。界面外观、控件选择与 BoardUI 对照不在这里，分别见 [设计准则](DESIGN_GUIDELINES.md)、[组件约定](UI_COMPONENT_CONTRACTS.md) 与 [BoardUI 对照](BOARD_UI.md)；页面地址见 [路由参考](ROUTES.md)；界面文字与翻译见 [I18N.md](I18N.md)。项目术语首次出现时见 [术语表](GLOSSARY.md)。

技术栈是 React 19 + TypeScript + Tailwind v4 + BoardUI 源码，选型与边界见 [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md)。前端只有一条不可变的约束：**运行时没有 Node**。Python 服务、安装包和 macOS 上的检出都直接读 `web/`，所以构建产物提交进 Git，不用任何 CDN。

## 整体结构

主界面从 `frontend/src/react/bootstrap.tsx` 启动 `Application`。它做三件事：建好唯一的共享状态，挂上唯一一棵 React 路由根 `RouterRoot`，再启动应用域控制器。

```text
web/index.html：壳的骨架与容器
 ├─ #stats            ← 管理区各页、播放列表页、关注页
 ├─ #index            ← 索引页、资料页
 ├─ #grid             ← 目录网格、垃圾文件队列
 ├─ #catalogFilter、#feedNew、#searchMenu  ← 页面内组件
 └─ 常驻节点（#drawerScroll、[data-stage-host] 等）← 常驻组件

Application（bootstrap.tsx → application.tsx）
 ├─ 应用域控制器（frontend/src/application/）：铺骨架、写地址、决定何时开与收、推 props
 └─ RouterRoot（react/router/router.tsx，唯一一棵路由根）
     ├─ 页面组 <Routes>：按历史条目记下的背景匹配，页面元素调 openManagedRoute
     ├─ 覆盖组 <Routes>：按真实地址匹配 OVERLAY_PATHS，把详情与队列送进舞台
     └─ 每一面经 portal 画进上面的容器

独立页面包（react/pages/）：首启、登录、授权结果、错误页，不加载主界面
```

本文用到的几个词：

- **壳**：`web/index.html` 的页面骨架加上 `frontend/src/application/` 里的应用域控制器。它拥有容器、骨架、顶栏与抽屉，负责写地址、决定一块界面什么时候开、什么时候收，并把算好的 props 推进去。壳没有路由表。
- **面**：路由树登记的一块界面，登记键分三种，互不重叠：页面用路径（`/stats`、`/performers/*`、`/`），页面内组件和常驻组件用名字（`search`、`sidebar`）。
- **页面内组件**：画在某一页里、但不是整页的面，如首页筛选条 `catalog-filter`、首页新作行 `feed-new`、顶栏搜索下拉 `search`。
- **常驻组件**：不跟某一页走的面，如批量条、配色卡、管理区页头、沉浸模式、设置面板、侧栏和详情舞台。它们没有首屏取数，打开后一直算当前页，从不收起。
- **岛**：一块挂进壳容器的 React 子树。这是早期用语，代码注释里仍常见，含义与「面」相同。
- **代次**：每打开一次面就领一个新的序号（`revision`），页面按它挂 key。代次变了页面重挂、重取；代次不变就只就地重渲染。

### 路由表与容器

路由表在 `frontend/src/react/router/managed-routes.tsx`，共七张，每条是 `{prefetch, page}`，管理区的条目另带按匹配挂上的元素：

| 表 | 画什么 | 容器 |
| --- | --- | --- |
| `MANAGED_ROUTES` | 管理区各页（统计、口味、复核、数据管理、设置各分区等），键是精确路径 | `#stats` |
| `BROWSE_ROUTES` | 播放列表页、关注页 | `#stats` |
| `INDEX_ROUTES` | 索引页 | `#index` |
| `ENTITY_ROUTES` | 资料页，按模式登记（`/performers/*` 等） | `#index` |
| `CATALOG_ROUTES` | 目录网格与垃圾文件队列，按页面分键；地址可能落在 `CATALOG_PATHS` 中任一条 | `#grid` |
| `SURFACE_ROUTES` | 页面内组件，按名字登记 | 各自的容器 |
| `RESIDENT_ROUTES` | 常驻组件，按名字登记 | 壳的常驻节点 |

另有两张只挂元素的表：`REDIRECT_ROUTES` 改写旧直达地址，`IMMERSE_ROUTES` 打开沉浸模式。页面内组件与常驻组件不进 `<Routes>`，也不进 `ROUTED_PATHS`。每页的标题、侧栏键、管理区身份和顶栏「换一批」的行为登记在 `frontend/src/history/route-meta.ts` 的 `ROUTE_META`，全站只有这一张。旧地址到规范地址的改写在 `frontend/src/history/canonical-path.ts`，对照表见 [路由参考](ROUTES.md)。

三个页面容器各记各的一页，互不相收：资料页画进 `#index` 时，`#stats` 里的管理区页只是被藏起来，照常活着。作品详情、队列和关注详情由覆盖组送进常驻组件 `stage`，地址换成 `/assets/:id` 等覆盖地址时，下面的页面留在原处。

浏览器历史只有一份（`@peach/history`），`<Router>` 的 `navigator` 和壳的 `shellNavigate` 共用它。路由根同步提交：历史变化的同一调用里就换好匹配、卸掉上一页的元素。

### 挂载规则

下面每条都是为了不出现两段等待态、空白帧，或离场后还在轮询的页面。完整推导见 ADR-0031「页面与页面里的附属面只由路由树画」。

- **取完数才画**。`openManagedRoute(key, props, options)`（`frontend/src/history/managed.ts`）先收起同一容器里的上一面，用 `prefetch` 把首屏写进共享的 Query 缓存，取齐后在同一个任务里换掉壳的骨架、放进 `.peach-react` 宿主，路由树用 `flushSync` 当场画完。页面不要先画空容器再自己转圈。
- **换页判断用 `isCurrent`，不用 `AbortSignal`**。取数期间用户走开时，`options.isCurrent()` 为假就不画。一打开就不会走开的页面内组件传 `() => true`。
- **已开着的面用补丁，不重挂**。壳手里的状态变了（选择模式、换筛选、换版式），用 `updateManagedRoute(container, patch)` 合进当前 props：代次不变，页面里打了一半的字和滚动位置都留着。还没画上时这是空操作。`managedTaken(el)` 回答容器是否已归路由树（画着或在取），`managedEntry(el)` 只认已画上的那一面。
- **页内状态以地址栏为准**。索引页、资料页、关注页与目录页在页内改筛选、排序、页签时，经 `ShellActions` 交给壳，由 `shellNavigate` 写地址并认领。不认领就会派发成一次重开，每敲一个字页面重挂一次。壳要整页重开当前页时把 `@peach/shell` 的 `pageOpens` 加一，不写地址。
- **effect 里写地址排进微任务**，并带存活守卫：路由根同步提交，提交阶段里同步写地址会触发 `flushSync` 告警。
- **离场由壳的公共点负责**，不逐页判断：`claimSurface` 收 `#stats` 与 `#index`，`showHomeSurfaces` 收 `#index`，`#grid` 只由 `clearCatalogGrid` 收，首页新作行由 `clearHomeFeed` 收；`releaseManagedRoute` 中止在途取数并撤掉宿主。还没画就收起时，容器里壳的骨架原样留着。
- **常驻组件经命令式句柄说话**。`application-residents.ts` 的 `loadXxx(host)` 经 `openResidentSurface` 打开一次，画上之后才交出句柄；句柄写组件模块里的 store 再 `flushSync`，返回时已经画好。在路由树的提交阶段里调句柄画不出来，要排到微任务。
- **错误只带走抛错的那一面**。每一面套一层错误边界 `SurfaceBoundary`，按代次挂 key；根上不套。页面抛错时 `failManagedRoute` 撤掉登记与宿主，壳下次打开就重开；常驻组件抛错时只卸组件、宿主留着，空到刷新为止。错误经根的 `onCaughtError` 上报，每次一条。
- **低频页按路由拆包，不用 `React.lazy`**。路由表里用 `routeChunk(() => import(...))`（`react/router/route-chunk.ts`），首屏取数时并行装载，`page()` 只在 `preload()` 落地后调用；lazy 组件首次渲染总会多一帧空白（[ADR-0118](../adr/0118-main-bundle-route-chunks.md)）。

页面、页面内组件和常驻组件只由 `RouterRoot` 画，不另建 React 根。压在所有页面之上的图片灯箱、全站 Toast 和少数独立弹层（反馈、教程气泡、服务器路径选择）各有自己的根。

### 独立页面包

首启页（未配置时的 `GET /`）、登录页、授权结果页和浏览器导航撞上的错误页在主界面之外，由 `frontend/src/react/pages/` 单独构建成 `web/dist/peach-pages.js` 与 `peach-pages.css`。服务端对它们只回一张薄壳（`src/peach/web_entry.py` 的 `page_shell()`），挂载点 `#peach-page` 的 `data-page` 说明是哪一页，服务端才知道的变量写成转义过的 `data-*`。

- 页面包不加载主包、不建 Query 客户端，请求用裸 `fetch`：未配置的机器还没有数据库，登录页在没有会话时就要画出来。
- 这两份产物不要会话就能读（[ADR-0094](../adr/0094-entry-pages-bundle-public.md)），所以不得 import 别的产物，不得内嵌数据库、配置或凭据派生的数据。
- 和配置页共用的控件放在 `frontend/src/react/settings/`，两边各自打进自己的包。
- 页面整个由脚本画出，禁用脚本时只剩空白页。

## 共享状态怎么写

判断只有一条：**这份数据有没有第二个读者**。

- 没有就用 hooks。展开、悬停、翻到第几页只属于一页，提上去只会把局部状态变成全局状态。
- 有第二个读者，就让两边读**同一个 `queryKey`**，不另建一份状态。全站只有 `frontend/src/query/client.ts` 那一个 `QueryClient`（`tests/test_frontend_build.py` 检查），壳和组件都从 `@peach/query` 取它；页面 `prefetch` 或壳写进去的数据，任何组件的 `useQuery` 都直接读得到。客户端默认不重试、窗口重新聚焦不自动重取，取值与原因写在该文件里。

### 何时分键

- **同一份真相只用一个键**。一屏里几段分开取，就会出现这一段是新的、那一段是旧的。
- **节律不同的两份才分键**。来源列表由用户改，封面任务状态由后台推进；合成一个键的话，每一轮轮询都会重画用户正在填的那张卡。
- **换范围就是换键**。同一份数据换个范围看时，把范围写进键（如 `['taste', window]`）。目标范围已有缓存就直接显示；要等数据时用 `placeholderData: keepPreviousData` 保住页头与筛选控件，数据区按 `isPlaceholderData` 显示骨架，上一范围的读数不留在屏幕上冒充新结果。
- 端点与查询键由页面的数据模块统一提供（如 `react/quality-goals/quality-goals.ts`），组件不自己拼。

### 写操作与后台任务

- 写操作用 `useMutation`。成功后用 `setQueryData` 把服务端回的那一条换进缓存，不整页重取；失败只在卡内留原因，缓存和用户刚填的内容都不动。同一张卡上互斥的动作共用一个 `isPending`。
- 跟后台任务一律用 `react/background-job.ts` 的 `useBackgroundJob`，不在页面里自己拼 `useQuery` + `useMutation` + effect。首屏读到的旧终态不冒充新结果、启动时先换进本趟快照再重读，这些时序在 hook 里定死。
- 会写数据库的动作只由用户点击触发；不可恢复的删除先过危险档确认框。

### 轮询

- 要按节律更新就写 `refetchInterval`，不另起 `setInterval`：轮询跟着组件走，换页卸载时自己停。间隔用 `frontend/src/polling.ts` 的 `withBackoff` 包一层，读失败按 4、8、16 秒退避，封顶 30 秒，成功一次回到常规间隔。手写的状态循环用同一文件的 `pollUntil`。
- 同一个键只由一处驱动轮询，其余读者不写 `refetchInterval`。两处同时在场时一个周期只发一趟请求。
- 平时全站只有 `react/result-updates.tsx` 一处常驻检查。它带回的在跑任务由 `react/running-tasks.ts` 只读缓存；页面闲着不轮询自己的任务状态，用 `useRefetchOnTask`（或 `useBackgroundJob` 的 `taskKey`）在任务开跑时重取一次，再按 `running` 接上节律。
- 首屏要不要吃缓存看路由元数据：`refresh: 'reopen'` 的页面刷新就是重进，`prefetch` 不给 `staleTime`。

例子：数据管理页的「扫描与采集」卡和常驻的任务停靠栏读同一个 `LIBRARY_PROCESSING_KEY`，轮询只由停靠栏驱动，卡片只读缓存（`react/library-processing/use-library-processing.ts`）。

壳自己的内存状态（目录口径、选择集、详情来处、一次性请求）同样只有一份，在 `frontend/src/shell/`：整体换值用 `writeShell`，原地修改后用 `notifyShell` 通知订阅者。

## 目录与产物

| 路径 | 是什么 |
| --- | --- |
| `frontend/src/react/bootstrap.tsx`、`application.tsx` | 主界面入口与 `Application` 生命周期 |
| `frontend/src/application/` | 壳的应用域控制器：目录、关注、实体、索引、布局、导航、媒体与全局动作；`initialize.js` 的 `initializeApplication` 按启动次序连接 |
| `frontend/src/react/router/` | 路由根、两组 `<Routes>`、路由表（`managed-routes.tsx`）、各页元素（`pages/`）与壳的动作接口（`shell-actions.ts`） |
| `frontend/src/react/<域>/` | 各页与常驻组件，一个域一个目录 |
| `frontend/src/react/components/` | Peach 自己的组合件；BoardUI 注册表里没有的条目放这里 |
| `frontend/src/react/boardui/` | 从 BoardUI 注册表逐字复制的上游源码，`ORIGIN.md` 记来源，`UPSTREAM.sha256` 记逐文件哈希 |
| `frontend/src/react/evilcharts/` | 逐字复制的 EvilCharts 图表源码 |
| `frontend/src/react/pages/` | 独立页面包，`index.tsx` 是 `vite.pages.config.ts` 的入口 |
| `frontend/src/history/` | 唯一的浏览器历史（`@peach/history`）、挂载登记（`managed.ts`）、覆盖地址、路由元数据与地址规范化 |
| `frontend/src/query/` | 唯一的 `QueryClient`（`@peach/query`）与共享来源查询 |
| `frontend/src/shell/` | 壳的内存状态单例（`@peach/shell`） |
| `frontend/src/appearance/` | 外观偏好 store、主题、强调色、密度、版式与光晕（`@peach/appearance`） |
| `frontend/src/card-art/` | 封面与头像的 HTML、人脸取景、图片回落与悬停预览（`@peach/card-art`），全站一份 |
| `frontend/src/core/`、`frontend/src/ui-kit/` | 共享工具函数与共享控件；`@peach/legacy/*` 是指向它们的源码别名 |
| `frontend/src/player/` | 播放器，基于随仓库自托管的 Video.js |
| `frontend/src/i18n/` | 界面文字翻译入口，见 [I18N.md](I18N.md) |
| `frontend/src/onboarding/` | 安装后教程的目录、状态与驱动（`guide-*.ts`） |
| `frontend/src/dev/` | 本机开发工具（[界面标注](#界面标注)），不进产物 |
| `frontend/src/api.ts` | 带 `AbortSignal` 的取数封装 |
| `frontend/test/` | vitest 用例；`test/react/` 直接挂组件，挂载助手在 `test/react/render.tsx` |
| `frontend/e2e/` | 真浏览器用例，含冒烟 `smoke.test.ts` 与设计决定 `design-*.test.ts` |
| `frontend/scripts/` | 前端维护脚本（文案检查、翻译检查、source map 上传） |

构建产物都在 `web/dist/`，**进 Git**：

| 产物 | 说明 |
| --- | --- |
| `peach-app.js`、`peach-app.css` | 主界面入口，固定文件名，由 `web/index.html` 引用 |
| `peach-app.<名字>-<哈希>.js` | 低频页面的 chunk，由入口动态导入。每次构建先删上一批，提交时连同删除一起暂存 |
| `peach-pages.js`、`peach-pages.css` | 独立页面包，固定文件名，只有这两份允许免登录读取 |

### 样式

- 主界面组件与共享控件的样式由 `frontend/src/react/styles.css` 汇入 `peach-app.css`。只由 `frontend/src` 产出标记的规则写在组件旁的 css 里，经 `styles.css` 引入。
- Tailwind 与旧样式表同处一页，有几条写法约束（工具类不分层、只扫描 `src/react/`、Preflight 限定在 `.peach-react` 里），写在 `styles.css` 开头，改样式前先读。
- `src/react/boardui/` 只加不改。需要不同外观时在组件外面套一层普通元素或写 Peach 自己的组合件，不给 lint 规则加例外。卡面用 `components/card.tsx` 的 `cardClass()`，读数卡与分段控件用 `stat-card.tsx`、`segmented.tsx`，不各页自拼描边卡。
- Tailwind 工具类里没有的档位，在 `styles.css` 里加 `@theme` 或 `@utility`，lint 不收任意值。

壳也会拼的类和全局骨架样式在 `web/css/` 与 `web/board.css`。`web/css/` 按界面分区，`/app.css` 由 `src/peach/routes_pages.py` 的 `stylesheet_response()` 按文件名顺序拼成一份交付，页面只取这一份。

- **两位数前缀就是层叠顺序**。新增分区要同时改 `tests/test_web_ui.py` 的 `StylesheetPartitionTests.PARTITIONS`：插在哪一档决定谁覆盖谁。
- **切口只许落在花括号深度 0、注释之外**。每份分区自己的花括号和注释必须闭合。

| 分区 | 覆盖 |
| --- | --- |
| `01-base.css` | 主题变量、色板、字号、光晕、按钮与输入框基元、滚动条 |
| `02-topbar.css` | 顶栏 |
| `03-filterbar.css` | 常驻筛选层与药丸 |
| `04-manage.css` | 管理区各页骨架、Fieldset、操作条 |
| `05-insights.css` | 统计页与口味页的等待态版式 |
| `06-index.css` | 索引页骨架、资料页名册格 |
| `07-entity.css` | 资料卡的等待态 |
| `08-photos.css` | 灯箱打开时的页面锁滚 |
| `09-skeleton.css` | 骨架、微光与各页骨架变体 |
| `11-identity.css` | 页面标题字形 |
| `12-cards.css` | 主区、目录页头、卡片网格、悬停预览层、来源图标 |
| `15-detail.css` | 源文件管理（定位与目录对账） |
| `16-settings.css` | 设置面板打开时的页面锁滚 |
| `17-overlay.css` | Toast 与审查遮挡 |
| `18-chips.css` | 标签按钮 `chip` |
| `19-immersive.css` | 加载更多、空状态、选择条与批量条、窄屏总表 |
| `21-online.css` | 关注页骨架 |
| `22-followmanage.css` | 关注与管理区共用的反馈控件 |
| `23-configuration.css` | 配置页骨架的卡片框体 |
| `25-motion.css` | 原地换态动效里选中旧页面元素的几条 |

### 产物缓存

`/dist/` 下固定文件名的入口与 `/app.css` 返回 `Cache-Control: no-cache` 和按修改时间加字节数算的 ETag，浏览器每次复验，没变时回 304。带哈希的 chunk 长期缓存。`index.html` 用 `no-store`，保证入口总能看到当前产物。

## 开发循环

```powershell
npm --prefix frontend ci          # 首次或改了依赖之后
npm --prefix frontend run dev     # vite build --watch：存盘就重建 web/dist
npm --prefix frontend run build   # 出一次正式产物，提交前必须跑
npm --prefix frontend run typecheck
npm --prefix frontend run lint
```

没有 dev server：`index.html` 归 Python 服务，页面照常从 Peach 自己的端口打开，watch 模式只负责把产物写回 `web/dist/`，刷新页面就能看到改动。`npm run build` 先构建主界面，再用 `vite.pages.config.ts` 追加独立页面包。

- **改了 `frontend/src` 就必须重新构建，并把 `web/dist/` 和源码放在同一个提交里**。运行时没有 Node，服务端发出去的就是提交里的产物；CI 的 `web-bundle` job 会重新构建并比对 `web/dist/`，不一致就失败。
- Node 脚本写 `.ts`，不写 `.mjs`：Node 24 直接运行 TypeScript。
- `npm run lint` 检查 `src/`、`test/`、`e2e/`；设计系统规则只作用于 `src/react/`，排除 BoardUI 与 EvilCharts 的上游副本。`shadcn/no-restyle` 报在 BoardUI 组件上的间距或外观，处理办法是在组件外套一层普通元素。
- `outtrue` 的六条 `design-system/*` 规则检查 shadcn 规则不读的写法：`no-rebuilt-primitives` 报裸 `<button>`、`<input>`、`<textarea>`（BoardUI 已有对应组件），`no-reach-in-selectors` 报 `[&_svg]:size-4` 这类从外面改组件内部的类名，`no-important` 报 `!`，`semantic-tokens-only` 报原始色板类名（经常量表下标取到的也报），`no-theme-overrides` 报调用处的 `dark:` 颜色，`prefer-shorthand` 报成对的 `w-*`、`h-*`。
- 接入 outtrue 时的存量违规按「规则、文件、条数」记在 `frontend/lint-baseline.json`，由 `frontend/oxlint.config.ts` 接到规则上：每个文件的违规数必须等于基线，多一条或少一条都报错，所以基线只会缩小。修掉存量后运行 `npm --prefix frontend run lint:baseline` 重写基线，与修复放在同一个提交。确需保留的写法在那一行写 `oxlint-disable-next-line` 和原因，不给基线加数。
- `.oxlintrc.json` 的放行名单各有主人，增删前先核对：`ui-configpage`、`ui-configgroup`、`ui-board-local-nav` 是配置页骨架与 React 页共用的类名；`swiper` 开头的四个是 Swiper 认的结构类名，去掉就找不到轮播容器；`mono` 是 `01-base.css` 的等宽数字字体栈，和 Tailwind 的 `font-mono` 不是同一组字体；`javedition`、`censored`、`chip`、`geist-button`、`primary`、`popmenu`、`geist-input` 是 React 页沿用的遗留控件类名，主人迁到 React 时一起收回。`no-raw-colors` 放行的 `shadow-dropdown` 是 BoardUI 主题的 `--shadow-*`，规则只认 `--color-*`，会把它当成未声明的颜色。
- 浏览器基线是 Chrome 111、Firefox 128、Safari 16.4。随主题变化的值用 `.dark` 与自定义属性，不写 `light-dark()`。

两条跨前后端都成立的硬约束：

- 数据库里的元数据不得插值进 inline JavaScript 事件属性：真实厂牌名里的撇号就会造成语法错误。
- 前端 API 封装必须先检查 HTTP 状态再读 JSON。写端点在只读冲突时回 `409` 和错误 JSON，当成普通成功处理会清空选择并重载，用户只看到条目原样回来。批量处置和详情反馈要保留当前选择并显示失败原因。

测试只走仓库的统一入口，`web` 域包含类型检查、lint、vitest 与真浏览器用例，用法见 [测试](TESTING.md)。vitest 转译时只剥掉类型、不做检查，类型错误由类型检查拦住，不能只看 vitest 通过。

## 新增一个页面

以管理区新页为例，其他容器的页面照对应的表登记。

1. **数据模块** `frontend/src/react/<page>/<page>.ts`：端点常量、`queryKey`、数据类型和纯函数，外加 `prefetch<Page>(signal)`：用 `queryClient.fetchQuery` 包住 `api.ts` 的取数，信号透到真正的 `fetch` 上。分键按 [何时分键](#何时分键)。
2. **页面组件** `frontend/src/react/<page>/<page>-page.tsx`：用 `useQuery` 读同一个键；写操作、后台任务与轮询按 [共享状态怎么写](#共享状态怎么写)。只有应用动作经 props 或 `ShellActions` 传入，工具函数直接复用 `core/`、`ui-kit/`。
3. **登记路由**：在 `react/router/managed-routes.tsx` 对应的表里加一条。低频页用 `routeChunk(() => import(...))` 拆包，`prefetch` 里 `withPage` 并行装载；打开时交进来的 props 类型写进 `react/router/shell-actions.ts`。在 `history/route-meta.ts` 的 `ROUTE_META` 登记标题与侧栏身份，需要侧栏入口时登记到 `application/navigation-items.ts`。新地址写进 [路由参考](ROUTES.md)。
4. **外观**：BoardUI 注册表里有的条目逐字复制进 `src/react/boardui/`，同一提交更新 `ORIGIN.md` 与 `UPSTREAM.sha256`；没有的用 `src/react/components/` 的组合件，第二个页面要用就搬进那里，不复制一份。控件选择按 [组件约定](UI_COMPONENT_CONTRACTS.md)。
5. **界面文字**一律走翻译键，做法见 [I18N.md](I18N.md)。
6. **组件测试** `frontend/test/react/<page>.test.tsx`：假 fetch 加 `test/react/render.tsx` 的挂载助手，断言结构、请求次数、轮询节律和失败时留下什么，用例之间 `queryClient.clear()`。有写操作就断言请求体与失败后输入原样还在；有后台任务就用假时钟推到终态，看回执只发一次、卸载后没有新请求。直接读 `page()` 的测试先等 `loadRouteChunks()`。
7. **浏览器测试**：在 `frontend/e2e/smoke.test.ts` 的 `ROUTES` 里写明新路由的主体（标题加上内容区或明确的空态）；用户定过的外观写进对应区域的 `frontend/e2e/design-*.test.ts`，用 `page.route` 造状态、读 `getComputedStyle` 断言。不新增读源码文本的断言。
8. **构建并提交**：跑 `web` 域测试，再 `npm --prefix frontend run build`，把 `web/dist/` 与源码一起提交。

## 界面标注

指认界面上的某一块时，用 [Agentation](https://agentation.com) 在页面上点中元素、写下意见，复制出 Markdown 直接贴给智能体。复制内容的详略由工具栏 Settings 里的 Output Detail 决定，设一次就存在这台浏览器里：Standard 只有选择器；Detailed 加上 class 与附近文字；Forensic 再加上完整 DOM 路径和计算样式，交给智能体时用这一档。

```powershell
npm --prefix frontend run build:agentation   # 在要用它的那份检出里构建一次
```

然后在页面地址后加 `?agentation=on`，只在当前页面加载标注工具；刷新或重新打开页面不会自动加载，`?agentation=off` 也可用于关闭。

- 产物写到 `build/agentation/peach-agentation.js`，由 `/dev/agentation.js` 提供，口令同 `/dist/`。Agentation 是 PolyForm Shield 许可，只许自用，不随 Peach 分发，所以产物不进 Git、不进独立包，也不放在会被整个打包的 `web/` 下。没构建过的检出里这条路由回 404，页面静默跳过。
- 产物是本机构建的：换检出、升级依赖之后重跑一次，刷新页面即生效。
- 标注里拿不到源文件路径，组件名也被压缩改掉了。要给智能体更稳的抓手，给区块加 `data-component`（Agentation 默认采集的属性之一）。
- 工具自己的全局快捷键已关闭，避免与 Peach 的 Esc、方向键冲突，只用工具栏按钮操作。
- 标注同步到本机 `agentation-mcp`（`http://localhost:4747`），智能体用它的 MCP 工具直接读、回复和标记已处理。在 Claude Code 里注册：`claude mcp add agentation -- npx -y agentation-mcp server`，注册后新开的会话才有这组工具。服务没起时标注存在浏览器里，起来后补传；它只接受回环来源的请求。浏览器询问是否允许页面访问本机上的应用和服务时，选允许。

## 依赖清单

前端有两份清单，各管一件事，版本都精确固定、锁文件进 Git，版本号以清单为准：

- `frontend/package.json`：构建、运行与测试依赖。
- 仓库根 `package.json`：只登记手工 vendor 到 `web/vendor/` 或内联进 `web/index.html` 的包，由 `npm run vendor:web` 同步、`npm run check:vendor` 检查。构建依赖不许混进去（`tests/test_dependency_policy.py` 检查）。

依赖准入规则见 [依赖政策](DEPENDENCY_POLICY.md)，许可信息见仓库根 [THIRD_PARTY_NOTICES.zh-CN.md](../../../THIRD_PARTY_NOTICES.zh-CN.md)。

`frontend/package.json` 的运行依赖：

| 依赖 | 为什么用 |
| --- | --- |
| `react`、`react-dom` | 前端唯一的渲染层；BoardUI 源码是 React 组件，不经兼容层运行 |
| `react-aria-components`、`react-aria` | BoardUI 输入、勾选、开关、下拉与弹层的交互和无障碍语义；`react-aria` 另提供把弹层挂进带 `.peach-react` 容器的 Portal |
| `@internationalized/date` | 日期控件使用的日期类型 |
| `@tanstack/react-query`、`@tanstack/query-core` | 取数与缓存：页面 `prefetch` 与组件 `useQuery` 共用一份缓存；`query-core` 是壳与组件共用的 `QueryClient` 本体，两者版本同步固定 |
| `@tanstack/react-table` | 数据表格的列、排序、分页与行选择状态 |
| `react-router` | 客户端导航与共享浏览器历史 |
| `tailwind-merge` | BoardUI 的 `cx()` 合并类名时去掉互相冲突的工具类 |
| `clsx` | EvilCharts 源码要求的条件类名工具 |
| `@remixicon/react` | BoardUI 组件内置图标 |
| `recharts` | EvilCharts 与图表卡的绘图层 |
| `d3-sankey` | 口味页桑基图的布局计算 |
| `motion` | 界面动效与全站减少动效设置 |
| `sonner` | 全站 Toast 的堆叠与交互 |
| `driver.js` | 安装后教程的逐步指引 |
| `diff` | 复核页逐字比较两段文字 |
| `react-markdown`、`remark-gfm` | 渲染帮助文档片段 |
| `@zumer/snapdom` | 反馈时截取页面画面 |
| `skullet` | 关注管理页读数的等待态占位 |
| `i18next` | 界面文字翻译 |

`frontend/package.json` 的开发依赖：

| 依赖 | 为什么用 |
| --- | --- |
| `vite` | 构建主界面、chunk、独立页面包与界面标注工具 |
| `tailwindcss`、`@tailwindcss/vite` | 按 `src/react/` 里实际用到的类名生成样式 |
| `typescript`、`@types/react`、`@types/react-dom`、`@types/d3-sankey` | 类型检查；注册表、props 与端点响应靠类型在编译期拦住漂移 |
| `vitest` | 前端单测，与 Vite 共用配置解析 |
| `happy-dom` | vitest 的 DOM 环境 |
| `playwright-core` | `frontend/e2e/` 的浏览器驱动，只驱动本机 Chrome、不下载浏览器；用例跑在 `node:test` 上 |
| `oxlint`、`@shadcn/lint`、`outtrue` | `npm run lint`：Oxlint 规则覆盖源码与测试，shadcn 与 outtrue 的设计规则检查自有 React 源码；规则集见 `frontend/.oxlintrc.json`，入口 `frontend/oxlint.config.ts` 只负责接基线。outtrue 的规则仍在调整，升级后重写基线并核对条数变化 |
| `oxc-parser` | 文案检查与翻译检查脚本解析源码 |
| `@sentry/vite-plugin`、`@sentry/cli` | 构建时生成并上传浏览器 source map，用于错误报告还原 |
| `agentation` | 本机界面标注工具，单独构建，不进产物（见 [界面标注](#界面标注)） |

仓库根 `package.json`：

| 依赖 | 为什么用 |
| --- | --- |
| `@videojs/cdn` | 播放器 Video.js 的自托管模块 |
| `swiper` | 照片灯箱的轮播、缩略图与缩放 |
| `@fontsource-variable/inter` | 界面字体 Inter |
| `lucide-static`、`@phosphor-icons/core`、`healthicons`、`remixicon` | 内联进 `web/index.html` 的 SVG 图标 |

React 用例用 `createRoot` 加 `querySelector` 断言真实 DOM，不用 `@testing-library/react`，理由见 [依赖政策](DEPENDENCY_POLICY.md#已评估未采用的候选)。
