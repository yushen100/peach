# API 参考

[English](../../dev/API.md) · **简体中文**

这份文档写给要调用或新增 `/api/*` 端点的贡献者：请求怎么认证、失败时返回什么、列表怎么分页，以及按领域分组的主要端点。页面地址见 [页面地址](ROUTES.md)；用户脚本怎么用见 [浏览器添加 JAV](../guide/JAV_BROWSER.md)。

端点没有逐个列全，完整清单以代码为准：

- 具名路由注册在 `src/peach/routes_*.py`（`@router.get`、`@router.post`、`add_api_route`），由 `src/peach/api.py` 的 `create_app` 按顺序 include。
- 其余 `/api/*` 由 `routes_api.py` 末尾的 `/api/{route:path}` 接住，交给 `src/peach/web_router.py` 的 `GET_HANDLERS`、`POST_HANDLERS` 两张表分派到各域模块。新增一个普通 JSON 端点只需在域模块写处理器、在这两张表登记一行。
- `peach serve --docs` 启动时开放 `/docs`、`/docs/oauth2-redirect` 和 `/openapi.json`。OpenAPI 只列具名路由，经分派表进入的端点在里面只显示成一条 `/api/{route}`。

## 请求约定

### 认证与权限

| 检查 | 规则 | 失败 |
| --- | --- | --- |
| 登录 | 设了访问密码或口令时，请求须带登录会话 Cookie，或口令（查询参数 `t`、请求头 `X-Token`）；开放访问模式不检查 | `401`，`{"error": "unauthorized"}` |
| 同源 | `GET`、`HEAD`、`OPTIONS` 以外的请求，浏览器标的 `Sec-Fetch-Site` 不能是 `cross-site`，带 `Origin` 时须是本机地址或当前隧道地址；不带 `Origin` 的非浏览器客户端放行 | `403` |
| 本机管理 | `/api/configuration/*`、诊断等运行 Peach 那台电脑的配置，只接受本机请求；Docker 部署另接受私有网络，经代理转发的请求一律拒绝 | `403`，`message_code` 为 `api.configuration.openOnHost` |
| 写入端 | 设备是只读副本或处在冲突状态时，写 [ledger](GLOSSARY.md) 的 `POST` 被拒；只因要带请求体才用 `POST` 的只读端点登记在 `READ_ONLY_POST_ROUTES`，照常放行 | `409`，`{"error": "ledger read-only", ...}` |
| 启动迁移 | 服务启动时迁移数据库期间，`/api/*` 与媒体路由不读数据库；`/healthz`、`/api/client-updates` 与反馈接口照常回应 | `503`，`message_code` 为 `api.ledger.migrating`，带 `Retry-After` |
| AI 接口 | `/api/ai-library/*` 拒绝公网来源与代理转发；局域网设备须先登录，非回环地址提交 API Key 须走 HTTPS | `403` |
| 用户脚本 | `/api/jav-browser*` 用配对时生成的专用令牌，放在 `Authorization: Bearer <令牌>`；不授予配置、账号或数据库写入权限 | `401` |

`PEACH_TOKEN` 或 `--token` 指定的口令、会话 Cookie 与访问模式的关系见 [安全说明](../../../SECURITY.zh-CN.md)。新增写端点时，不写数据库的 `POST` 记得登记进 `READ_ONLY_POST_ROUTES`，否则只读副本上的按钮会直接得到 409。

### 响应与错误形状

成功响应是端点自己的 JSON 对象。失败时状态码表达类别，正文至少有 `error`：

```json
{"error": "<按 zh-CN 渲染的原文>", "message_code": "<server 命名空间的键>", "message_params": {}}
```

- 带 `message_code` 的报错由后端抛 `UserFacingError`（`src/peach/user_messages.py`）产生，页面按 `server:<message_code>` 取当前界面语言的译文，缺译文时显示 `error` 原文。成功响应里给人看的一句话同样用 `message` 加这两个字段。做法见 [界面文字与翻译](I18N.md)。
- 表单校验失败返回 `400`，在 `errors` 里按字段给原因，页面写回对应输入框。
- 手动触发的任务撞上正在跑的同一任务返回 `409`，带 `task_key` 和挡路那一轮的 `blocking_run_id`。
- 字段修订冲突返回 `409`，`error` 为 `field revision conflict`，带 `expected_revision` 和当前 `revisions`，页面据此刷新后再让人决定。
- 分派表里找不到的路径返回 `404`，`{"error": "not found"}`。
- 未处理的异常返回 `500`。经应用级异常处理的带 `error_id`（响应头 `X-Peach-Error-ID` 同值），同一编号写进本机错误日志，诊断报告据此对上；分派表里的处理器出错只返回 `{"error": "internal server error"}`，细节记在服务日志。

### 先查状态码，再用 JSON

失败响应也是 JSON。客户端必须先看 HTTP 状态再把正文当结果用：只读副本上的写请求返回 `409` 和错误 JSON，当成成功对象处理会清空选择并重载，用户只看到条目原样回来。批量处置和详情反馈失败时保留当前选择，显示 `error` 给出的原因。前端统一经 `frontend/src/api.ts` 的 `apiGet`、`apiSend`（失败抛 `ApiError`，`status` 与原响应体都在上面），不要自己裸调 `fetch` 解析。

`401` 不一定是 JSON：页面路由未登录时跳登录页，图片等页面资产返回纯文本提示。

### 分页与游标

列表端点各自定义分页参数，常见的是这三种：

| 方式 | 参数与返回 | 例子 |
| --- | --- | --- |
| 偏移分页 | `limit`、`offset`；越界或格式不对时收回允许范围。返回 `items`、`has_more`，多数另带 `total` | `/api/items`、`/api/index`、`/api/follow/tags`、`/api/tag-management` |
| 下一页偏移 | `offset`；返回 `next_offset`，没有下一页时为空 | `/api/media-directory` |
| 游标 | 「最近完成」往前翻用 `before_finished_at` 加 `before_id`，两个必须成对出现，且不能和 `status`、`task_key` 筛选混用 | `/api/tasks` |

`/api/items` 带 `count=0` 时不算总数，只返回 `has_more`；带 `summary_only=1` 时只返回同一筛选下的 `total`、`bytes` 和 `work_total`。馆藏网格先取 `count=0` 的首屏，再单独取统计和后续条目。

需要跨页保持一致的导出用内容摘要：`/api/library-processing/issues` 返回 `revision`，读后续页时传回首页的摘要；同一任务追加、恢复或替换记录后再读会被拒绝，避免拼出混合结果。

### 轮询

每个页面只常驻一处轻量检查 `GET /api/result-updates`，返回结果版本 `result_versions`、入库通知 `ingest_notices`、有没有任务 `busy`，以及在排在跑的任务 `running_tasks`（每个 `task_key` 一项 `{task_key, run_id, status}`，按 `task_key` 排序）。页面有任务时每 5 秒、闲着每 10 秒读一次，失败时逐次拉长间隔，最长 30 秒。其余页面读这份缓存决定要不要开始读自己的任务进度，闲着时不各自轮询。

## 端点

下表按领域列出常用端点，用途只写一句；参数与返回形状以处理器为准。

### 馆藏与详情

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/items` | 馆藏列表与统计，支持全部馆藏筛选参数 |
| GET | `/api/item` | 单个资产详情 |
| GET | `/api/facets` | 侧栏筛选的分面计数 |
| GET | `/api/parts`、`/api/editions` | 分卷组、版本组 |
| GET | `/api/libraries` | 媒体库列表：`id`、`name`、`icon`、`folders`、`metered` 与根目录身份 |
| GET | `/api/sources` | 媒体来源与根目录状态 |
| GET | `/api/index` | 人物、厂牌、系列、标签等名册 |
| GET | `/api/entity`、`/api/photos` | 实体资料与图集；接受 `kind` 加 `id`，也接受 `kind` 加 `name` |
| POST | `/api/item-edit` | 编辑资产资料，带字段修订检查 |
| POST | `/api/item-tag` | 增删资产标签 |
| POST | `/api/batch` | 批量处置（含回收站标记的还原） |
| POST | `/api/entity-merge`、`/api/entity-alias`、`/api/entity-name` | 合并实体、改别名、改名 |
| GET、POST | `/api/playlists`、`/api/playlist` | 播放列表 |
| POST | `/api/play`、`/api/activity`、`/api/watch-later`、`/api/feedback` | 播放与个人记录 |
| POST | `/api/reveal` | 在运行 Peach 的电脑上打开文件位置；没有桌面环境时返回服务端位置与资产 ID |

馆藏查询的 `library` 是持久 `library_id`，未知 ID 得到空结果。`/api/items` 和 `/api/item` 的资产带 `root_id`、`library_id`，版本和分卷仍用各自的资产 ID。`/api/sources` 的来源行在 `roots` 里给出每个根目录的 `root_id`、`library_id`、状态和检测时间；`offline_roots` 列出确认离线的根目录，`offline` 只在全部根目录离线时出现。媒体访问因离线失败时，响应也带对应 `root_id`。

### 文件浏览

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/media-directory` | 列出媒体根或某个目录 |
| POST | `/api/media-directory` | 新建目录、重命名、移动、移入或还原文件回收站 |
| GET | `/api/media-directory/trash` | 汇总各媒体根的文件回收站与馆藏回收站标记 |

- 不带参数时列出已配置并映射的媒体根，不探测挂载；Windows 下已配置为网盘来源的盘符根可直接浏览，系统盘根被排除。
- 参数：`root` 是持久根 ID，`relative` 是根内相对目录，`offset` 是分页位置；`asset` 按数据库定位父目录与文件，优先于调用方给的目录。带 `sort` 时整个目录排序后再分页，文件夹在前，排序键为 `name`、`type`、`size`、`modified`、`created`、`duration`、`resolution`；`dir` 指定方向，`q` 按名称筛选，`column_filters` 是列筛选，`limit` 每页条数最多 500。
- 返回 `roots`、`root`、`relative`、`directories`、`files`、`offset`、`next_offset`、可空的 `read_only`，以及 `total` 和列分面计数。条目带名称和可空的 `modified_at`、`created_at`（Unix 秒），文件另带可空的 `size`（字节）与 `asset_id`；已登记的文件附数据库里的 `duration`、`width`、`height`。`state` 取 `roots`、`ready`、`unmapped`、`denied`、`missing`、`timeout`、`unreachable`；定位时带 `focus_name`，无映射时保留 `last_path`。
- 读目录不打开媒体内容、不写数据库或文件；绝对路径、越出父级和越界的符号链接一律拒绝。写操作只在同一个已配置媒体根内进行，不覆盖目标，受只读副本限制；移动已登记的文件会更新它在数据库里的路径并保留资产 ID。批量操作逐项返回结果，未完成的项保留可重试状态。
- 文件回收站在原媒体根上隔离文件并记住原位置。已隔离的文件在汇总里只出现一次；文件经 `POST /api/media-directory` 按原媒体根和记录 ID 还原，馆藏回收站标记经 `POST /api/batch` 还原。

### 播放、字幕与预览

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET、HEAD | `/stream` | 播放本地或网盘媒体，支持 Range |
| GET | `/api/stream-plan` | 是否改走 HLS 及其片段计划 |
| POST | `/api/stream-cancel` | 结束一个播放会话，停掉它的转码 |
| GET | `/api/player/recent` | 最近播放、续播位置与卡片资料，不缓存 |
| GET、PUT | `/api/subtitles/memory` | 读取、保存某个视频的字幕选择 |
| GET | `/api/assets/{id}/subtitles` | 列出资产可用的字幕 |
| GET、HEAD | `/api/assets/{id}/subtitles/{index}` | 读取一条字幕，转成 WebVTT |
| POST | `/api/subtitles/convert` | 把上传的字幕转成 WebVTT |
| GET | `/api/subtitles/search` | 按界面语言搜索在线字幕 |
| GET | `/api/timeline` | 时间轴预览的索引 |
| GET、HEAD | `/timeline` | 时间轴预览的一帧 |
| POST | `/api/external-playback`、`/api/local-playback` | 生成外部播放器地址；在运行 Peach 的电脑上用本机播放器打开 |

- `/api/subtitles/memory?video=` 的 `video` 写成 `item:<资产 ID>` 或 `follow:<帖子 ID>:<main 或媒体序号>`。`PUT` 的 `selected` 是轨道键，`null` 表示关闭；可附 `track: {key, name, text}` 保存转换后的 WebVTT。读取返回 `selected` 和 `tracks: [{key, name, src}]`，字幕内容经 `src` 读取。视频标识无效返回 400，视频或字幕不存在返回 404。
- `/api/assets/{id}/subtitles` 合并已登记的字幕与视频同目录下即时发现的配对字幕，按路径去重，不进子目录，不写数据库。返回的 `id` 按文件名稳定，`legacy_id` 用来恢复已保存的登记轨道选择。`src` 里的 `track` 参数绑定文件身份，目录内容变化不改变取到的字幕；文件消失或身份无效返回 404。支持 SRT、ASS、SSA、VTT，单个文件读取上限 4 MiB；未获授权的媒体目录不参与发现。
- `/api/timeline?id=<资产 ID>` 对已有的外部预览返回 `source`、`frames`、`estimated`、`cues`：`cues` 每项为 `[开始秒数, 结束秒数]`，`interval` 为 0，`columns`、`rows` 为 1；只有 JPG、按默认间隔估算出来的预览标 `estimated: true`。Peach 自己的缓存返回固定间隔与拼图尺寸。同时有自有缓存时，外部预览的索引还带 `fallback`。
- `/timeline?id=<资产 ID>&s=<帧号>&source=<来源>` 返回裁好的 JPEG；自有缓存的 `source` 为 `peach`，`s` 是拼图编号。支持 `HEAD`、`ETag` 与私有缓存复验。预览格式见 [视频预览](VIDEO_PREVIEWS.md)。

### 关注、想要与 JAV

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/follow` | 关注更新列表 |
| GET | `/api/follow/tags`、`/api/follow/authors` | 在线标签、作者 |
| POST | `/api/follow/source`、`/api/follow/creator` | 管理关注来源与创作者 |
| POST | `/api/follow/tag` | 给关注条目增删或恢复标签 |
| GET、POST | `/api/feeds`、`/api/feeds/source` | 订阅源 |
| GET、POST | `/api/wants` | 「想要」清单 |
| GET | `/api/wants/magnets` | 为「想要」的作品查磁力 |
| GET | `/api/jav/detail`、`/api/jav/resources`、`/api/jav/reviews` | 库外作品详情、资源与评论 |
| GET | `/api/jav/releases`、`/api/jav/discoveries`、`/api/jav/catalog` | 新作、探索、在线目录 |
| GET | `/api/resources/search` | 按番号搜资源 |
| GET、POST | `/api/downloads` | 下载任务列表与提交 |
| POST | `/api/downloads/postprocess` | 重试入库后的整理 |

- `/api/wants/magnets` 与 `/api/jav/resources` 接受 `retry_source`：只能是上次返回的可重试来源之一，返回合并后的资源和失败状态。`/api/jav/detail` 的 `part=preview` 只刷新预告，`part=metadata&refresh=1` 只刷新资料。
- `POST /api/follow/tag` 接受 `id`、`operation`（`add`、`remove`、`restore`）和 `tag`，返回当前条目及其作品组。`remove` 保存单条隐藏，`restore` 撤销来源标签的隐藏。标签名 1 至 80 个字符，不含逗号或控制字符；每条内容最多 100 个手动标签。内容响应带 `custom_tags` 和 `blocked_tags`，来源资料保留原词。

### 用户脚本

用户脚本端点都用专用令牌（见上文「认证与权限」），返回带 `Cache-Control: no-store`。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/jav-browser` | 单个番号的状态 |
| POST | `/api/jav-browser` | 加入下载队列 |
| GET | `/api/jav-browser/identify` | 批量查询页面上番号的 Peach 状态 |
| GET | `/api/jav-browser/active` | 进行中与最近结束的任务 |
| POST | `/api/jav-browser/dismiss` | 确认已结束的任务 |
| POST | `/api/jav-browser/postprocess` | 重试这个番号失败的整理 |
| POST | `/api/jav-browser/want` | 登记进「想要」 |
| GET、POST | `/api/jav-browser/performer` | 认出女优页对应的人物，开关她的「订阅新作」 |
| GET | `/api/jav-browser/updates` | 运行版本、发行版与脚本版本快照 |
| POST | `/api/jav-browser/errors` | 写入脚本的请求失败记录 |
| GET、POST | `/api/configuration/jav-browser` | 本机配对设置（本机管理） |

- **加入**：只校验本机配置并保存队列，网盘能力探测与提交在后台进行，状态查询不等远端提交。状态里可选的 `download` 只投影任务状态、标签、当前阶段 `phase`、下载进度、整理状态与更新时间；下载进度取后台最近一次网盘对账，阶段取任务里程碑。连接异常时保留最近一次确认的阶段，没要求整理的显示跳过。
- **自动重试**：等待期间状态带 `retry_at`（ISO-8601 UTC）、`retry_attempt`、`retry_limit`，任务仍算进行中；用尽后带 `retry_exhausted: true`，保留失败与手动入口。重试规则见 [浏览器添加 JAV](../guide/JAV_BROWSER.md)。
- **无资源**：直连来源都答复了仍没有可下载的磁力才记为无资源；有来源没查成时资源搜索接口用 `unfetched_sources` 列出它们。
- **进行中列表**：`active` 不需要番号，一次返回所有进行中的任务，含浏览器队列里排队或搜索中的番号，以及各入口提交、带番号、仍在下载或整理的下载任务。最近 10 分钟内结束的任务带终态留在列表里；由浏览器添加的结束后一直保留到在脚本里确认，别处提交的只留 10 分钟。结束项带 `ended_key`（任务编号或番号加结束时间）与 `dismissed`，确认过的仍列 10 分钟。每项与单个状态同一结构，最多 200 项。没生成下载任务的「未找到资源」与搜索失败也保留到确认。
- **确认**：`{"keys": [...]}` 逐条确认 `ended_key`，`{"all": true}` 确认此刻之前结束的全部结果，返回新的任务列表。确认只记已读，不影响进行中的任务；任务再次结束时按新的结束时间重新列出。已读记录存在本机状态目录的 `jav-browser-ended.json`，各窗口与重启后共用。
- **想要**：`POST /api/jav-browser/want` 接收 `{"code": "..."}`，返回状态结构并带 `want: {phase, created}`。单个状态与 `identify` 带 `want`：未登记为 `null`，否则是清单上的阶段（`searching`、`unreleased`、`given_up`、`acquired`）。决策见 [ADR-0161](../adr/0161-browser-add-registers-wants.md)。
- **重试整理**：`POST /api/jav-browser/postprocess` 接收 `{"code": "..."}`，与任务中心的「重试整理」同一入口；没有失败的整理时返回 400。
- **女优页订阅**：`GET /api/jav-browser/performer?source_url=…&names=…` 与 `POST`（正文 `{"source_url": "…", "names": [...], "enabled": true}`）都返回 `{name, entity_id, following, avatar?}`。支持 JavDB 演员页、DMM 女优片单与 MISSAV 女优页。认人先看页面编号的持有者，再按名字认正名或唯一别名；编号无人持有时新建人物并绑上编号。只有名字时，同名不止一位、搜不到或 JavDB 冷却中返回 400 与原因。未订阅的 MISSAV 女优页另带 `selection_url`，脚本据此打开已填好艺名的订阅搜索页。规则见 [ADR-0143](../adr/0143-userscript-performer-pages-subscribe.md)。
- **错误记录**：`POST /api/jav-browser/errors` 只收白名单字段（发生时间、事件标识、脚本版本、站点标识、番号、操作类型、耗时、HTTP 状态），不含令牌、账号、完整来源地址、页面正文或原始异常。每批最多 10 条，服务端每分钟最多收 20 条并按事件标识去重，只写本机 `errors-*.log`，随诊断报告导出。
- **版本**：`/api/jav-browser/updates` 不需要番号，返回运行与发行版、脚本版本快照，不暴露修复明细。

### 标签与复核

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/tag-management` | 标签词表：ID、名称、分类、别名、资源数、隐藏状态与重复组 |
| POST | `/api/tag-management/preview` | 只读预览改名、合并、隐藏、屏蔽的计划 |
| POST | `/api/tag-management` | 带预览的 `token` 执行写入 |
| GET | `/api/review` | 复核队列 |
| POST | `/api/review/decision` | 提交复核结论 |
| GET | `/api/review/auto-landings` | 列出仍在的自动写入 |
| POST | `/api/review/auto-landings/revert` | 撤回选中的自动写入 |

- **标签管理**：写入只接受预览返回的 `token`，数据变化后计划失效，须重新预览。在线词表用 `scope=online`，在线标签 ID 是稳定的来源词键，本地标签 ID 是实体 ID；在线支持 `block`、`unblock`，返回的标签带 `blocked`。写入检查外键变化，拒绝本次操作新增的关联违规。
- **标签分页**：不带 `limit` 时返回完整的 `items` 和 `duplicate_groups`；带 `limit` 时分页，参数为 `scope`（`local` 默认、`online`）、`limit`（1 至 600，无效时 20）、`offset`、`q`（名称与别名，统一字符宽度、空白和大小写）、`category`（空或 `all` 为全部）、`state`（`active` 默认、`hidden`、`blocked`，屏蔽优先于隐藏）、`view`（`cloud` 按资源数倒序默认，`alphabet` 按名称）。返回当前页 `items`、筛选后的 `total`、`has_more`、实际 `limit` 和 `offset`；`categories` 是当前搜索和状态下的分类计数，不随所选分类缩小；`duplicate_groups` 只对本地给出完整重复组。搜索、状态、分类和排序都在分页之前，超出末页时 `items` 为空、`total` 照给。`/api/index?kind=tags` 与 `/api/follow/tags?types=all` 也返回筛选后的完整标签数 `total`。
- **撤回自动写入**：`GET /api/review/auto-landings` 逐条列出 [ADR-0139](../adr/0139-verification-differences-settle-by-rule.md) 两条规则仍在生效的自动写入（作品、封面地址、写入的字段与值、写入前的值或补上的标签、规则与时间）。带 `items=<决定键>`（换行分隔）时只读返回要改回的值、要删的标签、写入后已被改过或删除因而不动的作品，以及计划摘要 `token`。`POST …/revert` 接收 `items` 与 `token`，在写锁里重算计划，对不上返回 400 要求重新预览；对上后先备份数据库再撤回，返回备份文件名与未改动的作品。列表里没有的决定键一律拒绝，只读副本拒绝撤回（[ADR-0141](../adr/0141-review-page-reverts-settlement-writes.md)）。其他自动写入来源用 `scripts/revert_auto_landing.py` 撤回。

### 任务与后台

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/result-updates` | 全站轻量检查，见上文「轮询」 |
| GET | `/api/tasks` | 任务中心：在跑、跳过、最近完成 |
| GET | `/api/tasks/{run_id}` | 一轮任务的详情 |
| POST | `/api/tasks/{run_id}/control` | 暂停、继续、取消 |
| GET、POST | `/api/library-processing` | 馆藏处理的状态与控制 |
| GET | `/api/library-processing/issues` | 馆藏处理的问题记录，分页见上文 |
| POST | `/api/scraping/check-all` | 检查全部来源连接 |
| GET | `/api/background-issues` | 待处理事项 |
| GET | `/api/notification-context` | 通知中心的配置建议与启动诊断摘要 |

- `POST /api/library-processing` 按 `job_id` 暂停、继续、取消或归档结束提示。`stopping` 仍占着当前范围，`cancelled` 不自动恢复。`scope=new` 在启动时解析成固定的资产集合，不能和 `asset_ids` 或失败重试混用。状态只返回新入库数量，不下发内部处理路径。
- `POST /api/scraping/check-all` 带 `retry_failed: true` 时只重检上一轮没取到的网络与 HTTP 目标，其余结果保留；登录和冷却问题走各自的恢复入口。
- 顶栏通知中心用 `/api/background-issues` 的待处理事项和 `/api/result-updates` 的入库通知，展开后才读 `/api/player/recent`。`/api/notification-context` 的配置建议与诊断摘要只给运行 Peach 那台电脑上的客户端，不缓存。

### 配置

以下端点都要求本机管理，写请求另要求同源，除非单独说明。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET、POST | `/api/configuration` | 读取、保存配置 |
| GET、POST | `/api/configuration/startup` | 开机启动与系统快捷方式 |
| GET | `/api/configuration/storage` | 存储状态 |
| POST | `/api/configuration/storage/measure`、`…/clean`、`…/policy` | 统计占用、按类别清理、保存容量保护 |
| GET | `/api/configuration/storage/external-cache` | 只读 CloudDrive 缓存目录 |
| POST | `/api/configuration/storage/relocate` | 迁移数据目录 |
| GET、POST | `/api/configuration/ledger-backups`、`…/backup`、`…/restore` | 数据库备份与恢复 |
| GET、POST | `/api/configuration/downloads/qbittorrent/check` | 检查 qBittorrent 连接 |
| GET、POST | `/api/configuration/cloud-proxies` | CloudDrive 账号的 API 与数据代理 |
| POST | `/api/configuration/smb/test` | 测试 SMB 共享 |
| GET、POST | `/api/configuration/community-sharing` | 社区共享的参与状态 |
| GET | `/api/configuration/updates` | 更新检查结果 |
| POST | `/api/configuration/docker-update` | Docker 一键更新 |
| POST | `/api/configuration/upgrade-repairs/retry` | 重试升级后修复的失败项 |
| GET | `/api/configuration/upgrade-repairs/review` | 下载修复复核记录（JSON） |
| POST | `/api/configuration/access` | 访问方式与密码 |
| POST | `/api/configuration/access/first` | Docker 首次访问设置 |
| POST | `/api/configuration/access/token/rotate` | 更换访问口令 |
| GET | `/api/configuration/certificate` | 本机 CA 的指纹、到期日与手机下载二维码 |
| GET | `/api/configuration/certificate/peach-local-ca.crt` | 下载本机 CA 公开证书 |
| GET | `/api/client-updates` | 运行版本、更新、修复与启动迁移状态 |

- **分区读取**：`GET /api/configuration` 的可选区域各自读取，失败的区域省略，在 `section_errors[区域键]` 给出 `title`、`message`、`error_id`，其余字段照常返回。`include_startup=0` 略过系统快捷方式的读取，设置页由此先出页面，打开「应用与维护」时再读 `/api/configuration/startup`；不带这个参数时仍包含 `startup`。
- **媒体库**：配置与首次设置里的媒体行接受 `root_id`、`library_id`；新增媒体库用新的 ID，同名不合并。既有根目录改实际位置必须附 `change_mode: "relocate"`，保留原数据库路径前缀；添加另一个目录时省略根目录身份。同一 `library_id` 的各行名称与图标必须一致。非法路径、归属或身份按字段错误返回，不写配置。
- **下载**：`downloads.problems` 列出地址、凭据与渠道探测的问题，`downloads.config` 保留可修正的已保存地址与有效偏好。写入下载配置时严格校验地址，非法端口返回 400，设置文件与凭据保持原样。`downloads.qbittorrent` 只返回用户名、密码是否已保存，不回密码；检查端点只登录并读版本和默认保存目录，不提交任务。
- **存储**：容量数值是整数 GiB，`0` 表示用自动的磁盘保留值或不设总量上限；`enabled` 是容量保护总开关，默认开启。外部缓存目录只读，Peach 不删除它；未配置、远程地址、权限不足或路径不可读返回 400。字段或目录无效返回 400，跨站请求返回 403，统计或清理已在运行时返回 409。规则见 [运行与配置](../deploy/OPERATIONS.md)。
- **CloudDrive 代理**：`GET` 返回已添加媒体库对应的账号、API 与数据代理、未匹配的媒体库和账号修订号，不回显代理密码；没填 CloudDrive2 地址时返回空列表与 `configured: false`。`POST` 接受账号 `id`、`revision` 和本次修改的 `api`、`data`，写回 CloudDrive 后返回该账号当前状态，修订号对不上返回 409。
- **SMB 测试**：接受共享地址与连接字段，验证只读目录访问，返回 `readable` 和最多 500 个可进入的子目录名。地址无效 400，无读取权限 403，共享不可达 502；不回显密码，配置读取只给账号、加密要求与密码是否已保存。
- **社区共享**：`GET` 返回馆藏研究 `library` 与公开资料 `metadata` 两类的实际状态。开启时 `POST {enabled: true, consent: true, library: {token, schema}, metadata: {token, schema}}`，两份凭据都有效才保存；关闭只需 `{enabled: false}`。响应带两类状态和 `failed` 列表，保存失败时能看出哪一类仍在参与。两份凭据分别由各自的预览端点生成。
- **Docker 一键更新**（[ADR-0140](../adr/0140-docker-one-click-update-via-watchtower.md)）：容器里的 `/api/configuration/updates` 在 Docker Hub 的版本号标签与 `edge` 指向同一镜像之前返回 `state: pending`；有新镜像时多一个 `one_click`，其 `available` 表示镜像标签是 `edge`、令牌已生成且探测得到 Watchtower，不可用时 `reason` 说明原因，没启用 Watchtower 时为空。`POST /api/configuration/docker-update` 请 Watchtower 异步拉取并重建容器，返回 202 与 `state: updating`；条件不满足、Watchtower 拒绝令牌或正忙返回 409。非 Docker 部署返回 404，从不回传令牌。
- **首次访问设置**（[ADR-0149](../adr/0149-docker-first-access-setup.md)）：`/api/configuration/access/first` 只用于已完成首次设置、还没有访问策略的 Docker 部署，不要求登录。正文 `{mode, password, confirmation, next}`，`mode` 为 `password` 或 `open`；成功后写入访问策略，返回站内地址 `url`，设了密码时同时下发会话 Cookie。非 Docker 返回 404，已有策略返回 409；来源不是本机或私有网络、带代理转发头或不同源时返回 403；密码问题按 `errors.password`、`errors.confirmation` 返回 400。
- **更换口令**：运行中的服务立即改用新口令。口令由 `--token`、`PEACH_TOKEN` 指定，或这次启动没有口令时返回 409，访问设置读不出时也返回 409。新口令 `token` 只在这一次响应里出现（`Cache-Control: no-store`），另有访问方式 `mode` 和被登出的其他设备数 `signed_out`。配置读取的 `api_token` 只给 `rotatable`、`reason`、`paired`，不回显口令。
- **证书**：`/api/configuration/certificate` 返回本机 CA 的 SHA-256 `fingerprint`、到期日 `not_after`、下载路径与二维码：`phone_url` 是带 10 分钟签名的下载地址，`qr` 是模块矩阵。没有 HTTPS 服务或没有 CA 时返回 404，配置读取里的 `certificate` 为 null。`peach-local-ca.crt` 只下发 CA 的公开证书，任何私钥都不经过它；带有效签名 `k` 时不需要登录，签名无效或过期返回 403，不带签名时要求登录。
- **客户端更新状态**：`/api/client-updates` 要求登录（不要求本机），返回运行版本与构建标记、发行版检查结果、安装状态、用户脚本版本、自动修复状态和启动迁移状态（进行中带阶段 `stage`，备份阶段另带百分比 `progress`），不触发外部检查。修复重试与复核记录限本机；没有复核记录时返回 404。

### AI

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET、POST | `/api/ai-library/connections` | AI 服务连接 |
| POST | `/api/ai-library/connections/verify`、`…/models` | 验证连接、读取模型目录（只读） |
| POST | `/api/ai-library/openai/oauth` | 发起 ChatGPT 订阅授权 |
| GET、POST | `/api/ai-library/prompts`、`/api/ai-library/custom-tasks` | 任务提示词与自定义任务 |
| POST | `/api/ai-library/search-plan` | 把自然语言转成筛选条件 |
| GET、POST | `/api/ai-library/assets/{asset_id}` | 读取作品的 AI 结果；发起翻译或标签任务 |
| POST | `/api/ai-library/assets/{asset_id}/approve` | 采纳候选 |
| GET | `/api/ai-library/usage` | Peach 记录的请求与 token，按日期和服务汇总 |
| GET | `/api/ai-library/account-usage` | 服务商账户用量 |

组织用量由服务端用环境变量 `OPENAI_ADMIN_KEY` 或 `ANTHROPIC_ADMIN_KEY` 读取；DeepSeek 用已连接的 API Key 读当前余额；ChatGPT 订阅额度只能在官方用量页查看。连接与任务的设计见 [ADR-0180](../adr/0180-ai-library-tasks-and-official-connections.md)。

## 媒体端点的响应头

`/stream`、`/follow-stream`、封面、图片等媒体端点不属于 JSON 约定，各自返回媒体内容。共同的安全规则：

- 远程媒体代理拒绝 HTML、SVG、XML 和未声明类型的内容；普通媒体与 HLS 清单使用被动响应策略。旧的磁盘缓存同样校验类型，缓存字节可以复用，浏览器须回源复验。
- 图像响应及其 304 带 CSP `sandbox` 与 `nosniff`。
- 浏览器第一次取得当前媒体策略下的 HTML 页面时，收到只清缓存的 `Clear-Site-Data`；策略 Cookie 防止反复清理，登录和偏好不受影响。不支持这个响应头的浏览器需要手动清理旧的站点缓存。
