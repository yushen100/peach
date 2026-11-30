# 口味

这份文档写给使用者，讲「口味」页用哪些记录分析你的偏好：Peach 里的观看与评价、浏览器历史与书签、用户脚本的浏览记录、主动下载与关注；也讲怎么添加和移除这些数据源，以及哪些网站的记录算数。发现页如何用口味做推荐，见 [JAV 发现与想要](JAV_DISCOVERY.md#推荐怎么算)。

所有浏览记录、书签和偏好分都只保存在本机的私有历史库里，不写入馆藏数据库，也不会把任何人物或厂牌资料标为已确认。口味分析用规则解析和统计，不调用 LLM。

## 口味证据从哪来

从弱到强：

| 证据 | 来源 |
| --- | --- |
| 馆藏积累 | 已入库的作品 |
| 浏览 | 浏览器历史、书签和用户脚本的浏览记录；按天计 |
| 主动下载 | 用户脚本「加入 Peach 馆藏」提交的作品（批量补库脚本的提交不算） |
| 关注、反复下载 | Peach 里启用的关注；同一位女优下载到第三部时与关注同档 |
| 观看与反馈 | 播放、喜欢、评分等 |

- 浏览与下载按女优计；作品已入库时，下载也计入厂牌和系列。
- 偏好覆盖出演者、创作者、内容标签、厂牌、系列、发行年代和时长。重复访问按对象和日期去重。
- 技术标签、时长标签和标记为「不合口味」的作品不提供正向偏好。剧情类标签（如剧情、强制剧情、绿帽NTR、出轨、师生、近亲、痴汉、偷拍偷窥、醉酒、药物、泄密流出、处女设定、妄想剧情）出现在看过的作品里只是巧合，不算口味特征；服装、玩法与人物类型标签照常计入。
- 有多种偏好时，其他偏好不会降低某部作品与它对应偏好的匹配分。

浏览记录不能证明购买、平台收藏或关注，也不包含页面正文和停留时长。外部平台的关注要通过你导出的文件或已授权的连接取得，Peach 不从访问 `following` 页面推断关注列表。

## 管理数据源

浏览器和导入文件都在「口味」页的「数据源」里管理，每个来源一张卡片。

- **读取浏览器记录**：读取运行 Peach 的这台电脑上的浏览历史与书签。常见的 Chromium 和 Firefox 系浏览器自动发现，范围见下表。
- **添加浏览器**：便携版、自定义安装位置或自定义 Firefox 资料，手动添加资料目录或历史文件。资料目录可以直接包含历史文件，也可以多一层资料子目录。文件格式按数据库结构识别，与浏览器名称或文件名无关。
- **导入历史文件、导入书签文件**：记录在其他设备上时，导出文件后在「更多取得浏览记录的方式」里导入。书签文件支持浏览器导出的 Netscape HTML 和 Chromium 的 `Bookmarks` JSON；Safari 等浏览器可以先导出 HTML 再导入。

几条规则：

- 本机读取的历史和书签归到对应浏览器的卡片；文件导入的卡片标为「导入文件」。
- 浏览器卡片可以停止和恢复读取，停止时已导入的记录保留。
- 历史文件被浏览器占用时，提示退出浏览器后重读，其他资料照常导入；一份资料损坏不影响其他资料。
- 删除浏览器来源会清掉它已导入的历史与书签，并停止自动发现和读取；浏览器原文件保留，之后可以通过「添加浏览器」重新接入。
- 移除导入文件来源只删除已导入的记录，上传的原文件保留。

### 自动发现的浏览器

| 平台 | 自动发现 |
| --- | --- |
| Windows | Chrome、Chromium、Edge、Firefox、Zen、Aside、Brave、Vivaldi、Opera、Opera GX、115、QQ、360 安全、360 极速、360 极速 X、搜狗新版、2345、Maxthon |
| macOS | Chrome、Edge、Firefox、Zen、Aside、Brave、Vivaldi、Opera、Opera GX、Safari |
| Linux | Chrome、Chromium、Edge、Firefox、Brave、Vivaldi、Opera；另含 Chrome Flatpak、Firefox Flatpak 与 Snap 默认目录 |

Windows 按当前设备的 `APPDATA`、`LOCALAPPDATA` 查找，Linux 按 `XDG_CONFIG_HOME` 查找。

数据源卡片按浏览器名称显示品牌图标，覆盖全部自动发现的浏览器和常见的手动来源。图标随应用分发，来源记在 `resources/browser-icons/manifest.json`，页面不向第三方请求图标；名称对不上或图标加载失败时显示通用浏览器图标。有图标不代表支持该浏览器的历史格式。

### 手动添加时去哪找资料目录

- **Chrome、Chromium**：以[官方说明](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/user_data_dir.md)和 `chrome://version` 的「Profile Path」为准；用 `--user-data-dir` 指定的位置需要手动添加。
- **Firefox**：从 `about:profiles` 找到资料根目录后手动添加。Peach 只查找默认资料位置，不解析 [`profiles.ini`](https://github.com/mozilla-firefox/firefox/blob/main/toolkit/profile/nsToolkitProfileService.cpp) 和新版 [Profile Groups](https://github.com/mozilla-firefox/firefox/blob/main/toolkit/profile/ProfilesDatastoreService.sys.mjs) 里记录的外置位置。
- **Opera**：在 `opera:about/` 查看资料目录，见[官方帮助](https://help.opera.com/en/latest/crashes-and-issues/)。
- **115**：默认资料目录为 `%LOCALAPPDATA%\115Chrome\User Data`，网页历史可能存在 `HistoryEx` 里。Peach 只读其中的网页访问表，下载记录不计入口味。[115 官方下载故障说明](https://115.com/115115/T344887.html)也提到这个文件，但它不只有下载记录。
- **QQ、360 极速、360 极速 X、搜狗新版**：按 Chromium 网页历史读取。默认目录参考 [HackBrowserData 的 Windows 浏览器目录](https://github.com/moonD4rk/HackBrowserData/blob/master/browser/browser_windows.go)；360 安全浏览器另见[官方社区说明](https://bbs.360.cn/archiver/tid-15857311.html)。自定义安装位置要手动添加。
- **2345**：`%LOCALAPPDATA%\2345Explorer\User Data`，依据[官方帮助](https://ie.2345.cc/help/v7/help_scj.htm)；历史文件仍须符合支持的数据库结构。
- **Maxthon**：同时查找 `%LOCALAPPDATA%\Maxthon\User Data` 与 `%LOCALAPPDATA%\Maxthon\Application\User Data`。前者见 [Winapp2 维护源码](https://github.com/MoscaDotTo/Winapp2/blob/master/Non-CCleaner/Winapp2.ini)，后者见[官方社区](https://forum.maxthon.com/d/6744-aimax--cant-turn-off/5)；[官方答复](https://forum.maxthon.com/d/3314-restore-last-visit-page-after-update-)确认历史文件是 `History`。旧版专有的 `.dat` 文件不支持。
- **UC**：[Autopsy 的目录规则](https://github.com/sleuthkit/autopsy/blob/develop/RecentActivity/src/org/sleuthkit/autopsy/recentactivity/Chromium.java)显示其资料目录和文件名后缀与标准 Chromium 不同，不在自动发现范围内；可以手动选择历史文件，按实际格式校验。

不支持的格式：搜狗旧版的 `HistoryUrl3.db` 是专有格式，表结构与标准网页访问表不同（见[取证研究](https://www.huorong.cn/document/tech/vir_report/805)），不能按 Chromium 格式读取。

## 书签

书签随「读取浏览器记录」一起采集：Chromium 读 `Bookmarks`，Firefox 与 Zen 读 `places.sqlite`。也可以用「导入书签文件」导入。

- 只保存 URL、标题和添加时间，不访问书签指向的页面。
- 书签作为单独的「浏览器书签」证据参与标签、创作者和人物分析。同一 URL 在多个来源里只算一次，不计入访问次数或活跃时间；口味页分别显示浏览数和书签数。
- 本机读取成功后按来源更新书签：浏览器里删掉的书签不再算数；读取失败时保留上次的结果。
- 时间范围按书签添加时间计算；没有有效日期的书签只在「全部时间」里出现。

## 用户脚本的浏览记录

使用[浏览器添加 JAV](JAV_BROWSER.md) 的用户脚本时，可以让 Peach 记下你在 JAV 站点上看过哪些作品页和女优页。它和浏览器历史一样算浏览证据，但不会被浏览器清空。

- **开关在用户脚本里**：在用户脚本设置里勾选「记录浏览」，默认关闭。Peach 自己没有开关；关掉后不再记录，已记的保留。
- **记什么**：作品浮卡与女优页的查询各记一次，内容是页面类型（作品或女优页）、番号或女优页地址、站点、地址、当时本机认得的出演者名字和时间。列表面板的批量查询、任务进度和加入下载不算浏览。
- **去重**：同一作品或女优页 30 分钟内再查（刷新、跟踪进度）只算一次。
- **怎么计分**：与浏览器历史按天合并，同一天取两边较大的一方。作品还没入库时，用记录里的出演者名字找到女优；那时本机没有出演者资料的，这次浏览只留番号，进不了女优维度，之后有了资料也不回补。同一位女优在不同站点的页面分别记录，计分时按名字合并。
- **存在哪里**：数据目录下的 `sources/taste-history/browsing.sqlite`，与浏览器历史放在同一目录、分开存放。页面上没有清除入口；要清除时删除这个文件。
- 记录失败只写日志，不影响脚本的查询结果。

决策见 [ADR-0164](../adr/0164-userscript-browsing-as-taste-evidence.md)。

## 哪些网站的记录算数

| 来源 | 范围 | 用到的信息 |
| --- | --- | --- |
| 成人作品目录 | DMM/FANZA 成人域、MGS、JavDB、JavBus、JavLibrary、厂牌网站等 | 搜索词、路径里的标签、已知人物与厂牌名称 |
| 视频、图集、漫画、音声与创作者来源 | Rule34、Gelbooru、NHentai、Hitomi、OnlyFans、Fansly、Kemono、Coomer、常见视频及直播来源 | 标签、搜索词、账号与已知的人物关联 |
| 混合内容平台 | X/Twitter、Instagram、YouTube、Reddit、Bluesky、Tumblr、Pixiv、Patreon、FANBOX、Fantia | 已登记的人物链接、Peach 里启用的关注；已知人物名称和明确的成人标记只作为线索 |
| 混合发行平台 | DMM.com 的 FANZA 分区、DLsite 成人分区 | 只用成人分区的网址；普通业务的访问不算 |
| 自有网站 | 人物资料里登记的网址 | 精确页面或官方根域名；不凭未知域名猜测成人性质 |

- 域名名单只说明 Peach 认得这些网站，不代表网站当前能访问，也不覆盖所有成人网站。已登记的域名也不代表每种作品详情地址都能提取题材。
- 未知域名不按名称猜性质；页面标题有明确成人上下文时，只从这一次访问里提取线索，不把整站当成人来源。未知的成人账号只作为线索，不自动建档。
- Rule34 搜索里的排除标签不产生正向偏好，平台控制词不当作内容标签。DMM/FANZA 的服务关系参考 [FANZA 帮助](https://support.dmm.co.jp/digital)；Rule34 标签语义参考[站点标签说明](https://rule34.xxx/index.php?page=help&topic=post)。

## 口味怎么算

历史和书签一起解析标题与 URL：

- URL 提供搜索词、标签路径和个人页账号；标题按中文、英文、日文内容词表提取题材，并按已登记的规范名和别名认人。
- 同一条记录里的同义标签只算一次。词表取最长匹配，英文按词边界匹配，缩写和单字不参与标题扫描。
- 只有作品编号的详情地址也可以从标题取证据；普通网站仍要有成人上下文或已绑定的账号，不会把所有网页标题都拿来推断口味。
- 没有标题、URL 里只有编号时，题材记为未取得；Peach 不为补题材去逐页抓取。
- 厂牌和系列的标题证据参与发现推荐；口味页的厂牌和系列榜只显示 Peach 内的证据。

浏览器榜按信号数排序，综合分是 Peach 行为分加 `2 × log₂(1 + 浏览器信号数)`。发现推荐里，各人物、厂牌、系列的偏好强度由观看反馈、馆藏、浏览天数、书签和关注加权，映射到 0–1 后再与作品特征匹配，并保持推荐结果的多样性。

## 限制

- 浏览器数据库先取一致快照再解析。Chrome 的可选停留时长、Firefox 的可选描述与预览图缺失时照常读取。
- 原始 URL 和标题只保存在本机私有历史库，不出现在接口返回和复核报告里。
- 目录支持不代表已在每种浏览器的当前版本上实机验证过。
