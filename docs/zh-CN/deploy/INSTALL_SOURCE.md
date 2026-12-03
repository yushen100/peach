# 从源码运行

[English](../../deploy/INSTALL_SOURCE.md) · **简体中文**

本文写给想直接用源码在 Windows 或 macOS 上运行 Peach 的部署者，讲依赖、克隆与安装、启动托盘、HTTPS 证书、开机自启、媒体工具和命名隧道。这些内容只适用于源码部署。安装包见 [Windows 安装](INSTALL_WINDOWS.md) 与 [macOS 安装](INSTALL_MACOS.md)，NAS 见 [Docker 部署](DOCKER.md)；设置文件、环境变量和命令行见 [配置参考](CONFIGURATION.md)；参与开发见 [开发上手](../dev/DEVELOPING.md)。

## 准备

需要 Git 和 [uv](https://docs.astral.sh/uv/getting-started/installation/)。Python 下限为 3.14，项目由 `.python-version` 固定运行版本，uv 会自动下载缺少的解释器。源码运行不需要下载 Windows 安装包。

## 克隆与安装依赖

在 PowerShell 7（Windows）或 zsh（macOS）中依次执行：

1. 克隆仓库：`git clone https://github.com/peach-mitao/peach.git peach-app`。
2. 进入项目目录：`cd peach-app`。后续命令都在这个目录执行。
3. 安装依赖：
   - Windows：`uv sync --locked --python 3.14`
   - macOS：`uv sync --locked --python 3.14 --extra macos`

## 启动

- Windows：`& .\.venv\Scripts\peach-tray.exe`
- macOS：`./.venv/bin/peach-tray`

托盘会在浏览器里打开首次设置页，步骤见 [首次设置页](OPERATIONS.md#首次设置页)。也可以在终端运行 `peach init` 按问答完成设置，参数见 [配置参考](CONFIGURATION.md#peach-init)。

源码运行时，Peach 数据目录默认是项目目录旁边的 `peach-data/`，查找规则见 [设置文件在哪](CONFIGURATION.md#设置文件在哪)。

服务器上没有桌面环境时，可以用无桌面服务 `python -m peach.server` 代替托盘：它负责启动网页服务，并在配置重载或迁移数据目录时重新拉起服务。直接运行 `peach serve` 也能提供页面，但没有看守进程，不能在设置页迁移数据目录。

## 访问地址与 HTTPS

源码部署的托盘同时运行一个 HTTP 服务和一个 HTTPS 服务。HTTP 服务只负责把浏览器引到 HTTPS 地址，浏览器打开 `https://<mdns_name>.local` 即可，其中 `<mdns_name>` 是设置文件 `[server].mdns_name` 的值。

- **Windows**：托盘直接监听 80 和 443 端口。
- **macOS**：1024 以下的端口只有管理员能监听，托盘的 HTTP 服务在 8900、HTTPS 服务在 8443。要不带端口打开 `peach.local`，运行 `sudo sh scripts/setup_macos_port80.sh install`，让系统的 pf 把 80 转到 8900、443 转到 8443；`sh scripts/setup_macos_port80.sh check` 只检查不修改，`uninstall` 移除转发。pf 只转发 IPv4，所以 macOS 源码部署的两条服务只监听 IPv4。

源码部署用本机自签的 CA 签发 HTTPS 证书（`.local` 名字无法使用公开 CA），首次设置时生成在 `<Peach 数据目录>/secrets/tls/`。每台运行 Peach 的电脑有自己独立的 CA。手机和其他电脑要先安装并信任这台电脑的 CA 证书，步骤见 [让其他设备信任 HTTPS 证书](NETWORK_ACCESS.md#让其他设备信任-https-证书)。

Windows 上 TLS 私钥关闭了权限继承，只允许实际运行服务的账户、SYSTEM 和 Administrators 读取。

局域网 IPv4 地址默认自动选择，可以用环境变量 `PEACH_LAN_ADDRESS` 指定，见 [环境变量](CONFIGURATION.md#环境变量)。

## 开机自启

在配置页「应用与维护 → 开机自启」里开关，可以同时选择「只启动托盘，不打开网页」和「在桌面创建快捷方式」。

macOS 的开机自启是一个 LaunchAgent，也可以在终端管理：`python scripts/install_macos_agent.py install`、`status`、`uninstall`。开启后菜单栏异常退出会由 launchd 自动拉起，规则见 [异常退出后的自动恢复](INSTALL_MACOS.md#异常退出后的自动恢复)；源码的 `.app` 外壳双击时同样交给 launchd 启动，开机自启开着时也有这层恢复。

## 媒体工具

浏览器能直接播放的格式（例如常见的 MP4）不需要额外软件。转码、抽帧和修复损坏 MP4 需要 FFmpeg、ffprobe 和 untrunc：

- **Windows x64**：在配置页「应用与维护 → 运行信息」对应一行点「安装」。Peach 从最新发布下载同一份 `tools-ffmpeg.zip` 或 `tools-untrunc.zip`，经「Peach 代理」出网，校验整包和包内每个文件后解压到数据目录的 `tools/ffmpeg`、`tools/untrunc`，装好后那一行显示版本。下载中断或校验不符时已有文件不变，再点一次重新下载；已装且校验相符时不重复下载。
- **macOS 与 Linux**：没有发布的工具包，按页面上的官方下载入口自行安装，或把工具加入 PATH。

首次设置缺少 OpenSSL 时也会给出下载入口。Peach 按什么顺序找这些工具，见 [工具查找顺序](CONFIGURATION.md#工具查找顺序)。

垃圾文件检查在 Linux 上用独立 Python 3.14 环境中的 RapidOCR 识别画面文字。源码部署首次使用时由 uv 按独立清单准备这个环境，再下载约 30 MiB 的固定模型，按 SHA-256 校验后保存在工具目录。

## Cloudflare 公网入口

源码运行需要自己安装官方 cloudflared，查找顺序见 [工具查找顺序](CONFIGURATION.md#工具查找顺序)。临时链接的用法见 [Cloudflare 公网入口](NETWORK_ACCESS.md#cloudflare-公网入口)。源码部署时，Cloudflare 连的是本机实际的 HTTPS 服务，并带上项目 CA 和 mDNS 名字做校验。

### 命名隧道

命名隧道的地址在重启后保持不变。下列步骤适用于源码部署。Docker 的容器内服务地址见 [Docker 部署](DOCKER.md#cloudflare-公网入口)。桌面安装包提供临时链接。

1. 在 Cloudflare Zero Trust 的 Networks → Tunnels 里新建一条 Cloudflared 隧道，复制它的隧道令牌（Token）。
2. 给这条隧道加一个 Public hostname，主机名用自己的域名。Service 填本机的 HTTPS 地址：`https://<局域网 IP>:443`（macOS 按实际 TLS 端口）。在 Additional settings 里把 Origin Server Name 填成 `<mdns_name>.local`，并把项目 CA 填进 CA Pool，否则本机自签证书过不了校验。
3. 在配置页「网络与访问 → Cloudflare 公网入口」里切到「命名隧道」，填公开主机名和隧道令牌，点「保存配置」。令牌只写进设置文件的 `[tunnel] token`，页面不再显示，数据库、日志和 `/healthz` 里也没有它。换令牌时填新的；留空表示沿用已保存的那一份。
4. 建议在 Cloudflare Access 里给这个主机名配一条身份策略。这一层完全在 Cloudflare 后台配置，Peach 不读取也不管理。Peach 自己的访问密码仍然是启动隧道的前提，两道检查同时存在。

## 更新

在项目目录拉取新代码后重新运行 `uv sync`（参数同安装时），再重启托盘。启动时 Peach 会自动迁移数据库，迁移前先备份，见 [升级后会自动做什么](OPERATIONS.md#升级后会自动做什么)。

## 卸载

源码部署不能自动卸载：

1. 在配置页关闭开机自启，退出托盘。macOS 上如果装过端口转发，运行 `sudo sh scripts/setup_macos_port80.sh uninstall`。
2. 按配置页「应用与维护 → 卸载 Peach」列出的路径，手动删除数据目录。
3. 删除项目目录。Peach 不会自动删除 Git 工作区。
