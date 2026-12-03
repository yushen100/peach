# 页面地址

[English](../../dev/ROUTES.md) · **简体中文**

这份文档列出浏览器地址栏里能打开的 Peach 页面：每个页面的规范地址、详情对象的身份、播放上下文、设置分区和旧地址的改写。读者是改前端路由、写站内链接或排查「这个地址该打开什么」的贡献者。`/api/*` 端点与请求约定见 [API 参考](API.md)；页面怎么挂载见 [前端](FRONTEND.md)；各功能怎么用见 [文档地图](../README.md) 的使用指南部分。

地址规则：

- 路径标识对象或页面，查询参数表达筛选、排序与[播放上下文](#播放上下文)。名称只用于展示和检索，不进路径。
- 页面与名册是一层路径（`/performers`、`/tasks`），对象详情是对象种类加 ID 的两层路径（`/assets/:id`）。数据管理工具（`/data-cleanup/organize`）与设置分区（`/settings/playback`）用两层路径表示「上级页面 / 子页」，不是详情。
- 服务端按 `src/peach/routes_pages.py` 给每个页面地址回同一份页面壳，前端按 `frontend/src/react/router/managed-routes.tsx` 挂页面；标题与侧栏高亮登记在 `frontend/src/history/route-meta.ts`，旧地址改写在 `frontend/src/history/canonical-path.ts`。新增页面时三处一起改。

## 详情对象

| 对象 | 规范地址 | 身份 |
| --- | --- | --- |
| 资产 | `/assets/:id` | [ledger](GLOSSARY.md) 中的一条媒体记录；同一作品的不同文件版本各有 ID |
| 作品 | `/works/:code` | 规范番号；一个作品可对应多个资产 |
| 关注条目 | `/posts/:id` | 关注来源的一条帖子，包含视频或图片 |
| 艺人 | `/performers/:id` | `performer` [实体](GLOSSARY.md)，含女优等艺人 |
| 厂牌、片商 | `/studios/:id` | `studio` 实体；资料按厂牌与上级片商关系展示 |
| 创作者 | `/creators/:id` | `creator` 实体，含 FC2 卖家与动画作者 |
| 事务所 | `/agencies/:id` | `agency` 实体 |
| 系列 | `/series/:id` | `series` 实体 |
| 本地标签 | `/tags/:id` | `tag` 实体；聚合相关资产与图片 |

- 数字 ID 不包含名字。实体改名沿用同一地址；被合并的 ID 跳到最终身份。来源中的人物或厂牌没有本地身份时只显示名称，不生成链接。
- 作品路径使用规范番号，例如 `/works/ABP-968`；服务端把其他写法跳到规范写法。资产和帖子使用正整数 ID。不存在或种类不匹配的实体 ID 返回 404。
- 站内详情链接在当前页面上打开覆盖层，关闭时回到来源地址，保留查询参数、页内锚点和背景页面的滚动位置。未被控件接管的普通详情链接也走这一入口；带修饰键、新窗口打开与下载链接沿用浏览器行为。
- 从文件管理弹窗打开已收录的作品，关闭详情后回到原目录、页码和滚动位置。浏览和关闭文件管理弹窗不改变当前地址与筛选。
- 管理区的锚点链接走站内导航，等目标页内容与字体就绪后平滑滚动；系统开启减少动态效果时直接定位。

## 浏览入口

| 地址 | 用途 |
| --- | --- |
| `/` | 全部馆藏，含本地硬盘与已挂载网盘 |
| `/?browse=folders` | 按原目录浏览；`folder` 指定目录，`folder_recursive=0` 只看当前层 |
| `/?jav=1` | JAV 馆藏 |
| `/jav?tab=wants` | JAV「想要」清单 |
| `/jav?tab=releases` | JAV 新作 |
| `/jav?tab=discover` | JAV 探索 |
| `/jav?tab=online` | JAV 在线目录 |
| `/ai` | AI 助手；`ask` 带入初始输入 |
| `/follow` | 关注更新；作者、来源、标签和观看状态用查询参数 |
| `/wall` | 视频播放墙 |
| `/immerse` | 沉浸浏览；`id` 指定起始资产 |
| `/performers` | 艺人名册；`scope=online` 看在线来源；`category=animation` 是动画作者 |
| `/studios` | 厂牌、片商名册 |
| `/creators` | FC2 卖家名册 |
| `/agencies` | 事务所名册 |
| `/series` | 系列总览，可切换到厂牌、事务所页签 |
| `/tags` | 本地标签；`scope=online` 看在线标签 |
| `/playlists` | 播放列表 |
| `/unseen` | 没看过 |
| `/watch-later` | 稍后看 |
| `/flagged` | 已标记 |
| `/junk-files` | 垃圾文件 |
| `/trash` | 回收站 |

`/jav` 不带 `tab` 或带 `tab=library` 时改写成 `/?jav=1`，馆藏只有这一个地址。事务所和系列名册默认不在侧栏，可在外观设置里添加入口。

### 查询参数

列表页的筛选、排序与范围都写在地址里，点开详情再退出时沿用原列表、滚动与筛选状态。下面只列含义不直观的键。

| 页面 | 参数 | 含义 |
| --- | --- | --- |
| 馆藏 | `library` | 持久的媒体库 ID；未知 ID 得到空结果 |
| 馆藏 | `year` | 发行年份，逗号分隔可多选（`year=2024,2023`）；`year=none` 是未知年份。按发行日期算，不按入库日期 |
| JAV 探索 | `scope` | `library` 看馆藏，`external` 看外部发现 |
| JAV 探索、新作 | `code`、`column_filters` | 按番号与表头条件筛选当前结果；`column_filters.taste.range` 是 0–1 的口味分区间 |
| JAV 探索 | `q`、`tag`、`sort`、`dir` | 搜索词、标签、排序键与方向 |
| JAV 在线目录 | `performer` | 按艺名查找 DMM 艺名页；命中多个时可在页面上切换 |
| JAV 在线目录 | `actress`、`maker`、`genre` | DMM 的艺人、厂牌和类别编号；`genre` 逗号分隔取交集 |
| JAV 在线目录 | `date` | 按日本时间的配信日筛选 |
| JAV 在线目录 | `code`、`status`、`column_filters` | 只筛当前页：番号、`released` 或 `preOrder`、发行日期与时长范围。起止日期相同时改用 `date` 查单日目录 |
| JAV 在线目录 | `sort`、`dir` | 不带时沿用来源的时间顺序；带上时在本页按时间、时长或番号重排 |

在线目录只查询，不登记作品或订阅；功能说明见 [JAV 新作与探索](../guide/JAV_DISCOVERY.md)。

## 播放上下文

| 地址示例 | 上下文 |
| --- | --- |
| `/assets/30741?playlist=7` | 播放列表 7 |
| `/assets/30741?mix=30740` | 以资产 30740 为起点的 Mix |
| `/assets/30741?parts=30740` | 资产 30740 所在分卷组 |
| `/assets/30741?editions=30740` | 资产 30740 所在版本组 |

路径始终标识当前资产。播放器换条时更新路径里的 ID，查询参数里的队列键标识队列来源。复制播放地址时保留当前时间与队列上下文。

## 设置与管理

| 地址 | 用途 |
| --- | --- |
| `/settings`、`/settings/appearance` | 外观与导航 |
| `/settings/playback` | 浏览与播放 |
| `/settings/jav` | JAV 与新作 |
| `/settings/search` | 搜索与推荐 |
| `/settings/content` | 内容显示 |
| `/settings/library` | 媒体库与入库 |
| `/settings/subscriptions` | 来源与订阅参数 |
| `/settings/ai` | AI 接入、任务与提示词、用量 |
| `/settings/ai/authorization` | ChatGPT 授权结果页，完成后返回 AI 接入；只在运行 Peach 的电脑上可用 |
| `/settings/downloads` | 下载渠道 |
| `/settings/network` | 网络与访问 |
| `/settings/maintenance` | 应用与维护 |
| `/settings/maintenance/repairs` | 修复与迁移，从「应用与维护」进入 |
| `/settings/diagnostics` | 系统诊断 |
| `/subscriptions` | 关注管理；`tab=add` 是添加关注 |
| `/sources` | 来源和凭证 |
| `/tasks` | 任务中心与下载进度。`?downloads=reconciliation#cloudDownloads` 列出等待恢复对账的下载，条目恢复后移出该列表。 |
| `/stats` | 馆藏统计。`tab=coverage` 打开资料覆盖，`metric=thumb&state=missing` 列出未抽帧的视频。`breakdown=recent` 打开最近看过的作品。明细表支持 `q` 搜索、`sort` 与 `dir` 排序、`page` 与 `limit` 分页。 |
| `/taste` | 口味分析 |
| `/review` | 人工复核 |
| `/data-cleanup` | 数据管理概览 |
| `/data-cleanup/organize` | 文件整理与批次历史 |
| `/data-cleanup/resource-sync` | 核对文件与馆藏记录 |
| `/data-cleanup/orphan-records` | 文件已丢失、仍有个人记录的作品 |
| `/data-cleanup/media-repair` | 媒体修复 |
| `/data-cleanup/links` | 链接检查 |
| `/data-cleanup/batch-delete` | 按女优批量删除 |
| `/duplicates` | 重复文件 |
| `/quality-goals` | 高清版目标 |
| `/login` | 登录 |

- `/settings/<分区>` 的分区 ID 由 `frontend/src/history/settings-route.ts` 与 `routes_pages.py` 共同登记，未登记的分区返回 404。旧链接里的中文分区名（`?section=下载渠道`）照旧能打开对应分区。
- 设置分区可直接打开、刷新和前进后退。偏好分区（外观、播放、JAV、搜索、内容）从当前页面打开时保留背景页面；其余配置分区复用配置页及其本机管理检查。

## 兼容地址

旧地址都改写到规范地址，保留查询参数；后退前进时背景信息留在历史条目中。

| 旧地址 | 规范去处 |
| --- | --- |
| `/item/:id` | `/assets/:id` |
| `/jav/movie/:code` | `/works/:code` |
| `/follow/item/:id` | `/posts/:id` |
| `/mix/:seed/:item`、`/parts/:seed/:item`、`/editions/:seed/:item` | `/assets/:item` 加相应队列参数 |
| `/playlists/:playlist/:item` | `/assets/:item?playlist=:playlist` |
| 实体的姓名、别名路径（`/performers/<名字>`） | 对应数字 ID 地址 |
| `/performers/` 等名册地址带尾斜杠 | 去掉尾斜杠 |
| `/activity` | `/tasks` |
| `/scraping` | `/sources` |
| `/follow-manage` | `/subscriptions` |
| `/configuration` | `/settings/library` |
| `/diagnostics` | `/settings/diagnostics` |
| `/resource-sync` | `/data-cleanup/resource-sync` |
| `/subscriptions?tab=tags` | `/tags?scope=online`，去掉 `tab`、`page`、`sort`、`dir` |
| `/subscriptions?tab=wants` | `/jav?tab=wants` |
| `/subscriptions?tab=source` | `/settings/subscriptions` |
| `/jav`、`/jav?tab=library` | `/?jav=1` |
| `/data-cleanup#organize` | `/data-cleanup/organize` |
| `/data-cleanup#mediaRepair` | `/data-cleanup/media-repair` |
| `/data-cleanup#link-manager` | `/data-cleanup/links` |
| `/data-cleanup#resource-sync` | `/data-cleanup/resource-sync` |
| `/data-cleanup#orphan-records` | `/data-cleanup/orphan-records` |
| `/data-cleanup#batch-delete` | `/data-cleanup/batch-delete` |

从 `/item/:id` 到 `/diagnostics` 的各行由服务端用 307 跳转，浏览器直接打开也成立；`/resource-sync` 及以下各行由前端改写。`/data-cleanup#…` 的锚点表在 `frontend/src/cleanup-routes.ts`。
