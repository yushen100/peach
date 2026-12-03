# 配置参考

[English](../../deploy/CONFIGURATION.md) · **简体中文**

本文是部署者查阅用的参考：设置文件在哪、各段设置项、媒体库与路径映射、端口、环境变量、命令行、健康检查，以及 Peach 按什么顺序找 FFmpeg、untrunc、人脸模型和 cloudflared。日常在页面上怎么改设置见 [日常使用与维护](OPERATIONS.md)；Docker 专属的卷、端口和 UID 见 [Docker 部署](DOCKER.md)；访问密码与访问口令的规则见 [安全说明](../../../SECURITY.zh-CN.md)。设置文件损坏、服务打不开时怎么办，见 [故障排查](../guide/TROUBLESHOOTING.md)。

多数设置在首次设置页和配置页里改即可，保存时 Peach 自动维护设置文件。只有手动编辑设置文件、写启动脚本或排查问题时才需要本文。

## 设置文件

### 设置文件在哪

设置文件固定是 `<Peach 数据目录>/config.toml`。Peach 数据目录（Peach 存放数据库、封面、缓存和凭据的目录）按下面的顺序找：

1. 环境变量 `PEACH_DATA_ROOT`。
2. 安装包：Windows 是 `%LOCALAPPDATA%\Peach\peach-data`，macOS 是 `~/Library/Application Support/Peach/peach-data`。
3. 源码运行：从项目目录向上最多找四层，第一个名为 `peach-data/` 的目录。
4. 都没有，就是「未配置」：服务照常启动，页面提示先完成设置，`/healthz` 返回 `configured=false`。

Docker 的设置文件在容器内 `/data/config.toml`，见 [Docker 部署](DOCKER.md#配置文件与路径)。

首次设置选择了别的数据目录时，默认数据目录的 `state/data-root.txt` 记下所选的绝对路径；托盘、后台服务和下次启动都按这份记录找到设置。这份文件只保存本机路径，数据库和媒体留在各自目录。记录读不出、路径无效或互相指向形成循环时，Peach 报错而不是猜一个目录。

已有馆藏却出现首次设置页时，在首次设置页选「使用已有数据」，填入原数据目录，例如 `E:\Peach\peach-data`。这个目录要包含有效的 `config.toml` 和 Peach 数据库；连接成功后，普通启动也沿用这个位置，不用重新初始化或删除数据。没有位置记录的自选目录，升级时无法自动发现，需要这样选一次。

通过 `--data-root` 启动的部署，在线更新后的新版本会把正在使用的目录记进空的默认数据目录，之后可以普通启动。默认数据目录里已有设置文件、数据库或位置记录时，保留原来的选择。

### 优先级

同一个设置项：环境变量 > 设置文件 > 内置默认值。手动修改设置文件后，重启服务才生效。

配置页每次保存前，把上一份设置文件复制成 `config.previous.toml`。

### 各段设置项

| 段 | 键 | 说明 |
| --- | --- | --- |
| `[directories]` | `database`、`generated`、`sources`、`state`、`secrets`、`logs`、`tools`、`review` | 数据目录下的子目录。省略时使用同名目录；写绝对路径可以放到数据目录以外。写了不在这个列表里的键，设置文件会被拒绝 |
| `[media.locations]` | 媒体来源键，例如 `local`、`115` | 数据库里文件路径的目录前缀，见[路径映射](#路径映射) |
| `[media.mounts]` | 同上 | 本机实际读取文件的目录，见[路径映射](#路径映射) |
| `[media.libraries]` | 目录前缀 | 界面显示的媒体库名称，不写时取目录名 |
| `[media.library_icons]` | 目录前缀 | 媒体库图标，取内置图标名，不认识的值忽略 |
| `[media.costs]` | 目录前缀 | 代理流量保护：`free` 关闭，`metered` 开启 |
| `[media.library_catalog.<媒体库 ID>]` | `name`、`icon`、`color`、`policy`、`stages` | 媒体库的稳定身份，见[媒体库与存储根目录](#媒体库与存储根目录) |
| `[media.storage_roots.<目录 ID>]` | `library_id`、`location`、`root`、`mount`、`cost` 等 | 每个存储根目录的稳定身份 |
| `[server]` | `host` | 监听地址，默认 `127.0.0.1` |
| | `port` | 端口，默认 `8900` |
| | `mdns_name` | 在局域网广播的名字，默认 `peach`，访问地址是 `<mdns_name>.local`。同一局域网里两台 Peach 必须不同名，否则互相抢占 |
| | `review_writer_origin`、`review_writer_proxy` | 两台电脑复制时，只读的一台从哪个地址取待确认的资料，以及只对这个地址生效的 HTTP 代理；单机留空 |
| `[replication]` | `enabled`、`shared_root`、`smb_host`、`smb_share`、`smb_user` | 两台电脑之间的数据库复制，见[两台电脑之间的复制](#两台电脑之间的复制) |
| `[tunnel]` | `enabled` | Cloudflare 公网入口开关，默认关闭；必须先设访问密码 |
| | `binary` | cloudflared 的位置，留空时按[工具查找顺序](#工具查找顺序)找 |
| | `mode` | `quick` 是随机地址的临时链接；`named` 是自建命名隧道，在源码与 Docker 部署中可用 |
| | `hostname`、`token` | 命名隧道的公开主机名和隧道令牌。令牌是凭据，这个文件是它唯一的存放处，不要复制到别处或提交进 Git |

设置文件里的值只有字符串、布尔、整数和字符串表。类型写错（例如端口写成 `true`）时，设置文件会被拒绝并报出键名。

`[media]` 下不能直接写盘符键（例如 `R = '...'`），`peach serve` 会拒绝启动并提示改写成 `[media.mounts]`。

访问口令和访问密码不在设置文件里，见 [安全说明](../../../SECURITY.zh-CN.md)。

## 媒体库与存储根目录

一个媒体库有名称和图标，可以包含多个存储根目录。路径、挂载、来源和读取策略属于存储根目录，名称与图标属于媒体库。配置页与首次设置里的「目录所属媒体库」明确指定归属；名称相同的媒体库也各自独立。修改媒体库的名称或图标会同步到它的全部目录，调整目录顺序不改变身份。

`[media.library_catalog]` 和 `[media.storage_roots]` 用随机 ID 保存这些身份；`[media.locations]`、`[media.libraries]` 等路径表由 Peach 按身份表自动生成，手动配置时以身份表为准。字段与升级依据见 [ADR-0115](../adr/0115-library-and-storage-root-identity.md)。

每个媒体库还可以设来源色和处理方式，界面用法见 [配置页](OPERATIONS.md#配置页)。设置文件里写作 `color`、`policy`（`auto` 时不写）和 `policy = 'custom'` 时的 `stages`，依据见 [ADR-0116](../adr/0116-library-processing-policy.md)。

路径配置第一次保存成带身份的格式时，Peach 先把原文件留成 `config.pre-media-identity.toml`，以后的保存不覆盖它。

已有目录换了位置时，在配置页选「重定位此目录，保留文件记录」：它保留数据库里的路径前缀，只更新本机实际目录。选「添加另一目录」则创建一个独立的存储根目录。重定位应指向同一批文件，不能用来让已有目录接管另一批内容。移除目录只移除声明，文件和个人记录保留；删除文件要用各自的确认入口。

多目录媒体库中有一个目录离线时，只影响这个目录里的作品；只有一个来源的全部根目录都离线时，来源筛选才禁用这个来源。

## 路径映射

一般只需要在首次设置或配置页里填写这台设备能读取的目录，例如 macOS 的 `/Volumes/Media`、Linux 的 `/mnt/media` 或 Docker 容器内的 `/media`，Peach 会自动维护下面两张表。本节供手动编辑设置文件，或在多台 Peach 之间对应已有媒体目录时参考。

Peach 数据库里每部影片的路径都使用 Windows 格式，例如 `R:\media\x.mp4`，即使服务运行在 macOS、Linux 或 Docker 里。这个值只是数据库里的字符串；本机没有对应盘符时，Peach 用两张表把它换算成实际路径：

- 两张表使用相同的媒体来源键，例如 `local`、`115`。
- `[media.locations] local = 'R:\media'` 表示数据库里这个来源的路径以 `R:\media` 开头，不要求本机真的有这个目录。
- `[media.mounts] local = '/Volumes/<卷名>/media'` 表示本机实际读取的目录。数据库里的 `R:\media\x.mp4` 会换算成 `/Volumes/<卷名>/media/x.mp4`。
- 一个来源有多个目录时，两张表都写数组，目录数量和顺序必须相同。
- `[media.mounts]` 里出现 `[media.locations]` 没有声明的来源键，或者数量对不上，设置文件会被拒绝。

示例（macOS）：

```toml
[media.locations]
local = ['R:\media', 'R:\media2']

[media.mounts]
local = ['/Volumes/Media/media', '/Volumes/Backup/media']
```

不同系统的差别：

- **Windows**：`[media.mounts]` 可以留空，直接读取 `[media.locations]` 里的目录。
- **macOS、Linux、Docker**：必须在 `[media.mounts]` 里给出实际目录。缺少对应目录时，该目录显示离线，媒体记录保留，但无法读取文件。
- 在 macOS、Linux 上用终端 `peach init` 添加本地目录时，第一个目录登记为 `R:\media`，第二个起依次是 `R:\media2`……，本机目录按同样顺序写进 `[media.mounts] local`。

把 `[media.locations]` 的值改成 macOS 或 Linux 路径不会修改已有影片的记录，影片会因此读不到。实际目录搬家时只改 `[media.mounts]`，或在配置页重定位。

临时诊断时可以用环境变量覆盖实际目录，例如 `PEACH_MEDIA_MOUNTS=local=/mnt/res,115=/mnt/115`。

Docker 的卷映射与路径示例见 [Docker 部署](DOCKER.md#配置文件与路径)，网盘挂载见 [CloudDrive 配置与调优](../guide/CLOUDDRIVE.md)。

## 两台电脑之间的复制

`[replication] enabled` 决定这台电脑是否参与两台电脑之间的数据库复制，默认 `false`。只有一台电脑时保持关闭：所有功能都可写，`/healthz` 的 `ledger_sync` 显示 `disabled`，不需要 SMB、LaunchAgent 或系统端口转发。各台电脑各自保存数据，离线修改不能自动合并。

开启后，两台中只有一台负责写入数据库，另一台只读：

- 改完设置重启应用后，托盘出现「同步数据库」和「由本机接管数据库写入」，并开始检查共享副本。
- `shared_root` 是两台电脑交换数据库副本的目录，留空时使用数据目录旁边的 `peach-sync`；`smb_host`、`smb_share`、`smb_user` 用来连接另一台电脑的共享目录，留空时不连接。macOS 上 `smb_user` 要和钥匙串里已有的那条记录同名，否则不会预先挂载。
- 两台电脑要用同一份访问口令文件：只读的一台向写入的一台取待确认资料时，发的是自己的口令。换口令后，把 `<Peach 数据目录>/secrets/auth-token` 复制到另一台。
- 两台电脑的本机 CA 各自独立，`secrets` 目录不共享。
- 两台的 `mdns_name` 必须不同；读 `/healthz` 的 `mdns` 核对实际名称。
- 应用内更新在只读的一台上不会安装带新数据库结构的版本，要先更新负责写入的那台。

## 端口

| 部署 | 端口 |
| --- | --- |
| Windows 安装包 | 首次设置的「高级设置」或配置页「网络与访问」里设置，默认 `8900`，使用 HTTP |
| macOS 安装包 | 同上 |
| 源码部署（Windows） | 托盘在 80 提供 HTTP 跳转、在 443 提供 HTTPS，见 [从源码运行](INSTALL_SOURCE.md#访问地址与-https) |
| 源码部署（macOS） | HTTP 8900、HTTPS 8443，可以用 pf 转发 80、443 |
| 首次设置页 | 只监听本机回环地址，使用设置里的端口，默认 `8900` |
| Docker | 容器内固定监听 `0.0.0.0:8900`，宿主机端口由 Compose 映射 |
| 直接运行 `peach serve` | `[server]` 的 `host`、`port`，或 `--host`、`--port` |

源码部署的托盘服务保持固定的 HTTPS 地址和端口，配置页不能改端口；安装包可以在配置页修改。修改端口时页面会检查冲突。

## 环境变量

下表只列部署者可能需要的变量。其余以 `PEACH_` 开头的变量由 Peach 进程之间传递，不要手动设置。

| 变量 | 作用 |
| --- | --- |
| `PEACH_DATA_ROOT` | Peach 数据目录的位置 |
| `PEACH_LANGUAGE` | 命令行与托盘的语言，`zh-CN` 或 `en`；不设时跟系统显示语言。日志固定用英文 |
| `PEACH_MDNS_NAME` | 临时覆盖 `[server].mdns_name` |
| `PEACH_LAN_ADDRESS` | 指定发布的局域网 IPv4 地址，不设时自动选择 |
| `PEACH_LAN_IPV6_PREFIXES` | 逗号分隔的额外局域网 IPv6 前缀。Docker 开了 IPv6 时，宿主机局域网的前缀不在容器网卡上，要在这里写明 |
| `PEACH_MEDIA_MOUNTS` | 临时覆盖 `[media.mounts]`，格式 `local=/mnt/res,115=/mnt/115` |
| `PEACH_TOKEN` | 覆盖访问口令文件。设置后配置页不能更换口令，见 [安全说明](../../../SECURITY.zh-CN.md#访问口令) |
| `PEACH_ACCESS_PASSWORD` | 还没有访问密码时，在无桌面服务或 Docker 启动时设下访问密码；已有访问密码时忽略。见 [Docker 部署](DOCKER.md) |
| `PEACH_REVIEW_WRITER_ORIGIN`、`PEACH_REVIEW_WRITER_PROXY` | 覆盖 `[server]` 里同名的两项 |
| `PEACH_SHARED_DATA_ROOT`、`PEACH_SHARED_SMB_HOST`、`PEACH_SHARED_SMB_SHARE`、`PEACH_SHARED_SMB_USER` | 覆盖 `[replication]` 里对应的四项 |
| `PEACH_FFMPEG`、`PEACH_FFPROBE`、`PEACH_UNTRUNC` | 指定 FFmpeg、ffprobe、untrunc 可执行文件 |
| `PEACH_FACE_MODELS` | 指定随包人脸模型所在目录 |
| `PEACH_CLOUDFLARED` | 指定 cloudflared 可执行文件，优先于 `[tunnel] binary` |
| `PEACH_TRANSCODE_BACKEND` | 转码后端诊断开关：`auto`、`software`、`nvenc`、`amf`、`qsv`、`vaapi`、`videotoolbox`。显式 `software` 同时禁用抽帧的硬件解码 |
| `PEACH_VAAPI_DEVICE` | Linux 上指定 VAAPI 渲染节点，不设时按序号使用第一个可用节点 |
| `PEACH_OCR_PYTHON` | 指定垃圾文件检查使用的 OCR Python，不设时由 uv 准备独立环境 |
| `PEACH_UV` | 指定 uv 可执行文件 |
| `PEACH_BROWSER` | 指定来源登录验证使用的 Chromium 系浏览器 |
| `PEACH_SENTRY_DSN`、`PEACH_LIBRARY_SENTRY_DSN` | 远程诊断与群体研究的接收地址，见 [遥测与反馈后台](../maintain/TELEMETRY_BACKEND.md#配置接收端) |
| `PEACH_FEEDBACK_*` | 自托管反馈接收，见 [反馈后端](../maintain/TELEMETRY_BACKEND.md) |
| `OPENAI_ADMIN_KEY`、`ANTHROPIC_ADMIN_KEY` | 可选。设置后「AI 用量」能读取 OpenAI、Claude 账户的组织用量，见 [AI 功能](../guide/AI.md#查看用量) |

Docker 镜像专属的 `PEACH_UID`、`PEACH_GID`、`PEACH_VAAPI_PREPARE` 等见 [Docker 部署](DOCKER.md)。

## 命令行

`peach` 命令行的输出跟系统显示语言：中文系统显示中文，其余显示英文；可以用 `PEACH_LANGUAGE` 指定。Windows 安装包可以用 `Peach.exe <子命令>` 运行同一套命令，不带子命令时启动托盘。

| 子命令 | 用途 |
| --- | --- |
| `peach init` | 首次设置，见下文 |
| `peach serve` | 启动网页服务。常用参数：`--host`、`--port`、`--ipv4-only`、`--token`、`--no-mdns`、`--mdns-name`、`--mdns-address`、`--ssl-certfile`、`--ssl-keyfile`、`--db` |
| `peach scan <来源ID> [根目录]` | 扫描一个目录，见 [扫描一个目录](OPERATIONS.md#扫描一个目录) |
| `peach process [来源]` | 扫描文件并补全馆藏资料；被取消时退出码 130 |
| `peach token` | 显示访问口令；`--rotate` 更换，要重启服务才生效 |
| `peach tunnel [start\|status]` | 启动或查看 Cloudflare 公网入口 |
| `peach migrate [status\|upgrade]` | 查看或执行数据库迁移；`upgrade` 前自动备份 |
| `peach status` | 只读查看数据库、迁移和复制状态 |
| `peach check-sources` | 检查采集来源的连接，`--source` 指定来源，`--json` 输出 JSON |
| `peach doctor` | 本机诊断，见 [故障排查](../guide/TROUBLESHOOTING.md) |
| `peach ai-configure <服务商> <模型>` | 配置 AI 接入，见 [Docker 部署](DOCKER.md#在-nas-终端配置-ai-接入) |
| `peach ledger-sync` | 两台电脑复制时立即同步数据库；`--take-ownership` 在两边一致后接管写入 |

### peach init

不带参数在终端里运行 `peach init` 会进入问答：

1. 数据目录。
2. 一个或多个本地媒体目录：答完一个接着问「再加一个」，直接回车结束。重复或互相包含的文件夹会被退回。
3. 谁可以访问：只有这台电脑，或同一局域网的设备。
4. 端口。
5. 局域网访问地址。

每一题直接回车用默认值。连续三次输入无效会退出，不写任何文件。答完后问「现在扫描 <目录>？」（默认是），最后打印下一步和扫描摘要。终端问答只能添加本地文件夹，115、PikPak 等网盘请在首次设置页或配置页添加。终端问答默认不设访问密码。

给了任何参数、加了 `--no-input`，或者不在终端里运行时，`peach init` 不提问，直接按默认值和参数生成设置：`--data-root`、`--host`、`--port`、`--mdns-name`、`--mount local=/mnt/media`（可以重复）。这样写出的设置文件带 `local`、`115`、`pikpak` 三个示例来源。

两种方式都会创建数据目录、准备数据库、生成本机证书和访问口令，并写出设置文件。

- 已经有设置文件时，`peach init` 拒绝运行并返回 3；加 `--force` 才覆盖。覆盖前先手动复制一份 `config.toml.bak`。
- 已经有数据库时不会重建，会提示改用 `--from-existing`。

### 已在运行的电脑补写设置文件

已经在运行、但还没有设置文件的部署，用 `peach init --from-existing`：

- 它只写设置文件，不建数据库，也不动数据目录里已有的文件。
- 它把当前实际生效的配置写进设置文件。推断不出的项（复制时写入那台的地址、SMB 主机与账号）留空并逐条打印，请用 `--writer-origin`、`--writer-proxy`、`--shared-root`、`--smb-host`、`--smb-share`、`--smb-user` 在同一条命令里一次给全，不要事后手改。
- `--from-existing` 写出的复制开关是 `true`，全新 `init` 写的是 `false`。
- 用 `init --from-existing --force` 重写一份读不出来的设置文件时，写的是内置默认值加环境变量，不继承旧文件的内容。命令会先打印这一点；旧文件里自定义过的 mDNS 名、写入端地址和 SMB 信息，要在同一条命令里重新给一遍。

不运行 `--from-existing` 就会使用内置默认值，至少这些会变：mDNS 名、macOS 的来源挂载表、只读一台的写入端地址与代理、SMB 主机与账号、复制开关（默认关）。数据目录、数据库路径、Windows 盘符和监听端口不变。

## 健康检查

`/healthz` 用来确认服务是否在运行，不登录也能访问；从本机或已登录的浏览器访问时附带更多细节：

- 不带参数时报告服务存活，并给出数据库、迁移、配置、工具、挂载与访问安全的分项状态。挂载异常属于警告，服务仍返回 200。
- `/healthz?ready=1` 还会检查配置、页面、数据库查询和数据库迁移校验，没准备好时返回 503。数据库读到损坏错误后停止写入，这里也返回 503，恢复方法见 [账本备份与恢复](OPERATIONS.md#账本备份与恢复)。
- `configured` 表示这台电脑有没有设置文件；`ledger_sync` 表示这台电脑在复制里的角色：`writer`、`reader` 或 `disabled`；`media_mounts` 汇总各媒体来源的在线状态和故障原因。
- 公开的 `/healthz` 只提供状态与原因，完整工具路径只在本机诊断里显示。

源码部署的托盘同时运行 HTTP 和 HTTPS 两个服务，HTTP 那个只负责跳转，所以 HTTP 端口的 `/healthz` 正常只说明它自己活着。托盘菜单的状态行逐个列出每个服务，例如 `HTTP 正常 · HTTPS 异常（状态码 503）`，异常时附上最近一次失败的原因。

Docker 的健康检查与日志见 [Docker 部署](DOCKER.md#健康检查与容器日志)。

## 工具查找顺序

FFmpeg 与 ffprobe：

1. 环境变量 `PEACH_FFMPEG`、`PEACH_FFPROBE` 指定、并且存在的文件。
2. 安装包自带的工具：Windows 程序目录下的 `tools/ffmpeg/bin`，或 macOS 应用的 `Contents/Resources/tools/ffmpeg/bin`。
3. 数据目录下的 `tools/ffmpeg/bin`。
4. PATH。

untrunc 按相同顺序查找：`PEACH_UNTRUNC`、安装包的 `tools/untrunc`、数据目录的 `tools/untrunc`、PATH。

人脸检出（YuNet）与比对（SFace）模型随 Windows 完整安装包、完整免安装包、macOS 应用和 Docker 镜像分发，离线可用：

1. 环境变量 `PEACH_FACE_MODELS` 指定的目录（Docker 镜像设为 `/app/tools/face-models`）；没设时读安装包程序目录的 `tools/face-models`。两处都按 SHA-256 校验。
2. 不在或校验不符时，改用数据目录 `tools/yunet`、`tools/sface` 里的那份。
3. 再没有才联网下载。随包的那份不会复制到数据目录。

轻量安装包和应用更新包不带模型，由安装器或更新器按需下载。

cloudflared：

1. 环境变量 `PEACH_CLOUDFLARED`；没设时用设置文件的 `[tunnel] binary`。
2. 安装包程序目录里自带的 cloudflared。
3. PATH。

Peach 数据目录不在 cloudflared 的查找范围里。
