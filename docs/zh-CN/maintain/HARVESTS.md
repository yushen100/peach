# 维护者采集脚本

[English](../../maintain/HARVESTS.md) · **简体中文**

本文是维护者手动运行的一次性采集与补录脚本手册：每个脚本做什么、读什么、产出什么、写不写数据库、怎么撤回、要注意什么限速。日常资料处理里新登记的人物和厂牌由后续任务自动补，不需要跑这些脚本；它们留给补历史、换来源和人工复核。判断规则本身见 [名称、身份与番号](../dev/IDENTITY.md) 与 [头像与标识](../dev/AVATARS_AND_LOGOS.md)，来源链见 [来源链如何运作](../dev/SCRAPING_INTERNALS.md)。术语见 [术语表](../dev/GLOSSARY.md)。

## 通用约定

- 真实写入前先读 `.claude/skills/peach-ledger-write/SKILL.md`；长跑批处理的限流、续跑与流量预算见 `.claude/skills/peach-batch-jobs/SKILL.md`。
- 默认只读：采集脚本只产出复核 CSV，写库是另一个脚本、另一次授权。写库脚本统一用 `--db`、`--apply`、`--backup` 三个参数：不带 `--apply` 时以只读连接打开，带 `--apply` 必须同时给 `--backup`，备份在任何写入之前完成。
- 自动写入的批次用 `scripts/revert_auto_landing.py --source <来源> [--batch <批次>]` 整批撤回，同样默认只列计划、`--apply` 须带 `--backup`。没有专用撤回来源的写入，用写入前的备份恢复。
- 网络请求走 Peach 代理设置（显式直连的除外）。撞上 403、429 或机器人验证就停止本批，不绕过验证。
- 取证失败写「未取得」，不写成「站上没有」。成功页有本地缓存的脚本，中断后重跑即续，缓存命中不花请求。
- 复核件里的判定列是英文稳定 id（[ADR-0162](../adr/0162-stored-values-use-english-ids.md)）。

## 作品资料

### Seesaa 认人 Wiki 作品证据

- **做什么**：从素人系総合 Wiki 取番号的出演、标题和日期候选；两个认人 Wiki（av_neme、av_name）只出演员候选。日常资料处理的素人链也会问这两站（[ADR-0145](../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)）。
- **输入**：`scripts/scrape_codes.py --profile seesaa`（素人系総合 Wiki），或 `--sources av_neme,av_name` 点名认人 Wiki，两个参数互斥。`--wiki-pages-file` 预取目录页，同一页里的全部作品共用一次请求。
- **产物**：`metadata-field-candidates` CSV。封面 URL、人物页链接、备注和跨平台编号只留在原始快照与候选证据里，不下载图片，不自动合并人物或作品。
- **是否写数据库**：否，候选经复核页批准才写入。
- **怎么撤回**：不写库，无需撤回。
- **限速与注意**：`--wiki-max-requests` 默认 80，每站各一份额度；同主机合计每 2 秒至多一次请求，每页最多 4 MiB；`--refresh` 重取页面。国内直连会被拒，必须经代理；同一出口连续取几百页会被暂时拒绝。番号按作品表的 `NO` 列精确回配，站内搜索的子串命中（`AR-101` 带回 `GAR-101`）靠回配挡掉。名单里带 `？`、`▲`、`--` 或空链接时整份只留原文证据。

同在 Seesaa 平台的 Wiki 由不同维护者编辑，不能当成互相独立的印证。各站能查哪些厂牌见 [支持的来源](../guide/SOURCES.md)；页面结构细节在 `src/peach/sources/seesaa.py` 的模块说明里。其余未接入的同类 Wiki 只作人工查证线索。

### K-MIB 官网作品与演员

- **做什么**：韩国 MIB 的番号问 JAV 目录站必错，官网 k-mib.com 是唯一可信来源。从官网快照补作品资料、封面、演员链接与头像、厂牌链接与标识。
- **输入**：`scripts/harvest_kmib.py`，读数据目录 `sources/k-mib/` 下的快照；`--fetch` 联网补快照（已有的跳过），`--refresh` 重取。
- **产物**：`kmib-catalog.csv`（全站作品与库内对照，官网没有的库内番号记「未取得」）、`kmib-performers.csv`、`kmib-metadata-field-candidates.csv`；`--apply` 另产头像与标识候选 CSV。
- **是否写数据库**：默认否。`--apply` 写入前自动备份数据库，再补空番号、按 [ADR-0018](../adr/0018-narrow-auto-apply-for-empty-scraped-fields.md) 窄例外自动批准官网候选（只补空）、装缺失封面、给已关联 MIB 作品的演员装官网链接与头像、给 MIB 装官网链接与标识。
- **怎么撤回**：用 `--apply` 前自动生成的数据库备份恢复。
- **限速与注意**：同主机间隔默认 1.5 秒（`--interval`），403、429 立即停止本批。候选键带 `:kmib` 后缀，避开这批番号已有的 JAV 错配拒绝决定。合作厂牌的 Actor 栏常写厂牌名，按厂牌名与番号前缀记为 maker。分类只投影到已有词表，没收录的随候选进复核。双词罗马音艺名过不了艺名形态检查，交人工复核。装完封面后跑 `scripts/detect_cover_faces.py` 补取景记录。

### 无番号视频的联网识别

- **做什么**：给没有番号的视频（推特、Telegram 来源的资源等）生成联网核对清单，再把核对结果合并成字段候选。有番号的视频仍走 `scrape_codes.py`。
- **输入**：`scripts/identify_resources.py worklist`（可加 `--location`、`--root`、`--paired-only`、`--sparse-only`、`--limit`、`--out`）只读数据库，按文件名生成搜索写法（原样名、摘掉推广头尾、分隔符换空格、英文按大小写拆词、剥掉尾部画质标签），标出同目录可当海报的配套图片，按已有资料项数从少到多排；`--sparse-only` 只留一项资料都没有的条目。人联网核对后按 `asset_id,field,value,source_url,confidence,note` 填回 CSV，再用 `ingest --results <CSV>` 合并。
- **产物**：合并进复核页读取的 `library-metadata-field-candidates.csv`，候选来源记 `websearch`，并钉住具体文件路径。
- **是否写数据库**：否，脚本不发网络请求、不写库，候选在复核页批准后才写入。
- **怎么撤回**：不写库，无需撤回。
- **限速与注意**：字段限于 title、original_title、performers、studio、series、release_date。

### 番号目录与推广短片审计

- `scripts/audit_code_creators.py`：找出被当成创作者的番号目录，判断只看目录内媒体文件名是否解析出同一个番号，存疑留复核 CSV（`--review-csv`）。`--apply` 须带 `--backup`，写入署名 `script:code-creators`，用户改过的格子不覆盖；用备份恢复。
- `scripts/find_ads.py`：按判据给发行目录里的推广短片记分，只出 CSV 交人处置，不写库。

### 创作者身份调研

- **做什么**：对身份待核验的创作者，按规范名、去掉番号前缀的名字和文件名前缀，用页名直取 sougouwiki 与 av_neme 两站。同名页是 3 位以上出演者的作品一览，就判为发行名义。
- **输入**：`scripts/research_creator_identity_wikis.py --output <清单>`（`--entity` 可点名），只读数据库；页缓存、404 记忆与来源冷却和服务共用。
- **产物**：身份清单。没有页以外的取页失败记为未取得，不进清单。
- **是否写数据库**：调研不写。写入用 `scripts/apply_entity_identity_research.py`：不带 `--apply` 时用 `--findings` 与 `--plan` 冻结预览；`--apply` 须带 `--backup`、`--manifest` 和 `--plan`，写入前后核对完整性与外键。
- **怎么撤回**：`apply_entity_identity_research.py --restore <回执> --manifest <新回执> --apply --backup <路径>`。自动后续任务写下的身份断言用 `revert_auto_landing.py --source script:creator-identity-wiki` 整批撤回。
- **限速与注意**：`--max-requests` 默认 80。处理任务结束时的「创作者身份查找」后续任务按同一判断自动查新登记和存量的创作者（[ADR-0098](../adr/0098-creator-identity-followup.md)）；改实体类型仍由用户复核。

## 女优名字

### javdb 中文名与别名

- **做什么**：从 javdb 演员页取女优的中文名（现名栏）和其他写法（现名底下那一栏）。旧艺名的中译只有资料页有，库里通常一个字都没有。
- **输入**：`scripts/harvest_javdb_cn_names.py --db <数据库> --out <CSV>`。`--scope` 默认 `kana`（规范名带假名的人），`all` 放开到已有中文规范名的人；`--only` 按名字链上任一写法或实体 id 点名一位；`--aliases` 同一趟把别名栏取成候选；`--refresh` 重取。
- **产物**：复核 CSV。判定列取值：`ok`、`japanese-only`（站上只有日文名）、`login-required`、`former-name`、`renamed`、`unrelated-names`、`ambiguous`、`missed`、`fetch-failed`；别名那一份另有 `several-pages`（搜到多页，一个别名都不产）、`taken`（写法挂在另一条实体名下）、`nothing-new`（查过、没有新写法）。别名候选的 `origin` 列记出自现名栏还是别名栏。
- **是否写数据库**：采集不写。写别名用 `scripts/apply_alias_candidates.py --candidates <CSV> --revision <批次> --apply --backup <路径>`，`--accept` 默认 `ok`；已有的写法、挂在别的实体名下的写法、规范名已变（快照过期，该重抓）的行、实体不在或已不是女优的行都不写。规范名的换用走 `scripts/localize_performer_names.py`。
- **怎么撤回**：别名来源记 `javdb-actor-page@<批次>`，批次号必须在命令行给出，才能按来源整批定位；或用 `--backup` 的备份恢复。
- **限速与注意**：默认间隔 5 秒（`--interval`）。现名栏和其他写法要分开取；现名栏并列的两个名字可能是两个艺名，首个汉字串在对侧找不到就判 `unrelated-names`。比名字时字形要折两次：opencc 只管繁简，日本新字体（`永瀬`／`永濑`）另由 `peach.kanji` 折。`?locale=zh-CN` 只切界面语言，女优名照旧是站上原文。同一人「有碼」「無碼」两条记录都进判断；無碼那条常要登录，有碼那条公开，中文名从它就取得到，不注册账号。

### javdatabase 名字

- **做什么**：取女优的日文原名与旧艺名的罗马字候选。
- **输入**：`scripts/harvest_javdatabase_names.py --database <数据库> --output <CSV>`，入口是库里的番号（`--codes` 每人取几个，默认 2）。
- **产物**：复核 CSV，判定 `ok`、`held`、`ambiguous`（对上库里多个人，需人工消歧）、`missed`、`no-codes`、`unmatched`。
- **是否写数据库**：否。
- **怎么撤回**：不写库，无需撤回。
- **限速与注意**：默认间隔 1.5 秒。站上一个艺名一页，slug 与人不是一对一，不能按名字拼地址；人物页名字里至少一个已在这个人的名字链上才收。厂牌名不用它。

### 历史证据里的站内编号

- **做什么**：把已经取回的证据里的 javdb 演员 id 与 minnano-av 女优 id 登记成外部编号，供人物页外部入口使用。
- **输入**：`scripts/backfill_performer_entry_ids.py --out <CSV>`，读 javdb 页面缓存（`--javdb-cache`）与名册、中文名采集的复核 CSV（`--csv`，可多次给）。一次网都不出。
- **产物**：复核 CSV。
- **是否写数据库**：`--apply` 须带 `--backup`。
- **怎么撤回**：用备份恢复。
- **限速与注意**：名字按整条名字链匹配，对上的几张卡必须是同一个人（有碼、無碼各至多一张），否则记「站上同名」。

## 女优社媒与事务所

### 目录型来源的社媒链接

- **做什么**：从目录型来源整站取女优社媒链接，离线按名字对回库里的人，X 账号再验一次活。来源是 laoshi.ink、bstar-pro.com、jae.tokyo 女优名录和 javdb 演员页。
- **输入**：`scripts/harvest_directory_links.py --database <数据库> --output <CSV>`；`--source` 选 `laoshi`、`bstar`、`jae`、`javdb` 或 `all`；`--no-probe` 跳过验活；`--refresh` 重取。
- **产物**：`<output>` 只含可装的 `ok` 行；`<stem>-review.csv` 含全部判定；jae 另产 `<stem>-portraits.csv` 人像候选，由 `harvest_social_avatars.py` 读走。判定取值：`ok`、`held`（同账号库里已有，`twitter.com` 与 `x.com` 视为同一主机，handle 不分大小写）、`conflict`（库里同平台是另一个账号，只报不装）、`ambiguous`（一页名字对上不止一位）、`missed`、`fan-account`（X 显示名写明是应援号，只进复核）。验活结果：`alive`、`gone`（疑似失效，只进复核）、`unverified`（Instagram、TikTok、YouTube 登出页给不出信号）。
- **是否写数据库**：否。装入用 `scripts/install_entity_links.py --input <CSV> --apply --backup <路径>`。
- **怎么撤回**：用 `install_entity_links.py` 写入前的备份恢复。
- **限速与注意**：
  - HTML 按 URL 缓存在数据目录 `state/directory-links/<来源>/`，判定可离线重放；`--limit` 调大即续，不需要断点参数。
  - 站方自己的社媒账号先从每页外链里减掉，HTML 注释里的旧模板链接不算这个人的。
  - X 验活读登出页 og 标签；拿不到时再取一个对照账号，对照正常才判疑似失效，对照也空就是限流，记未取得。
  - 页面写明是博客的按博客算，不看主机名；主机名一律小写；official 链接的标签按域名归属写，不用事务所名。
  - jae.tokyo 直连会被重置，需配好 Peach 代理。
  - **javdb 限速**：javdb 按出口 IP 累计额度，超出后整站回 403 并封禁数日，封之前不发 `Retry-After`、不降速。所以 javdb 每页至少间隔 5 秒，这是代码里的来源下限，`--interval` 只能往上加；它还和服务进程的资料处理在数据目录 `state/source-slots/` 下排同一个队。撞上 403、429 或 503 就整个来源收工，已取到的页照常进判定。封禁期过后重跑即续。
  - javdb 没有可枚举的女优名录，入口是库里的名字链，整条搜完再放弃；资料页社媒按钮只取 `section-addition` 那一块。javdb 圆头像只有 250×250，不进头像竞选。
  - javmodel.com 没有本人社媒账号，不是社媒来源。

### minnano-av 社媒与事务所

- `scripts/harvest_performer_links.py --db <数据库> --output <CSV>`：按名字检索 minnano-av，只采信唯一命中时的重定向，检索页正文里的「相关女优」不算。只出 CSV，不写库。「所属事務所」和「公式サイト」是两行不同的事实，事务所名另行记进实体元数据。
- `scripts/normalize_link_hosts.py --database <数据库>`：把改过名的站点（`twitter.com` → `x.com`）在实体链接里收成一个主机；只有旧写法的改写，两种写法都有的删掉旧写法那行。`--apply` 须带 `--backup`，幂等，用备份恢复。
- `scripts/repair_link_labels.py`：按域名归属修正已入库的 official 链接标签，复核 CSV 写到 `--review-csv`；`--apply` 须带 `--backup`，用备份恢复。

### 事务所

- **做什么**：把事务所建成实体并登记女优的现役归属。
- **输入与写入**：
  - `scripts/install_agencies.py`：把实体元数据里的事务所名装成 `kind='agency'` 实体，归属一人一条，移籍是覆盖。括号外是现用名，括号里的读音和括号后的 `旧・`、`元・` 是别名；旧称撞上另一家的现用名时不写别名。事务所官网取成员 official 链接里标签等于本家名字的那些，用域名根地址。
  - `scripts/harvest_agency_rosters.py`：一次取一家的 minnano-av 名册，比逐人检索少两个数量级的请求。站内编号从已知成员的女优页取得并核对，登记后下一趟不必再问。翻页走到「这一页没有新人」为止，因为最后一页之后站点照旧给出重复的下一页。判定：`new`、`known`、`elsewhere`（已归属别家，留给人判）、`ambiguous`（重名）、`not-in-ledger`、`missed`、`rejected`。`--apply` 只补空着的那一位。
  - `scripts/resync_performer_agency.py`：处理移籍，`--agency` 选整家、`--only` 点名，重问女优页的「所属事務所」，只覆盖实体元数据里的事务所名；实体与归属仍由 `install_agencies.py` 落地。检索走整条名字链。站上那格是空的记 `no-agency-on-site`，不清库里的值。
  - `scripts/reject_agency.py --input <复核 CSV>`：驳回不该记的事务所（退役后转进个人经纪公司的那格写的是她自己的公司）。驳回记在人身上并撤掉归属，那家没人了就删实体；`replacement` 列写上查实的 AV 时期事务所时同一次改挂过去。写元数据、建实体、补名册三条路径都跳过已驳回的。
- **是否写数据库**：四个脚本的 `--apply` 都写，须带 `--backup`。
- **怎么撤回**：用备份恢复。
- **限速与注意**：名册与移籍默认间隔 1.5 秒。一家拆成两家时两家都写「旧・某某」，采集器拒绝把任何一家认成被拆的那家。现站打不开的公司可以登记 Wayback 快照为 official 链接，标签写 `官网存档（YYYY-MM）`。

## 女优头像

### 缺口审计与补图

- `scripts/audit_performer_portraits.py`：找出缺头像的女优和 Gfriends 图库里的最优来源，逐张下载实测，合格图放进候选缓存，另列合并后遗留在旧 id 下的孤立头像。没有写库路径。尺寸要求可用 `--min-long-side`、`--min-short-side` 调整，默认 500、300；`--resume` 续跑。
- `scripts/fill_portrait_gaps.py --sheet <对照表>`：没装过头像的人里，名字链在图库只命中一张的直接装上；命中好几张的一张都不装，产出对照表，候选图并排、旁边是她的作品链接。装图与资料页手工换头像一致，证据、缓存与取景记录相同。默认 dry-run，`--apply` 才写头像文件，不写数据库。
- `scripts/harvest_social_avatars.py`：从已核实的 X 账号走到集链页，扩展社媒链接并取最高清头像；产出链接安装队列、复核 CSV 和头像候选 CSV。`--apply` 只把脸更宽的赢家写进头像目录，`--force` 让已有头像也参加竞选，但脸没有更大就不覆盖。不写数据库，链接仍由 `install_entity_links.py` 装。
- `scripts/detect_avatar_faces.py`：补齐头像的取景记录（`--redo` 重算）；检测与记录格式由 `peach.avatar_face` 定义。封面对应的是 `scripts/detect_cover_faces.py`。

头像文件写入没有专用撤回命令；批量写盘前自行备份头像目录。

### 去水印

- **做什么**：把头像上的站点水印裁掉或修掉。
- **输入**：`scripts/scrub_avatar_watermarks.py`，默认只看不写；人工补框写进 `--marks` 指向的 CSV（列 `file,x,y,w,h`）。
- **产物**：候选 CSV 加一叠左右对照的标注图。
- **是否写数据库**：否。`--apply` 改写头像文件。
- **怎么撤回**：`--apply` 把原图连同 `.ct`、`.provenance.json`、`.face.json` 整套搬进 `avatars-superseded/`，来源记录补一段 `watermark_scrubbed`，取景记录按新图重算；撤回时从归档搬回。
- **限速与注意**：检出抓不到半透明水印，先看标注图、补框再 `--apply`。规则见 [头像与标识](../dev/AVATARS_AND_LOGOS.md)。

## 厂牌名、官网与标识

### 厂牌日文原名

- **做什么**：拿厂牌作品的番号打 javbus 作品页，读「製作商」字段，把罗马音厂牌名换回日文原名。命名规则见 [名称、身份与番号](../dev/IDENTITY.md)。
- **输入**：`scripts/localize_studio_names.py --database <数据库> --output <CSV>`；每家尽量取两个不同前缀的番号（`--codes`），每个前缀最多 `--depth`（默认 3）个，后面的只在前一个取不到时接手。
- **产物**：复核 CSV，判定 `rename`、`keep-katakana`、`keep-latin`、`keep-japanese`、`makers-differ`、`missed`、`not-applicable`。纯片假名只是默认判断，人按厂牌自称改判时直接改 verdict 列。
- **是否写数据库**：采集不写。`scripts/apply_studio_name_localization.py --plan <CSV> --apply --backup <路径>` 只处理 `rename` 行：改规范名、旧写法降为别名、同步扁平 `asset.studio`，并用 `--logo-root` 一起改标识文件名。复核件过期（现名已变、实体已合并）或日文名撞上别家的行只报不改。
- **怎么撤回**：用备份恢复。
- **限速与注意**：javbus 有年龄门，作品页要带确认 Cookie，且必须走代理。番号页 404 只说明那一页，不说明这家厂牌查不到。

### 重复厂牌合并

- `scripts/merge_studio_name_variants.py`：按写法变体、日文名与罗马字名（共用番号前缀作证）、并写名三类找出重复厂牌，复核件写到 `--review-csv`。`--apply` 须带 `--backup`，同时改写扁平 `asset.studio`；`--logo-root` 按复核件搬运标识，保留方缺哪个变体补哪个，已有的一个字节都不动，`.ct` 与 `.provenance.json` 随图走。合并不可逆，用备份恢复。

### 厂牌官网与社媒

- `scripts/harvest_studio_sites.py --db <数据库> --output <CSV>`：从厂牌名猜域名找官网，出复核 CSV（`ok` 与 `weak` 都留给人看），装入走 `install_entity_links.py`。拦停放页、自述不可用的页和标题只回显域名的通用站；HTTP 状态码是站点的回答不重试，传输层异常才重试。名字里没有拉丁字母的厂牌推不出域名，`--seeds` 喂人工查到的地址。`--min-assets` 只是全量扫描的阈值，`--only <规范名>` 点名时不看作品数，名字对不上直接失败。页面上不出现厂牌名、只能人工确认归属的官网登记在 `studio_sites.CONFIRMED_SITES`，一行写清地址、确认日期和理由；它只替掉「页面自述厂牌名」那一道检查。库里记罗马音、站上只用日文名的，改库里的名字，不进这张表。
- `scripts/find_studio_socials.py --db <数据库> --output <扫描表> --review-output <链接复核表>`：从已有官网找厂牌社媒，按账号大小写去重并列出缺项。只认账号主页锚点，帖子、分享按钮、脚本字符串不算；年龄门只跟同站的肯定入口（判断看锚文本，不看 URL）；HTTP 失败与跨域重定向记未取得。`--resume` 复用有账号证据的行。不写库，确认归属后交 `install_entity_links.py`。官网上的账号不能全部自动归给厂牌：商城客服、演员与旗下其他厂牌各有归属。
- 人工搜厂牌官网与 X 账号用日文名，不用罗马音。

### 社交头像当标识的候选

- `scripts/fetch_studio_avatar_candidates.py --input <CSV> --output <CSV>`：handle 必须由 `--handles` 显式给出；`--guess-handles` 只生成标 `needs_confirmation` 的候选。经 unavatar.io 解析出平台 CDN 地址后从 CDN 下载并实测，来源记录两者都记。只出候选，不写库。规则见 [头像与标识](../dev/AVATARS_AND_LOGOS.md)。

### 厂牌名录

- **做什么**：从发行平台与发行商自己的厂牌名录取官方字标，产出可复核的 `LOGO_SOURCES` 候选。
- **输入**：`scripts/harvest_maker_directories.py --db <数据库> --out <CSV>`，`--directory` 选 `mgstage`、`prestige`、`kmp`；`--matched-only` 只写对上的行。
- **产物**：复核件，默认连没对上库里的也写出来，换个库一样能对。
- **是否写数据库**：否；写进 `LOGO_SOURCES` 仍是人逐张看过之后的事。
- **怎么撤回**：不写库，无需撤回。
- **限速与注意**：存名录入口，不存图片地址：图片地址常带时间戳，重跑一次拿到的才是当下那份。名录给日文名、库里记罗马字，按 slug 归一、日文名、罗马字对别名、唯一前缀候选四路匹配；归一成空串的当不可比。名录对不上，多数是库里没有那家。MGStage 要带年龄确认参数，`【独占】` 是销售身份不是厂牌名；Prestige 走 API，不抓客户端渲染的空壳页；KMP 大半是 SVG，按路径区分厂牌图和站点自家标识。

不在脚本里的名录：

- 妄想族的自家发行目录与 jae.tokyo 展会厂牌名录由人工逐张看过后写进 `LOGO_SOURCES`。jae.tokyo 三届页面结构各不相同，同一家出现在多届时取像素最多的那届；名字对不上的按厂牌自称对。名录详情页的官网链接逐条判类型：目录站与配信平台进 `catalog`，母公司站内的厂牌页算 official，站内搜索串、筛选列表和配信平台首页不装，装入前逐条探活。
- FANZA 厂牌一览只给日文名和站内 id，没有标识图，是名字来源不是标识来源；javtiful 是聚合站，图不能当标识。

### 指定标识来源表

人工指定的标识来源写在 `src/peach/studio_words.py` 的 `LOGO_SOURCES`、`WORDMARK_SOURCES`、`ICON_SOURCES`，主机级图标例外写在 `src/peach/site_icons.py` 的 `HOST_OVERRIDES`。三张表按形状分工，规则见 [头像与标识](../dev/AVATARS_AND_LOGOS.md)。改表要走代码 PR：

- 每加一行写清来源和为什么发现流程不够；逐张看过认得出是哪家才写。
- 别按像素数挑，都做成方图看过再选。
- 改了地址的厂牌在下一趟 `harvest_studio_icons.py` 会自动重新收进目标。

### 厂牌标识补取与安装

- **做什么**：给厂牌或事务所补标识，判断全在 `peach.studio_icons`。新登记的厂牌由补厂牌后续任务自动补；这个入口留给补历史、换指定来源和事务所。
- **输入**：`scripts/harvest_studio_icons.py --database <数据库>`；`--only` 点名，`--kind` 默认 `studio`，`--avatars` 读本机 Instagram 头像地址清单（人工输入，不是通用解析器），`--no-face-gate` 关掉人像检查。
- **产物**：复核 CSV（带 `content_aspect` 列，状态值见 [头像与标识](../dev/AVATARS_AND_LOGOS.md)）和候选 PNG。
- **是否写数据库**：否。`--install` 把 `ok` 与 `padded-wordmark` 行写进 `--logo-root` 下的 `<safe>.icon.img` 与 `<safe>.logo.img`；`<safe>.img` 只在尚不存在时补写。
- **怎么撤回**：标识文件没有专用撤回命令，安装前自行备份标识目录。自动后续任务装的标识用 `revert_auto_landing.py --source auto:studio-mark` 撤回。
- **限速与注意**：默认间隔 1.5 秒。内容比接近上限的行要人眼看过九宫格再定。

### 已装标识归一

- `scripts/normalize_studio_logos.py`：把标识目录下所有 `*.img`（含 `.icon.img`、`.logo.img`）归一成不透明方图，矢量走外层 SVG 包方底。默认只报告（`--report`）；`--apply` 必须给独立的 `--backup` 目录，原图和附属文件先备份再原子替换。幂等；归一从记录里的备份原图开始。撤回从备份目录搬回。
