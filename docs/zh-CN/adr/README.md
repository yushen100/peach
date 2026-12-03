# 架构决策记录（ADR）

[English](../../adr/README.md) · **简体中文**

这里存放 Peach 的架构决策记录（Architecture Decision Record，ADR）。每份 ADR 记录一项取舍：当时的背景、选了什么、放弃了什么、要付出什么代价。它给贡献者看，回答「为什么是现在这样」；怎么用、怎么部署、怎么开发分别看 `docs/guide/`、`docs/deploy/` 和 `docs/dev/` 下的文档。

ADR 是历史记录：合入后正文保持原样，后来的变化由新的 ADR 记录，并在两份的头部互相标注。

## 什么时候写一份

- 改变了架构、数据归属、外部协议、分发方式或安全边界，且以后有人会问「为什么这样做」。
- 推翻或修改了已有 ADR 的某一条。
- 在几种可行方案里做了选择，被否决的方案值得留下理由。

只是实现细节、操作步骤或某次排查经过的，写进对应文档或提交说明，不写 ADR。

## 编号、文件名与状态

- 文件名是 `NNNN-英文短语.md`，编号取当前最大号加一，首行标题以 `# ADR-NNNN：` 开头。编号是别处引用 ADR 的唯一钥匙，`tests/test_repo_hygiene.py` 检查编号不重复、文件名与标题编号一致。
- 被取代或被修订的 ADR 保留原文，不删除、不改编号。

| 状态 | 含义 |
| --- | --- |
| `已采纳`（Accepted） | 现行有效。部分条款被后续 ADR 修订时仍是这个状态，头部的「被修订」行写明哪一点已不适用 |
| `提议中`（Proposed） | 方案已提出，尚未决定是否采纳 |
| `已废弃`（Deprecated） | 没有被别的 ADR 取代，但决定本身已撤销 |
| `已被 ADR-NNNN 取代`（Superseded by ADR-NNNN） | 整份由后一份 ADR 取代，只保留作历史；仍沿用的部分写在「备注」 |

## 怎么写一份 ADR

先在 `docs/zh-CN/adr/` 写中文源，同一个 PR 里在 `docs/adr/` 写同名的英文版，英文版的头部字段与状态用下面两张表括号里的英文，写法见[中文源与英文版](../dev/WRITING.md#中文源与英文版)。

头部紧跟标题，用固定字段的列表；正文至少有背景、决策、后果三节。照下面的骨架写：

```markdown
# ADR-NNNN：用一句话写出决定了什么

- 状态：已采纳
- 日期：YYYY-MM-DD
- 修订：[ADR-MMMM](MMMM-文件名.md)（改了它的哪一条，一句话）
- 关系：沿用或补充其他 ADR 的说明（可选）

## 背景

遇到了什么问题，有哪些约束，不做决定会怎样。

## 决策

**一、第一条决定。** 说清楚做什么、不做什么，判据是什么。

**二、第二条决定。** ……

## 被否决的方案

- **方案名。** 为什么不选。

## 后果

带来的好处、代价和后续要注意的事。
```

头部字段：

| 字段 | 写法 |
| --- | --- |
| `状态`（Status） | 只用上表四种取值之一 |
| `日期`（Date） | 起草日期，`YYYY-MM-DD` |
| `备注`（Notes） | 可选。实施进度、仍沿用的部分等补充说明 |
| `取代` / `被取代`（Supersedes / Superseded by） | 整份取代关系。写「取代」时，同一提交里把旧 ADR 的状态改为 `已被 ADR-NNNN 取代`，并加「被取代」行 |
| `修订` / `被修订`（Revises / Revised by） | 部分修订关系，括号里写改了哪一点。写「修订」时，同一提交里给旧 ADR 加对应的「被修订」行 |
| `修订记录`（Revision history） | 本份 ADR 自己后来补充的内容与日期 |
| `关系`、`相关`、`依据` 等（Relations、Related、Basis） | 可选。沿用、补充、参照其他 ADR 或文档的说明 |

取代与修订必须两边都写，并同步更新下面的索引。

## 按主题索引

每份 ADR 只归一组。「关系」列只列取代与修订，补充、沿用等关系见各 ADR 头部。与 JavDB 有关的决策分布在「来源与刮削」（0144、0148、0160、0166、0167、0169、0176）以及 0100、0107、0143。


### 架构、运行时与部署

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0001](0001-fastapi-modular-monolith.md) | FastAPI 化的模块化单体 | 已采纳 | 后端逐步迁到 FastAPI，代码按职责拆分，部署仍是单进程单体，不上微服务。 | — |
| [0004](0004-network-and-profile-boundary.md) | 本地默认、正式联网能力与远程访问边界 | 已采纳 | 默认只服务本机与局域网，联网能力要显式授权与控频，应用自身不把端口裸露到公网。 | 被 0009 修订 |
| [0009](0009-restore-verified-mdns-publication.md) | 恢复已验证的 mDNS 发布语义 | 已采纳 | 局域网用 Python zeroconf 全网卡发布 mDNS，macOS 交给系统 dns-sd 代发，固定 .local 名称。 | 修订 0004 |
| [0011](0011-windows-tray-autostart.md) | Windows 托盘拥有登录后运行态 | 已采纳 | Windows 由登录后自启的托盘管理服务进程，退出与重启只动托盘自己启动的子进程。 | — |
| [0017](0017-dual-host-local-runtime-and-sync-boundaries.md) | 双机本机运行与分通道同步 | 已采纳 | 两台电脑各自本机运行，同一时刻只有一台可写账本，代码、账本与图片分通道同步。 | — |
| [0020](0020-ledger-dirty-detection.md) | 账本副本「写过没有」的判据分三层 | 已采纳 | 判断账本副本有没有被写过，依次看 WAL 载荷、文件指纹和内容摘要三层。 | — |
| [0023](0023-generic-distribution-roadmap.md) | 开源为通用自托管单人媒体应用的路线 | 已采纳 | 把 Peach 做成任何人都能自托管的单人媒体应用，分四个阶段推进，每阶段独立验收。 | — |
| [0085](0085-organization-and-three-code-repositories.md) | 组织与三个代码仓库 | 已采纳 | 应用、官网、演示站分为 `peach-mitao` 组织下的三个公开仓库。 | — |
| [0091](0091-restart-prepares-runtime.md) | 重启托盘时自动备齐依赖与账本结构 | 已采纳 | 重启托盘时按锁文件同步依赖并迁移账本结构。 | — |
| [0094](0094-entry-pages-bundle-public.md) | 登录页与错误页由页面包画，页面包免登录可取 | 已采纳 | 登录页与错误页由前端页面包绘制，服务端只给薄壳和变量，页面包免登录可取。 | — |
| [0105](0105-linux-headless-container.md) | Linux 无桌面容器分发 | 已采纳 | 提供 Linux 无桌面的 Docker 镜像，复用同一套应用、CLI 和数据格式。 | — |
| [0124](0124-amane-runtime-preparation.md) | amane 独立运行环境与自动准备 | 已采纳 | amane 使用独立的运行环境，源码部署时首次需要就按锁自动安装。 | — |
| [0125](0125-packaged-scraping-runtime.md) | 安装包携带独立采集运行环境 | 已采纳 | 所有桌面安装包和 Docker 镜像都自带完整的采集运行环境。 | 修订 0043 |
| [0142](0142-web-token-rotation-and-ca-distribution.md) | 配置页更换访问口令与分发本机 CA | 已采纳 | 配置页可以当场更换访问口令，并下载本机 CA 证书。 | — |
| [0146](0146-background-writes-serve-the-previous-aggregate.md) | 后台任务写账本后，页面先拿上一份聚合 | 已采纳 | 后台任务写入账本后，页面请求先拿上一份聚合结果，不当场重算。 | — |
| [0149](0149-docker-first-access-setup.md) | Docker 首次设置按请求来源开放 | 已采纳 | 全新 Docker 部署先进入首次设置页，按请求来源决定谁可以完成设置。 | — |
| [0170](0170-dual-stack-listening-and-lan-ipv6.md) | 局域网监听改为双栈，IPv6 只收局域网来源 | 已采纳 | 局域网监听改为 IPv4/IPv6 双栈，IPv6 只接受局域网来源的连接。 | — |
| [0179](0179-native-peach-windows-with-browser-fallback.md) | 桌面原生主窗口与浏览器回退 | 已采纳 | 桌面端用原生窗口（WebView2、WKWebView）打开 Peach，以便反馈时截取当前画面。 | 被 0181、0182 修订 |
| [0181](0181-windows-tray-opens-default-browser.md) | Windows 托盘在默认浏览器中打开 Peach | 已采纳 | Windows 托盘和启动器在系统默认浏览器里打开 Peach。 | 修订 0179 |
| [0182](0182-macos-menu-opens-default-browser.md) | macOS 菜单栏在默认浏览器中打开 Peach | 已采纳 | macOS 菜单栏和访达在系统默认浏览器里打开 Peach，反馈改用标签页捕获与 SnapDOM。 | 修订 0179 |

### 媒体库、扫描与播放

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0002](0002-media-engine-and-stash.md) | Media Engine 与 Stash 渐进退出 | 已采纳 | 账本是唯一真相源，媒体能力收进 MediaEngine，Stash 先降为可关闭的适配器再逐步退出。 | 被 0021 修订 |
| [0014](0014-standard-range-and-videojs.md) | 标准 Range、Video.js 与分片播放边界 | 已采纳 | 播放统一用标准 HTTP Range，详情页播放器用本地固定版本的 Video.js。 | 被 0016 修订 |
| [0016](0016-remote-mp4-default-range-hls-opt-in.md) | 远端 MP4 默认标准 Range，HLS 改为按需模式 | 已采纳 | 115 与 PikPak 上的远端 MP4 默认直接按 Range 播放，HLS 只在显式请求时使用。 | 修订 0014；被 0163 修订 |
| [0021](0021-close-stash-adapter.md) | 关掉 Stash adapter，媒体解析只留文件系统 | 已采纳 | 删除 Stash 适配器及只为它存在的接口，媒体解析只读文件系统。 | 修订 0002 |
| [0036](0036-empty-folder-cleanup-also-purges-vanished-rows.md) | 空文件夹清理连文件已消失的账本行一起删 | 已被 ADR-0080 取代 | 空文件夹清理时一并删掉文件已从盘上消失的账本行。 | 被 0080 取代 |
| [0039](0039-media-stays-put-until-organize-is-asked-for.md) | 媒体默认留在原处，整理是显式、可预览、可回滚的操作 | 已采纳 | 扫描、刮削都不移动文件，整理只在用户点击时发生，可以预览和回滚。 | — |
| [0041](0041-new-files-are-pushed-in-scanning-is-the-backstop.md) | 新文件由事件推进来，全量扫描只负责补漏 | 已采纳 | 新文件由文件系统事件推送入库，与全量扫描共用同一套入库逻辑。 | 被 0155 修订 |
| [0080](0080-resource-sync-owns-empty-folders-and-purges-vanished-rows.md) | 资源同步一次检查一次执行，失效记录直接永久删除 | 已采纳 | 资源同步统一负责检查与执行：删失效记录、删空文件夹、清孤儿缓存。 | 取代 0036；被 0087 修订 |
| [0087](0087-vanished-files-keep-personal-records.md) | 盘上消失的文件标「已消失」，个人记录留下并接到新版本 | 已采纳 | 盘上消失但有个人记录的作品标为「已消失」，记录保留，新版本入库时接回。 | 修订 0080 |
| [0115](0115-library-and-storage-root-identity.md) | 媒体库与存储根目录身份 | 已采纳 | 媒体库与存储根目录各有稳定 UUID，不靠名称或顺序识别。 | — |
| [0116](0116-library-processing-policy.md) | 媒体库来源色与处理策略 | 已采纳 | 每个媒体库可以设置来源色和处理策略（自动、仅本地、自定义）。 | — |
| [0123](0123-smb-media-access.md) | SMB 媒体读写与工具输入 | 已采纳 | 通过 SMB 协议读写明确声明的共享，FFmpeg 经本机回环地址读取。 | — |
| [0131](0131-scan-relocates-missing-row-by-code.md) | 扫描时按番号把文件已不在的在库行改指到新文件 | 已采纳 | 扫描遇到新文件时，若同番号的旧行文件已不存在，就把旧行改指到新文件。 | — |
| [0155](0155-push-discovery-backstop-is-manual-sync.md) | 推送发现漏掉的文件由手动同步补齐，不设定期全量扫描 | 已采纳 | 推送发现漏掉的文件由用户点「同步新增文件」补齐，不设定期全量扫描。 | 修订 0041 |
| [0163](0163-browser-reports-decoding-capability.md) | 浏览器报告解码能力，服务端据此直放、换封装或转码 | 已采纳 | 浏览器上报自己能解码的格式，服务端据此决定直接播放、换封装或转码。 | 修订 0016 |

### 落库、复核与账本维护

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0018](0018-narrow-auto-apply-for-empty-scraped-fields.md) | 补空字段在窄条件下免复核直接落库 | 已采纳 | 字段为空、只有一个候选、番号出现在文件名里，三条同时成立的补空候选不经复核直接写入。 | 被 0025、0079、0082 修订 |
| [0025](0025-agreed-values-land-without-review.md) | 取值一致的补空候选免复核落库 | 已采纳 | 多个来源对同一空字段给出相同取值时，可免复核写入，可自动写入的字段扩到全部 P0 字段。 | 修订 0018 |
| [0029](0029-local-nfo-fills-empty-fields.md) | 本地 NFO 给出的字段免复核补空 | 已采纳 | 本地 NFO 给出的字段只收 NFO 这一条候选，字段为空时可免复核写入。 | — |
| [0030](0030-community-sources-need-cross-checks.md) | 官方渠道落空时用 AVBase 与 javdb 补，社区来源互相印证才免复核 | 已采纳 | 官方来源没有结果时问 AVBase 与 javdb，只有社区来源的字段要两家一致才免复核。 | 被 0032、0034 修订 |
| [0032](0032-single-origin-community-covers-and-javbus.md) | 社区封面只有一个图源时照样用，JavBus 作第三个社区来源 | 已采纳 | 社区封面只有一个图源时也照用，JavBus 加入作为第三个社区来源。 | 修订 0030 |
| [0033](0033-online-sources-only-fill-empty-fields.md) | 联网来源只补账本没有值的字段 | 已采纳 | 账本已有值的字段不再产生联网候选，与现值相同的候选也不进复核队列。 | 被 0035 修订 |
| [0034](0034-lone-community-source-fills-and-javdb-settles.md) | 只有一家社区来源也补空，社区来源不一时取 javdb | 已采纳 | 只有一家社区来源也可以补空字段，社区来源取值不一致时取 javdb 的值。 | 修订 0030 |
| [0035](0035-javbus-is-a-fallback-and-official-replaces.md) | javbus 只当备选来源，官方来源单独说话时直接替换现值 | 已采纳 | 番号对不上的候选整条丢弃，javbus 只作备选，只剩官方来源时直接替换账本现值。 | 修订 0033 |
| [0037](0037-import-performer-profile-and-normalize-nfo-tags.md) | 新导入补人物资料并规范 NFO 标签 | 已采纳 | 新导入时补人物资料，NFO 标签经同一套词表规范化。 | — |
| [0038](0038-field-priority-chain-settles-dissent.md) | 分歧按字段优先级链自动结算，复核只留身份类问题 | 已采纳 | 字段分歧按来源优先级链自动取值，复核只留需要人判断身份的问题。 | — |
| [0052](0052-entity-results-land-when-evidence-is-sufficient.md) | 实体层证据充分即落库 | 已采纳 | 代码判据确定、能按来源整批撤回的实体结论直接写入账本，不经候选。 | 修订 0040；被 0122 修订 |
| [0079](0079-stale-decisions-rejudge-and-fc2-descriptive-names-auto-reject.md) | 过期决定交自动落库重判，FC2 描述性称呼自动否决 | 已采纳 | 过期的复核决定交给自动写入重新判断，FC2 的描述性称呼自动否决。 | 修订 0018；被 0082、0086 修订 |
| [0082](0082-collected-genres-union-tags-and-narrow-folder-identity.md) | 生词收录后按并集补标签，人批准标签只增不删，目录名窄兜底认番号 | 已采纳 | 新标签词收录后按并集补上标签，人批准过的标签只增不删，文件名认不出番号时可用目录名。 | 修订 0018、0079 |
| [0086](0086-fc2-honorific-and-bare-name-agree.md) | FC2 出演者的 `Xちゃん` 与另一家的 `X` 算两家一致 | 已采纳 | FC2 出演者写作「Xちゃん」而另一家写作「X」时，算作两家一致。 | 修订 0079 |
| [0108](0108-nfo-verification-and-reviewed-overwrites.md) | 本地 NFO 核查与覆盖复核 | 已采纳 | 本地 NFO 也要按来源链在线核查，补空直接写，覆盖已有值要复核。 | 被 0139 修订 |
| [0126](0126-upgrade-effective-repairs.md) | 升级时自动处理存量资料与派生缓存 | 已采纳 | 升级后启动时先备份、迁移账本，再自动处理存量资料与派生缓存。 | — |
| [0138](0138-user-triggered-ledger-backup-and-restore.md) | 用户可触发的账本备份与恢复 | 已采纳 | 用户可以手动备份账本，并在没有其他任务运行时从备份恢复。 | — |
| [0139](0139-verification-differences-settle-by-rule.md) | 核查差异按确定判据结算，复核页只留要人判的 | 已采纳 | 核查差异按一套确定判据决定保留、合并、覆盖或交人，复核页只列要人判断的。 | 修订 0108 |
| [0141](0141-review-page-reverts-settlement-writes.md) | 复核页逐条列出并撤回核查结算的自动写入 | 已采纳 | 复核页逐条列出核查结算自动写入的内容，可以勾选后预览并撤回。 | — |
| [0154](0154-upgrade-repair-item-state.md) | 升级补修逐片状态进状态表，延后与退避重派 | 已采纳 | 升级补修按每部作品记录状态，失败的延后并退避重派。 | — |
| [0165](0165-item-edits-are-user-owned.md) | 编辑资料写下的值归用户，自动写入只补不覆盖 | 已采纳 | 用户在「编辑资料」里写下的值归用户所有，自动写入只补空不覆盖。 | — |

### 来源与刮削

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0006](0006-external-metadata-batch-boundary.md) | 外部元数据批处理边界 | 已采纳 | 外部元数据走显式、可续跑的批处理，只发标准番号，结果先成候选，经批准才写账本。 | 被 0044 修订 |
| [0024](0024-mark-manifest-not-bundled-bytes.md) | 来源清单、可更新解析器与本地图像缓存 | 已采纳 | 分发来源清单与解析器而不分发图片字节，图片由本机按需取得、校验并缓存。 | 被 0026、0073、0044 修订 |
| [0027](0027-content-region-dimension.md) | 内容产地是独立一维，JAV 是它的投影 | 已采纳 | 作品产地是独立字段（日本、韩国、中国、欧美、其他），按发行体系判定，JAV 是它的一种筛选。 | — |
| [0043](0043-amane-sites-via-thin-bridge-subprocess.md) | amane 刮削站点以薄桥子进程接入 | 已采纳 | amane 的刮削站点通过独立子进程桥接入，Peach 只读它输出的一行 JSON。 | 被 0125、0060 修订 |
| [0044](0044-scraping-stack-converges-to-two.md) | 刮削栈收敛：官方站自写、社区站 amane、Javinizer-Go 退场 | 已采纳 | 番号资料只保留自写解析器和 amane 桥两套取数方式，Javinizer-Go 退出。 | 修订 0024、0006；被 0048 修订 |
| [0048](0048-each-site-has-one-owner-amane-makers-in-official-stage.md) | 每个站只有一个归属：amane 片商级解析器进官方档 | 已采纳 | 每个站只走一条取数路径：已有自写解析器的只问自写，其余可经 amane；片商官网进官方档。 | 修订 0044；被 0059 修订 |
| [0059](0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md) | DMM 的 GraphQL 目录在有码链上给 r18.dev 兜底 | 已采纳 | 有码作品在 r18.dev 之后问 DMM 的 GraphQL 目录补资料。 | 修订 0048 |
| [0060](0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md) | FC2 链接上 FC2PPV-DB 与 JAVten，Cloudflare 后面的站用浏览器的 Cookie 进 | 已采纳 | FC2 来源链加入 FC2PPV-DB 与 JAVten，在 Cloudflare 后面的站借用浏览器的 Cookie。 | 修订 0043；被 0065 修订 |
| [0065](0065-cloudflare-sources-load-in-the-local-browser.md) | Cloudflare 后面的来源由本机浏览器打开，验证由浏览器自己过 | 已采纳 | Cloudflare 后面的来源由本机 Chromium 系浏览器打开，验证由浏览器自己通过。 | 修订 0060；被 0171 修订 |
| [0100](0100-censored-javdb-content-tags.md) | 有码内容标签优先 JavDB | 已采纳 | 有码作品的内容标签优先采用 JavDB 的原词。 | — |
| [0107](0107-cover-quality-and-javdb-evidence.md) | 官方高清封面优先，JavDB 图片仅作复核证据 | 已采纳 | 封面优先用官方高清图，JavDB 的图片只作复核证据，不作正式封面。 | — |
| [0133](0133-short-serial-and-korean-mib-prefix-provenance.md) | 登记短号与补零号并存的字母段，按来源核对 MIB 前缀 | 已采纳 | 短号与补零号是两部片的字母段单独登记，MIB 前缀按来源核对。 | — |
| [0144](0144-javdb-scraping-uses-the-anonymous-api.md) | JavDB 刮削改用匿名接口，类别按 id 换回详情页原词 | 已采纳 | JavDB 刮削改用匿名接口，类别按 id 换回详情页上的原词。 | 被 0148、0160、0167 修订 |
| [0145](0145-amateur-chain-asks-the-name-wikis-for-the-cast.md) | 素人链缺演员时问两个认人 Wiki | 已采纳 | 素人作品缺演员时，在 MGStage 之后去两个认人 Wiki 查。 | — |
| [0148](0148-javdb-api-host-and-signature-fallback.md) | JavDB 匿名接口按主机冷却，签名材料有备用 | 已采纳 | JavDB 匿名接口的几个主机按顺序使用、各自冷却，签名材料有备用。 | 修订 0144 |
| [0150](0150-fc2-javdb-first-with-confirmed-cast.md) | FC2 优先匿名 JavDB，按演员身份补查专站 | 已采纳 | FC2 作品先问匿名 JavDB，演员身份确认后再按需查专站。 | — |
| [0160](0160-javdb-scraping-falls-back-to-detail-pages.md) | JavDB 接口答不了时刮削与库外详情退回网页 | 已采纳 | JavDB 接口冷却或取不到时，刮削与库外详情改读网页详情页。 | 修订 0144；被 0166、0169 修订 |
| [0166](0166-javdb-background-reads-are-anonymous.md) | JavDB 后台取页不带登录账号，账号停用单独认出 | 已采纳 | JavDB 的后台请求默认不带登录 Cookie，并能单独识别账号被停用。 | 修订 0160；被 0176 修订 |
| [0167](0167-less-reliance-on-javdb.md) | 少找 JavDB：有替代就绕过，作品资料取到就留作本地资料 | 已采纳 | 有替代来源时绕过 JavDB，已取齐的作品资料长期留作本地资料。 | 修订 0144 |
| [0168](0168-no-single-source-for-outside-works.md) | 库外作品的资料、资源与封面不只靠一家 | 已采纳 | 库外作品的资料、磁链与封面同时问多个来源，不只依赖一家。 | 修订 0068 |
| [0169](0169-javdb-resource-page-fallback.md) | JavDB 资源接口要求登录时读取作品页 | 已采纳 | JavDB 资源接口要求登录时，改读作品页上的磁链区与评论。 | 修订 0160 |
| [0171](0171-scraping-browser-window-or-headless.md) | 后台采集浏览器分保留窗口与无窗口两种模式，都不抢前台 | 已采纳 | 后台采集浏览器可选保留窗口或无窗口模式，两种都不抢前台。 | 修订 0065 |
| [0176](0176-javdb-attended-login-and-account-fallback.md) | JavDB 本机浏览器登录与后台会话后备 | 已采纳 | JavDB 可以在本机浏览器里登录，后台遇到登录墙时用保存的会话重试一次。 | 修订 0166 |

### 身份与实体

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0005](0005-canonical-entities-and-compatibility-projection.md) | 规范实体与兼容投影 | 已采纳 | 人物、厂牌、标签等用规范实体表示，作品上的扁平字段只是由实体投影出来的兼容值。 | — |
| [0013](0013-folder-names-are-candidate-evidence.md) | 目录名只作为创作者候选证据 | 已采纳 | 目录名只能给出创作者候选，确认归属需要水印、番号、发行资料或用户确认等证据。 | — |
| [0026](0026-legal-entity-marks-ship-with-repo.md) | 法人实体标识随仓库分发 | 已采纳 | 厂牌、发行商、站点这类法人的标识小图随仓库分发，自然人的图像不进仓库。 | 修订 0024 |
| [0049](0049-labels-belong-to-a-maker-without-becoming-one.md) | label 归属片商，但不当片商处理 | 已采纳 | label 记录所属片商，但仍按厂牌处理，作品不改挂。 | 被 0051 修订 |
| [0051](0051-labels-can-sit-under-a-label.md) | label 可以挂在另一个 label 下面 | 已采纳 | label 的上级可以是另一个 label，不限层数但不许成环。 | 修订 0049 |
| [0054](0054-fc2-sellers-are-labels-descriptive-names-are-not-performers.md) | FC2 卖家记进 label，描述性称呼不建女优实体 | 已采纳 | FC2 作品的厂牌统一为 FC2-PPV，卖家记为 label，描述性称呼不建成女优。 | — |
| [0055](0055-performer-aliases-land-from-two-name-sites.md) | 女优艺名按两站名字栏确定性落库，不经候选 | 已采纳 | 补女优别名的后续任务读 minnano-av 与 av_neme 的名字栏，双向核对后直接写入。 | 被 0061、0063、0064、0072 修订 |
| [0061](0061-fc2cmadb-cast-lists-name-the-woman-behind-a-nickname.md) | fc2cmadb 女优栏作为补别名第三站，只收站上主名 | 已采纳 | fc2cmadb 的女优栏作为补别名的第三个站，只收站上的主名。 | 修订 0055 |
| [0063](0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md) | 补别名后继的 av_neme 入口、「未取得」重派与存量名额 | 已采纳 | 补别名时 av_neme 先按页名直取，「未取得」的记号带有效期，存量另有名额。 | 修订 0053、0055；被 0064 修订 |
| [0064](0064-name-columns-listing-two-entities-merge-them.md) | 名字栏把两条女优实体列成同一个人时自动合并 | 已采纳 | 名字栏把两条女优实体列为同一个人时自动合并，作品多的一侧保留。 | 修订 0055、0063 |
| [0067](0067-performer-profiles-land-in-their-own-table.md) | 女优资料落 `performer_profile` 单表，avwikidb 只作编号与交叉核对 | 已采纳 | 女优资料存进独立的 `performer_profile` 表，avwikidb 只提供编号和交叉核对。 | 被 0074 修订 |
| [0072](0072-short-given-names-stay-out-and-alias-stock-starts-without-avatars.md) | 短单名不进名字链，补别名存量先排缺头像的女优 | 已采纳 | 两三个字的短名不进名字链、不拿去查图库，补别名的存量先排缺头像的女优。 | 修订 0055 |
| [0081](0081-performer-profile-followup-binds-javdb-actor-ids.md) | 补女优资料后继按名字搜 javdb，绑定演员 id | 已采纳 | 补女优资料时按名字搜 javdb 演员卡，确认是同一人才绑定演员 id。 | — |
| [0088](0088-entity-merge-leaves-a-redirect.md) | 实体合并留墓碑，旧 id 按墓碑跳到现在那一条 | 已采纳 | 实体合并后留下跳转记录，旧 id 自动跳到合并后的那一条。 | — |
| [0095](0095-entity-classification.md) | 身份、职业与作品角色分开记录 | 已采纳 | 身份类型、职业与作品角色分开记录，各自带来源断言，同名不自动关联。 | 被 0099 修订 |
| [0098](0098-creator-identity-followup.md) | 刮削后按页名去日本资料站查创作者身份 | 已采纳 | 处理任务结束后按页名去日本资料站查创作者身份，命中即直接写入，可整批撤回。 | — |
| [0136](0136-avbase-talent-page-backs-up-performer-profiles.md) | avbase 女优页给补女优资料后继补位 | 已采纳 | 补女优资料时 avbase 女优页接在 minnano-av 之后、avwikidb 之前补位。 | — |

### 头像取证

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0056](0056-gallery-avatars-are-matched-by-cover-faces.md) | 图库同名多张时按封面人脸认人 | 已采纳 | 图库里同名照片有多张时，用她单人作品封面上的脸做人脸比对来挑。 | 修订 0040、0053；被 0057、0066、0070 修订 |
| [0057](0057-gallery-pictures-corroborate-each-other.md) | 图库两张照片可以替一张封面参照作证 | 已采纳 | 没有照片能与封面对上时，两张不同照片都与同一封面过线且互相过线，也可认定。 | 修订 0056；被 0062 修订 |
| [0062](0062-gallery-pictures-vouch-for-each-other-without-a-cover.md) | 没有封面参照时，图库两家目录的两张照片互相作证 | 已采纳 | 完全没有封面参照时，图库里两家不同目录的两张不同照片可以互相作证。 | 修订 0057；被 0066、0104 修订 |
| [0066](0066-small-gallery-pictures-vouch-and-stand-in.md) | 图库小图可以作证，也可以在最后一档装上 | 已采纳 | 未达尺寸门槛的图库小图可以作证，其他办法都落空时也可以装上当头像。 | 修订 0056、0062；被 0102 修订 |
| [0070](0070-small-faces-are-enlarged-before-matching.md) | 小脸先裁出来放大再比 | 已采纳 | 人脸太小时先裁出放大到 480 像素再提取特征比对。 | 修订 0056 |
| [0074](0074-offsite-single-works-vouch-for-a-cover-face.md) | 馆外单人作品的封面两部互证，才截脸作头像 | 已采纳 | 馆藏封面截不出脸时，用馆外两部单人作品的封面互证后再截脸作头像。 | 修订 0053、0067 |
| [0099](0099-account-work-portraits.md) | 个人博主按两部作品互证自动截脸，其余账号用代表作画面占位 | 已采纳 | 个人博主的头像由两部作品画面互证后自动截脸，其余账号用代表作画面占位。 | 修订 0095 |
| [0102](0102-profile-avatar-priority.md) | 清晰档案小图优先于封面裁片 | 已采纳 | 短边至少 300 像素的清晰档案小图优先于封面截脸。 | 修订 0066 |
| [0104](0104-independent-gallery-avatar-evidence.md) | 头像图库独立互证 | 已采纳 | 图库可以用两个目录里的两张不同照片独立互证认人，不依赖封面参照。 | 修订 0062 |

### 实体事实种子

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0073](0073-entity-facts-ship-as-a-seed-pack.md) | 实体的公开事实随仓库分发，导入只给已有实体填空 | 已采纳 | 女优、厂牌等的公开文字事实打包随应用分发，导入只给本机已有实体填空，不新建实体。 | 修订 0024；被 0075、0111 修订 |
| [0075](0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md) | 种子包在扫描结算后自动导入，只换自己写过的行，冲突与重复身份交人 | 已采纳 | 种子包在扫描结算后自动导入，只替换自己写过的行，冲突和重复身份交给人处理。 | 修订 0073；被 0106、0122、0111 修订 |
| [0106](0106-seed-correction-history-and-explicit-withdrawals.md) | 种子保留纠错历史，精确撤销自己的错误断言 | 已采纳 | 种子包保留纠错历史，可以精确撤销自己写错的断言，不动别人写的。 | 修订 0075；被 0111 修订 |
| [0117](0117-public-entity-seed-distribution.md) | 公共实体事实种子随应用分发 | 已采纳 | 公共实体种子放在 `resources/seed/` 随应用版本分发，由维护者导出、复核后提交。 | 修订 0111 |
| [0122](0122-seed-performer-names-and-gallery-preparation.md) | 种子中文名与头像图库准备 | 已采纳 | 种子可以把女优规范名改成中文名，并预先准备头像图库。 | 修订 0075、0052 |

### 任务与后继调度

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0040](0040-tasks-declare-followups-at-the-end.md) | 任务在结束时声明后继，调度端统一派发 | 已采纳 | 任务只在结束时声明后续任务，由调度端去重、限量并派发，失败不回滚父任务。 | 被 0052、0053、0056、0084、0114 修订 |
| [0053](0053-followups-dispatch-when-a-run-settles.md) | 结算到底就派后继，存量缺图的每轮补派一截 | 已采纳 | 任务结算后才派后续任务，名额先给新实体，存量每轮补派一部分，试过没变的不再派。 | 修订 0040；被 0056、0063、0071、0074、0097 修订 |
| [0071](0071-stock-studios-take-their-share-before-avatars.md) | 存量厂牌在女优头像之前先取一小份 | 已采纳 | 存量补派时厂牌在女优头像之前先取至多 8 条名额。 | 修订 0053 |
| [0084](0084-followups-continue-in-place-until-the-stock-is-done.md) | 存量后继推进了又没做完，就原地接一条 | 已采纳 | 存量后续任务推进了但还没做完时，在原位置再排一条接着做。 | 修订 0040、0068 |
| [0097](0097-feed-check-dispatches-avatar-stock.md) | 定时拉取订阅每一轮都派补头像存量 | 已采纳 | 每轮定时拉取订阅时，剩余名额都用来派补头像的存量任务。 | 修订 0053 |
| [0114](0114-followups-a-download-goes-first-in-the-ledger-lane.md) | 云下载后处理在账本通道里先领 | 已采纳 | 云下载的后处理在写账本的通道里优先领取，其他后台任务不插队。 | 修订 0040 |
| [0134](0134-feed-and-follow-checks-stagger-by-source.md) | 订阅源与追更检查按源到期，来源冷却只记一次 | 已采纳 | 每个订阅源与追更源按自己的相位到期，调度每 30 分钟检查一次，来源冷却只记一次。 | — |

### 关注与追更

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0007](0007-online-follow-feed-adapter.md) | 在线追更首先复用 RSS/Atom 协议 | 已被 ADR-0019 取代 | 在线追更最初选用 RSS/Atom 协议，后来改由各站连接器取数，边界原则仍沿用。 | 被 0019 取代 |
| [0019](0019-site-follow-connectors-and-variant-grouping.md) | 站点追更连接器与变体分组 | 已采纳 | 每个追更站点一个连接器，只在显式检查时联网，同一作品的不同版本归成一组显示。 | 取代 0007；被 0096、0046 修订 |
| [0028](0028-follow-groups-fold-within-an-author.md) | 关注分组在同一作者名下按相似标题归组，列表按组分页 | 已采纳 | 关注页在同一作者名下把相似标题归成一组，列表按组分页。 | — |
| [0045](0045-follow-upload-packs-fold-per-character.md) | 关注页把同一批连传的短片按角色归成一包 | 已采纳 | 关注页把同一来源、同一角色、id 与时长相近的连传短片归成一包。 | 被 0058 修订 |
| [0046](0046-follow-booru-bursts-fold-into-one-work.md) | 关注页把 booru 上同一作品的连发帖归成一组 | 已采纳 | 关注页把 booru 上作品与角色标签相同、时间相近的连发帖归成一组。 | 修订 0019；被 0058 修订 |
| [0058](0058-follow-bursts-anchor-on-declared-origins.md) | 连发帖挂到同批有出处的那组，连发与连号都看站内 id | 已采纳 | 没有出处的连发帖挂到同一批里有出处的那一组，连发与连号按站内 id 判断。 | 修订 0046、0045；被 0077 修订 |
| [0077](0077-follow-reuploads-join-on-a-work-specific-length.md) | 隔天重传按作品专属的毫秒时长归组 | 已采纳 | 隔天重传的帖子按作品专属的毫秒级时长归到同一组。 | 修订 0058 |
| [0078](0078-follow-booru-posts-credit-the-source-account.md) | booru 帖子按出处账号署名发布者 | 已采纳 | booru 帖子按出处链接里的账号署名发布者，读时计算，不写账本。 | — |
| [0096](0096-follow-authors-as-creators.md) | 关注作者落成创作者实体 | 已采纳 | 关注里还没建档的作者自动建成创作者实体，与本地创作者共用资料页。 | 修订 0019 |

### JAV 订阅、发现与想要

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0042](0042-feeds-discover-codes-not-files.md) | Feed 只发现番号，未入库的新作不进 asset 表 | 已采纳 | 订阅源只发现新番号，不下载任何东西，未入库的新作单独记录，不进作品表。 | 被 0047 修订 |
| [0047](0047-feed-subscriptions-enter-from-the-performer-page.md) | 订阅只从人物页进，订阅源只有 JavDB 演员页一类 | 已采纳 | 订阅只能从人物页开启，订阅源只有 JavDB 演员页一类，拉取间隔固定 6 小时。 | 修订 0042；被 0050、0083、0135 修订 |
| [0083](0083-feed-subscriptions-by-name-create-performers.md) | 订阅源页签按女优名订阅，账本里没有的就新建 | 已采纳 | 订阅页可按女优名搜 JavDB 演员并订阅，账本里没有这个人就新建。 | 修订 0047；被 0143 修订 |
| [0090](0090-want-list.md) | 「想要」清单单独成表，入库按番号自动对账 | 已采纳 | 「想要」清单单独成表，作品入库后按番号自动对账。 | — |
| [0135](0135-dmm-actress-catalogue-as-second-feed-source.md) | JAV 订阅加 DMM 按女优编号的片单，作第二个发现源 | 已采纳 | JAV 订阅加入 DMM 按女优编号的片单，作为第二个发现源。 | 修订 0047 |
| [0143](0143-userscript-performer-pages-subscribe.md) | 用户脚本在女优页订阅新作，只有名字时由 JavDB 确认唯一一人 | 已采纳 | 用户脚本可以在女优页订阅新作，只有名字时由 JavDB 确认是唯一一个人。 | 修订 0083 |
| [0161](0161-browser-add-registers-wants.md) | 浏览器添加可以登记「想要」 | 已采纳 | 浏览器添加没找到资源时可以自动登记进「想要」，用户脚本也能直接登记。 | — |
| [0164](0164-userscript-browsing-as-taste-evidence.md) | 用户脚本的浏览与主动下载作为口味证据 | 已采纳 | 用户脚本里的浏览与主动下载可以记作口味证据，默认关闭。 | — |
| [0177](0177-select-jav-subscription-pages.md) | 在 JAV 订阅搜索结果中按来源页选择 | 已采纳 | JAV 订阅搜索结果里可以按来源页逐个勾选 JavDB 和 DMM 的页面。 | — |

### 下载

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0089](0089-cloud-offline-download.md) | 云下载把磁力交给 115 与 PikPak，入库仍走推送发现 | 已采纳 | 云下载把磁力交给 115（经 CloudDrive2）与 PikPak，下载完成后仍由推送发现入库。 | — |
| [0093](0093-pikpak-browser-login.md) | PikPak 用浏览器登录，取网页端会话后只由 Peach 续期 | 已采纳 | PikPak 通过浏览器登录取得网页端会话，之后由 Peach 自己续期。 | — |
| [0101](0101-cloud-download-postprocess.md) | 云下载入库后自动处理本次落地范围 | 已采纳 | 云下载入库后自动识别正片，并对本次落地的文件跑后续处理。 | — |
| [0174](0174-local-download-qbittorrent.md) | 本地下载接入 qBittorrent Web API | 已采纳 | 本地下载接入 qBittorrent Web API，复用现有下载队列与后处理。 | — |

### 前端与界面

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0008](0008-entity-pages-links-and-watch-queue.md) | 实体资料页、链接来源与稍后看队列 | 已采纳 | 实体有资料页和带类型的外链，作品可加入稍后看队列，来源证据的完整地址不暴露给网页。 | — |
| [0022](0022-frontend-vite-preact-strangler.md) | 前端改用 Vite + TypeScript + Preact，按页面绞杀式迁移 | 已被 ADR-0031 取代 | 前端引入 Vite + TypeScript 构建链并按页面逐步替换旧代码，框架原定 Preact。 | 被 0031 取代；被 0118 修订 |
| [0031](0031-frontend-react-boardui-tailwind.md) | 前端改用 React + Tailwind v4 + BoardUI 原版源码，继续按页面绞杀式迁移 | 已采纳 | 前端改用 React 19、Tailwind v4 与 BoardUI 原版源码，继续按页面逐步替换旧代码。 | 取代 0022；被 0118 修订 |
| [0050](0050-settings-modal-holds-values-pages-hold-work.md) | 设置弹层只放一行一个值，表单、长任务和危险操作放整页 | 已采纳 | 设置弹层只放改完即生效的单值控件，多字段表单、长任务和危险操作放到整页。 | 修订 0047；被 0103 修订 |
| [0068](0068-code-sample-images-group-the-photo-tab.md) | 女优页照片档按番号摆官方样张 | 已采纳 | 女优页照片档按番号摆放官方样张，账本只存图片地址，第一次查看时才下载。 | 被 0084、0168 修订 |
| [0069](0069-performer-page-header-shows-five-facts-and-grouped-names.md) | 女优页头展示五项资料，别名按名义分组 | 已采纳 | 女优页头只展示生日、身材、出道、生涯和站上标签五项，别名按名义分组。 | — |
| [0076](0076-evilcharts-recharts-charts.md) | 统计页与口味页的图表改用 Recharts + EvilCharts，热力图与流向图保留自绘 | 已采纳 | 统计页与口味页的图表用 Recharts + EvilCharts，热力图与流向图保留自绘。 | 被 0118 修订 |
| [0103](0103-jav-hub-and-settings-groups.md) | JAV 工作台与设置分类 | 已采纳 | JAV 单独成工作台（馆藏、发现、想要），设置按服务配置重新分类。 | 修订 0050 |
| [0118](0118-main-bundle-route-chunks.md) | 主包按低频页面拆出带哈希的 chunk | 已采纳 | 低频页面从主包拆成带内容哈希的 chunk 按需加载，入口文件名保持固定。 | 修订 0022、0031、0076 |

### 发布、更新与品牌

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0012](0012-version-and-update-boundary.md) | 版本唯一来源与只检查更新边界 | 已采纳 | 版本号只在 `__version__` 一处定义并随发布推进；托盘的 Git 更新检查只读、只报告。 | 被 0130、0137 修订 |
| [0119](0119-mainline-changed-scope-release-full-suite.md) | 主线推送按改动选测，版本标签跑三平台全量 | 已采纳 | 分支与主线推送只跑改动涉及的测试和平台敏感用例，三平台全量留给发布。 | 被 0121、0183 修订 |
| [0120](0120-standalone-update-client-compatibility.md) | 独立包更新对旧客户端的兼容门槛 | 已采纳 | 发布前要保证仍受支持的旧客户端能用自己的更新代码升级到新版本。 | — |
| [0121](0121-release-rehearsal-and-atomic-publication.md) | 版本提交先演练，标签只负责发布且全有或全无 | 已采纳 | 版本提交的主线流水线就是完整发布演练，全部通过才打标签，标签只负责发布且全有或全无。 | 修订 0119；被 0127、0183 修订 |
| [0127](0127-verified-release-artifact-promotion.md) | 从成功演练晋级发行产物 | 已采纳 | 发行产物从成功的发布演练直接晋级，打标签时不重新构建。 | 修订 0121；被 0183 修订 |
| [0129](0129-name-and-logo-policy.md) | 名称与标识单独成文，不改源码许可证 | 已采纳 | 名称与图标的使用条件写在单独的政策里，源码许可证保持不变。 | — |
| [0130](0130-macos-sparkle-in-app-update.md) | macOS 独立包用 Sparkle 2 做应用内更新 | 已采纳 | macOS 独立包用 Sparkle 2 做应用内更新，配置签名公钥后才启用。 | 修订 0012 |
| [0137](0137-release-sums-ed25519-signature.md) | Windows 应用内更新校验发布摘要的 Ed25519 签名 | 已采纳 | Windows 应用内更新先校验发布摘要文件的 Ed25519 签名，签名不对就不升级。 | 修订 0012 |
| [0140](0140-docker-one-click-update-via-watchtower.md) | Docker 部署经可选 Watchtower 在页面里一键更新 | 已采纳 | Docker 部署可选配 Watchtower，在页面里一键更新，只在用户点击时更新。 | — |
| [0147](0147-image-also-published-to-ghcr.md) | 镜像同时发布到 ghcr.io | 已采纳 | Docker 镜像在 Docker Hub 之外同时发布到 ghcr.io。 | — |
| [0152](0152-release-notice-after-upgrade.md) | 升级后弹出按平台筛选的版本公告 | 已采纳 | 升级后弹出按平台和本机数据筛选的版本公告，每个部署只弹一次。 | — |
| [0183](0183-github-only-release-pipeline.md) | 发布只走 GitHub Actions，GitGud 只做备份 | 已采纳 | 演练、标签发布、R2 镜像与 GitGud 备份都由 GitHub Actions 完成，仓库不再保留 GitLab 构建与发布流水线。 | 修订 0119、0121、0127 |

### 测试、工程流程与智能体

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0010](0010-reuse-before-reimplementation.md) | 先复用、再重实现 | 已采纳 | 新能力先查本仓库、成熟依赖和系统能力并做 POC，Peach 只自研领域差异。 | — |
| [0015](0015-agent-context-layering.md) | 智能体上下文分层与清退机制 | 已采纳 | 智能体规则按全局、项目入口、项目文档、项目技能四层存放，有预算与清退机制。 | 被 0111 修订 |
| [0092](0092-reference-survey-adoptions.md) | 2026-10-01 参考项目调研的采纳与不采纳 | 已采纳 | 记录 2026-10-01 一轮参考项目调研里每项做法的采纳、待办与不采纳。 | — |
| [0111](0111-private-context-and-seed-exports-stay-outside-git.md) | 私有上下文与账本导出保存在仓库外 | 已采纳 | 个人交接、运行状态、账本导出等私有内容放在数据根，不进公开仓库。 | 修订 0015、0073、0075、0106；被 0117 修订 |
| [0128](0128-test-selection-contracts-and-verified-mainline.md) | 按直接消费者与已验证主线选择回归 | 已采纳 | 回归测试按直接导入关系和上次已验证的主线选择范围，未知影响仍跑全量。 | 被 0172 修订 |
| [0151](0151-trusted-ci-test-proof.md) | 以受信 CI 测试证明交付相同内容 | 已采纳 | 受信 CI 的测试证明可以作为交付相同内容的验证记录。 | — |
| [0172](0172-machine-wide-test-slots.md) | 正式测试入口按整机名额排队 | 已采纳 | 正式测试入口按整机名额排队，默认同时 2 个，按预计负载占名额。 | 修订 0128 |
| [0178](0178-one-verification-per-content.md) | 同一份内容只验证一次 | 已采纳 | 同一份内容只验证一次：普通改动以 PR 的 CI 测试为正式证明，主线合并沿用它。 | — |

### 国际化

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0153](0153-content-translations-live-beside-originals.md) | 内容译文与原文并存，界面翻译不改内容 | 已采纳 | 作品标题等内容的译文与原文并存，界面语言只翻译界面文字，不改内容。 | — |
| [0156](0156-interface-translation.md) | 界面翻译以 zh-CN 语言资源为源，术语表与门槛放在仓库里 | 已采纳 | 界面翻译以 zh-CN 语言资源为源，术语表与检查放在仓库里，社区经 Weblate 翻译。 | 被 0159 修订 |
| [0159](0159-interface-text-lives-only-in-locale-resources.md) | 界面文字只在语言资源里，后端不写中文，日志用英文，命令行跟系统语言 | 已采纳 | 界面文字只放在 `resources/locales/`，后端只输出代码，日志用英文，命令行跟系统语言。 | 修订 0156；被 0162 修订 |
| [0162](0162-stored-values-use-english-ids.md) | 存进文件与账本的取值用英文稳定 id | 已采纳 | 写进文件或账本、之后被代码读回比较的取值用小写英文 id。 | 修订 0159 |

### AI

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0003](0003-ai-provider-boundaries.md) | 可插拔 AI Provider 与凭据边界 | 已采纳 | AI 分推理与智能体两类接口，凭据不进账本，不抽取登录 token，AI 输出只作候选。 | 被 0180 修订 |
| [0180](0180-ai-library-tasks-and-official-connections.md) | 馆藏 AI 任务与官方模型连接 | 已采纳 | 馆藏 AI 任务通过 API Key、ChatGPT 订阅或自定义服务商连接运行，结果仍需确认。 | 修订 0003；被 0184 修订 |
| [0184](0184-self-hosted-chatgpt-authorization.md) | 在 NAS 上使用专用的 ChatGPT 授权 | 已采纳 | 桌面通过 SSH 把专用授权交给目标 NAS，由 NAS 刷新凭据；管理员可批准一个临时管理浏览器。 | 修订 0180 |

### 诊断与共建

| 编号 | 标题 | 状态 | 结论 | 关系 |
| --- | --- | --- | --- | --- |
| [0109](0109-opt-in-diagnostics-and-population-research.md) | 明确同意的远程诊断与群体偏好研究 | 已采纳 | 远程技术诊断与群体偏好研究都要用户明确同意，用途与字段事先列明。 | 被 0110、0132 修订 |
| [0110](0110-recommended-diagnostics-choice.md) | 技术诊断共用推荐选项 | 已采纳 | 版本统计与错误诊断共用一个默认勾选的「推荐」开关，用户可以关闭。 | 修订 0109 |
| [0112](0112-complete-library-sharing.md) | 明确同意的完整馆藏与口味明细 | 已采纳 | 完整馆藏与口味明细的分享默认关闭，需要单独预览并明确同意。 | 被 0175 修订 |
| [0113](0113-population-library-projection.md) | 面向群体分析的馆藏投影 | 已采纳 | 群体研究只接收由规范编号和用户信号组成的馆藏投影，不收逐作品完整资料。 | — |
| [0132](0132-diagnostics-counts-via-logs-and-sessions.md) | 技术诊断的计数改走日志与会话 | 已采纳 | 版本统计改发日志与会话汇总，故障按机器与诊断键只上传一次错误事件。 | 修订 0109 |
| [0157](0157-diagnostic-instances-and-research-receipts.md) | 随机诊断实例与研究快照回执 | 已采纳 | 诊断使用随机生成的实例标识，研究快照发送后有回执。 | — |
| [0158](0158-environment-conditions-are-counted.md) | 环境条件只计数，不发定位事件 | 已采纳 | 磁盘满、权限不足这类环境条件只计数，不上传定位事件。 | — |
| [0173](0173-public-metadata-contributions.md) | 公共资料贡献经独立同意与复核后进入种子 | 已采纳 | 公开资料贡献需要单独同意并经复核后才进入种子。 | 被 0175 修订 |
| [0175](0175-community-sharing-participation.md) | 共建计划使用一个参与入口 | 已采纳 | 馆藏研究与公开资料贡献合并成一个「共建计划」参与开关，技术诊断单独设置。 | 修订 0112、0173 |
