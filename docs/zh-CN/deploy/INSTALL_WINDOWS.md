# Windows 安装与首次使用

[English](../../deploy/INSTALL_WINDOWS.md) · **简体中文**

本文写给在 Windows 电脑上使用 Peach 安装包或免安装包的人，按顺序讲下载与校验、安装、首次设置、从其他设备打开、更新、卸载和反馈问题。安装包会把本文复制到程序目录，文件名是「开始使用.md」，所以文中链接都是完整网址。macOS 见 [macOS 安装](https://github.com/peach-mitao/peach/blob/master/docs/deploy/INSTALL_MACOS.md)，NAS 与 Docker 见 [Docker 部署](https://github.com/peach-mitao/peach/blob/master/docs/deploy/DOCKER.md)，从源码运行见 [从源码运行](https://github.com/peach-mitao/peach/blob/master/docs/deploy/INSTALL_SOURCE.md)。

## 选哪种包

三种包都不用另装 Python、Git、Node 或 OpenSSL。

| 文件 | 用途 |
| --- | --- |
| `Peach-<版本>-windows-x64-setup.exe` | 完整安装包，包含全部工具，可离线安装 |
| `Peach-<版本>-windows-x64-lite-setup.exe` | 轻量安装包，校验并复用已有工具，缺失或版本不符时自动下载 |
| `Peach-<版本>-windows-x64.zip` | 完整免安装包，解压后运行 `Peach.exe` |

轻量安装包先在临时目录备齐并校验工具，再停止旧程序并安装；下载失败可以重试，现有安装保留。安装包旁边已有对应的 `tools-*.zip` 时，校验后直接使用。

## 开始使用

1. 从 [GitHub Releases](https://github.com/peach-mitao/peach/releases) 下载其中一种，以及 `SHA256SUMS.txt`。
2. 核对哈希：在 PowerShell 里运行 `Get-FileHash .\<下载的文件名>`，结果应与 `SHA256SUMS.txt` 里对应的那一行相同（不区分大小写）。
3. 安装包：双击，选择安装目录，按提示完成安装，最后一步勾选「运行 Peach」。免安装包：右键压缩包，选「全部解压」，保留整个 `Peach` 文件夹，不要只拿出 `Peach.exe`，然后双击 `Peach.exe`。
4. 浏览器会打开首次设置页。
5. 添加媒体目录（可以用「选择文件夹」挑选），选择谁可以访问、要不要设访问密码、是否立即扫描，然后提交。
6. 设置完成后自动进入馆藏，顶部工具栏的指南针按钮旁会提示打开新手教程，照着做或直接结束都可以。

Windows 包没有代码签名，系统可能提示「未识别的应用」。先确认文件来自本项目的 Release 页面、哈希与 `SHA256SUMS.txt` 一致，再决定是否运行。

托盘菜单的「打开 Peach」在系统默认浏览器中打开馆藏；还没完成首次设置时打开设置页。

## 安装目录与数据目录

安装包默认装在 `%LOCALAPPDATA%\Programs\Peach`，可以换目录，不需要管理员权限。两种安装包都在开始菜单和系统设置里登记卸载项。免安装包解压到哪里就在哪里运行。

安装目录的要求：

- 安装目录和它的上级目录都要对当前用户可写，否则无法自动更新。
- 可以选空文件夹或已有的 Peach 安装目录；不能与数据目录重叠，也不能经过目录链接。
- 升级默认沿用已有安装目录。要换位置，先卸载并保留数据，再安装到新目录。

三种包的数据默认都在 `%LOCALAPPDATA%\Peach\peach-data`，和程序文件夹分开；换用另一种包时，设置和数据库照常沿用。首次设置时可以把「数据目录」改到别的盘，也可以用环境变量 `PEACH_DATA_ROOT` 指定。已经在用的数据目录，在配置页「应用与维护 → 存储空间」点「更改位置」整体迁移，Peach 会退出、迁完后自动重新打开；规则和注意事项见 [存储空间与迁移数据目录](https://github.com/peach-mitao/peach/blob/master/docs/deploy/OPERATIONS.md#存储空间与迁移数据目录)。

## 设置完成之后

### 修改配置

从管理菜单或设置弹窗打开「Peach 配置」，或在托盘菜单点「配置 Peach」。在这里可以增减媒体目录、修改端口、设置访问密码，并请求重新扫描。

- 保存配置会重启本机服务，正在播放的视频会中断。
- 每次保存前，上一份配置备份为数据目录里的 `config.previous.toml`。
- 修改端口时页面会检查冲突。端口被占用时，先退出占用它的程序再试。

### 配置采集来源

1. 扫描完成后，打开「管理 → 数据管理」，在「扫描与采集」卡片上点「来源和凭证」。
2. 每个来源可以选连接方式：「Peach 代理」或「直接连接」。高清来源通常需要代理；「Peach 代理」使用配置页「网络与访问 → Peach 代理」里的设置（跟随系统、直连或自定义地址；跟随系统时不支持 PAC）。
3. 点「检查连接」。DMM、r18.dev、JavDB、JavBus、MGStage 会分别检查页面和图片服务器，图片检查显示实际像素尺寸；没有固定图片主机的来源，图片一项显示「未检查」。
4. 在「高清封面」里填一个馆藏里已有的番号，点「抓取封面」。只有新图能完整解码、而且像素比现有封面大时才替换；失败时保留已有的图。同一个番号 24 小时内抓成功过，直接用本机已有的文件。
5. 需要 Cookie 的来源（例如 FC2）选「粘贴 Cookie」或「导入文件」，文件支持 Netscape 格式的 `.txt`。Cookie 只保存在这台电脑上，不同电脑之间不共享。

「已保存」只表示 Cookie 存下来了，不代表登录仍然有效。撤销后，这个来源需要登录的采集要重新提供 Cookie。浏览器里的 Cookie 不能直接导入，只能粘贴或导入文件。各来源的要求见 [来源说明](https://github.com/peach-mitao/peach/blob/master/docs/guide/SOURCES.md)。

## 从其他设备打开

首次设置里选「只有这台电脑」时，只能在本机打开 `http://127.0.0.1:<端口>`；选「同一局域网的设备」时，同一网络里的手机、平板或电脑打开 `http://<设置的名字>.local:<端口>`。Windows 包在局域网里用 HTTP，传输不加密，局域网里有其他人时请设置访问密码。Windows 第一次询问防火墙权限时，只勾选「专用网络」。

其他设备打不开时，先确认两台设备连的是同一个网络、路由器没开「客户端隔离」（AP 隔离），更多排查见 [故障排查](https://github.com/peach-mitao/peach/blob/master/docs/guide/TROUBLESHOOTING.md#其他设备打不开)。要从外网临时访问，见 [Cloudflare 公网入口](https://github.com/peach-mitao/peach/blob/master/docs/deploy/NETWORK_ACCESS.md#cloudflare-公网入口)；访问地址的其他说明见 [网络访问](https://github.com/peach-mitao/peach/blob/master/docs/deploy/NETWORK_ACCESS.md)，访问密码与口令的规则见 [安全说明](https://github.com/peach-mitao/peach/blob/master/SECURITY.md)。

## 更新

在配置页「应用与维护 → 更新与修复」里操作：

1. 点「检查更新」。有新版本时出现「下载并安装」。
2. 点「下载并安装」，等待下载、校验、解压和准备安装完成。
3. 点「重启安装」。

也可以打开「自动检查新版本」和「自动下载更新」，下载完成后仍要在这里确认重启。

也可以手动更新，数据目录不用动，新版启动后沿用已有配置：

- 安装包：直接运行新版安装包。它会先让正在运行的 Peach 退出，装完后在需要时更新本地数据库；更新前的数据库备份在数据目录的 `database` 文件夹里，文件名以 `ledger.pre-migrate-` 开头。
- 免安装包：先从托盘退出 Peach，再把新版完整解压到一个新文件夹。不要只替换 `Peach.exe`，旁边的 `_internal` 文件夹也是程序的一部分。

已有馆藏却出现首次设置页时，点「使用已有数据」，填入保存馆藏的 `peach-data` 目录。连接成功后 Peach 记住这个位置，沿用原来的配置、数据库和访问密码。还没进入馆藏的部署，可以先运行新版安装包，再接回已有目录。

## 卸载

在配置页「应用与维护 → 卸载 Peach」里操作。卸载会先退出 Peach，再移除程序文件夹、开机自启和桌面图标；用安装包装的，开始菜单项和系统设置里的卸载项也一并移除。

- 默认保留数据：设置、本地数据库、观看记录和缓存都留着，以后重新安装可以接着用。
- 勾选「完全卸载」会同时删除设置、本地数据库、观看记录、凭据和缓存。
- 原始媒体文件在任何情况下都不会被删除。自己手工复制的 `config.toml.bak` 和其他 Peach 不认识的文件也会保留。
- 数据目录放在别处、用了目录链接，或者和媒体目录有重叠时，「完全卸载」不可用，需要对照页面上列出的目录手动清理。
- 文件被占用导致删除失败时，弹窗会给出日志位置：临时目录里的 `peach-uninstall.log`，里面写着失败的路径和原因。

用安装包装的，也可以在系统设置「应用 → 已安装的应用」里卸载 Peach。这条路只移除程序、开始菜单项、开机自启和桌面图标，数据全部保留；要连数据一起删，用配置页里的「完全卸载」。

## 反馈问题

点击网页里的「反馈」后，支持标签页捕获的浏览器会请求共享当前标签页，其余浏览器生成当前页面的截图。

启动失败时保留完整弹窗，并找到弹窗给出的 `peach-support-*.zip`。能够运行时，从托盘「导出诊断报告」或配置页「系统诊断」的「下载诊断报告」取得报告；还没完成配置也可以导出。发送前打开报告，确认其中没有需要保留的私人信息。

请写上版本、操作系统、操作步骤、预期结果和实际结果。与采集有关的问题，再加上来源、连接方式、番号、页面状态和图片像素。版本、数据目录和日志目录都在配置页「运行信息」里。

发送之前：

- 检查日志，去掉个人路径和来源网址。
- 不要发送 `secrets` 目录、数据库、Cookie 或带签名的图片网址。

诊断报告包含什么、怎么脱敏，见 [诊断与数据分享](https://github.com/peach-mitao/peach/blob/master/docs/guide/DIAGNOSTICS.md#诊断报告里有什么)。

## 安装包里的工具与许可证

- **FFmpeg 与 ffprobe**：完整安装包和完整免安装包都带，位于程序目录的 `tools\ffmpeg\bin`；轻量安装包在安装时备齐。转码、媒体信息探测与缩略图不用另行配置。这组工具以独立进程调用，按 GPL-3.0-or-later 分发；工具目录包含许可证、构建配置、来源清单和 SHA-256。对应源码 `ffmpeg-corresponding-source.zip` 与应用放在同一个 Release，包含 FFmpeg、x264、dav1d、nv-codec-headers、AMF 头文件与 libvpl 的固定源码和构建脚本。
- **untrunc**：修复缺索引的 MP4，位于 `tools\untrunc\untrunc.exe`，需要一部同编码参数的完整影片作参照。它与兼容的 FFmpeg 库单独构建，按 GPL-2.0-or-later 分发；对应源码为同一 Release 中的 `untrunc-corresponding-source.zip`。
- **人脸模型**：头像取景与比对用，位于 `tools\face-models`，附两个模型的许可证（YuNet 为 MIT，SFace 为 Apache-2.0），离线可用。模型被删除、被安全软件隔离或校验不符时，Peach 改为联网下载到数据目录；下载失败时在「任务中心」的「需要处理」里提示，可以立即重试。
- **刮削运行环境（amane）**：所有 Windows 包和应用更新包都带，不用另装 Python、uv 或 Git。运行目录附 GPL-3.0 许可证、来源说明、amane 完整对应源码和 certifi 的固定源码。
- **cloudflared**：Cloudflare 公网入口使用的 `cloudflared.exe`，打包时经过 SHA-256 校验，不用另装。

`*-update.zip` 由 Peach 更新器校验和安装，不提供手动导入入口；首次安装请用任一安装包或完整免安装包。`tools-*.zip` 由更新器或轻量安装包按需处理。要改用自己安装的 FFmpeg 或 untrunc，见 [工具查找顺序](https://github.com/peach-mitao/peach/blob/master/docs/deploy/CONFIGURATION.md#工具查找顺序)。第三方组件的完整清单见 [第三方声明](https://github.com/peach-mitao/peach/blob/master/THIRD_PARTY_NOTICES.zh-CN.md)。
