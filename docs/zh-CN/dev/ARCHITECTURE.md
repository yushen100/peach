# 总体架构

[English](../../dev/ARCHITECTURE.md) · **简体中文**

这份文档讲 Peach 由哪几块组成、各块管什么、数据怎么流动、运行数据怎么分层，以及哪些方向明确不做。读者是第一次改 Peach 代码的贡献者。每项取舍的理由在 [决策记录](../adr/README.md)；按能力找源码见 [代码导航](CODEBASE_MAP.md)；部署与配置见 [配置参考](../deploy/CONFIGURATION.md)。

## 产品形态

Peach 是一个 FastAPI 模块化单体：逻辑上前后端分离，部署时仍是一个进程。默认单用户、本地自托管；在线追更、外部元数据和可插拔 AI 都是正式能力。

应用端口不直接暴露到公网。远程访问与认证边界见 [安全说明](../../../SECURITY.zh-CN.md)，局域网、VPN 与 Cloudflare 入口见 [网络访问](../deploy/NETWORK_ACCESS.md)。

## 结构总览

```text
            浏览器（React 单页）              用户脚本
                     │                           │
                     ▼                           ▼
  ┌────────────────────────── FastAPI 进程 ───────────────────┐
  │ api.py 装配：认证 · 页面 · 配置 · 反馈 · 用户脚本 ·        │
  │             媒体 · 字幕 · /api/{route} 分派               │
  │                     │                                     │
  │        web_router 处理器表 → web_* 域模块                 │
  │          │              │               │                 │
  │          ▼              ▼               ▼                 │
  │    任务系统        Media Engine     来源与 HTTP 适配器     │
  │   (jobs, task_runs)  (media)      (sources, follow, http) │
  │          │              │               │                 │
  └──────────┼──────────────┼───────────────┼─────────────────┘
             ▼              ▼               ▼
      Peach 数据库     平台层路径转换    在线来源 / AI 服务 /
      (ledger.db)     (platform)        网盘与下载器
                            │
                            ▼
                 本地硬盘 · 挂载的网盘 · SMB
```

数据流向：

```text
本地/网盘/在线来源 ──扫描、探测──▶ ledger.db ──▶ FastAPI ──▶ 页面与播放器
外部元数据、AI ──候选──▶ 复核或按规则落库 ──▶ ledger.db
```

外部资料和 AI 结果先成为带来源和置信度的[候选](GLOSSARY.md)，经人工复核或已登记的规则才写进数据库，规则见 [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md)。

## 核心边界

每一块只管一件事，跨块只走下面写明的接口。

1. **Peach 数据库（[ledger](GLOSSARY.md)）**：以 SQLite 保存媒体记录、个人操作、资料来源和人物等档案。应用以这里保存的数据为准。同一份数据库可以在多台设备间复制，同一时间只有一台写入端；`src/peach/sync.py` 负责复制，双方都修改时转为只读并要求选择保留哪份，**不做多主合并**（[ADR-0017](../adr/0017-dual-host-local-runtime-and-sync-boundaries.md)）。
2. **API / 应用层**：FastAPI 承载页面、JSON、媒体响应和写入边界。`src/peach/api.py` 只负责组装，按顺序 include 八个 APIRouter：`routes_auth`、`routes_pages`、`routes_configuration`、`routes_feedback`、`routes_jav_browser`、`routes_media`、`routes_subtitles`、`routes_api`。`routes_api` 末尾的 `/api/{route}` 必须最后注册，它把其余请求交给 `src/peach/web_router.py` 的处理器表，分派到 `web_catalog`、`web_entity`、`web_stats`、`web_batch`、`web_follow` 等域模块。请求约定见 [API 参考](API.md)。
3. **平台层**：`src/peach/platform.py` 把数据库中的媒体路径转换为当前系统实际读取的文件路径。影片记录的 `asset.path` 在所有系统上都使用 Windows 格式；`asset.location` 表示媒体来源，例如 `local`、`115`。`[media.locations]` 保存数据库中的目录前缀，`[media.mounts]` 保存本机实际目录。例如数据库中的 `R:\media\a.mp4` 可对应容器中的 `/media/a.mp4`，Linux 无需存在 `R:` 盘。Docker、Linux、macOS 都使用这两项配置；Windows 直接使用数据库路径。缺少对应实际目录时，平台层拒绝读取，该来源显示离线，数据库中的媒体记录保留。CloudDrive 在 Windows 使用盘符，在 macOS 使用 macFUSE 挂载目录，系统差异由这一层处理。环境变量 `PEACH_MEDIA_MOUNTS` 可临时覆盖实际目录。配置写法见 [路径映射](../deploy/CONFIGURATION.md#路径映射)。
4. **Media Engine**：FastAPI 只持有一个 `MediaEngine`（`src/peach/media.py`），本地文件与挂载网盘都是原生后端。远端 MP4 默认走标准 Range；`/api/stream-plan` 只在显式开启时给出按时间生成的 HLS 片段。HLS 是例外而不是默认，因为 HEVC-in-TS 会静默黑屏（[ADR-0016](../adr/0016-remote-mp4-default-range-hls-opt-in.md)）。
5. **Web**：单页、移动端优先。主界面由 React 路由树渲染，应用域控制器、共享状态和控件位于 `frontend/src/`；使用 Tailwind v4 与 BoardUI 源码，构建产物提交进 `web/dist/`。前端边界见 [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md)，模块职责见 [前端](FRONTEND.md)，页面地址见 [页面地址](ROUTES.md)。
6. **AI**：用户自己的 API Key、兼容协议的自定义服务或 ChatGPT 订阅授权，按任务选模型（`src/peach/ai_connections.py`、`src/peach/ai_inference.py`、`src/peach/ai_openai_oauth.py`）。AI 只产出带来源和证据的候选，用户采纳后沿用手动写入路径（[ADR-0003](../adr/0003-ai-provider-boundaries.md)、[ADR-0180](../adr/0180-ai-library-tasks-and-official-connections.md)）。
7. **Profile**：默认单用户，数据模型预留 user/profile，不引入完整账号体系。
8. **追更来源**：RSS/Atom 等协议返回的条目先转换为统一资料格式；原始资料、人工确认和数据库写入分别处理。「想要」清单 `want_item` 按番号登记库外作品，扫描登记影片时按番号自动匹配清单（[ADR-0090](../adr/0090-want-list.md)）。
9. **任务系统**：来源成本、磁盘容量保护、进程归属、进度和来源证据由 Peach 自己定义（`src/peach/jobs.py`、`src/peach/task_runs.py`）；HTTP、调度、媒体探测、图片与协议解析用成熟组件。
10. **下载**：Peach 把磁力交给网盘离线（115 经 CloudDrive2 gRPC，PikPak 直连）或本地 qBittorrent Web API；文件落地后仍由推送发现、下载对账与扫描登记入库（[ADR-0089](../adr/0089-cloud-offline-download.md)、[ADR-0174](../adr/0174-local-download-qbittorrent.md)）。
11. **HTTP / 搜索**：网络适配器默认共用 `src/peach/http.py` 里长生命周期的 HTTPX transport。例外都有证据登记：容易被 TLS/HTTP2 指纹拦截的请求（FANBOX 公开 `post.info`、Iwara）改用同一模块里基于 `curl_cffi` 的浏览器指纹传输，不求解质询、不登录、不读付费内容；取对方页面给出的任意外链地址时走 `src/peach/public_http.py`，只连公网 HTTPS，连接固定到核验过的地址；Cloudflare 后面的来源经 `src/peach/browser_transport.py` 驱动本机浏览器取页（[ADR-0065](../adr/0065-cloudflare-sources-load-in-the-local-browser.md)）；115 云下载经 CloudDrive2 的 gRPC 接口提交（[ADR-0089](../adr/0089-cloud-offline-download.md)）。作品全文搜索用 SQLite FTS5 trigram，短查询回退 LIKE。
12. **界面文字**：给人看的文字只放在 `resources/locales/` 的语言资源里，前端用 `t()` 取，后端只写 code 与参数，由 `src/peach/interface_text.py` 渲染（[界面文字与翻译](I18N.md)）。

## 明确不做

- 微服务、消息总线、PostgreSQL
- 一次性整站重写前端；前端边界按 [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md)
- 从 ChatGPT、Codex 或 Claude 的现有会话提取 OAuth 凭据。Peach 自己发起的 ChatGPT 订阅授权见 [ADR-0180](../adr/0180-ai-library-tasks-and-official-connections.md)。
- 把 Stash 私有目录或 GPL 构建当作 Peach 的稳定打包依赖

Stash 遗留的数据缺陷与许可证边界见 [Stash 遗留](STASH.md)；哪些能力必须复用、哪些自研，以及旧实现的继任关系见 [依赖政策](DEPENDENCY_POLICY.md)。

## 运行数据目录

Peach 的运行数据放在 Peach 数据目录（`peach-data`），与代码分开。从源码运行时默认是项目旁边的 `peach-data/`，安装版默认在用户目录下的 `Peach/peach-data`；`peach init --data-root` 可以另选位置，环境变量 `PEACH_DATA_ROOT` 覆盖它。设置文件是数据目录下的 `config.toml`。位置的查找顺序、迁移数据目录和各项设置见 [配置参考](../deploy/CONFIGURATION.md)。

目录分层如下。设置文件里可以把其中某项改到数据目录之外：

- `database/`：SQLite 数据库；在设备间复制的状态记在同目录的 `ledger.db.sync.json`
- `generated/`：快照、海报、头像和厂牌 Logo；`follow-assets/` 与 `link-marks/` 是关注头像、来源图标与外链圆标的可重建缓存
- `sources/`：浏览器、追更、盘点和导出等原始输入，写入后不改
- `state/`：任务检查点、本机运行状态和锁
- `secrets/`：仅本机保存的凭据
- `logs/`：当前运行日志
- `review/`：复核产物
- `tools/`：FFmpeg 等本机托管的运行时；二进制和许可证不进 Git
- `archive/`：迁移证据和备份

各类数据不整体同步：数据库只经 Peach 自己的复制，凭据、日志、锁与工具只属于本机，可重建的缓存不需要复制。分开的理由见 [ADR-0017](../adr/0017-dual-host-local-runtime-and-sync-boundaries.md)。
