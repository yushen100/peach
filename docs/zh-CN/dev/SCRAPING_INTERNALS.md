# 来源链如何运作

[English](../../dev/SCRAPING_INTERNALS.md) · **简体中文**

这份文档给改动资料采集流程的贡献者看：一部作品先被归到哪一类内容、哪些记录根本不进刮削、按什么顺序问来源、何时停、怎样少发请求、amane 桥怎么接、怎样手动替换一条链，以及限流与封禁的实现约束。每条只写规则，决策背景见所链的 ADR。单个站的解析器怎么写见 [写一个来源解析器](PARSER_CONTRACT.md)；使用者视角见 [支持的来源](../guide/SOURCES.md)；番号识别与同片核对见 [名称、身份与番号](IDENTITY.md)。术语（候选、账本、档）见 [术语表](GLOSSARY.md)。

## 内容分类

问哪几站、按什么顺序、什么时候停，由 `peach.metadata_routes` 一张表决定。这张表只管**查询侧**；取回来的值怎么排序、分歧听谁的，在 `peach.metadata_policy` 与写入那一侧，两条轴不要混。例如 javbus 在结算上是备选来源（[ADR-0035](../adr/0035-javbus-is-a-fallback-and-official-replaces.md)），查询上却排在 javdb 前面：javdb 按出口 IP 计配额，先问便宜的两家只影响谁先撞限流，不影响结算。

`classify()` 只看番号形状与本机证据（路径、文件名、账本厂牌），**不依赖任何抓取结果**。改成「先拿到元数据再判断」，没有元数据的番号就永远轮不到该问的那家。

| 类型 | 判据 | 链（`ROUTES`，从左到右） | 不在链上的站与原因 |
| --- | --- | --- | --- |
| `censored` | 其余厂牌番号 | prestige／faleno／dahlia（本机证据认得时只问那一家），都不认时 makers → r18dev → dmm → avbase → javbus → javdb | 1pondo（无码片商）、fc2（另一套商品号）、mgstage（对有码号是转售店） |
| `amateur` | 三位数字前缀（`is_amateur_code`），加 `SIRO`、`STP`、`STN`；本机证据写着带三位前缀的同一个号 | mgstage → sougouwiki → av_neme → avbase → javbus → javdb → r18dev | makers 与三家片商站；dmm（素人号不在它的目录上）；av_name（厂牌页只挂最新一部分作品）。r18dev 垫底：素人号在它上面极少 |
| `uncensored` | 日期式番号、`HEYZO-1380`、Tokyo-Hot 的 `n0780` | 1pondo（本机证据指着一本道时）→ avbase → javbus → javdb → avsox | r18dev：无码番号在它上面没有 |
| `fc2` | `FC2` 开头，或没归一的短写法 `FC-43768` | javdb → fc2 → fc2cmadb → fc2ppvdb → javten → javarchive | r18dev、avbase、javbus 对 FC2 没有有效产出；fc2club 仍可由整条替换点名 |
| `kmib` | `KOREAN_MIB_PREFIXES` 里的前缀 | 空 | 全部：番号与日本片同形，问回来的是别的作品（[ADR-0133](../adr/0133-short-serial-and-korean-mib-prefix-provenance.md)） |
| `other` | 有码形状，但路径带国产标记（`OTHER_SYSTEM_MARKS`），或文件名是欧美片站写法（`_WESTERN_SLUG`） | 空 | 全部：这些体系使用不同的作品身份，也不问封面 |
| `unsure` | 有码形状，本机证据里有字母段却没有这个号的完整写法 | avbase → javbus → javdb，一遍 | 片商站、r18dev、dmm：号多半读错了，官方档只会查空 |
| `unknown` | 番号认不出来 | 空 | — |

规则：

- **素人只认三位数字前缀与 MGS 那三个字母前缀。** `ABF`、`ABW`、`ABP` 是 Prestige 的有码号；mgstage 首页同时挂有码号与素人号，按站点归类会把整个 Prestige 判成素人。
- **一本道要本机证据。** 日期式番号不带片商名，`_` 由一本道、パコパコママ、カリビアンコムPR 共用，光看番号分不出是谁家的（分隔符的含义见 [名称、身份与番号](IDENTITY.md)）。只有路径、文件名或账本厂牌里出现 `1pon`、「一本道」时才问官网，否则直接落到综合索引。
- **三家片商站只问自家番号。** Prestige、FALENO、DAHLIA 对任何番号都会发请求，所以只有字母前缀在 `MAKER_EVIDENCE` 里、或账本厂牌与路径写着这一家时才问它；有一家认了就不再问 `makers`。`makers` 按 amane 自带的片商表路由，前缀不在表里时桥内零 HTTP，只花一次子进程。
- **国产、欧美归 `other`。** 欧美发行方另有独立采集入口（Vixen Media Group、StashDB、ThePornDB），不走这张表。
- 链的取舍参考了 amane 的 `docs/dev/content-routes.md`，证据登记在 `docs/reference-sources.json` 的 `amane-content-routes`。每个站只有一个归属（[ADR-0048](../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)），上游表里 Peach 没接的站不写进来占位。

## 哪些记录不进刮削

库内采集拿一行去问 JAV 来源之前，先过 `catalog_rules.scrapes_as_jav`。它只拦一种情况：**创作者作品的文件名被读成了番号**。

- 例：`sumwall95 masturbation_1.mp4` 读出 `SUMWALL-095`，`aerith 2412a.mp4` 读出 `AERITH-2412`。形态上和厂牌番号没有区别，`is_jav_code` 一律认。
- 判据：归在某个创作者名下，没有厂牌也没有别的发行证据，写法又不属于任何发行体系。
- 放行：FC2 商品号、素人平台的三位数字前缀、MGStage 的 `STP`／`SIRO`、日期式番号。创作者的文件名撞不出这几种形状。

**刮削入口不要换成 `is_jav_asset`。** 它判的是「算不算一部已坐实的 JAV 发行物」，要求发行证据先写入，用来决定浏览时归到哪一类。刮削入口用它会死锁：证据本来就要刮回来；`300MIUM-698` 这类真素人番号也会被挡在门外。

过不了这道门的行根本不会走到 `classify()`。

## 何时停止

档的划分在 `metadata_routes`：`AMANE_OFFICIAL_STAGE`、`OFFICIAL_STAGE`、`FC2_STAGE`、`WIKI_STAGE`、`COMMUNITY_STAGE`、`AMANE_STAGE`。

- **官方与发行方那几家逐个成档。** 一档把这一行还缺的必填标量（`SCALAR_FIELDS`：标题、演员、厂牌、发行日期）给全了，就不问下一档；只给了一半照旧往下问。
- **综合索引那一档整档一起问，不逐家短路。** 免复核要两家取值一致（[ADR-0030](../adr/0030-community-sources-need-cross-checks.md)、[ADR-0034](../adr/0034-lone-community-source-fills-and-javdb-settles.md)），封面互证要两个不同图源（[ADR-0032](../adr/0032-single-origin-community-covers-and-javbus.md)）。`LIST_FIELD_DEPTH` 是下限，不是上限。
- **只缺标签或封面时，第一家给了就停**（[ADR-0033](../adr/0033-online-sources-only-fill-empty-fields.md)）。
- **素人缺演员时，MGStage 给齐了也接着问认人 Wiki**（[ADR-0145](../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)）。素人系総合 Wiki 给出演员就不问 av_neme；两站都没给、MGStage 的字段够了就停，不落到综合索引。已有演员的行不问 Wiki。演员栏上两个 Wiki 排在官方档前面（`FIELD_SOURCE_PRIORITY`），标题与日期仍听 MGStage。
- **FALENO、DAHLIA 不给类别。** 缺标签的行在片商站答完标量后再问一次 r18.dev；下一档是综合索引就照样停。r18.dev 答了就不再为标签问 dmm，两家是同一份目录。
- **有码作品缺内容标签时**，标量结算后仍单独请求 JavDB 的类别，本地 NFO 优先（[ADR-0100](../adr/0100-censored-javdb-content-tags.md)）；已尝试、已缓存、路由排除与明确缺失的来源不重复请求，失败保留已有标量。已有标签的作品经 `scripts/scrape_codes.py` 按番号重取，例行处理不扩成全库回填。

### FC2

- FC2 先问匿名 JavDB；缺字段或演员身份未确认时才继续专站（[ADR-0150](../adr/0150-fc2-javdb-first-with-confirmed-cast.md)）。单有 JavDB 演员编号或一个看似人名的字符串不作为确认依据；未确认的名义留作候选，不直接建立规范演员关联。FC2 卖家不作为厂牌，空厂牌不单独触发补问。
- 综合索引对 FC2 只问 JavDB（`community_catalog.community_sources_for`）。
- 五站（`FC2_STAGE`）在 `LibraryMetadataProvider.fc2` 里依次调 `records()`：**资料取齐即停，封面问到底**。给出封面地址的那一档常常下不来图（站上没有商品图，或 FC2 存储上的文件已删），要等封面层量过才知道，所以封面要链上全部图源；资料那步问过的档不再问第二遍。
- 官方页、镜像与 JAVten 的封面都指向 `storage*.contents.fc2.com` 上卖家自己传的那个文件，按官方图对待，不走社区来源的两图源印证（[ADR-0030](../adr/0030-community-sources-need-cross-checks.md)）。
- 官方商品页和 JavArchive 都没有演员栏，标题里的名字是卖家写的宣传语。官方页答上、这一行还缺演员时，接着问 `FC2_CAST_SITES`（fc2cmadb、fc2ppvdb）。演员栏上 fc2cmadb 排在 FC2PPV-DB 前、两者都排在 javdb 前（`FIELD_SOURCE_PRIORITY`）：javdb 那一侧常是转载站起的称呼，镜像写的是原名。
- 一家写 `Xちゃん`、另一家写 `X` 算两家一致，按 `X` 自动写入，条件与留痕见 [ADR-0086](../adr/0086-fc2-honorific-and-bare-name-agree.md)。
- 账本里已有的演员换不动。两边不一的由 `scripts/fc2_cast_review.py` 列进 `generated/fc2-cast-candidates.csv`，在「人工复核」的「资料字段」里逐条批。评论区那条线走 `scripts/fetch_fc2_metadata.py`，另有等价标记与合集判定。
- 带分段后缀的番号（`FC2-PPV-3312576-1`）认不出商品号，一处都不问：合集封面套给每一段，内容不同的每一段都会顶着同一张图。
- freejavbt 不进 FC2 链：它的作品页 amane 认不出，演员栏也没有资料。

## 快照与「问过没有」的记忆

- 上一趟存下的原始快照（`<数据目录>/sources/library-metadata/<番号>-<来源>.json`）还新鲜就直接用，不发请求。快照有效期与「问过没有」的记忆同为 `MISS_TTL_SECONDS`，两边同时到期，才不会出现「没有」已过期而「有」还压着旧值。错误提示里的「立即重试」只补未完成项，强制重问。
- 「问过没有」按站记（`state/library-metadata-misses.json`，`_MissCache`）：一档里说过没有的站摘掉，全档都说过才整档跳过。文件记着每站第一次出现的时刻；某条「封面没有」的链上有一站晚于它接入，这条就不作数。有码番号的记忆不会因为 FC2 链上接了新站而作废。
- **只有待批候选的字段照样算缺**：免复核要两家一致，只有一家给过的字段正该再问下一家。已经给过这一行候选的来源不再问（`_answered_sources`），每家对一行最多问出一次候选；链上每站都给过候选或说过没有之后，这一行在读盘之前就跳过。把待批候选当成已有着落，会把后面的来源整个挡在门外。
- **冷却不进记忆。** 冷却期抛的是 `SourcePaused` 而不是 `NotFound`，「没有」的记忆一条都不记，下一轮从头再问同样这批。
- **封面那一步接着用资料那一步的快照**：r18.dev 快照里的作品 JSON 直接给出原图地址，社区那几家的快照直接交给图源印证。已有某站成功快照时，`best_cover` 不再问那一站；失败快照不算证据，仍允许联网刷新。r18.dev 不在这个番号的链上时，封面那一步也不问它。
- **浏览器来源**（FC2PPV-DB、JAVten）一条请求给固定时限，不按剩余预算往下裁。窗口模式下等人点验证的那段时间记进 `LibraryMetadataProvider.excused`，不算进这部片的动作预算（[ADR-0065](../adr/0065-cloudflare-sources-load-in-the-local-browser.md)）；无窗口模式不等人。

### 失败的记录与归档

- 来源失败的问题记录保留阶段、规范番号、来源与脱敏异常链，完整问题日志和刮削诊断导出共用这些证据；界面只显示简短原因。来源未取得不写成正常无结果，也不缓存成已经确认没有封面。模型加载等本地处理故障与来源登录、网络冷却分别定位。
- 问题清单把冷却中的项记成「本趟没轮到」（`severity: paused`）。自写来源带 `cooldown_action` 的失败（验证页、封禁、地区限制、限流）也归这一档。一档里出错的几家全在冷却才算没轮到；有一家是别的原因，就是「未取得」。
- HTTP 客户端被拒后转用浏览器前，仍检查当前馆藏任务的暂停和停止意图；这项控制不接管其他独立任务。
- 资料处理在「采集外部资料与封面」开始前做一次断网判定（`network_reachability`）；判为断网时补人物资料跳过，后续任务照常派发。补厂牌官网与标识的后续任务在候选官网一个都连不上时，只把这家挡一天，之后的补派会再派到它。

## 经 amane 桥的站

有些站不是 Peach 自己的解析器，由 amane 经 `tools/amane-bridge/` 的子进程回答（[ADR-0043](../adr/0043-amane-sites-via-thin-bridge-subprocess.md)、[ADR-0125](../adr/0125-packaged-scraping-runtime.md)）。

- 钉住的版本只在桥的 `pyproject.toml` 一处，只由人改。桌面与 Docker 使用随包独立运行环境；源码运行在数据目录的工具区自动准备 venv，也可以在「来源和凭证」页的 amane 卡片上重建。venv 里读到 amane 的包元数据才算已安装，重建中途失败留下的半截环境照旧显示未安装。Docker 镜像里的运行环境见 [Docker 部署](../deploy/DOCKER.md)。
- 子进程按 Peach 代理设置与逐站「直接连接」出网（`direct_sites`）。
- 桥的标准输出与错误输出固定为 UTF-8，源码运行和独立制品同一协议。主程序严格解码；编码不符时记录 `bridge_stdio_decode`、番号、来源、运行方式、字节位置与 SHA-256，不把替换字符当成正常资料。来源快照中的 `collection_diagnostics` 随诊断包与刮削记录导出，包含编码和采集器版本，不含代理凭据或响应正文。
- 含 `�` 的来源文字快照由升级补修定向失效，原文件保留供诊断，受影响影片安排重新采集；正常缓存和人工资料保留。已入库文字沿用升级补修与人工复核，不通过删字或猜测编码还原。
- **社区档 `amane`**（`AMANE_STAGE`）：avsox，以及只能由整条替换点名的 fc2club、freejavbt、airav。链上合成一档，一次子进程并发问完；不占综合索引的 `LIST_FIELD_DEPTH` 名额。上游报的 `rate_limited` 按 429 那一档、`cloudflare_*` 与 `ip_banned` 按 403 那一档写进同一份冷却记录；正在冷却的站不带进子进程。
- **官方档 `amane_official`**（`AMANE_OFFICIAL_STAGE`，[ADR-0048](../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)）：makers、prestige、faleno、dahlia、mgstage，是有码与素人链官方档的第一家；按 `route_for_code` 裁过之后，有码番号在这一档只剩一家片商，素人番号只剩 mgstage。结算上片商站排在 dmm 与 r18.dev 之前。
- 地区限制与站方裸回的 401/403 都算「被挡」：归 `auth` 一档，整站按 403 冷却，不冻进「没有」的记忆。
- 各站的解析要点见 [写一个来源解析器](PARSER_CONTRACT.md#经-amane-桥的站)。

## 手动替换一条链

调用方可以整条替换某个类型的链：`process_library(route_overrides='censored=r18dev,javdb')`。文本写法是 `类型=来源,来源`，多条用分号隔开，也接受同形状的映射；解析在 `metadata_routes.parse_route_overrides`，形状与 `scrape_codes --sources` 相同。空链合法，表示这类内容一家都不问。界面上没有这个入口。

- **整条替换，不逐项合并。** 逐项合并会变成「删不掉一家」：想摘掉 javdb 得先知道内建表里有它。
- **类型名或来源名写错直接报错。** 静默忽略的表现是「设置改了没生效」，比报错难查得多。

## 限流、封禁与节奏

### 共用的节奏

- 同一主机两问之间的间隔在 `library_processing.SOURCE_INTERVALS`，由 `SOURCE_LIMITER` 整个进程共用：想要作品资料采集、新作资料采集、资料处理、补女优资料、视频预告和订阅源取页问同一主机仍排一条队。`javdb.com` 与 `jdbstatic.com` 两个主机要一起改。
- `javdb.com` 经 `SHARED_SOURCE_HOSTS` 跨进程共用节拍文件（`state/source-slots/`），维护者采集脚本也排在同一条队里。
- 一轮采集的长短约等于 javdb 请求数乘主机间隔。`HostLimiter` 等的是「距上次满 N 秒」，别家的往返落在这个窗口里被吸收，所以跳过几家省的是配额和撞 Cloudflare 的次数，不是时间；改成并行也省不出时间。
- 一趟扫描与采集的请求数、时长、下载量三项上限在 `SOURCE_BUDGET_CHOICES`，使用者在「Peach 配置 → 媒体库与入库 → 后台任务」选档；哪项先到就停，抛 `SourceBudgetExhausted`，不算单个来源的冷却。

### javdb

- 刮削走匿名接口（[ADR-0144](../adr/0144-javdb-scraping-uses-the-anonymous-api.md)），不带 Cookie，与新作页、发现、待找磁链共用 `javdb_public.PUBLIC_API` 一条队；间隔、失败冷却与每问的请求预算都在那里，快照写进生成目录的 `jav-public`。
- 接口有多个主机（`API_HOSTS`，[ADR-0148](../adr/0148-javdb-api-host-and-signature-fallback.md)），按序使用。一个主机连不上、回非 200 或回的不是 JSON，只冷却这一个，同一请求交给下一家；全部在冷却才整源停。签名常量从网页前端读不到时改用 App 那一套签名与请求参数，过一段时间再回头读网页前端。
- 接口冷却或要求登录（`JWTVerificationError`）时，刮削那一问改读 javdb.com 搜索页与详情页（[ADR-0160](../adr/0160-javdb-scraping-falls-back-to-detail-pages.md)），按详情页的主机间隔排队；搜索页另有整个进程共用的更长间隔（[ADR-0166](../adr/0166-javdb-background-reads-are-anonymous.md)）。
- 后台取页默认匿名；收到明确登录墙时在 `with_account()` 里用已保存的会话向原地址重试一次，账号请求与匿名请求用各自的连接池，计入原任务的网络预算并遵守来源冷却（[ADR-0176](../adr/0176-javdb-attended-login-and-account-fallback.md)）。匿名与账号取页共用 `javdb` 这一份冷却记录。
- 有替代来源时绕过 JavDB：DMM 片单答得上的女优跳过她的 JavDB 有码页，作品资料取到就固定（[ADR-0167](../adr/0167-less-reliance-on-javdb.md)）。

### 撞上 403 或验证页之后

- 登记了 `blocked_pause` 的来源回 403 或验证页就整源停下。停多久按次数翻倍：先停 `FIRST_BLOCKED_PAUSE`，连着再撞才翻倍，上限是这个来源的 `blocked_pause`，没登记上限的按 24 小时（`pause_source`）。通了一趟就清掉记录，下次从最短的一档起算。**上限不能当首停时长**：按出口 IP 计的封，实际封期常常远短于上限。
- 429 按站方的 `Retry-After` 停，没给就停 15 分钟；写进本机文件，新建的传输也遵守。
- 地区限制固定停 `FIRST_BLOCKED_PAUSE`、不翻倍：换了出口不该再等一整天。账号停用按页面写的恢复时刻停（读不出按 6 小时，至少一档首停、至多 7 天），不往封禁那档翻倍。
- 只剩状态码可看的 403 不当登录墙报：它可能是凭据失效，也可能是出口被封。`metadata.auth_wall_reason` 的措辞只说两种可能，不劝人换凭据；这次真带了 Cookie 才把 Cookie 列为可能之一；带着登录页地址或正文的才直说换凭据。
- JavBus 那道 403 的原因未取得。

### 配额与机器人判定分开处理

javdb 的 403 判的是「这个出口发得太快」，是按出口 IP 计的配额，不是指纹识别；所以不给它换 curl_cffi 指纹，换出口只是换一条线路重新计配额，可以做。Cloudflare 与验证墙判的是「你是不是机器人」，绕过它要伪装成另一种客户端，一律放弃，只走本机浏览器（[ADR-0065](../adr/0065-cloudflare-sources-load-in-the-local-browser.md)）。配额本身照守：来源下限不许压，撞 403 整个来源收工，不在封禁期里换着节点连打。

- 维护者脚本经 `page_cache.Site` 的 `via_proxy` 出网时，HTTPX 只读环境代理，不保证读取系统代理或 PAC；应用路由与实际出口要分开验证。
- 维护者目录采集对 javdb 的限速与撞墙即停规则见 [维护者采集脚本](../maintain/HARVESTS.md)。

### minnano-av

补别名、补女优资料（`MinnanoPages`）与维护者的女优链接、事务所名册脚本都经 `SourceTransport` 取 minnano-av，共用同一份冷却与「固定走浏览器」状态（写在来源设置 `transport: browser`，删掉这个键才回到先问 HTTP 客户端）。资料的补位接 AVBase 女优页（[ADR-0136](../adr/0136-avbase-talent-page-backs-up-performer-profiles.md)），只在 minnano-av 上没有她时写，不替换 minnano-av：后者是从名字走到事务所名册的唯一入口。

## 本机封面任务

「来源和凭证」的高清封面卡片与 `scripts/fetch_jav_covers.py` 共用 `peach.jav_cover_fetch`。

- GUI 封面任务每次只接受馆藏命中的一个番号，请求数、字节数与截止时间都有上限，请求发出前检查截止时间。
- 只在完整图与探测尺寸相同、能完整解码且面积更大时原子替换，原始字节不降采样。成功边车记录原图与安装摘要，摘要匹配时一段时间内不重复下载。
- 即时取得的 r18.dev 厂牌证据与本机快照用同一套来源路由，Prestige 与 MGS 都参加比较。
- 每张候选都断在连接上、没有一家回过话时，`best_cover` 抛 `CoverConnectError`：说的是线路，续跑照常重试，界面指向 DMM / FANZA 的连接方式，不报成官方没有图。
- `DEFAULT_METADATA_ROOT` 下的旧 JavBus、javdb 快照只借厂牌选官方渠道，封面不当官方候选：JavBus 搜不到原番号时返回的是别的作品。
- 程序重启不自动重放写入任务，失败不删除已有封面。
- 这套连接配置覆盖封面 HTTP 与 FC2 命令行；其他采集脚本与 curl_cffi 连接器各用自己的配置。

## 订阅源

订阅源（`peach.feeds`）只回答「最近出了哪些番号」，产物是番号加作品页地址，刮削仍走来源链。

- **接入判据不是「有没有 RSS」，而是「条目里那串东西是不是真的番号」。** 接一个源之前先看它的番号长什么样，不能只看解析成功率。反例是 DUGA：它的 RSS 声明规范、`pubDate` 齐全，但条目标题不带番号，链接里的站内商品号（`ppv/doc-2376`）长得和厂牌番号一模一样，会产出在任何刮削来源上都不存在的假番号。
- 订阅按人挂（[ADR-0047](../adr/0047-feed-subscriptions-enter-from-the-performer-page.md)、[ADR-0083](../adr/0083-feed-subscriptions-by-name-create-performers.md)、[ADR-0177](../adr/0177-select-jav-subscription-pages.md)）；不绑定人物的全站源不接。FANZA／DMM、MGStage、一本道同族、Tokyo-Hot、AVBase、javtrailers、OneJAV 没有可用的 feed 地址；RSSHub 公共实例与 javlibrary 在 Cloudflare 后面，不绕。
- 定时拉取按源 id 错开相位（`feeds.next_fetch`）；撞上冷却时整轮只记一条失败，其余源顺延到冷却结束（[ADR-0134](../adr/0134-feed-and-follow-checks-stagger-by-source.md)）。限流照库内采集，冷却判据在 `scraping_access`，不要因为订阅是后台任务另开一套。
- **JavDB 演员页**：`/v/<id>` 当条目身份，`<strong>` 里是番号；账本里已有 `entity_external_ref` 的 `javdb` id，不必让用户手抄地址。演员页一律用不带查询串的地址：加 `?sort_type=4` 拿到的页面一条作品都解不出。标题栏常把几种写法用逗号连成一串；页面自报 0 部才算安静源，计数不为 0 却一条都解不出按拉取失败报。
- **DMM 女优片单**（`legacySearchPPV` 带 `filter.actressIds`，[ADR-0135](../adr/0135-dmm-actress-catalogue-as-second-feed-source.md)）：编号取已刮到的 `dmm`、`r18dev` 出演编号，没有编号的人不建源。按发售日倒序，预购在前，`deliveryStartAt` 是预定日期。列表型没有 `makerContentId`，问它回 422；官方番号按 cid 用别名批量问 `ppvContent`，再过 `release_code_from_product`。**不按 cid 推番号**：分卷与带数字的字母段会推出一个看上去正常的别的番号；认不出番号的分卷只记条目。合集按合集判据收起，不建壳。一页里出现见过的就不再翻，首轮条数有上限（`feeds.MAX_ENTRIES`）。走 `SourceTransport` 与主机限流，冷却与失败分类同刮削链的 DMM。

## 样张

番号样张（[ADR-0068](../adr/0068-code-sample-images-group-the-photo-tab.md)）的读写与取页在 `peach.sample_images`，补齐在 `peach.sample_followup`（任务中心「番号样张采集」）。

- 只认发行方：有码先问 DMM，没有再问 r18.dev combined 页的 `gallery[].image_full`（[ADR-0168](../adr/0168-no-single-source-for-outside-works.md)，`FETCHERS`）；素人问 MGS 商品页的 `a.sample_image`；amane 桥交的 `screenshot_urls` 只从快照里读。FC2、无码没有核实过的官方样张面，不问。
- DMM GraphQL 给的 `<cid>-N.jpg` 是小图，同目录的 `<cid>jp-N.jpg` 才是原图，写入前改写。
- javdb、JavBus、avwikidb 的样张都是 FANZA 那一张的转载或直链，不算官方。
- 先读来源快照，零网络；没有才问站。站点说没有记在 `generated/provider-cache/sample-images/misses.json`，一段时间内不再问；冷却与预算用完不记。
- 地址写入账本，图不进。第一次有人看时 `/sample-thumb` 才按这一站的连接方式取一张存进 `generated/sample-cache/`；下载失败记一个失败标记，一天内不再试，页面显示占位。页面从不直连上游，因为 DMM 图片主机在部分国内出口不可达。
- Gfriends 是头像与资料照，不按作品分组，不当样张用。
