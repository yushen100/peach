# Docker 部署

[English](../../deploy/DOCKER.md) · **简体中文**

本文写给在 NAS、VPS 或其他 Linux 宿主机上用 Docker 运行 Peach 的部署者：安装、数据与媒体挂载、首次设置、路径、硬件转码、健康检查、诊断、更新和网页里的目录操作。设置文件各项、环境变量总表与 CLI 见 [配置参考](CONFIGURATION.md)，访问密码与口令规则见 [安全说明](../../../SECURITY.zh-CN.md)，Windows 安装包见 [Windows 安装](INSTALL_WINDOWS.md)，镜像如何构建与发布见 [发版](../maintain/RELEASING.md)。

Peach 的 Docker 镜像用于单人 VPS 与 NAS，从浏览器访问，不使用桌面托盘。镜像提供 `linux/amd64` 和 `linux/arm64`，Docker 自动选择宿主机支持的架构。Docker Hub 受拉取频率限制时，可以改用 GitHub Container Registry 的同一镜像。[Docker Hub](https://hub.docker.com/r/longmeidao/peach) · [GitHub Container Registry](https://github.com/peach-mitao/peach/pkgs/container/peach)

新装从 [NAS 快速开始](#nas-快速开始) 进入。重建或迁移容器前，先确认[数据卷与媒体挂载](#数据与媒体)。手动更新、指定版本或使用 Watchtower，见[更新与范围](#更新与范围)。

## NAS 快速开始

1. 在 `compose.yaml` 同目录创建 `.env`，写 `PEACH_MEDIA_ROOT=<宿主机媒体目录>` 和 `PEACH_BIND=<NAS 局域网 IP>`。Compose 默认只绑定 `127.0.0.1`，不改时只有 NAS 自己能打开，容器照样显示运行中。
2. 在 NAS 容器管理器中导入 Compose 配置并启动项目，或在终端运行 `docker compose up -d`。
3. 在另一台电脑的浏览器打开 `http://<NAS 局域网 IP>:8900`，在首次设置页设访问密码或选择免登录。Peach 没有初始密码。

`.env` 各项与局域网访问见[飞牛、其他 NAS 与局域网访问](#飞牛其他-nas-与局域网访问)，首次设置的细节见[首次运行与访问](#首次运行与访问)。

## 使用 ChatGPT 订阅

从手机、平板或电脑直连 NAS，打开「设置 → AI 接入 → ChatGPT 订阅」。密码模式沿用 Peach 的浏览器登录。在免登录模式下，管理员可以选择是否允许局域网设备使用订阅额度。

1. 在装有 Peach 和 SSH 客户端的 Windows 或 Mac 电脑上[打开 NAS 订阅管理页](http://127.0.0.1:8900/settings/ai?connection=chatgpt&nas=1)。桌面 Peach 使用自定义端口时，将链接中的 `8900` 改为该端口。填写已信任、可用 SSH 密钥登录的 NAS 地址或别名，以及容器名。该 SSH 用户需要能管理此容器。
2. 点「读取 NAS 连接状态」，再点「为 NAS 连接 ChatGPT」。在打开的浏览器完成本次授权。NAS 接管后续刷新，电脑可以关机。桌面设置里可以开关免登录局域网共享、断开并更换账号。
3. 要从 NAS 网页管理已有连接，在桌面管理页展开「授权 NAS 浏览器」，输入 NAS 的 Peach HTTPS 网址（本机回环地址也支持 HTTP），打开配对页并生成配对码。在桌面管理页粘贴配对码并批准，再刷新 NAS 页面的连接状态。配对码 10 分钟有效，批准后的管理权限持续 24 小时。新批准的浏览器替换上一个。

使用命令行的管理员也可通过 `peach chatgpt-transfer` 和容器内的 `peach chatgpt-manage` 完成授权与管理。[访问范围与凭据处理](../adr/0184-self-hosted-chatgpt-authorization.md)

## 数据与媒体

`/data` 保存配置、SQLite 数据库、凭据和图片缓存，必须用数据卷保存，重建容器时保留这个卷。仓库根的 `compose.yaml` 用命名卷 `peach-data` 保存 `/data`，不要执行删除这个卷的操作。改为绑定现有数据目录时，先做完整备份并确认运行 Peach 的 UID/GID 可写；不要让另一台 Peach 同时写这份数据库。

媒体目录由 `PEACH_MEDIA_ROOT` 指定宿主机上已有的目录，挂到容器的 `/media`，默认只读。扫描和播放不需要写权限；整理、移动与删除需要你明确提供可写挂载。目录权限必须允许运行 Peach 的 UID/GID 读取，默认是 `1000:1000`。

CloudDrive2 与 Peach 分别运行：

- NAS 已有 CloudDrive2 时直接复用；全新机器按 [CloudDrive2 官方 Docker 指南](https://www.clouddrive2.com/docker.html) 安装并绑定网盘。先完成 CloudDrive2 挂载，再启动 Peach。
- 让 Peach 容器也能读到 CloudDrive2 之后才挂上的网盘目录，需要 Linux 宿主机支持 FUSE，并把 CloudDrive2 的挂载目录配置为可共享挂载变化；Compose 里的 `rslave` 让这些变化进入 Peach 容器。这一机制不适用于 Docker Desktop，见 [Docker 挂载传播说明](https://docs.docker.com/engine/storage/bind-mounts/#configure-bind-propagation)。Peach 容器本身不需要 FUSE 或特权模式。
- 需要云下载或自动发现新文件时，Peach 里的 CloudDrive2 地址填同一容器网络的服务名或可达的宿主机地址；容器里的 `127.0.0.1` 只指向 Peach 自己。

NAS 的 SMB 共享也可以作为 [SMB 媒体来源](../guide/SMB.md)直接连接，按账号权限读写，不用挂进媒体目录；Peach 数据卷仍单独保留。

在 Windows 或 macOS 的 Docker Desktop 上，可让运行 CloudDrive2 的主机把已挂载的媒体目录共享为 SMB。只通过 SMB 读取媒体时，从 Compose 的 `peach.volumes` 移除目标为 `/media` 的整项绑定，保留数据卷。启动 Peach 后，在「设置 → 媒体库与入库」添加「SMB 共享」，填写容器能访问的共享地址和账号，点击「测试连接」再保存。只读账号即可扫描和播放。原件修复需要可写的本地媒体挂载。[SMB 媒体来源](../guide/SMB.md)

### 运行 UID/GID

镜像默认以非 root 的 `1000:1000` 运行。NAS 目录由其他固定 UID/GID 持有时，在 Compose 的 `.env` 或 NAS 面板中设置：

```dotenv
PEACH_UID=1026
PEACH_GID=1027
```

规则：

- 两个值必须是十进制数字，不能是用户名或组名。
- `PEACH_UID`/`PEACH_GID` 优先；没设时读取 `UID`/`GID`，两组同时出现且数值不同会拒绝启动。
- `0`、负数和超出 Linux ID 范围的值会在 Peach 初始化前失败。
- 值要写在持久的 `.env` 或 NAS 配置里，否则重建容器后回到 `1000:1000`，并可能再次改动数据目录的所有者。

启动入口只在准备阶段使用 root：必要时把 `/data`、一键更新的令牌卷 `/update` 及其现有内容改为目标所有者，再切换到目标 UID/GID（下文称「运行身份」，补充组保留）启动 Peach 及其子进程。`docker compose exec peach peach …` 进容器时是 root，`peach` 命令会先换成运行身份再执行，不会在 `/data` 留下 root 的文件。`/media` 不参与改所有者；媒体权限通过宿主机所有者、ACL 或 `group_add` 提供。

绑定已有的 `/data` 宿主机目录前，先停止 Peach 并完整备份：改所有者会修改宿主机上的文件。不愿接受时，预先让该目录和内容对目标 UID/GID 可写。

rootless Docker 和 `userns-remap` 仍受宿主机 ID 映射限制；容器内设置数字 ID 绕不过映射范围外的 NAS ACL。先在目标机器确认 `PEACH_UID`/`PEACH_GID` 对应的宿主权限。

### 迁移数据目录

`/data` 的位置由宿主机上的挂载决定，容器里改不了，所以配置页「存储空间」没有「更改位置」，只列出在宿主机上迁移的步骤：

1. 查出数据卷的名字，以 `_peach-data` 结尾：`docker volume ls`。
2. 在 `compose.yaml` 所在目录停止 Peach：`docker compose down`。
3. 把数据卷复制到新文件夹；启动时入口会按 `PEACH_UID`/`PEACH_GID` 修正 `/data` 所有者：`docker run --rm -v <数据卷名>:/from -v <新文件夹>:/to alpine cp -a /from/. /to/`。
4. 把 `compose.yaml` 里的 `peach-data:/data` 改成 `<新文件夹>:/data`，再启动：`docker compose up -d`。

确认新位置一切正常之前，不要删除旧数据卷。

## 首次运行与访问

### 生成 NAS 安装配置

镜像里的生成器可以输出一份 Compose，导入 Container Station、Container Manager 或其他 NAS 容器管理器。它不启动 Docker，不读取媒体，也不修改已有部署，NAS 上不用另装 Python。在新建的安装文件夹运行：

```sh
docker run --rm --entrypoint python longmeidao/peach:latest -m peach.nas_setup --bind 192.0.2.10 --media /srv/videos
```

把输出保存为新建的 `compose.yaml`，把示例 IP 与媒体目录换成宿主机实际值，然后在该目录执行 `docker compose up -d`；也可以把内容导入 NAS 的 Compose 管理界面。生成的配置里，容器内媒体路径固定为 `/media`，数据保存在 `peach-data` 命名卷，媒体默认只读。宿主机媒体文件夹不存在时拒绝启动，不会自动创建空目录来掩盖挂载错误。

| 参数 | 作用 |
| --- | --- |
| `--output compose.yaml` | 源码环境运行 `python -m peach.nas_setup` 时直接保存；文件已存在时拒绝覆盖 |
| `--port` | 访问端口 |
| `--image` | 镜像，默认 `longmeidao/peach:latest`，NAS 面板按它提示更新 |
| `--uid`、`--gid` | 写入 `PEACH_UID`、`PEACH_GID`，见[运行 UID/GID](#运行-uidgid) |
| `--hostname` | 主机名，默认 `peach-nas` |
| `--render-device`、`--render-gid`、`--prepare-render` | 核显转码，见[硬件转码](#硬件转码amd--intel-vaapi) |

生成器固定 `hostname`，这样重建容器后，未完成的任务仍认得出是同一个 Peach 在执行。已有安装迁入这份配置时，先用 `docker inspect --format '{{.Config.Hostname}}' <容器名>` 取得原名称，再用 `--hostname` 保留它；同时保留原 Compose 项目名和数据卷名称，不要用新项目误建一个空数据卷。

仓库 `compose.yaml` 默认使用 `edge` 标签，生成器默认使用 `latest`；两者指向同一镜像，区别见[更新与范围](#更新与范围)。

### 飞牛、其他 NAS 与局域网访问

浏览器在另一台电脑上时，访问地址用 NAS 的局域网 IP。Compose 默认的 `127.0.0.1` 只允许宿主机访问；容器显示运行成功不代表局域网端口已开放。不要在另一台电脑上用 `127.0.0.1` 访问 NAS。

在 `compose.yaml` 同目录创建 `.env`，把下面的示例 IP 和目录换成 NAS 的实际值。`PEACH_PORT` 是浏览器使用的宿主机端口，可以自选：

```dotenv
PEACH_BIND=192.0.2.10
PEACH_PORT=8900
PEACH_MEDIA_ROOT=/srv/videos
```

`192.0.2.10` 是文档示例地址，不能直接用于部署。NAS 管理界面支持 Compose 环境变量时，也可以在那里填这三个值。应用配置并重新创建容器后，打开 `http://<NAS 局域网 IP>:<PEACH_PORT>`。

容器内 HTTP 端口固定为 8900，以 IPv4 和 IPv6 双栈监听；对外地址和端口由 `PEACH_BIND`、`PEACH_PORT` 决定。

- `PEACH_BIND` 写 IPv6 地址时加方括号，例如 `[fd00::10]`；写 `0.0.0.0` 时，Docker 在宿主机的 IPv4 和 IPv6 地址上都发布端口。
- Docker 默认网络没有 IPv6，会把宿主机 IPv6 端口转给容器的 IPv4 地址，容器看到的来源是 Docker 网关。
- 要让容器看到客户端的 IPv6 地址，为网络开启 IPv6，并在 `PEACH_LAN_IPV6_PREFIXES` 里列出宿主机局域网的 IPv6 前缀，多个用逗号分隔，例如 `2001:db8:1:2::/64`。不在这些前缀、ULA 或链路本地范围内的 IPv6 来源会收到 403。

默认只发布到宿主机 `127.0.0.1` 时，远程访问请用私有 VPN 或 SSH 隧道。要局域网访问，就通过 `PEACH_BIND` 绑定宿主机的局域网地址，并设置访问密码。公网托管的限制见[安全说明](../../../SECURITY.zh-CN.md)；Docker 镜像不提供多人账号或租户隔离。

### 首次设置

全新数据卷首次打开时，Peach 进入和 Windows、macOS 相同的首次设置：确认媒体目录（默认 `/media`），设访问密码或关掉开关选择免登录，选代理与是否立即扫描。数据目录固定为 `/data`，端口与访问地址由 Compose 决定，页面不问这两项。完成后服务自动切换到正常模式，页面稍后回到首页；设了密码时用它登录。

- 首次设置只接受宿主机或同一局域网设备打开的页面；经反向代理或公网打开时，页面会提示改从这些地址打开。局域网里第一个打开的人就能完成设置，介意时用 `PEACH_ACCESS_PASSWORD` 预设密码。
- 首次设置完成前，服务以未配置状态运行，没有配置和数据库；提交后 Peach 创建配置、数据库和随机访问口令。
- 已有配置保持原值。已有数据库却缺少配置文件时，服务拒绝启动，需要恢复配置文件。
- 已经配置过、但从没设过访问密码的部署，未登录的浏览器打开时会看到访问设置：设访问密码或选择免登录，来源要求与首次设置相同。

预设访问密码：在 `.env` 里写 `PEACH_ACCESS_PASSWORD=<密码>`（长度要求见[安全说明](../../../SECURITY.zh-CN.md#访问密码)），并取消 `compose.yaml` 里对应行的注释。还没有访问设置时，容器启动就用它设访问密码，首次设置页的访问一项显示为已设置，日志不显示密码；已有访问设置时忽略它，改密码请到配置页。

访问口令自动生成，供用户脚本和 API 使用，不是登录密码。容器终端运行 `peach token`，或在宿主机运行 `docker compose exec peach peach token` 查看。

配置页要求登录，而且连接必须来自容器本机或私有网络；携带代理转发头的管理请求会被拒绝。在配置页保存后，服务自动读取新配置；勾选扫描时会开始处理资料。

配置完成后，运行 `docker compose exec peach peach doctor` 检查配置、数据库、工具和挂载。容器能运行不代表采集来源连得上，来源连通性另行检查，见[安装后检查资料源与封面连接](#安装后检查资料源与封面连接)。

### 在 NAS 终端配置 AI 接入

用局域网 HTTP 管理 NAS 时，在容器终端输入 AI API 密钥：终端隐藏密钥输入，Peach 把它保存在数据卷内的凭据目录。保存后，在网页「Peach 配置 → AI 接入」查看模型或测试连接，不用重启容器。

在 `compose.yaml` 所在目录运行以下命令，把 `openai` 和 `gpt-5.4-mini` 换成实际的服务商 ID 与模型 ID。使用 NAS 容器管理器时，在 Peach 容器的终端执行 `peach ai-configure openai gpt-5.4-mini`。

```sh
docker compose exec peach peach ai-configure openai gpt-5.4-mini
```

自定义接入使用 `custom`，并提供 `--label`、`--protocol` 和 `--base-url`。下例的域名和模型 ID 都需要替换。

```sh
docker compose exec peach peach ai-configure custom example-model --label 'My provider' --protocol openai --base-url https://api.example.com/v1
```

在网页里提交密钥时，请直接通过 HTTPS 或本机回环地址访问 Peach。

## 配置文件与路径

配置文件在数据卷内的 `/data/config.toml`。在网页配置「媒体库与入库」里添加目录时，只填容器内目录，例如 `/media` 或 `/media/115`，选择媒体来源和读取策略后保存；Peach 自动保存所需的路径对应关系。已有目录改了位置时，修改这一行的媒体目录。

手动编辑配置文件前先备份，编辑后重启容器。更新镜像会保留这个文件，已有文件里的注释也保持原样。容器更新并重启后，在 `compose.yaml` 所在目录运行下面的命令，可以查看新版注释与当前配置值；命令只显示内容，不改写 `/data/config.toml`：

```sh
docker compose exec peach python -c "from peach import settings_file as s; print(s.render(s.active()), end='')"
```

默认模板只有初始值，不含已有部署的媒体目录和自定义设置。用默认模板整份替换会把这些值一起换掉，可能导致已有影片读不到。只更新说明时替换注释、保留配置值；必须整份替换时，先备份并逐项核对差异。

`[media.locations]`、`[media.mounts]` 的含义、多目录写法和复用另一台 Peach 数据库的做法见[路径映射](CONFIGURATION.md#路径映射)。Docker 部署里有三个路径各管一件事。假设宿主机媒体目录为 `/srv/videos`，Compose 把它挂到容器 `/media`：

| 位置 | 示例 | 用途 |
| --- | --- | --- |
| 宿主机目录 | `/srv/videos` | 填在 Compose 的 `PEACH_MEDIA_ROOT`，目录必须已存在 |
| 容器内目录 | `/media` | 填在配置页的媒体目录或 `[media.mounts]`，Peach 实际读取这里 |
| 数据库中的目录前缀 | `R:\media` | `[media.locations]` 的示例值，对应数据库里影片路径的开头；通常由 Peach 管理 |

Peach 数据库在所有系统上都用 Windows 格式保存影片路径，Linux 上不用创建相同的盘符或目录。手动配置全新的本地馆藏时，可以用下面的对应关系；网页自动生成的前缀可能不同，不必改成示例值。把两张表的条目合入已有配置，不要重复添加同名表：

```toml
[media.locations]
local = 'R:\media'

[media.mounts]
local = '/media'
```

扫描 `/media/a.mp4` 后，数据库保存 `R:\media\a.mp4`；播放时把 `R:\media` 换成 `/media`，读取容器中的 `/media/a.mp4`。

已有影片时，`[media.locations]` 必须继续匹配数据库里的路径前缀；把它改成 `/media` 不会同步修改已有影片记录，反而让路径对不上。只搬动实际媒体目录时，保留 `[media.locations]`，调整 `[media.mounts]` 和 Compose 的目录挂载。复用另一台 Peach 的数据库时，`[media.mounts]` 里填的目录也必须已经由 Compose 挂进容器。

`[server]` 的 `host`、`port` 只用于直接运行 `peach serve`，Docker 部署由 Compose 决定。独立 Docker 部署保持 `[replication] enabled = false`，不用配置桌面托盘或 SMB 复制。

## Cloudflare 公网入口

先在局域网为 Peach 设置访问密码，在「设置 → 网络与访问 → Cloudflare 公网入口」启动临时隧道。cloudflared 将请求转发到容器内 Peach 实际监听的 HTTP 回环端口。需要固定地址时，在 Cloudflare 创建命名隧道和公开主机名，标准镜像的服务地址填写 `http://127.0.0.1:8900`。在 Peach 中选择命名隧道，保存公开主机名和隧道令牌。宿主机发布的端口用于从容器外访问 Peach。[网络访问](NETWORK_ACCESS.md#命名隧道)

## 镜像内容

- FFmpeg、FFprobe、OpenSSL，以及 Mesa VAAPI 驱动、Intel iHD 驱动（`intel-media-va-driver`，仅 amd64 镜像）与 `vainfo`。
- cloudflared 和 untrunc 在 amd64、arm64 镜像中均可用。cloudflared 是 Cloudflare 官方发布的 Linux 程序，构建时按架构校验 SHA-256，Apache-2.0 许可证在 `/usr/local/share/doc/cloudflared/LICENSE`。untrunc 用于修复 MP4 索引，对应源码、许可证与重建脚本在 `/usr/local/share/doc/untrunc`。已有部署拉取新镜像并重建容器即可使用。[官方发行记录](https://github.com/cloudflare/cloudflared/releases/tag/2026.9.0)
- OpenCV 和头像取景与比对用的人脸模型（YuNet 为 MIT，SFace 为 Apache-2.0，许可证在同一目录），位于 `/app/tools/face-models`，由 `PEACH_FACE_MODELS` 指向，容器不联网也能用。
- 刮削运行环境 amane，位于 `/app/amane-runtime`，由 `PEACH_AMANE_RUNTIME` 定位。全新 `/data` 卷可直接使用刮削站点，首次运行不用安装依赖；站点请求走所选的连接方式。版本由 [`tools/amane-bridge/uv.lock`](../../../tools/amane-bridge/uv.lock) 固定，目录里的 `manifest.json` 记录版本与固定 revision。来源能否连上需要在部署环境检查。运行环境损坏时，重新拉取镜像并重建容器，保留 `/data` 卷。
- 该目录同时带 GPL-3.0 许可证、来源说明和 `amane-corresponding-source.zip`（amane 完整源码、Peach 桥、锁文件、构建入口和 certifi 固定源码）。其他第三方组件见 [第三方声明](../../../THIRD_PARTY_NOTICES.zh-CN.md)。

Linux 容器不读取用户电脑上的浏览历史，也不包含交互式浏览器；需要在本机浏览器里完成验证的来源，在这种部署里不可用。

## 硬件转码（AMD / Intel VAAPI）

默认 Compose 不挂设备，没有 GPU 的机器可以直接运行。要用核显转码，宿主机须加载对应内核驱动（Intel `i915` / `xe`，AMD `amdgpu`）和固件，并提供 `/dev/dri/renderD*`。镜像里的 iHD 面向它支持的 Intel GPU，旧设备需要按型号选驱动；装用户态驱动代替不了宿主机内核支持。

把下面的条目合入 Compose 的 `services.peach`，设备路径按宿主机调整：

```yaml
    devices:
      - /dev/dri/renderD128:/dev/dri/renderD128
    group_add:
      - "${PEACH_RENDER_GID}"
    environment:
      PEACH_TRANSCODE_BACKEND: auto
      PEACH_VAAPI_DEVICE: /dev/dri/renderD128
```

`PEACH_RENDER_GID` 填宿主机渲染节点所属组的数字 GID。运行身份（默认 `1000:1000`）需要对该节点有读写权限；入口切换身份时保留 `group_add` 的补充组。只透传设备、没有组权限，仍会初始化失败。Unraid 在容器设置里添加同样的设备映射、环境变量和额外组，不用开特权模式。

| 环境变量 | 值与用途 |
| --- | --- |
| `PEACH_TRANSCODE_BACKEND` | 默认 `auto`；可设为 `vaapi`、`nvenc` 或 `software`。指定硬件后端仍会先验证能否编码，失败时改用软件。 |
| `PEACH_VAAPI_DEVICE` | 指定容器内渲染节点；留空时按名称依次探测 `/dev/dri/renderD*`，用第一个可用节点。 |

用生成器时，对应参数是 `--render-device /dev/dri/renderD128 --render-gid <数字 GID>`。NAS 上节点权限为 `0600`、额外组也没有读写权限时，可以改用 `--render-device /dev/dri/renderD128 --prepare-render`，生成的配置会写入 `PEACH_VAAPI_PREPARE=1`：

- 入口在准备阶段核对透传进来的节点确实是容器 `/dev` 里独立的 DRM 渲染节点，把它交给运行身份的主组读写，再照常切换到 `PEACH_UID`/`PEACH_GID` 启动。非 root 的补充组保留，组 0 移除。
- 媒体和数据卷不参与权限修改，宿主机节点权限不变。
- 绑定宿主机的 `/dev/dri`、符号链接、非 DRM 设备，以及没能切换到运行身份的启动，一律拒绝。
- `--prepare-render` 必须搭配单节点 `devices` 透传，不能改成 bind mount，也不需要 `privileged`、`SYS_ADMIN` 或宿主机 PID 空间。已有安装也可以用 NAS 管理器提供的设备 ACL；入口不管理宿主机的 ACL 或内核驱动。
- 可以和 `--uid`、`--gid` 同时使用。

转码怎样选硬件：

- Linux 首次重编码时探测实际可用的硬件编码器，整片 MP4 与 HLS 分片共用探测结果。AMD / Intel 用 VAAPI；存在 NVIDIA 设备时探测 NVENC。探测失败的后端在本次服务运行期间不再尝试，重启服务后重新探测。只换封装的播放不需要探测。
- VAAPI 依次尝试：硬件解码加 `scale_vaapi` / `h264_vaapi`，软件解码加 `hwupload` / `h264_vaapi`，`libx264`。解码能力还受 GPU 型号、片源编码与位深限制；硬件编码可用，不代表每个片源都能硬件解码。
- 封面、九宫格与时间轴抽帧也用同一渲染节点做 VAAPI 解码，范围限 H.264、HEVC、VP9、AV1；建不出 VAAPI 设备、编码不在范围内或某帧解码失败时，改用软件解码。「抽帧解码方式」选软件时不探测。
- NVIDIA 透传还需要宿主机驱动和 NVIDIA Container Toolkit；Mesa 不提供 CUDA / NVENC。

CPU 占用高时这样排查：

1. 查日志里的「转码硬件后端」和「转码硬件探测失败」。「整片转码完成」或「HLS 分片完成」后面写 `vaapi` 表示硬件解码和编码，`vaapi-encode` 表示软件解码加硬件编码，`libx264` 表示软件转码。
2. 在同一容器、同一用户下检查设备权限，以及 `vainfo --display drm --device /dev/dri/renderD128` 的结果。`No VA display found` 要结合驱动和设备权限排查，节点存在不能排除权限问题。
3. `ffmpeg -hwaccels` 列出构建支持的硬件加速方式，`ffmpeg -h decoder=h264` 等列出对应解码器支持的硬件设备。VAAPI 解码通过普通解码器的硬件加速接口启用，`ffmpeg -decoders` 里没有名为 `vaapi` 的解码器不代表缺少 VAAPI 解码支持。参数含义见 [FFmpeg 官方文档](https://ffmpeg.org/ffmpeg.html#Advanced-Video-options)。

目标 GPU 的实际解码、GPU 占用与播放效果，需要在部署机器上自己确认。

## 健康检查与容器日志

镜像的 `HEALTHCHECK` 每 30 秒请求一次 `/healthz?ready=1`，超时 5 秒，启动后 60 秒内的失败不计，连续 3 次失败判为不健康。`compose.yaml` 的 `healthcheck` 只写时间参数，检查命令仍用镜像里的；它的值覆盖镜像的设置，`.env` 不填时与镜像相同。容器标准输出的日志由 `logging` 指定，默认 `json-file`，单个文件 10 MB，保留 3 个。Peach 自己的运行日志写在 `/data/logs`，诊断报告读取那里，不受这两项影响。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `PEACH_HEALTHCHECK_INTERVAL` | `30s` | 两次健康检查的间隔 |
| `PEACH_HEALTHCHECK_TIMEOUT` | `5s` | 单次检查的超时 |
| `PEACH_HEALTHCHECK_START_PERIOD` | `60s` | 启动宽限期，期间的失败不计入重试 |
| `PEACH_HEALTHCHECK_RETRIES` | `3` | 连续失败几次判为不健康 |
| `PEACH_LOG_DRIVER` | `json-file` | 日志驱动，只能是 `json-file` 或 `local` |
| `PEACH_LOG_MAX_SIZE` | `10m` | 单个日志文件的上限 |
| `PEACH_LOG_MAX_FILE` | `3` | 保留的日志文件数 |

dockerd 每做一次健康检查，都会重写容器的 `config.v2.json` 并 fsync。单块 SSD、btrfs 系统盘或群晖等写入敏感的宿主机，可以在 `.env` 里拉长检查间隔，并把日志驱动改为压缩存储的 `local`：

```dotenv
PEACH_HEALTHCHECK_INTERVAL=60s
PEACH_LOG_DRIVER=local
PEACH_LOG_MAX_SIZE=5m
PEACH_LOG_MAX_FILE=2
```

- 间隔越长，Peach 停止响应后被标为不健康就越晚。低于 25 版的 Docker Engine 在容器启动后要等满一个间隔才做第一次检查，启用 Watchtower 时它也随之晚一些启动。
- `local` 驱动的日志仍可以用 `docker compose logs` 查看。
- 群晖 Container Manager 默认的 `db` 驱动等其他驱动不接受上面的大小参数，需要在 `compose.override.yaml` 里改写 `logging`。
- 修改后运行 `docker compose up -d` 重建容器才生效。不用 Compose 时，`docker run` 的 `--health-interval` 等参数与 `--log-driver`、`--log-opt` 是同样的设置。

## 导出诊断报告

Docker 部署在网页「Peach 配置 → 系统诊断」点「下载诊断报告」，不需要桌面托盘。已登录的私有网络客户端可以下载；通过反向代理或公网访问时，改用容器内导出。

网页打不开时，在 Compose 文件所在目录执行下面的命令，在正在运行的 `peach` 服务容器里生成脱敏 ZIP。目标文件已存在会拒绝覆盖；再次导出时，同时更换两条命令里的文件名。

```text
docker compose exec peach python -m peach.support_bundle /tmp/peach-support.zip
```

把 ZIP 复制到当前目录：

```text
docker compose cp peach:/tmp/peach-support.zip ./peach-support.zip
```

报告包含版本、运行日志和任务状态，不包含数据库、媒体或配置原文。发送前检查内容；报告里有什么、怎样脱敏，见[故障排查](../guide/TROUBLESHOOTING.md)。

## 更新与范围

每次发布推送对应版本号的标签，并让 `edge` 与 `latest` 指向同一镜像。Compose 默认用 `edge`，`docker pull` 省略标签时用 `latest`。NAS 面板按 `latest` 检查更新时，可以在 `.env` 设 `PEACH_VERSION=latest`。`edge` 和 `latest` 都能用 Watchtower 一键更新；固定版本号时手动更新。

配置页「检查更新」在容器里显示安装方式「Docker 镜像」。容器里的「有新版本」以 Docker Hub 为准：版本号标签已推送、`edge` 指向同一镜像才算；发布页已有新版而镜像还没推送时，提示镜像尚未发布、稍后再检查。检查只读镜像清单的摘要，不下载镜像。

没启用一键更新时，有新版本会列出宿主机上的两步：`docker compose pull` 拉取新镜像，`docker compose up -d` 重建容器。`.env` 把 `PEACH_VERSION` 固定成版本号的，先改成新版本再拉取。

更新镜像并重建容器时保留 `/data`。新容器启动时，已有数据库有待执行的迁移，就先在 `/data/database/` 备份成 `ledger.pre-migrate-<时间>.db`，再执行迁移，完成后才启动服务；手动更新和一键更新都这样。迁移最多等 180 秒，失败或超时时容器退出，`restart: unless-stopped` 会反复重启，而且每次都会再备份一份。这时先用 `docker compose logs peach` 查原因，必要时用 `docker compose stop peach` 停下。

### 一键更新（可选 Watchtower）

容器换不掉自己。`compose.yaml` 的 `watchtower` profile 提供一个可选的 [Watchtower](https://github.com/nicholas-fedor/watchtower) 容器（`nickfedor/watchtower`）：在配置页点「一键更新」后，Peach 请它拉取新镜像并按原配置重建 Peach 容器，`/data` 卷保留。它只管带 `com.centurylinklabs.watchtower.enable=true` 标签的 Peach 容器，只在收到请求时更新，不定时轮询，也不对宿主机发布端口。方案取舍见 [ADR-0140](../adr/0140-docker-one-click-update-via-watchtower.md)。

**Watchtower 挂着宿主机的 Docker socket，能创建、停止任何容器，等于宿主机 root 权限。** 只在信任这台宿主机上的 Compose 配置时启用。Peach 容器本身不挂 socket，只持有 Watchtower 更新接口的令牌。

启用：在 `compose.yaml` 所在目录运行 `docker compose --profile watchtower up -d`，配置页不用填任何内容。之后的 `docker compose` 命令都带上 `--profile watchtower`，或在 `.env` 写 `COMPOSE_PROFILES=watchtower`。`.env` 不要把 `PEACH_VERSION` 固定成版本号：Watchtower 只换同一标签的新镜像，标签是版本号时，配置页改为列出两步命令。

令牌：

- Peach 首次启动时生成令牌，放在 `peach-update` 卷里，之后不再更换。
- Watchtower 等 Peach 健康后才启动，只读挂这个卷，读不到 `/data`。`/data` 改成宿主机目录时，不用改 Watchtower 的配置。
- 不启用 profile 的部署只多一个装着令牌文件的小卷。
- 点「一键更新」提示令牌不一致时，运行 `docker compose restart watchtower` 让它重新读取。

使用：检查更新发现新镜像后，「一键更新」取代两步命令。点击并确认后，Peach 会断开一会儿，新版本启动后页面提示刷新。15 分钟内没看到新版本时，用 `docker compose logs watchtower` 和 `docker compose logs peach` 查原因。已经在宿主机上 `docker compose pull` 过新镜像、还没 `up -d` 时，旧容器的镜像可能已经失去标签，Watchtower 日志显示 `Failed to retrieve image info` 并跳过；这时直接运行 `docker compose up -d`。

回滚：Watchtower 不会在新容器起不来时自动回退。换上新镜像后，它删除被替下的旧镜像，指向同一镜像的其他本地标签也一起删除；Docker Hub 保留每个版本号标签，回滚时重新拉取。回滚到旧版本前，先停下 Peach，用升级时生成的 `ledger.pre-migrate-<时间>.db` 替换 `ledger.db`，再把 `.env` 的 `PEACH_VERSION` 设为旧版本号并 `docker compose up -d`。旧版本不会写入它不认识的数据库结构。

## 在网页中操作 NAS 目录

NAS 部署的文件在服务器上。首次设置、媒体目录设置和整理目标里的「选择文件夹」会打开网页内的服务端目录选择器（桌面部署用系统对话框）。Docker 可以从 `/media` 开始，也可以浏览已配置的媒体挂载目录。这里用容器路径：宿主机 `/srv/videos` 映射为 `/media` 后，在 Peach 里填 `/media`。

目录选择器的范围：

- 只列出子目录，不读取视频，不创建、移动或删除文件。
- 不越过媒体根，不跟随列表里的符号链接。
- 单次最多读取 500 个条目，十秒没返回就终止这次读取。条目多时点「继续读取」，也可以输入完整子目录路径并按回车。
- 旧路径失效或挂载离线时，弹层保留挂载目录入口供重新选择；浏览本地目录不会去探测其他网盘根。
- 新挂载还没进入配置时，直接在媒体目录输入框填容器内路径并保存。

「查看文件位置」和定位文件的操作，在无桌面服务里显示服务端或容器内路径；媒体文件另外显示已配置的媒体根和目录内位置。路径框可以选中复制，到 NAS 文件管理器打开对应的共享文件夹，再按目录内位置查找。容器无法得知宿主机的共享路径，所以不推测 File Station 地址或映射关系。「垃圾文件」、详情、图片浏览与设置里的位置入口都这样显示。文件移动、整理与删除仍取决于容器的实际挂载权限，只读媒体挂载会拒绝写入。

数据目录与媒体目录分开处理。Docker 数据卷的位置由宿主机容器配置决定，网页只给说明，不提供容器内迁移入口，见[迁移数据目录](#迁移数据目录)。

## 安装后检查资料源与封面连接

完成首次设置、保存代理或来源 Cookie 后，打开「管理 → 数据管理 → 来源和凭证」，在「连接检查」里点「全部检查」。检查在后台进行，页面显示已检查的来源数；离开页面不中断，回来仍能看到上一次的结果，任务中心也会留下这一轮记录。

只想重查几个来源，或需要机器可读的结果时，在容器终端执行同一检查。`--source` 可以重复指定：

```bash
python -m peach check-sources
python -m peach check-sources --source dmm --source javdb --json
```

- 检查在 NAS 容器内发起，使用这个实例已有的来源网络设置、Cookie 与冷却记录。更换 NAS 出口或代理后可以再查一次。
- 最多四个来源并发，每个来源限制请求次数、读取量和时间。只读取来源页面，以及 DMM、r18.dev、JavDB、JavBus、MGStage 各自图片主机上一张样图的前 64 KB；其他来源没有固定图片主机，图片一项标「未检查」。不读取影片，不启动浏览器。
- 结果逐项区分可连接、登录或人机验证、HTTP 错误、冷却与网络失败，网页与命令行一致。正在冷却的来源直接报冷却，不再发请求；限流或拒绝访问沿用现有冷却，不自动关闭来源或修改代理。
- 能连接只说明检查地址可达，不代表全部作品资料、封面或登录会话可用。片商官网需要番号，标为未检查，不算连接失败。
- 命令行在有目标没通过时退出码为 1。

各来源需要什么设置、为什么刮不到，见[来源说明](../guide/SOURCES.md)。
