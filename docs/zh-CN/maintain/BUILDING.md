# 构建安装包

[English](../../maintain/BUILDING.md) · **简体中文**

这份文档写给维护者，讲 Windows 与 macOS 安装包怎么构建：需要哪些工具、用什么命令、随包带哪些工具与许可、怎样冒烟检查、产物放在哪里。发版的整体流程（演练、打标签、签名、镜像）见 [发版](RELEASING.md)；Docker 镜像的构建与发布也在那里。本机长期运行的托盘怎么构建和替换见 [本机运行实例](LOCAL_RUNTIME.md)。

正式制品只由 Release 工作流在干净的 GitHub runner 上构建。本机构建用于调试构建脚本和复现问题，产物不作为发行包分发。

## 产物一览

| 平台 | 产物 | 来源 |
| --- | --- | --- |
| Windows | `Peach-<版本>-windows-x64.zip`（完整免安装包） | `scripts/package_windows_release.py` |
| Windows | `Peach-<版本>-windows-x64-update.zip`（应用更新包，不带可选工具与模型） | 同上 |
| Windows | `Peach-<版本>-windows-x64-tools-<工具>.zip`（ffmpeg、untrunc、cloudflared、face-models） | 同上 |
| Windows | `Peach-<版本>-windows-x64-setup.exe`（完整安装包） | `scripts/build_windows.ps1 -Installer` |
| Windows | `Peach-<版本>-windows-x64-lite-setup.exe`（轻量安装包，工具与模型按需下载） | `package_windows_release.py --lite-installer` |
| Windows | 增量更新包 | `scripts/windows_update_delta.py` |
| Windows | `ffmpeg-corresponding-source.zip`、`untrunc-corresponding-source.zip` | 媒体工具构建 |
| macOS | `Peach-<版本>-macos-<架构>.dmg`（`arm64`、`x86_64` 各一份） | `scripts/build_macos_standalone.py` |
| macOS | `ffmpeg-macos-<架构>-corresponding-source.zip`、`untrunc-macos-<架构>-corresponding-source.zip` | 媒体工具构建 |

对应源码归档必须与安装包同版本发布：归档包含完整上游源码、固定哈希、许可证、构建脚本、配置和环境记录。

## Windows

### 工具链

- 项目 venv 带构建依赖：`uv sync --locked --extra build`（Release 工作流用 `--all-extras`，安装目录回归与 PyInstaller 共用这份 venv）。
- Node 24 及以上：构建脚本会在 `frontend/` 里 `npm ci` 并重新构建前端包，因为运行时没有 Node，打包读的是工作区里的 `web/dist`，过期的包会被不声不响地带进安装包。
- 品牌资源 `resources/peach.ico` 必须已存在；缺失时先运行 `scripts/generate_brand_assets.py`。
- 编安装包需要 Inno Setup 6。找 `ISCC` 的顺序：环境变量 `PEACH_ISCC`、PATH、`Program Files (x86)\Inno Setup 6`、`%LOCALAPPDATA%\Programs\Inno Setup 6`。
- 独立包需要已验证的 FFmpeg 与 untrunc：在 Linux 上用 `scripts/build_ffmpeg_windows.sh`、`scripts/build_untrunc_windows.sh` 交叉编译（Release 工作流的 `ffmpeg` 作业通过 `scripts/media_build_cache.py windows` 构建或复用缓存）。
- 独立包需要官方 `cloudflared-windows-amd64.exe`：运行 `scripts/fetch_cloudflared.ps1`，或给 `-CloudflaredPath` 一个哈希相同的文件；版本与 SHA-256 固定在 `scripts/cloudflared-windows.json`。源码运行不携带这个二进制。

### 构建命令

```text
& .\scripts\build_windows.ps1 -Installer -CloudflaredPath <cloudflared.exe> -FFmpegPath <FFmpeg 构建目录> -UntruncPath <untrunc 构建目录>
```

| 参数 | 作用 |
| --- | --- |
| 不带参数 | 构建单文件托盘 `dist/Peach/Peach.exe`，只供维护者本机使用（见 [本机运行实例](LOCAL_RUNTIME.md)） |
| `-Standalone` | 用 PyInstaller onedir 构建完整的独立程序目录 |
| `-Installer` | 隐含 `-Standalone`，再在同一程序目录上编译 `scripts/installer/peach.iss`，产物在输出目录的上一层 |
| `-OutputDirectory` | 输出目录，默认 `dist/Peach` |
| `-FFmpegPath`、`-UntruncPath` | 媒体工具构建目录；未给时依次读 `PEACH_FFMPEG_BUILD`、`PEACH_UNTRUNC_BUILD`，再用 `build/ffmpeg-windows/ffmpeg`、`build/untrunc-windows/untrunc` |
| `-CloudflaredPath` | cloudflared 文件；未给时依次读 `PEACH_CLOUDFLARED_BUILD`、`vendor/cloudflared/cloudflared.exe` |
| `-RequireReporting` | 两项 Sentry DSN 缺失或不合法时构建失败（见 [发版](RELEASING.md#sentry-的发布侧配置)） |

构建脚本依次：校验公开资料包 → 重建前端包 → 写构建身份 `build/windows/build-info.json`（`{commit, version, built_at}`）与遥测配置 `sentry.json` → 独立包另外校验 FFmpeg、untrunc，下载并校验人脸模型，核对 cloudflared 哈希 → 构建 WebView 运行时与 amane 运行时 → PyInstaller → 独立包放入许可证、`开始使用.md`、cloudflared 与清单、`tools/` 下的媒体工具与人脸模型 → 删除工作目录 `build/windows/app`。

`开始使用.md` 复制自 `docs/deploy/INSTALL_WINDOWS.md`；移动或改名那份文档时要同步修改 `build_windows.ps1`。

发行包拆分：

```text
.venv\Scripts\python.exe scripts\package_windows_release.py --source dist/Peach --output release --version <版本> --lite-installer
.venv\Scripts\python.exe scripts\windows_update_delta.py --output release --version <版本>
```

增量包从上一份公开应用更新包生成，按文件复用并逐文件核对重建内容；生成或重组校验失败时只给警告，本版只提供完整更新包。

### 安装包约定

约定与 `AppId` 在 `src/peach/desktop_installer.py`：

- 默认安装到当前用户的 `%LOCALAPPDATA%\Programs\Peach`，可选择独立、可写且不与数据目录重叠的程序目录。
- 覆盖安装前，由随包临时运行时执行 `--installer-prepare`：通知采集任务保存进度并暂停，停止托盘，覆盖程序，迁移实际数据目录中的数据库，最后释放安装保护。安装期间的新采集请求进入等待；安装完成或取消后，仍在运行的 Peach 续跑，已退出的在下次启动时恢复。
- 卸载走 `--installer-uninstall`，撤销启动项与桌面图标，保留数据。
- `scripts/manage_tray_startup.ps1` 只用于发布包排障；正常的开机自启与桌面快捷方式由配置页写入（`src/peach/desktop_startup.py`）。

### 打包后的运行约束

- 构建身份随包分发。`peach.buildinfo` 只在冻结运行时读包根的 `build-info.json`；文件缺失或格式不对时托盘照常启动，只是构建身份为「未取得」。构建机没有 git 或源码不是检出时 `commit` 为 `null`，构建照常。
- PyInstaller 的资源直接在 `sys._MEIPASS` 下，没有源码树的 `src/` 这一层；打包后的 `migrate`、Web 与品牌资源都要从这里解析，不能按源码树的固定层级取路径。

## macOS

### 工具链

在 macOS 的项目目录安装构建依赖：

```sh
MACOSX_DEPLOYMENT_TARGET=11.0 uv sync --locked --extra build --extra macos
```

在构建目录安装固定的媒体编译工具链，再构建媒体工具、取得 cloudflared 与 Sparkle。下面以 Apple Silicon 为例，Intel 把 `arm64` 换成 `x86_64`：

```sh
./.venv/bin/python -X utf8 scripts/setup_macos_media_tools.py --root "$PWD/build/macos-media-toolchain"
export PATH="$PWD/build/macos-media-toolchain/env/bin:$PATH"
./.venv/bin/python -X utf8 scripts/build_macos_media.py --tool ffmpeg --arch arm64 --output build/media-macos/arm64/ffmpeg
./.venv/bin/python -X utf8 scripts/build_macos_media.py --tool untrunc --arch arm64 --output build/media-macos/arm64/untrunc
./.venv/bin/python -X utf8 scripts/fetch_cloudflared_macos.py --arch arm64 --destination build/media-macos/arm64/cloudflared
./.venv/bin/python -X utf8 scripts/fetch_sparkle_macos.py --destination build/media-macos/arm64/sparkle
```

编译工具只装在构建目录，应用运行不需要它们。Release 工作流通过 `scripts/media_build_cache.py macos` 构建或复用媒体工具。

### 构建命令

```sh
./.venv/bin/python -X utf8 scripts/build_macos_standalone.py
```

| 参数 | 作用 |
| --- | --- |
| `--target-arch arm64\|x86_64` | 目标架构，默认当前解释器的架构；解释器架构不匹配会停止 |
| `--destination` | 输出目录，默认 `dist/macos.noindex/<架构>/`（`.noindex` 让构建副本避开 Spotlight 索引） |
| `--no-dmg` | 只生成独立应用 |
| `--require-reporting` | 缺 Sentry DSN 时失败 |

架构约束：

- `arm64` 与 `x86_64` 分别用对应架构的 Python 与依赖构建，两个包不混合原生扩展，也不合并成 universal2。
- Intel 构建可在 Intel Mac 或 Rosetta 下的 x86_64 Python 环境完成；Rosetta 验收不能代替 Intel 真机和较旧 macOS 的验收。Release 工作流在 Intel 上从源码编译 `cryptography` 并静态链接 OpenSSL，避免 PyInstaller 合并两份同名 OpenSSL 动态库。

系统版本下限：构建脚本读取随包 Mach-O 的系统版本下限，填入 `LSMinimumSystemVersion` 并重新签名，产物报告里记作 `minimum_macos`。构建解释器也必须支持目标系统，Homebrew Python 可能要求构建机的系统版本。`watchdog` 等本机编译的扩展命中旧缓存时，带部署目标和对应的 `ARCHFLAGS` 重编：

```sh
uv sync --locked --extra build --extra macos --no-cache --reinstall-package watchdog --no-binary-package watchdog
```

然后再核对产物报告的 `minimum_macos`。

### 签名与安装镜像

- 工具先独立签名，再用 ad-hoc 签名签整个应用。没有 Developer ID 签名和公证，不作为已签名发行包发布。
- DMG 只分发应用，不安装系统服务；需要集中部署系统组件时再评估 PKG。
- 安装镜像使用 APFS，保留已签名资源的 Unicode 文件名及应用扩展属性。浅桃色背景固定左侧 Peach、右侧 Applications 的拖放布局，隐藏工具栏与边栏，背景同时提供标准与 Retina 分辨率。许可证在应用的 `Contents/Resources/LICENSE`，安装窗口只显示两个入口。

### 源码开发外壳

`scripts/build_macos_app.py` 生成菜单栏的 `.app` 外壳，默认输出到 `dist/macos-source.noindex/`，依赖本机 venv 与 LaunchAgent，不是独立应用，不要安装它。

## 随包工具与许可

| 工具 | Windows 位置 | macOS 位置 | 固定与校验 |
| --- | --- | --- | --- |
| FFmpeg、ffprobe | `tools/ffmpeg` | `Contents/Resources/tools/ffmpeg/bin` | 源码锁 `scripts/ffmpeg-sources.json`；`media_tool_bundle.py --validate-only` 校验 |
| untrunc | `tools/untrunc` | `Contents/Resources/tools/untrunc` | 同上 |
| 人脸检出与比对模型 | `tools/face-models` | `Contents/Resources/tools/face-models` | `scripts/fetch_face_models.py` 按固定提交下载模型与许可证，逐个校验 SHA-256，缓存在 `build/face-models` |
| cloudflared | 与 `Peach.exe` 同目录 | `Contents/MacOS` | `scripts/cloudflared-windows.json`、`scripts/cloudflared-macos.json` |
| amane 运行时 | `_internal\tools\amane-runtime` | `Contents/Frameworks/tools/amane-runtime` | 桥的 `uv.lock` |
| WebView 运行时 | `_internal\tools\peach-webview` | — | `scripts/build_windows_webview.ps1` |
| Sparkle | — | `Contents/Frameworks/Sparkle.framework` | `scripts/sparkle-macos.json` |

规则：

- 构建拒绝缺失、哈希不符、架构不符或依赖开发机动态库的工具。macOS 的工具不依赖 Homebrew：FFmpeg、x264、dav1d 和修复用 FFmpeg 库静态链接，动态依赖只允许 macOS 系统库。
- AV1 抽帧依赖软件解码器：Windows 的 `build_ffmpeg_windows.sh` 静态编入固定版 dav1d。
- cloudflared 的归档 SHA-256 取 GitHub Release 资产 API 的 `digest`，来源登记在对应的 JSON 文件里；发布正文里的旧校验值不作为锁。
- 媒体工具源码可以通过 `PEACH_SOURCE_CACHE_BASE` 指定 HTTPS 缓存入口，按 `<SHA-256>/<归档名>` 定位文件；Release 工作流使用发布桶的 `_sources/` 前缀。维护者填充缓存前须核对锁文件里的原始 SHA-256，缓存计入桶容量预算。缓存下载失败时尝试锁定的上游地址；任一来源哈希不符立即拒绝，不能放宽清单。
- 媒体工具的构建缓存身份绑定固定源码、构建脚本、工具链、平台与架构；缓存未取得或校验不符时重新构建。缓存不代替独立的制品验收。
- amane 运行时由 `scripts/build_amane_runtime.py` 按桥的 `uv.lock` 在独立环境里构建，复用主锁固定的 PyInstaller 生成运行目录。构建执行 `--self-check`，离线载入运行时与全部 Peach 开放站点类；站点能否连通仍需实际网络。目录里的 `manifest.json` 记录版本、完整 revision 和可执行文件相对路径。GPL-3.0 许可证、来源说明、amane 完整对应源码和 certifi 的固定源码随运行目录分发。amane 运行时属于应用必需资源，不随可选工具拆分。
- 第三方组件的许可汇总见 [THIRD_PARTY_NOTICES.zh-CN.md](../../../THIRD_PARTY_NOTICES.zh-CN.md)。

## 冒烟检查

| 脚本 | 检查什么 |
| --- | --- |
| `scripts/smoke_desktop.py <Peach.exe>` | 在源码树外完成首次设置、以 `0.0.0.0` 重启、从本机局域网地址读 `/healthz`、确认 mDNS 已装配、用访问密码登录；包含合成 AV1 片段在 CPU 上的解码与抽帧 |
| `scripts/smoke_split_update.py` | 由应用更新包与工具包重建程序目录并与完整包核对；`--prepare-with-app` 由实际应用准备工具，`--defer-face-models` 核对新装的轻量包把模型留到首次使用，`--online` 用空缓存从公开下载入口验收 |
| `scripts/smoke_update_tasks.py` | 默认只预演；`--apply` 用临时数据库验证安装接受正在运行的采集任务、暂停并保留任务标识、覆盖后自动续跑、配置保留。安装包实装只在干净的 Actions runner 上执行 |
| `scripts/smoke_macos_media.py` | 在系统 PATH 下用合成 H.264/AAC 与 AV1 样片验证工具查找、探测、抽帧、转码、缺 `moov` 修复和完整解码；修复验收只覆盖同编码参照样片，不代表任意损坏媒体都能恢复 |
| `scripts/smoke_macos.py <Peach.app>` | 把应用移到源码树外，在移除开发工具的 PATH 下验证首次设置、迁移、单机数据库、登录、前端资源与配置保存 |
| `scripts/smoke_wheel.py` | 在仓库外用安装了 wheel 的解释器运行；wheel 把 `web`、`migrations`、`resources` 装进 `peach/_resources` |

冒烟检查一律使用临时数据目录，不接触真实数据库。CI 里的验收作业只下载制品，不检出完整源码。
