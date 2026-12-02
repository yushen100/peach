# 写一个来源解析器

[English](../../dev/PARSER_CONTRACT.md) · **简体中文**

这份文档给要新接或修改一个资料站的贡献者看：解析器的接口形状、返回什么、失败怎么分类、限流与封禁归谁管、在哪登记、哪些测试守着，以及已接入各站的取页要点与常见坑。来源链问哪几站、按什么顺序、何时停见 [来源链如何运作](SCRAPING_INTERNALS.md)；使用者视角的来源总表见 [支持的来源](../guide/SOURCES.md)；番号识别与人物身份见 [名称、身份与番号](IDENTITY.md)。术语见 [术语表](GLOSSARY.md)。

## 接口形状

自写解析器与经 amane 桥的站套同一个接口（`src/peach/sources/base.py`，[ADR-0044](../adr/0044-scraping-stack-converges-to-two.md)）。新接一个站就照这个形状写，一个站一个模块、一个类：

- `fetch(code, session=)` 取到这个番号的作品页。要先搜索的站在这里搜；找不到抛 `SourceFailure(NOT_FOUND)`。
- `parse(page, code)` 从作品页读出一份 `SiteRecord`。页面结构对不上抛 `PARSE_ERROR`，落到登录页或年龄门抛 `AUTH_REQUIRED`。
- `query()` 把两步串起来；`records()` 交出这一站对这个番号的全部记录，多数站就是 `query()` 那一条。同一部作品在站上有几条独立页面时（例如 JavArchive 的多位转存者），子类逐条交出。
- 覆写 `query()` 或 `records()` 时，同样包在 `holding(session)` 里。
- 取页用 `Session.get()`；只收 POST 的接口用 `Session.post()`。两者共用重试、预算与 HTTP 分档。

站名、界面名、解析器名、主域与图床、请求间隔、是否带 Cookie、页面大小上限和所属档位都写在模块级的 `SiteConfig` 里，经构造函数注入，测试要换域名或上限时传一份别的进来。配置是数据，站的类不带常量。

测试只喂 `parse` 一张页面就能覆盖解析，不必起假传输。

## 记录与失败分类

返回只有一种 `SiteRecord`：标题、演员、厂牌、`label`、系列、导演、发行日、时长（分钟）、标签、封面地址与置信度，站上没有的留空。`tags` 为 `None` 表示这一站不给标签，空元组表示给了但为空；只有这一站才有的键放进 `extra`，原样并入快照。`payload()` 把记录投影成来源快照那份 dict，候选、来源链结算、封面层与数据库读到的形状因此与站无关。`code` 写站上读回的番号写法，不是问的那个，身份核对拿它比。

失败只有一张 `FailureReason` 表，共 13 档：

| 细档 | 含义 | 归到 | 整站冷却 |
| --- | --- | --- | --- |
| `cloudflare_challenge` | Cloudflare 验证页或拦截页 | `auth` | 按 403 那一档 |
| `ip_banned` | 出口 IP 被站方封禁 | `auth` | 按 403 那一档 |
| `geo_restricted` | 站方按地区拒绝这个出口 | `auth` | 固定一档，不翻倍 |
| `account_suspended` | 登录账号被站方临时停用 | `auth` | 按页面写的恢复时刻 |
| `auth_required` | 登录墙、年龄门或 401/403，换一份 Cookie 才能继续 | `auth` | 否 |
| `not_found` | 站上没有（404 或搜索无命中） | `not_found` | 否 |
| `gone` | 站上有过、已下架（410 或下架页） | `not_found` | 否 |
| `no_usable_metadata` | 请求成功却没读出可用资料 | `not_found` | 否 |
| `parse_error` | 页面在、结构对不上（站点改版），不可重试 | `unavailable` | 否 |
| `rate_limited` | 429 或站方明说的限流 | `unavailable` | 按 429 那一档 |
| `timeout` | 超时 | `unavailable` | 否 |
| `server_error` | 5xx | `unavailable` | 否 |
| `network` | DNS、TLS、连接被重置 | `unavailable` | 否 |

`REASON_KINDS` 把细档映到 `MetadataProviderError` 的 `auth`、`unavailable`、`not_found` 三档；`COOLDOWN_ACTIONS` 规定哪几档要把整站写进冷却记录。`parse_error` 是 `PERMANENT_REASONS` 里唯一的一档。amane 上游的 reason 经 `metadata_amane.AMANE_REASONS` 一对一翻成这张表的细档，上游原样的说法留在 `detail` 里供冷却与快照回溯。

写解析器时的分档规则：

- 404、搜索无命中、站上的番号与问的不一致而能判定为别的作品：`not_found`。
- 同一番号对到几部不同作品、或站上的标识（`content_id`、`sku`、`MovieID`）与页面对不上：`parse_error`，不要猜一部。
- 站方回 200 的验证页、拒绝页：在解析器里认出来交对应细档，不能读成「这页解不出东西」或「站上没有」，那样会把这部片冻进「没有」的记忆。

## 冷却与传输层

每个站的限流与封禁表现只在传输层（`scraping_access.SourceTransport`）一处决定，解析器不自己 sleep、不自己记冷却：

- `holding()` 把 `_fetch` 抛出的 HTTP 分档翻成 `SourceFailure`；`COOLDOWN_ACTIONS` 里的细档交给会话传输链上的 `SourceTransport.hold` 写冷却记录。amane 桥经 `metadata_amane.cooldown_action` 写同一份记录。
- 冷却期（`SourcePaused`）、动作预算（`DeadlineExceeded`）与连接失败由传输层抛出，`holding()` 原样放过。解析器不要捕获它们，也不要把它们改写成 `not_found`。
- 传输层直接认出回 200 的拒绝说明页（`sources.base.refusal_page`、`account_suspension`）：地区限制固定停一档、不翻倍，出口封禁按 403 翻倍，账号停用按页面写的恢复时刻停。判据与 amane 一致，另加 JavDB 对日本出口的版权说明页。
- 冷却记录带 `via`：HTTP 客户端攒下的冷却在切到浏览器时作废，反之亦然（[ADR-0065](../adr/0065-cloudflare-sources-load-in-the-local-browser.md)）。
- 冷却时长、首停与上限的取值在 `scraping_access`（`FIRST_BLOCKED_PAUSE`、`SOURCES[...]['blocked_pause']`），不在文档里复述。

### 浏览器取页

在 Cloudflare JS 验证后面的站由本机浏览器取页（`peach.browser_transport`，[ADR-0065](../adr/0065-cloudflare-sources-load-in-the-local-browser.md)、[ADR-0171](../adr/0171-scraping-browser-window-or-headless.md)）。在 `scraping_access.SOURCES` 里登记：

- `browser`：一开始就走浏览器（FC2PPV-DB、JAVten）。httpx 与模拟 Chrome 指纹的 curl_cffi 都回 403；`cf_clearance` 绑着解题那台浏览器的 User-Agent 与出口，而且很快过期，所以 Cookie 只是没有浏览器时的后备。
- `browser_fallback`：先走 HTTP 客户端，回 403、429 或验证页时由浏览器取同一页验证；浏览器取到正常页后这一站在本机固定走浏览器，HTTP 客户端攒下的冷却清掉（minnano-av）。
- `browser_gate`：浏览器落到年龄确认页时替人点那颗按钮（FC2PPV-DB）。

浏览器取页的规则：

1. 落到验证页先等它自己过；持续一段时间仍未过，清掉该站 Cookie 重载一次，再等自动时限。
2. 保留窗口模式下，还没过就在 `/healthz` 的浏览器提醒里登记这一站，再等人点；窗口留在屏幕外、不抢前台。同一站等过一次没人点，之后不再等，直到哪次页面正常打开。无窗口模式没有这一步。
3. 仍没过就清空验证页，按 403 那一档整站冷却，来源链照常往下走。
4. 不是验证页、却在 timeout 内没打开的页，按连接失败重试。
5. 窗口模式下等人点验证的时间不算进这部片的动作预算。
6. 没有可驱动的浏览器（`find_browser` 返回 `None`，包括无显示器的 Linux）时走 HTTP：整站 UA 要与用户的 Chrome 一致，用用户贴的 Cookie。HTTP 层把同主机的明文跳转升回 https 再带 Cookie。

`PEACH_BROWSER` 环境变量可以指定浏览器可执行文件。

### 出网客户端

`tests/test_outbound_proxy_policy.py` 扫描 `src/peach` 的每个客户端构造：要么展开 Peach 代理设置，要么写明 `trust_env=False`（回环、局域网服务与注入的传输）；裸 `urlopen`、不带 `ProxyHandler` 的 `build_opener` 和裸名导入的客户端一律拒收。`trust_env=False` 指向的是不是本机或局域网，扫描器判断不了，由评审核对。

## 登记与守护测试

- 自写站登记在 `src/peach/sources/__init__.py` 的 `SITE_SOURCES`；经桥的站登记在 `metadata_amane` 的 `OFFICIAL_SITES` 或 `COMMUNITY_SITES`。每个站只有一个归属，自写解析器已经答的站不经桥再问（[ADR-0048](../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)）。
- 同一站在 `SiteConfig`、`metadata_policy.SOURCE_SPECS`、`library_processing.SOURCE_LABELS`、`PROVIDER_NAMES`、`SOURCE_INTERVALS` 与 `scraping_access.SOURCES` 里的几行必须一致，由 `tests/test_metadata_sources.py` 守住。
- 进哪条来源链、排第几在 `metadata_routes.ROUTES`，见 [来源链如何运作](SCRAPING_INTERNALS.md)；由 `tests/test_metadata_routes.py` 守住。
- 冷却与传输行为由 `tests/test_scraping_access.py`、`tests/test_browser_transport.py` 守住；amane 桥由 `tests/test_metadata_amane.py`、`tests/test_metadata_amane_bridge.py` 守住。
- 「管理 → 来源和凭证」页的分组在 `frontend/src/react/scraping/scraping-page.tsx` 的 `SOURCE_GROUPS`，没列进分组的来源落在「其他来源」。

### 已登记的站

| 站 | 模块 | 档位 |
| --- | --- | --- |
| r18.dev | `sources/r18dev.py` | `official_mirror` |
| DMM / FANZA | `sources/dmm.py` | `official` |
| 一本道 | `sources/onepondo.py` | `official` |
| FC2 | `sources/fc2.py` | `official` |
| FC2CMADB | `sources/fc2cmadb.py` | `community` |
| FC2PPV-DB | `sources/fc2ppvdb.py` | `community` |
| JAVten | `sources/javten.py` | `community` |
| JavArchive | `sources/javarchive.py` | `community` |
| AVBase | `sources/avbase.py` | `community` |
| JavBus | `sources/javbus.py` | `community` |
| javdb | `sources/javdb.py` | `community` |
| 素人系総合 Wiki、av_neme、av_name | `sources/seesaa.py` | `community` |
| makers、Prestige、FALENO、DAHLIA、MGStage | `metadata_amane.py`（经桥） | `official` |
| FC2Club、FreeJavBT、AIRAV、AVSOX | `metadata_amane.py`（经桥） | `amane` |

档位以 `SiteConfig.stage` 与 `SOURCE_SPECS` 为准，上表只作索引。

## 各站要点

### JavBus

- 年龄门归 `auth_required`；404 与番号对不上归 `not_found`。
- 共享来源传输发送 `Accept-Language: zh-CN,zh;q=0.9`，连接检查、作品资料和封面请求共用这一语言偏好。请求头不代替年龄确认。

### javdb

- 刮削登记的是 `JavDBPublicSource`：匿名接口搜索与详情两跳，解析器名 `javdb-api`（[ADR-0144](../adr/0144-javdb-scraping-uses-the-anonymous-api.md)）。类别经 `javdb_genres` 按 id 换回详情页原词。搜索无命中归 `not_found`，同番号多个作品归 `parse_error`。
- 接口冷却或未取得时改读详情页，解析器名 `javdb-page`（[ADR-0160](../adr/0160-javdb-scraping-falls-back-to-detail-pages.md)）；缺失、歧义与预算仍按接口的结论。
- 详情页解析 `JavDBSource` 也供视频预览：登录页归 `auth_required`，详情页番号与搜索结果不一致归 `parse_error`。
- 后台取页默认不带登录 Cookie，只有收到明确登录墙才在 `with_account()` 里用已保存的会话重试一次（[ADR-0166](../adr/0166-javdb-background-reads-are-anonymous.md)、[ADR-0176](../adr/0176-javdb-attended-login-and-account-fallback.md)）。不要在解析器里自己带 Cookie。
- 接口主机、签名与主机级冷却在 `javdb_public`（[ADR-0148](../adr/0148-javdb-api-host-and-signature-fallback.md)）。

### AVBase

- 搜索页一跳，从 `__NEXT_DATA__` 里挑出本作与它自己的商品条目。
- 搜索无命中归 `not_found`；回 200 的 Cloudflare 验证页归 `cloudflare_challenge`，经 `holding()` 整站冷却；别的结构对不上归 `parse_error`。
- 不给时长，`runtime` 留空。

### r18.dev

- 作品 JSON 与 combined 页两跳；日文写法、女优头像模板与 genre 的日文原词都在这一站里。
- `content_id` 对不上归 `parse_error`。
- combined 页的 `gallery[].image_full` 是有码样张的第二来源（[ADR-0168](../adr/0168-no-single-source-for-outside-works.md)）。

### DMM / FANZA

DMM 自己的 GraphQL 目录（[ADR-0059](../adr/0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md)），补 r18.dev 漏收的那部分，当月新片常见 r18.dev 没有而 DMM 有。

- 接口只收 POST，走 `Session.post`；不需要日本出口，没有年龄门。
- 一到三跳：cid 先按 `{字母}{五位数字}` 猜，猜不中再搜；搜索结果只收字母段与数字都对得上的，再用 `makerContentId` 核身份。
- `ppvContent` 为 null 与搜索无命中归 `not_found`；回的不是 JSON 或接口拒绝查询（只有 `errors`）归 `parse_error`。
- `makerReleasedAt` 是发售日，以 UTC 写日本时间零点，换成日本时间再取日期。
- 厂牌是日文名，靠别名表归一到已有厂牌。
- Prestige 不在 FANZA 上，MGStage 素人号不在这份目录上，所以它只在有码链。

### 一本道

- 一本道的前端读的是一份公开 JSON（`www.1pondo.tv/dyn/phpauto/movie_details/movie_id/<id>.json`），不解析 HTML，不要凭据；一跳给标题、说明、女优（日文与罗马字）、系列、发行日、时长和站内标签。
- 认不出作品号、404 与 `MovieID` 对不上归 `not_found`；回的不是 JSON 归 `parse_error`。下架作品直接 404。
- 封面只有站点自己那张 16:9 剧照；`thum_b.jpg` 是列表缩略图。两张都不是竖版封套，取大的那张，按官方图对待。
- 问不问由来源链按本机证据决定，解析器不做这个判断，见 [来源链如何运作](SCRAPING_INTERNALS.md)。

### FC2 商品页

- `adult.contents.fc2.com/article/<video_id>/`，不要凭据。资料在 `ld+json` 的 Product 里，一跳给标题、说明、卖家、商品标签、时长、販売日和封面原图。
- **要核 `sku`**：站上的商品号会被复用给别的投稿。下架页仍回 200，只是不带 Product，归 `not_found`，不算抓取失败。
- 番号、时长、原件地址与占位图判定是 FC2 几站共用的函数，放在这个模块。

### FC2CMADB

- `fc2cmadb.com/articles/<video_id>`，Laravel + Inertia，props 树在 `application/json` 里。留着下架作品的同一批字段和原图。标题与标签由站方用户维护，按社区来源登记。
- 女優栏是 Inertia 的延迟 prop，首屏 HTML 里没有：作品页之后在 `query()` 里带这一页自报的握手版本号点名 `actresses` 再问一跳，那一跳失败按没有女优交回。响应里另附一串曾用名，只取正名。
- 女優栏在浏览器里只对登录用户显示，采集带上用户配的登录 Cookie。
- 有时给的是 `contents-thumbnail*.fc2.com/w276/` 包装过的地址，拆掉包装取原件。没有商品图的条目挂的是站内相对地址的 `no-image.jpg` 占位图，解析时就判成没有图。
- 评论区的演员、等价与合集解析也在这里，`scripts/fetch_fc2_metadata.py` 从这里取。

### FC2PPV-DB

- `fc2ppv-db.com/ja/videos/<video_id>`，Next.js 服务端渲染，一跳。经本机浏览器取页，第一次进站落年龄确认页由 `browser_gate` 处理。
- `<h1>` 里认不出番号（含站方回 200 的 404 页）归 `not_found`；Cloudflare 验证页归 `cloudflare_challenge`。
- 女优只在出演女優块里取，按片中人整理、写日文原名。时长只在 `<meta name="description">` 末尾。「流出」标记进 `extra['leaked']`。
- 不交封面：站上那张是 360×360 的缩略图。

### JAVten

- 作品地址拼不出来，先问 `/search?kw=<video_id>`：单命中时站方直接跳作品页，多命中挑 `id<video_id>` 那一条。经本机浏览器取页。
- 站上的中文是机器翻译，只收日文原页：落到 `/tw/` 等译文页时解析器认出后再取日文原页；`og:url` 带 `/tw/`、`/en/`、`/ko/` 归 `parse_error`。`h1.fc2-id` 对不上归 `not_found`。
- 给日文标题、标签、卖家名、时长（description）与販売日（`videos:published_time`）。封面是 `og:image` 与 fancybox 两处的 FC2 存储原件地址，与发行方商品页是同一个文件，下架后可能已删，由封面层量过才知道。

### JavArchive

- 作品地址里夹着站内文章号和标题，拼不出来：先问 `/search?q=<番号>` 再取作品页。商品号按数字边界比，`4137487` 不能命中 `41374870`。地址里的标题有的已编码、有的是原字，拼之前统一编一遍。
- 搜索结果只有标题和缩略图，标签、发行日、时长和封面只在作品页，这一跳省不得。卖家、商品说明和演员栏站上没有；正文里转载的网盘链接一概不取。
- 同一商品常有几位转存者各发一条，先后没有质量含义：`records()` 把搜索命中的每一条各交一份记录，某一条 404 或对不上就跳过。
- 封面在 `img.javstore.net` 上，**认位置不认文件名**：`div.fisrst_sc` 里那张排前，schema.org 的 `image` 排后；`_s.jpg` 结尾的是多帧拼图，排除。文件名只用来否：名字里五到七位的独立数字段都不是本番号时，那是别的作品的图（`is_cross_product_cover`）。GIF 多是预览动画，下载后一律不收。
- `robots.txt` 全站放行。

### Seesaa 的三个 Wiki

素人系総合 Wiki、av_neme、av_name 共用 `sources/seesaa.py`，两个认人 Wiki 共用 `NameWikiSource`。前两个在素人链上（[ADR-0145](../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)），av_name 只由 `scripts/scrape_codes.py --sources` 点名。

- 一页作品表几十上百行，`rows()` 把每一行各读成一份记录；实例记着读过的表，后面的番号先在那里找，找不到才走站内搜索、人物页与厂牌页。
- 取页层是 `WikiPages`（页缓存、本批请求限额、撞墙停网），不经 `SourceTransport`，所以不在 `scraping_access.SOURCES` 里，「来源和凭证」页也没有它的卡片。
- 失败沿用自己的分档（`budget`、`blocked`、`size_limit`、`redirect`、`ambiguous`、`incomplete_search`），不折成 `FailureReason`。搜索范围内没找到是可重试的 `incomplete_search`：没问到不等于站上没有，不能冻成 `not_found`。
- 番号按作品表的 `NO` 列精确回配。两个认人 Wiki 的站内搜索是全文子串匹配，`AR-101` 会带回 `GAR-101`、`STAR-101`，靠精确回配挡掉。
- `ACTRESS` 链接的显示名是出演候选，链接目标只当身份核验线索。EUC-JP 页面按来源编码解码。名单里带 `？`、`▲`、`--`、没有人物页的名字或写坏的空链接时，整份只留原文证据；几张表说法不一报 `ambiguous`。
- `TITLE`、`RELEASE` 出标题与日期候选；`SUBTITLE` 不冒充完整标题。两个认人 Wiki 只出演员候选，标题、日期与素人名义只进 `wiki_evidence`。
- 封面 URL、人物页链接、备注和跨平台编号只留在原始快照与候选证据里；不下载图片，不自动合并人物或作品。
- 页面结构细节写在模块 docstring。Seesaa 上的几个 Wiki 由不同维护者编辑，不能因为同在一个平台就当成互相独立的印证。维护者批量取证的参数见 [维护者采集脚本](../maintain/HARVESTS.md)。

### 经 amane 桥的站

- 官方档（`OFFICIAL_SITES`，档位 `official`）：`makers`（amane 的片商官网表）、Prestige、FALENO、DAHLIA、MGStage。`http_error` 带 401/403 经 `contract_reason` 归 `auth_required`；地区限制也归 `auth` 一档、整站按 403 冷却，不冻进「没有」的记忆。
- Prestige 回的日期是 MGS 配信开始日，不是发行日，只记在 `extra['delivery_date']`，发行日留给 r18.dev。
- 社区档（`COMMUNITY_SITES`，档位 `amane`）：AVSOX，以及只能由整条替换点名的 FC2Club、FreeJavBT、AIRAV。AVSOX 与 FreeJavBT 的日期式番号必须连分隔符一起匹配；AVSOX 的下划线日期号还要本机厂牌与来源厂牌一致，证据不足记身份未确认。
- `SITE_CONFIGS` 只持有站名、界面名与档位，主域与 Cookie 由 amane 管。桥的协议与运行环境见 [来源链如何运作](SCRAPING_INTERNALS.md#经-amane-桥的站)。
- dmm、giga、kin8 不进官方档（[ADR-0048](../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)）。fc2ppv-db.com 由自写解析器负责（[ADR-0060](../adr/0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md)），不经桥。

## 解析夹具与采集脚本的页缓存

- **解析夹具必须取自真实页面。** 照着记忆重画的夹具只能证明代码和记忆一致：页面里一个紧跟的 `</b>` 就能让正则在测试里全绿、线上一个字段都取不到。改了取页方式或解析结果，按 [来源录制回放](TESTING.md#来源录制回放) 用 `scripts/record_source_fixtures.py` 重录，`tests/test_metadata_replay.py` 离线回放。
- 维护者采集脚本的整页缓存与限速走 `peach.page_cache.Site`（按 URL 哈希存盘，`cookies` 用来带过年龄门）。判据改一行就要重跑，缓存在手才能走离线数据、不再打外站。
- 传输错误（TLS 中断、连接重置）由 `Site` 自己退让重试，采集脚本不必各写一遍；一次抖动不能打死整批。HTTP 状态码不重试：404 重试几次仍是 404，只会白花流量。
