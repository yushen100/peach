# 依赖与复用政策

[English](../../dev/DEPENDENCY_POLICY.md) · **简体中文**

这份文档给要新增、恢复或重写一项能力的贡献者看：引入依赖前要满足什么，哪些能力必须用现成实现，哪些由 Peach 自己写，哪些候选已经评估过不采用，旧脚本由谁接替。决策背景见 [ADR-0010](../adr/0010-reuse-before-reimplementation.md)，这里不复述。

不在这里的内容：第三方组件的许可与来源清单见 [THIRD_PARTY_NOTICES.zh-CN.md](../../../THIRD_PARTY_NOTICES.zh-CN.md)；前端每个包的用途见 [前端结构与开发](FRONTEND.md#依赖清单)；社区补丁的采纳记录见 [社区补丁采纳记录](../maintain/ADOPTED_PATCHES.md)。精确版本只在清单与锁文件里，本文不写版本号。

## 引入依赖前

逐条核对。「强制方式」一列写着测试名的，不满足就过不了 `tests/test_dependency_policy.py` 或对应测试；写「仅评审」的由 PR 评审把关。

| 条件 | 做法 | 强制方式 |
| --- | --- | --- |
| 先查现有实现 | 按能力、输入输出和数据副作用搜索当前树与 Git 历史；旧文件名不存在不等于能力缺失，先查[旧实现与当前继任者](#旧实现与当前继任者) | 仅评审 |
| 先做 POC | 用当前任务的真实输入做无写入 POC，再从「直接依赖、固定 revision 的参考实现、保留自研」三者中选一 | 仅评审 |
| 核对候选 | 许可证、维护状态、平台与 Python 兼容、依赖体积、打包方式、已知失败；只看主页或名称相似不能决定采用 | 仅评审 |
| 有首个消费者 | 第一个真实消费者和它的隔离测试与依赖同批落地；没有消费者的候选依赖不引入 | 仅评审 |
| 精确固定版本 | Python 直接依赖写 `==`，包括可选组、`build-system` 和 `resources/ocr/environment/` | `test_python_dependencies_are_exactly_pinned`、`test_ocr_environment_has_isolated_dependencies_and_a_takeover_recipe` |
| 每个 import 有归属 | 代码直接 import 的外部模块必须由某个清单声明，传递依赖被直接 import 时也要显式声明 | `test_every_imported_external_module_has_a_declared_owner` |
| 前端清单一致 | 前端包精确固定；`web/vendor/` 的路径与根 `package.json` 的版本一致；图标雪碧图的每个 symbol 有归属 | `test_frontend_manifest_is_exact_and_matches_vendored_paths`、`test_every_sprite_symbol_has_a_declared_owner` |
| 纳入自动更新 | 新清单加进 `.github/dependabot.yml`；npm 清单在 `scripts/adopt_dependency_bump.py` 里有接管配方 | `test_automation_monitors_all_dependency_manifests`、`test_every_npm_manifest_under_dependabot_has_a_takeover_recipe` |
| amane 桥隔离 | 桥只有一个按 sha 固定的直接依赖，依赖树与主应用分开锁定 | `AmaneBridgeManifestTests`、`test_bridge_dependencies_are_isolated_from_application_dependencies` |
| 登记第三方清单 | 在 [THIRD_PARTY_NOTICES.zh-CN.md](../../../THIRD_PARTY_NOTICES.zh-CN.md) 与英文版各加一行：名称、许可、用途、来源，不写版本 | `test_every_direct_dependency_is_listed_in_the_third_party_notices`（核对两版的名称；许可是否写对仅评审） |
| 逐字复制源码 | 放在独立目录，配 `ORIGIN.md` 写来源、固定提交或文件哈希与差异；副本不改，差异在 Peach 自己的目录里组合 | BoardUI、EvilCharts 副本由 `tests/test_frontend_build.py` 按 `UPSTREAM.sha256` 逐文件比对；其余仅评审 |
| 参考实现 | 外部项目不适合作运行依赖、但数据模型或算法更成熟时，固定 revision 作参考；许可不允许派生或来源不稳定时只作行为证据，不复制代码。原文锁在 `docs/reference-sources.json` | 仅评审 |
| 保留自研 | 写明被拒绝的候选和不可替代的约束，不能只写「特殊需求」；登记进本文对应的表 | 仅评审 |

## 许可证兼容

Peach 以 AGPL-3.0-or-later 发布。现行做法：

- GPL 许可的工具以进程边界接入。amane（GPL-3.0）作为独立子进程运行，有自己的清单和锁（[ADR-0043](../adr/0043-amane-sites-via-thin-bridge-subprocess.md)）；FFmpeg、x264、untrunc 作为独立可执行文件调用。随包分发时附许可证与完整对应源码。
- AGPL 模型可以随包分发：NudeNet 320n（AGPL-3.0，与 Peach 相同）放在 `tools/face-models/`，附 wheel 自带的许可证。
- GPL、AGPL 的参考项目只参照公开协议、数据模型或算法，不复制源码。
- 未声明许可证或许可证禁止派生的项目（例如 PolyForm Noncommercial）不复制、不分发；没有许可证的数据只能作私有输入，不随应用分发。
- 第三方标识不因放在同一仓库就适用 AGPL，权利归原持有人（[ADR-0026](../adr/0026-legal-entity-marks-ship-with-repo.md)、[商标说明](../TRADEMARKS.md)）。
- 非开源许可的开发工具只在构建或本机开发中使用，不进发行产物：`@sentry/cli`（FSL-1.1-MIT）、`agentation`（PolyForm-Shield-1.0.0）。

## 必须复用的能力

下表每行一项能力。新代码要用「用什么」一列的实现，Peach 只写「Peach 负责」一列的部分。许可与来源见 [THIRD_PARTY_NOTICES.zh-CN.md](../../../THIRD_PARTY_NOTICES.zh-CN.md)。

| 能力 | 用什么 | Peach 负责 |
| --- | --- | --- |
| HTTP | HTTPX；需要浏览器指纹时用 curl_cffi | 来源策略、DTO、脱敏、站点限定、大小上限、统一 User-Agent；GET 重试归连接器（HTTPX 原生重试只覆盖连接失败，管不了读超时和临时 HTTP 状态），POST 不重放 |
| Web 服务 | FastAPI、Starlette、uvicorn | 访问策略、响应头策略、断连监听 |
| HTML 解析 | Beautiful Soup 4 | 来源专用选择器与来源记录 |
| 位图与 SVG | Pillow；SVG 用 resvg-py | 头像与标识的质量判定、候选缓存、回退 |
| 搜索 | SQLite FTS5 | 索引字段、排序与筛选 |
| 定时任务 | APScheduler | 启动时机、频率、单实例、手动与自动互斥；不承担安全停点 |
| 锁与原子写入 | filelock、`fsutil.atomic_write_*` | 锁的范围与状态文件格式 |
| 进程控制 | psutil；Windows 原生 Job Object 与进程 API（`ctypes`） | 任务归属、安全停点、恢复记录 |
| 本地文件事件 | watchdog | 去抖、写完判定、路径映射；网盘挂载不订阅 |
| 局域网发现 | zeroconf；macOS 用 `dns-sd` | 服务生命周期与地址选择 |
| SMB | smbprotocol | 根目录授权、请求期限、取消、凭据隔离 |
| 云盘 | CloudDrive2 官方 gRPC（grpcio、protobuf，官方 proto 子集）；不用非官方 SDK | 账号路径与挂载点绑定、修订冲突检查 |
| 本地下载 | qBittorrent WebAPI v2，直接用 HTTPX 调用 | 路径映射与落地登记 |
| 资源索引 | torznab 的解析器；种子用 bencode2 | 请求预算、响应上限、排序与候选数量 |
| 媒体探测与转码 | FFmpeg、ffprobe（随包版本由固定源码构建） | 兼容判定、硬件后端选择与回退、缓存 |
| 缺索引 MP4 恢复 | untrunc | 参照文件选择、验收与替换 |
| MKV 与 HLS 解析 | ebmlite；HLS 清单用 m3u8 | 读取上限、缓存身份与失败保留 |
| 播放器 | Video.js（含 hls.js、dash.js） | 片源授权、时长口径、回退顺序、字幕菜单、统计 |
| 照片灯箱 | Swiper 核心 API | 图集来源与顺序、缩略图缓存 |
| 字幕 | 浏览器 `TextTrack` 与 WebVTT | 同目录配对、格式转换、编码识别 |
| 前端基础 | React、React Aria Components、TanStack Query 与 Table、react-router、Motion、Sonner；引入时机见 [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md) | 页面组合、状态与写入策略 |
| 界面组件 | BoardUI 注册表副本 | 组合与差异，见 [BoardUI 适配](BOARD_UI.md) |
| 图表 | EvilCharts（Recharts 分支）、d3-sankey | 聚合数据与隐私边界 |
| 图标 | Lucide、Health Icons、Phosphor、Remix Icon | 标签、状态与交互设计 |
| 翻译、差异、导览 | i18next、jsdiff、Driver.js | 术语与消息码、参照选择、步骤与进度 |
| 人脸、文字、二维码 | OpenCV 与 opencv_zoo 定版模型、NudeNet 320n | 主脸选择、阈值、取景边车 |
| OCR | Windows `OcrEngine`、Apple Vision、RapidOCR（Linux 独立子进程） | 推广词、采样分布与复核档位 |
| 名称与浏览历史 | pyahocorasick、browserexport 与 SQLite backup API | 词边界、私有存储、域名分析与候选 |
| 繁简与分词 | OpenCC（只在生成词表时使用）、wordninja-enhanced | 冲突拒绝、领域词表、复核 CSV |
| 公共后缀 | tldextract（使用随包后缀表） | — |
| 会话、证书与签名 | ItsDangerous、`hashlib.scrypt`、OpenSSL 签发、cryptography 解析与 Ed25519 验签、qrcode | 截止时间与撤销、CA 生命周期与补签策略 |
| 远程诊断 | sentry-sdk、`@sentry/vite-plugin`、`@sentry/cli` | 同意、字段白名单、聚合与每日上限 |
| 反馈截图 | 浏览器标签页捕获与 SnapDOM；Windows 截图宿主用 WebView2 | 排除区域与附件限制 |
| 远程访问 | cloudflared | 下载校验与进程归属 |
| 刮削片商官网与转载站 | amane，经进程边界 | 来源链、身份核对、冷却与候选 |
| 桌面打包与更新 | PyInstaller、Inno Setup、dmgbuild；macOS 更新用 Sparkle | 数据目录、迁移拦截、目录替换、发布签名 |
| 发布与 Python 环境 | glab、rclone、GitHub CLI、uv 与 `uv.lock` | 制品身份与校验、影响域与环境身份 |

## Peach 必须自研的领域逻辑

下列属于产品行为，由 Peach 实现：

- 女优、厂牌、创作者、标签的规范身份、别名和来源；被合并实体的旧 ID 经墓碑找到新实体（ADR-0088）。
- profile 行为、稍后看、播放列表、口味和推荐排序。
- 本地、115、PikPak 与在线来源的绑定和回退策略。
- 计费来源授权、隐私分类和[候选](GLOSSARY.md)复核导入。
- 垃圾文件的跨类型证据、人工复核和回收站语义。
- 私有获取来源、出处引用和发现关键词；创作者级视觉采样语义。
- 推理 Provider 与 Agent Provider 的能力约定。
- 任务归属、进度、取消、成本和证据规则。

下面这些是基础设施而不是产品行为，单独记下被拒绝的候选和不可替代的约束：

| 自研实现 | 被拒绝的候选 | 不可替代的约束 |
| --- | --- | --- |
| `mp4index.py` 有界 MP4 关键帧索引 | PyAV、pymp4、Bento4 | 只读 `moov`／`stss`／`stts`、避免整片流量；PyAV 需要 demux，pymp4 依赖旧 Construct，Bento4 是额外二进制 |
| `mp4repair.py` 重建缺失的 `ctts`，新头存成边车 | `ffmpeg -c copy`、untrunc、Bento4 `mp4edit` | 原文件一个字节不动；重封装拿不回显示顺序，untrunc 修的是截断，`mp4edit` 原地重写整个文件 |
| `certs.py` 固定项目 CA 与短期叶证书（编码调用 OpenSSL） | mkcert、cryptography 签发 | mkcert 接管本机 CA 与私钥，不能保持跨设备固定 CA；cryptography 只替换编码，删不掉 CA 生命周期策略 |
| `migrations.py` SQLite 迁移 | Alembic | 引入 SQLAlchemy、Mako、greenlet；只需顺序 SQL、校验和、备份与打包资源定位 |
| Gofile API 直接 HTTP | 社区 wrapper | 没有官方 SDK；wrapper 绕不过 Premium 权限，减不了凭据隔离与规范化 |
| `netwatch.py`、分片流、同步、版本与 Windows 更新 | 通用替代实现 | 无 PyObjC 的系统通知、单写者账本规则、Git 与 PyInstaller 更新约定；通用替代保留同量规则或扩大依赖 |
| `downloads_pikpak.py` PikPak 云下载 | PikPakAPI、p115client 直连 | PikPakAPI 是 GPL-3.0-only、只有 async 接口且吞掉验证页地址，只借协议常量；p115client 与 CloudDrive2 挂载争授权名额（ADR-0089） |
| `organize.py` 目录收纳 | amane 整理模板 | 只借占位符与分组语义；Peach 的媒体原地不动，收纳由用户发起（ADR-0039） |
| `wants.py` 想要清单 | SakuraMedia 的想要与订阅 | 只作行为证据；入库按番号自动对账（ADR-0090） |
| `jobs.PidFileLock` 批处理进程锁 | portalocker | 没有消费者，按「候选依赖不得空转」不引入 |
| `record_rehome.py` 个人记录接回新文件 | 文件指纹接回、外键改 `ON DELETE SET NULL` | 消失的文件算不出指纹；番号是唯一跨版本稳定的键（ADR-0087） |
| `mount_reachability.py` 挂载可达性 | APScheduler 线程执行器、TCP 445 探测 | 调度器不能取消阻塞的文件系统调用；端口连通不能证明共享目录可读 |
| `keyboard-shortcut.ts` 快捷键 | tinykeys、hotkeys-js、react-hotkeys-hook | 前两者只能替掉匹配几行，录制与按平台显示仍要自写；后者的录制钩子只给 React，全局监听在遗留层 |

保留自研不是永久豁免：约束改变或候选更新时重新做 POC，不因本表结论跳过外部检索。

## 已评估未采用的候选

| 候选 | 未采用的理由 |
| --- | --- |
| fsspec | SMB 底层仍是 smbprotocol，替代不了媒体工具输入与取消 |
| pysmb | 只有 SMB1/2，不覆盖 SMB3 需求 |
| pathvalidate | 通用符号替换会删掉番号连接号和扩展名句点 |
| ftfy | 启发式还原编码，超出删除文件名噪声的范围 |
| fastapi-health | 离线试验中把状态字典当真值；分级、CLI 与脱敏仍要自写 |
| Tree-sitter | 试用时具名元组成员与 JSX 查询参数解析出错 |
| anti-slop | 诊断大多是空行要求；禁止 `unknown`、运行时 `typeof` 与模块 mock 的规则不适合本项目 |
| Velopack | 要求它的安装目录与包格式 |
| WinSparkle | 要求 appcast 与原生更新界面；Peach 的进度在 Web 里显示 |
| Task Scheduler `RestartOnFailure` | 只管它自己启动的实例，桌面快捷方式与重启脚本不归它管 |
| `TaskDialogIndirect` | 需要 common-controls v6 激活上下文 |
| pywin32 | 不是运行依赖，托盘监视器只能加载标准库 |
| pylnk3 | Windows 自带的 WScript.Shell COM 已能读写快捷方式 |
| Masonry | 要维护另一套定位与图片加载后的布局调用；定位交给原生 CSS Grid |
| Fluid Functionalism Registry | 额外的 Radix、字体与上下文不合 BoardUI 组合 |
| npm `history` | 2022 年后没有新版本，另带 `@babel/runtime`；用 react-router 内置的历史 |
| `unstable_HistoryRouter` | 把更新包进 `startTransition`，接连两次变化并成一次渲染 |
| `@testing-library/react` | `createRoot` 加 `querySelector` 已经够用，断言的本来就是真实 DOM |
| 人体分割模型 | 在拼贴图上几乎整张都标成人，定不出取景主体 |
| ffmpegthumbnailer | GPL 许可；默认取 10% 位置的帧，Peach 要按黑色像素比例选帧 |
| 前端二维码库 | 页面已有服务端数据，多一个 npm 依赖和 vendor 清单不值得 |
| Starlette `SessionMiddleware` | 统一时长，满足不了每台设备自选截止时间 |
| Hishel | 按来源 URL 与缓存头工作，避不开签名 URL 更新，也不永久保留成功媒体 |
| browser-history | 书签能力标为实验性且无测试，通用读取先复制文件 |
| bookmarks-converter | 转换模型引入 SQLAlchemy；只需平面 URL、标题与日期 |
| pysubs2 | 为几十行字幕转换加运行时依赖 |
| ffmpeg-python 等命令包装 | 不提供设备驱动或硬件可用性判定 |
| face_recognition、dlib | 要编译，体积大 |
| InsightFace | 模型限非商用，需 onnxruntime |
| PaddleOCR、EasyOCR、Tesseract | 要另装运行时；书脊番号只需数字与拉丁字母 |
| Haar 级联、Pigo | 前者不在 OpenCV 5 wheel 里且检出率低；后者有无脸误报 |
| MSER 自写启发式 | 抓不到半透明水印 |
| PP-HumanSeg | 拼贴封面上几乎整张都标成人 |
| nudenet 包本身 | 要 onnxruntime；只从它的 wheel 里取模型 |
| HEIF 插件 | 增加编解码依赖 |
| cairosvg | Windows 上要另装 cairo 原生库 |
| minisign、signify、SSHSIG、GPG | 客户端要多带解析器或外部工具 |
| qbittorrent-api | 直接调 WebAPI v2 已够用 |
| torf | 功能远超所需 |
| fastbencode | 与 bencode2 等价，但没有纯 Python 后备 |
| bencode.py、bencodepy | 前者是 BitTorrent 许可，后者 2015 年后停更 |
| Media Foundation `h264_mf` | 实测报 `MF_E_UNSUPPORTED_D3D_TYPE` |
| libaom | 只需 AV1 解码，用 dav1d |
| pytest 缓存、Turborepo | 替代不了按内容绑定的测试记录与集成检查 |
| Jellyfin、Emby 等媒体服务器 | 不能直接维护账本、个人记录和 Windows 路径约定 |
| javapi（ANDonekey） | 未声明许可证，是 Go 部署服务 |
| javdb-python（phoenixthrush） | 解析的是另一个站点，协议不匹配 |
| yt-dlp、gallery-dl、cyberdrop-dl 作运行依赖 | 完整下载器带来用不到的下载、账户缓存与站点能力；只复用协议模型 |
| Three.js、Pixi | 不适用于视频墙 |

## 旧实现与当前继任者

找不到某个旧脚本时先查这张表：它的能力通常已经并进右边的实现，不要照旧名重写一份。

| 已删除或旧名称 | 当前实现 | 规则 |
| --- | --- | --- |
| `rm-web.py`、`rm-web.html` | `src/peach/api.py`、`src/peach/web_contract.py`、`web/index.html` | 不恢复旧 HTTP server |
| `rm-javlookup.py` | `scripts/scrape_codes.py` | 扩展来源适配器，不分叉刮削器 |
| `rm-probe.py` | `src/peach/media_probe.py`、`scripts/probe.py` | 探测与失败记 -1 只有 `media_probe` 一份，保留续跑语义 |
| `rm-sheets.py` | `scripts/sheets.py` | 共用 FFmpeg 与任务原语，不新建抽帧管线 |
| `rm-ledger.py`、`scripts/ledger.py` | `peach init`、`peach scan`（`src/peach/cli.py`、`src/peach/scan.py`） | 摄取与建库只有 `peach` 一个入口 |
| `rm-status.py`、`scripts/status.py` | `peach status` | 状态命令只读，只有一个入口 |
| `rm-suggest.py`、`scripts/suggest.py`、`moods.json` | `scripts/taste_history.py` 与馆藏页筛选 | 排序与心情筛选留在应用端 |
| 各写库脚本私有的 `--database`、`--backup-dir` 与自写备份 | `src/peach/scripting.py` | 写入参数只有 `--db`、`--apply`、`--backup` 一套；`--apply` 必须同时给 `--backup` |
| `rm-trafficwatch.py` | `scripts/traffic_watch.py` | 只停止任务拥有的进程树 |
| `rm-sha1.py` | `scripts/sync_sha1_115.py` | 复用 Provider 哈希，不盲目重算网盘媒体 |
| `import_performer_portraits.py` | `scripts/audit_performer_portraits.py`、`scripts/localize_performer_names.py` | 后继只产 CSV，不写头像文件 |
| `normalize_code_suffix.py` | `catalog_rules.jav_display_metadata`、`scripts/audit_jav_display.py`、`scripts/audit_code_creators.py` | 紧凑番号只随发行证据恢复；全库审计只读 |
| `dedupe_performer_creator.py` | `scripts/merge_duplicate_identities.py` | 后继判据覆盖跨 kind、同 kind 与真子集三轮 |
| RSS 适配层（feedparser） | `src/peach/feeds.py` | feedparser 不在依赖里；新发现源按 `peach.feeds` 的约定接入（ADR-0042、0047、0083） |
