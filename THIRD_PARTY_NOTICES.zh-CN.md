# 第三方声明

[English](THIRD_PARTY_NOTICES.md) · **简体中文**

Peach 按 GNU Affero 通用公共许可证 3.0 或更新版本发布（[LICENSE](LICENSE)）。下面列出的组件、模型与素材仍按各自的许可使用；本文件只做登记，不改变这些条款。商标与第三方标识见 [docs/zh-CN/TRADEMARKS.md](docs/zh-CN/TRADEMARKS.md)。英文版见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

本文件只写名称、许可与用途。精确版本固定在清单与锁文件里：[pyproject.toml](pyproject.toml) 与 [uv.lock](uv.lock)、[frontend/package.json](frontend/package.json) 及其锁文件、根目录的 [package.json](package.json) 及其锁文件、[tools/amane-bridge/pyproject.toml](tools/amane-bridge/pyproject.toml)、[resources/ocr/environment/pyproject.toml](resources/ocr/environment/pyproject.toml)，以及 [scripts/](scripts/) 下的工具清单（`ffmpeg-sources.json`、`untrunc-sources.json`、`cloudflared-windows.json`、`sparkle-macos.json`）。原样复制进本仓库的源码，由各自 `ORIGIN.md` 里的提交或哈希标识。许可全文所在位置见[最后一节](#许可全文)。

## Python 运行依赖

`pyproject.toml` 中 `[project.dependencies]` 的直接依赖。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| APScheduler | MIT | 定时后台任务 | [agronholm/apscheduler](https://github.com/agronholm/apscheduler) |
| beautifulsoup4 | MIT | 解析资料来源与书签的 HTML | [Beautiful Soup](https://www.crummy.com/software/BeautifulSoup/) |
| bencode2 | MIT | 解码种子文件以计算 info hash | [trim21/bencode-py](https://github.com/trim21/bencode-py) |
| browserexport | MIT | 读取浏览器历史数据库 | [purarue/browserexport](https://github.com/purarue/browserexport) |
| cryptography | Apache-2.0 OR BSD-3-Clause | 校验发布签名、解析证书 | [pyca/cryptography](https://github.com/pyca/cryptography) |
| curl_cffi | MIT | 带浏览器 TLS 指纹的 HTTP 传输 | [lexiforest/curl_cffi](https://github.com/lexiforest/curl_cffi) |
| ebmlite | MIT | 读取 MKV 关键帧索引 | [MideTechnology/ebmlite](https://github.com/MideTechnology/ebmlite) |
| fastapi | MIT | Web 应用框架 | [fastapi/fastapi](https://github.com/fastapi/fastapi) |
| filelock | MIT | 跨进程文件锁 | [tox-dev/filelock](https://github.com/tox-dev/filelock) |
| grpcio | Apache-2.0 | CloudDrive2 的 gRPC 客户端 | [grpc/grpc](https://github.com/grpc/grpc) |
| httpx | BSD-3-Clause | HTTP 客户端 | [encode/httpx](https://github.com/encode/httpx) |
| ifaddr | MIT | 列出网卡地址 | [pydron/ifaddr](https://github.com/pydron/ifaddr) |
| itsdangerous | BSD-3-Clause | 签名的浏览器会话 | [pallets/itsdangerous](https://github.com/pallets/itsdangerous) |
| m3u8 | MIT | 解析 HLS 播放列表 | [globocom/m3u8](https://github.com/globocom/m3u8) |
| pillow | MIT-CMU | 图片解码与处理 | [python-pillow/Pillow](https://github.com/python-pillow/Pillow) |
| protobuf | BSD-3-Clause | CloudDrive2 的 Protocol Buffers 消息 | [protocolbuffers/protobuf](https://github.com/protocolbuffers/protobuf) |
| psutil | BSD-3-Clause | 进程身份、任务暂停与恢复、资源读数 | [giampaolo/psutil](https://github.com/giampaolo/psutil) |
| pyahocorasick | BSD-3-Clause AND Public-Domain | 多模式名称匹配 | [WojciechMula/pyahocorasick](https://github.com/WojciechMula/pyahocorasick) |
| pydantic | MIT | 校验随附的实体种子包 | [pydantic/pydantic](https://github.com/pydantic/pydantic) |
| pystray | LGPL-3.0 | Windows 托盘图标 | [moses-palmer/pystray](https://github.com/moses-palmer/pystray) |
| qrcode | BSD-3-Clause | 下载本机 CA 证书用的二维码 | [lincolnloop/python-qrcode](https://github.com/lincolnloop/python-qrcode) |
| resvg-py | MIT（内含 resvg，Apache-2.0 OR MIT） | 把站点 SVG 图标转成位图 | [baseplate-admin/resvg-py](https://github.com/baseplate-admin/resvg-py) |
| sentry-sdk | MIT | 可选的远程诊断 | [getsentry/sentry-python](https://github.com/getsentry/sentry-python) |
| smbprotocol | MIT | 经 SMB 读写媒体 | [jborean93/smbprotocol](https://github.com/jborean93/smbprotocol) |
| socksio | MIT | SOCKS 代理支持 | [sethmlarson/socksio](https://github.com/sethmlarson/socksio) |
| starlette | BSD-3-Clause | FastAPI 底层的 ASGI 工具集，文件与分段响应 | [Kludex/starlette](https://github.com/Kludex/starlette) |
| tldextract | BSD-3-Clause | 公共后缀判断 | [john-kurkowski/tldextract](https://github.com/john-kurkowski/tldextract) |
| torznab | MIT | 解析 Torznab 索引器响应 | [miikaoskari/torznab](https://github.com/miikaoskari/torznab) |
| tzlocal | MIT | 日志里的本机时区名 | [regebro/tzlocal](https://github.com/regebro/tzlocal) |
| uvicorn | BSD-3-Clause | ASGI 服务器 | [Kludex/uvicorn](https://github.com/Kludex/uvicorn) |
| watchdog | Apache-2.0 | 本地文件系统事件 | [gorakhargosh/watchdog](https://github.com/gorakhargosh/watchdog) |
| zeroconf | LGPL-2.1-or-later | 在局域网发布 mDNS 服务 | [python-zeroconf/python-zeroconf](https://github.com/python-zeroconf/python-zeroconf) |

### 可选 Python 依赖组

`[project.optional-dependencies]` 中的可选组，以及隔离的 Linux OCR 环境。`dev` 与 `build` 组列在[构建、测试与 CI 工具](#构建测试与-ci-工具)。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| pyobjc-framework-Cocoa | MIT | macOS 菜单栏（`macos` 组） | [ronaldoussoren/pyobjc](https://github.com/ronaldoussoren/pyobjc) |
| opencv-python-headless | Apache-2.0 | 人脸、文字与二维码检测（`vision` 组、OCR 环境） | [opencv/opencv-python](https://github.com/opencv/opencv-python) |
| numpy | BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0 | OpenCV 用的图像缓冲（`vision` 组、OCR 环境） | [numpy/numpy](https://github.com/numpy/numpy) |
| pyobjc-framework-Vision | MIT | macOS 文字识别（`vision` 组） | [ronaldoussoren/pyobjc](https://github.com/ronaldoussoren/pyobjc) |
| p115client | MIT | 维护脚本里的 115 文件列表（`maintenance-115` 组） | [ChenyangGao/p115client](https://github.com/ChenyangGao/p115client) |
| opencc | Apache-2.0 | 繁简转换（`naming` 组） | [BYVoid/OpenCC](https://github.com/BYVoid/OpenCC) |
| wordninja-enhanced | MIT | 拆分英文媒体文件名（`naming` 组） | [timminator/wordninja-enhanced](https://github.com/timminator/wordninja-enhanced) |
| rapidocr | Apache-2.0 | Linux 文字识别，在隔离子进程中运行 | [RapidAI/RapidOCR](https://github.com/RapidAI/RapidOCR) |
| onnxruntime | MIT | RapidOCR 的推理运行时 | [microsoft/onnxruntime](https://github.com/microsoft/onnxruntime) |

## 前端依赖与静态附带文件

`frontend/package.json` 的运行依赖，打包进 `web/dist/`。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| @internationalized/date | Apache-2.0 | React Aria 组件的日期值 | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) |
| @remixicon/react | Remix Icon License 1.0 | BoardUI 组件用的图标 | [Remix-Design/RemixIcon](https://github.com/Remix-Design/RemixIcon) |
| @tanstack/query-core | MIT | 数据获取缓存（核心） | [TanStack/query](https://github.com/TanStack/query) |
| @tanstack/react-query | MIT | 数据获取缓存 | [TanStack/query](https://github.com/TanStack/query) |
| @tanstack/react-table | MIT | 表格：排序、选择、分页、列显隐 | [TanStack/table](https://github.com/TanStack/table) |
| @zumer/snapdom | MIT | 应用内反馈的截图后备方案 | [zumerlab/snapdom](https://github.com/zumerlab/snapdom) |
| clsx | MIT | 图表的类名组合 | [lukeed/clsx](https://github.com/lukeed/clsx) |
| d3-sankey | BSD-3-Clause | 口味页的流向图布局 | [d3/d3-sankey](https://github.com/d3/d3-sankey) |
| diff | BSD-3-Clause | 复核页的逐字差异 | [kpdecker/jsdiff](https://github.com/kpdecker/jsdiff) |
| driver.js | MIT | 界面引导教程 | [kamranahmedse/driver.js](https://github.com/kamranahmedse/driver.js) |
| i18next | MIT | 界面翻译 | [i18next/i18next](https://github.com/i18next/i18next) |
| motion | MIT | 界面动画 | [motiondivision/motion](https://github.com/motiondivision/motion) |
| react | MIT | 界面渲染 | [facebook/react](https://github.com/facebook/react) |
| react-aria | Apache-2.0 | 无障碍交互 hook | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) |
| react-aria-components | Apache-2.0 | 无障碍界面组件 | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) |
| react-dom | MIT | 界面渲染 | [facebook/react](https://github.com/facebook/react) |
| react-markdown | MIT | 在助手里渲染帮助文档 | [remarkjs/react-markdown](https://github.com/remarkjs/react-markdown) |
| react-router | MIT | 浏览器历史与前端导航 | [remix-run/react-router](https://github.com/remix-run/react-router) |
| recharts | MIT | 统计页与口味页的图表 | [recharts/recharts](https://github.com/recharts/recharts) |
| remark-gfm | MIT | 帮助文档里的 GitHub 风格 Markdown 表格 | [remarkjs/remark-gfm](https://github.com/remarkjs/remark-gfm) |
| skullet | MIT | 骨架形状测量 | [lochie/skullet](https://github.com/lochie/skullet) |
| sonner | MIT | 通知栈 | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) |
| tailwind-merge | MIT | 合并工具类名 | [dcastil/tailwind-merge](https://github.com/dcastil/tailwind-merge) |

由 `scripts/vendor_web_dependencies.ts` 按根目录 `package.json` 复制进 `web/vendor/` 的静态文件。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| @videojs/cdn | Apache-2.0 | 视频播放器模块 | [videojs/video.js](https://github.com/videojs/video.js) |
| hls.js（在 @videojs/cdn 内） | Apache-2.0 | HLS 播放引擎 | [video-dev/hls.js](https://github.com/video-dev/hls.js) |
| dash.js（在 @videojs/cdn 内） | BSD-3-Clause | DASH 播放引擎 | [Dash-Industry-Forum/dash.js](https://github.com/Dash-Industry-Forum/dash.js) |
| swiper | MIT | 图片灯箱轮播 | [nolimits4web/swiper](https://github.com/nolimits4web/swiper) |
| @fontsource-variable/inter | OFL-1.1 | 界面字体（Inter） | [rsms/inter](https://github.com/rsms/inter) |
| lucide-static | ISC | 图标雪碧图 | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) |
| healthicons | CC0-1.0 | 领域图标 | [resolvetosavelives/healthicons](https://github.com/resolvetosavelives/healthicons) |
| @phosphor-icons/core | MIT | 实心字形 | [phosphor-icons/core](https://github.com/phosphor-icons/core) |
| remixicon | Remix Icon License 1.0 | 配置页导航图标 | [Remix-Design/RemixIcon](https://github.com/Remix-Design/RemixIcon) |

## 随附的二进制与模型

Windows 与 macOS 安装包里附带、或首次使用时下载的工具。GPL 许可的工具与同一 Release 中完整的对应源码包一起分发。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| FFmpeg | GPL-3.0-or-later（含 x264 构建） | 媒体探测、截帧、转码 | [ffmpeg.org](https://ffmpeg.org/) |
| x264 | GPL-2.0-or-later | 随附 FFmpeg 中的 H.264 编码 | [VideoLAN x264](https://code.videolan.org/videolan/x264) |
| dav1d | BSD-2-Clause | 随附 FFmpeg 中的 AV1 软件解码 | [VideoLAN dav1d](https://code.videolan.org/videolan/dav1d) |
| nv-codec-headers | MIT | FFmpeg 中的 NVIDIA 编解码接口 | [FFmpeg/nv-codec-headers](https://github.com/FFmpeg/nv-codec-headers) |
| AMF headers | MIT | FFmpeg 中的 AMD 编码接口 | [GPUOpen-LibrariesAndSDKs/AMF](https://github.com/GPUOpen-LibrariesAndSDKs/AMF) |
| libvpl | MIT | FFmpeg 中的 Intel Quick Sync 调度器 | [intel/libvpl](https://github.com/intel/libvpl) |
| MinGW-w64 与 GCC 运行库 | 未核实 | 交叉编译的 Windows FFmpeg 的运行库 | [mingw-w64.org](https://www.mingw-w64.org/) |
| untrunc | GPL-2.0-or-later | 重建缺少索引的 MP4 文件 | [anthwlock/untrunc](https://github.com/anthwlock/untrunc) |
| cloudflared | Apache-2.0 | Cloudflare Quick Tunnel | [cloudflare/cloudflared](https://github.com/cloudflare/cloudflared) |
| Sparkle | MIT | macOS 应用内更新 | [sparkle-project/Sparkle](https://github.com/sparkle-project/Sparkle) |
| Microsoft WebView2 SDK | BSD-3-Clause | Windows 反馈截图宿主 | [NuGet Microsoft.Web.WebView2](https://www.nuget.org/packages/Microsoft.Web.WebView2) |
| CPython | PSF-2.0 | 桌面包内的 Python 运行时 | [python/cpython](https://github.com/python/cpython) |
| PyInstaller bootloader | GPL-2.0-or-later，附 bootloader 例外 | 冻结后桌面应用的启动器 | [pyinstaller/pyinstaller](https://github.com/pyinstaller/pyinstaller) |
| YuNet 人脸检测模型 | MIT | 人脸检测 | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| SFace 人脸识别模型 | Apache-2.0 | 人脸比对 | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| PP-OCRv3 文字检测模型 | Apache-2.0 | 水印与书脊文字检测 | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| CRNN 文字识别模型 | Apache-2.0 | 读取封面书脊上的番号 | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| NudeNet 320n 模型 | AGPL-3.0 | 在展开封面上定位主体 | [notAI-tech/NudeNet](https://github.com/notAI-tech/NudeNet) |
| RapidOCR 模型（PP-OCRv6、PP-OCRv4） | Apache-2.0 | Linux 文字识别 | [RapidAI/RapidOCR](https://github.com/RapidAI/RapidOCR) |
| Docker 镜像中的 Debian 软件包（FFmpeg、Mesa VA 驱动、vainfo） | 各包自有许可，见镜像内 `/usr/share/doc/*/copyright` | 容器内的媒体工具与硬件加速 | [Debian](https://www.debian.org/) |

OpenCV 模型文件固定到 opencv_zoo 的一个提交，由 `scripts/fetch_face_models.py` 按 SHA-256 校验；它们的许可文件与模型一起放在 `tools/face-models/`。

## 复制进本仓库的源码

原样复制的文件不在原处修改；每份 `ORIGIN.md` 记录上游提交或文件哈希，以及 Peach 在外围做的改动。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| BoardUI 注册表组件 | MIT | 界面组件 | [frontend/src/react/boardui/ORIGIN.md](frontend/src/react/boardui/ORIGIN.md) |
| EvilCharts（Recharts 分支） | MIT | 柱状图、径向图与雷达图 | [frontend/src/react/evilcharts/ORIGIN.md](frontend/src/react/evilcharts/ORIGIN.md) |
| Folia 视频墙模板 | AGPL-3.0 | 视频墙的区块模板 | [frontend/src/react/video-wall/folia/ORIGIN.md](frontend/src/react/video-wall/folia/ORIGIN.md) |
| loading.dev 动画 | MIT | 活动动画，移植为 HTML 与 CSS | [frontend/src/ui-kit/ORIGIN.md](frontend/src/ui-kit/ORIGIN.md) |
| peach-userscript | AGPL-3.0-or-later | 从 Peach 安装的浏览器用户脚本（`web/integrations/`） | [peach-mitao/peach-userscript](https://github.com/peach-mitao/peach-userscript) |

## 素材与标识

第三方标识只用于指明其所有者。见 [docs/zh-CN/TRADEMARKS.md](docs/zh-CN/TRADEMARKS.md)。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| browser-logos | MIT（标识归各自所有者） | 口味页的浏览器图标 | [alrra/browser-logos](https://github.com/alrra/browser-logos)；记录在 `resources/browser-icons/manifest.json` |
| 其他浏览器图标 | 标识归各自所有者 | browser-logos 未收录的浏览器图标 | `resources/browser-icons/manifest.json` |
| 站点图标 | 标识归各站点 | 来源设置与诊断 | [resources/site-marks/ORIGIN.md](resources/site-marks/ORIGIN.md) |
| 外部播放器图标 | 标识归各自所有者 | 外部播放器菜单 | [resources/player-logos/SOURCES.md](resources/player-logos/SOURCES.md) |
| 厂牌与事务所标识 | 权利归权利人所有，不在 Peach 许可范围内 | 厂牌与事务所的身份识别 | `resources/marks/manifest.json`，[ADR-0026](docs/zh-CN/adr/0026-legal-entity-marks-ship-with-repo.md) |

图标集与 Inter 字体列在[静态附带文件](#前端依赖与静态附带文件)。

## 跨进程使用的上游

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| amane | GPL-3.0 | 抓取厂牌站与镜像站，作为独立子进程运行 | [sqzw-x/amane](https://github.com/sqzw-x/amane)；版本固定在 `tools/amane-bridge/pyproject.toml` |

amane 在自己的环境中运行，由 `tools/amane-bridge/uv.lock` 锁定，与 Peach 只通过子进程通信（[ADR-0043](docs/zh-CN/adr/0043-amane-sites-via-thin-bridge-subprocess.md)）。桌面版与 Docker 构建随附这个环境及其许可和固定版本；源码与 wheel 安装在首次使用时下载。

## 构建、测试与 CI 工具

这些工具用于构建、检查或部署 Peach，不属于运行中的应用；上表注明的 PyInstaller bootloader 除外。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| setuptools | MIT | Python 构建后端（`build-system`） | [pypa/setuptools](https://github.com/pypa/setuptools) |
| pyinstaller | GPL-2.0-or-later，附 bootloader 例外 | 桌面安装包（`build` 组） | [pyinstaller/pyinstaller](https://github.com/pyinstaller/pyinstaller) |
| dmgbuild | MIT | macOS 磁盘映像（`build` 组） | [dmgbuild/dmgbuild](https://github.com/dmgbuild/dmgbuild) |
| httpx2 | BSD-3-Clause | 测试客户端用的 HTTP 客户端（`dev` 组） | [pydantic/httpx2](https://github.com/pydantic/httpx2) |
| ruff | MIT | Python lint（`dev` 组） | [astral-sh/ruff](https://github.com/astral-sh/ruff) |
| seiso | MIT | 文档检查（`dev` 组） | [scarletkc/seiso](https://github.com/scarletkc/seiso) |
| uv | Apache-2.0 OR MIT | Python 环境与锁文件 | [astral-sh/uv](https://github.com/astral-sh/uv) |
| setup-uv | MIT | 在 CI 中安装 uv | [astral-sh/setup-uv](https://github.com/astral-sh/setup-uv) |
| grpcio-tools | 未核实 | 生成已提交的 CloudDrive2 消息代码 | [grpc/grpc](https://github.com/grpc/grpc) |
| vite | MIT | 前端构建 | [vitejs/vite](https://github.com/vitejs/vite) |
| tailwindcss | MIT | 生成工具类 CSS | [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) |
| @tailwindcss/vite | MIT | Tailwind CSS 的 Vite 插件 | [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) |
| typescript | Apache-2.0 | 类型检查 | [microsoft/TypeScript](https://github.com/microsoft/TypeScript) |
| @types/react | MIT | React 类型定义 | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| @types/react-dom | MIT | React DOM 类型定义 | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| @types/d3-sankey | MIT | d3-sankey 类型定义 | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| oxlint | MIT | JavaScript 与 TypeScript lint | [oxc-project/oxc](https://github.com/oxc-project/oxc) |
| oxc-parser | MIT | 界面文案的源码文本检查 | [oxc-project/oxc](https://github.com/oxc-project/oxc) |
| @shadcn/lint | MIT | React 源码的设计规则 | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) |
| outtrue | MIT | React 源码的设计系统 lint 规则 | [jakubkrehel/outtrue](https://github.com/jakubkrehel/outtrue) |
| vitest | MIT | 前端单元测试 | [vitest-dev/vitest](https://github.com/vitest-dev/vitest) |
| happy-dom | MIT | 前端测试用的 DOM 实现 | [capricorn86/happy-dom](https://github.com/capricorn86/happy-dom) |
| playwright-core | Apache-2.0 | 浏览器测试 | [microsoft/playwright](https://github.com/microsoft/playwright) |
| @sentry/vite-plugin | MIT | 构建时生成调试 ID 与 source map | [getsentry/sentry-javascript-bundler-plugins](https://github.com/getsentry/sentry-javascript-bundler-plugins) |
| @sentry/cli | FSL-1.1-MIT | 本地解析 source map 与显式上传 | [getsentry/sentry-cli](https://github.com/getsentry/sentry-cli) |
| agentation | PolyForm-Shield-1.0.0 | 本地界面标注工具；单独构建，不随应用分发 | [npm 上的 agentation](https://www.npmjs.com/package/agentation) |
| Meson | Apache-2.0 | 编译 macOS 媒体工具 | [mesonbuild/meson](https://github.com/mesonbuild/meson) |
| Ninja | Apache-2.0 | 编译 macOS 媒体工具 | [ninja-build/ninja](https://github.com/ninja-build/ninja) |
| pkgconf（PyPI 包） | MIT | 编译 macOS 媒体工具 | [PyPI 上的 pkgconf](https://pypi.org/project/pkgconf/) |
| NASM | BSD-2-Clause | 编译 macOS 媒体工具 | [netwide-assembler/nasm](https://github.com/netwide-assembler/nasm) |
| Inno Setup | Inno Setup License | Windows 安装程序 | [jrsoftware.org](https://jrsoftware.org/isinfo.php) |
| glab | MIT | 从 CI 发布 GitLab Release | [gitlab-org/cli](https://gitlab.com/gitlab-org/cli) |
| rclone | MIT | 把发布文件上传到 Cloudflare R2 | [rclone/rclone](https://github.com/rclone/rclone) |
| GitHub CLI | MIT | Release、项目看板与 PR 检查 | [cli/cli](https://github.com/cli/cli) |
| actionlint | MIT | 检查 GitHub Actions 工作流 | [rhysd/actionlint](https://github.com/rhysd/actionlint) |
| dockerhub-description | MIT | Docker Hub 概述文字 | [peter-evans/dockerhub-description](https://github.com/peter-evans/dockerhub-description) |
| watchtower | Apache-2.0 | 可选的 Docker 一键更新（`compose.yaml` 的 profile，独立容器） | [nicholas-fedor/watchtower](https://github.com/nicholas-fedor/watchtower) |

## 互通：服务与规范

Peach 与这些服务通信或遵循这些格式，没有从中复制代码。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| CloudDrive2 | 不适用（服务）；仓库内的官方 proto 子集未核实 | 网盘挂载、云下载、代理设置 | [clouddrive2.com](https://www.clouddrive2.com/) |
| Gfriends | 不适用（未声明许可；远程读取，不再分发） | 头像候选索引 | [gfriends/gfriends](https://github.com/gfriends/gfriends) |
| Jav-Actors-Mapping | 不适用（未声明许可；私有输入，不再分发） | 女优名映射 | [li-peifeng/Jav-Actors-Mapping](https://github.com/li-peifeng/Jav-Actors-Mapping) |
| r18.dev | 不适用（服务） | 资料与首张头像 | [r18.dev](https://r18.dev/) |
| Sentry | 不适用（服务） | 可选的远程诊断，envelope 格式 | [develop.sentry.dev](https://develop.sentry.dev/sdk/foundations/envelopes/) |
| SubtitleCat | 不适用（服务） | 在线中文字幕 | [subtitlecat.com](https://www.subtitlecat.com/) |
| GitHub REST 与 GraphQL API | 不适用（服务） | Release、制品、项目看板、反馈 | [docs.github.com](https://docs.github.com/en/rest) |
| GitLab API | 不适用（服务） | 镜像的 Release 与软件包 | [docs.gitlab.com](https://docs.gitlab.com/api/) |
| Cloudflare R2 与 Quick Tunnel | 不适用（服务） | 发布下载、远程访问 | [developers.cloudflare.com](https://developers.cloudflare.com/) |
| Anthropic、OpenAI、DeepSeek 与 OpenCode API | 不适用（服务） | 用你自己账号的可选 AI 连接；OpenAI Chat Completions 与 Anthropic Messages 也是自定义服务商的协议 | [platform.claude.com](https://platform.claude.com/docs/en/api/overview)、[platform.openai.com](https://platform.openai.com/docs/api-reference)、[api-docs.deepseek.com](https://api-docs.deepseek.com/)、[opencode.ai](https://opencode.ai/) |
| Magpie | MIT（你机器上的独立程序，不随附） | OpenAI 连接里可选的本地 AI 网关预设：默认回环端口、OpenAI Chat Completions、模型目录与 `magpie-<app>` 密钥约定 | [yetone/magpie](https://github.com/yetone/magpie) |
| Docker Registry HTTP API | 不适用（规范） | 检查容器镜像更新 | [distribution spec](https://distribution.github.io/distribution/spec/api/) |
| Tampermonkey GM API | 不适用（规范） | 用户脚本的存储与请求 | [tampermonkey.net](https://www.tampermonkey.net/documentation.php) |
| qBittorrent WebAPI v2 | 不适用（规范） | 本地下载 | [qBittorrent wiki](https://github.com/qbittorrent/qBittorrent/wiki) |
| Torznab 1.3 | 不适用（规范） | 资源索引器（Prowlarr、Jackett） | [torznab.github.io](https://torznab.github.io/spec-1.3-draft/) |
| WebDAV（RFC 4918） | 不适用（规范） | PikPak 移动 | [RFC 4918](https://www.rfc-editor.org/rfc/rfc4918) |
| WebVTT | 不适用（规范） | 字幕 | [W3C WebVTT](https://www.w3.org/TR/webvtt1/) |
| Kodi、Jellyfin 与 Plex 的命名和 NFO 约定 | 不适用（规范） | 本地 NFO 导入、分段与花絮命名 | [Kodi wiki](https://kodi.wiki/view/NFO_files/Movies) |
| Schema.org Person 与 Role | 不适用（规范） | 职业与角色模型 | [schema.org](https://schema.org/Person) |
| Linux DRM fdinfo、`/proc/self/mountinfo`、XNU libproc | 不适用（操作系统接口） | 任务资源读数、挂载检测 | [kernel.org](https://docs.kernel.org/gpu/drm-usage-stats.html) |
| FreeDesktop 回收站与 NAS 厂商目录名 | 不适用（规范） | 扫描时跳过系统目录 | [FreeDesktop Trash](https://specifications.freedesktop.org/trash/1.0/) |

## 参考过的项目（未复制代码）

Peach 在固定版本上参考了这些项目的协议、数据模型或算法，然后自己实现。许可按参考时的版本核对。取证快照放在 `docs/reference-snapshots/`，由 `docs/reference-sources.json` 锁定。

| 名称 | 许可 | 用途 | 来源 |
| --- | --- | --- | --- |
| OpenAver | MIT | 标签 IDF 推荐、可达性探测、DMM GraphQL 查询、自定义来源格式 | [slive777/OpenAver](https://github.com/slive777/OpenAver) |
| Javinizer-Go | MIT | DMM 封面映射、FC2 字段、整理器边界；历史快照 | [javinizer/javinizer-go](https://github.com/javinizer/javinizer-go) |
| MetaTube SDK | Apache-2.0 | 来源身份与字段模型、主脸聚类 | [metatube-community/metatube-sdk-go](https://github.com/metatube-community/metatube-sdk-go) |
| MDCx | GPL-3.0 | Prestige API 与 JavDB 协议事实 | [sqzw-x/mdcx](https://github.com/sqzw-x/mdcx) |
| SakuraMedia 与 sakuramediabe | 2026 年 9 月参考的版本为 GPL-3.0，10 月参考的版本为 PolyForm Noncommercial 1.0.0；不再定期跟踪 | 诊断布局、Torznab 处理、字幕配对、封面几何、下载超时复查、重复组保留 | [tinypinglite/sakuramediabe](https://github.com/tinypinglite/sakuramediabe) |
| NeoAVDC | MIT | 番号边界情况、字幕文件配对、封面几何 | [haoo999/NeoAVDC](https://github.com/haoo999/NeoAVDC) |
| gallery-dl | GPL-2.0 | XenForo、Iwara、Rule34 与 Paheal 的协议依据 | [mikf/gallery-dl](https://github.com/mikf/gallery-dl) |
| yt-dlp | Unlicense | Iwara 列表模型；复用了 Unlicense 许可的文件签名算法 | [yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp) |
| PixivUtil2 | BSD-2-Clause | FANBOX 帖子数据模型 | [Nandaka/PixivUtil2](https://github.com/Nandaka/PixivUtil2) |
| Stash CommunityScrapers | AGPL-3.0 | Babepedia 与 Vixen 的字段依据 | [stashapp/CommunityScrapers](https://github.com/stashapp/CommunityScrapers) |
| stash-box | MIT | StashDB GraphQL schema | [stashapp/stash-box](https://github.com/stashapp/stash-box) |
| ThePornDB Jellyfin 插件 | MIT | ThePornDB REST 请求 | [ThePornDatabase/Jellyfin.Plugin.ThePornDB](https://github.com/ThePornDatabase/Jellyfin.Plugin.ThePornDB) |
| theporndb-mcp | MIT | ThePornDB 响应模型 | [achenglike/theporndb-mcp](https://github.com/achenglike/theporndb-mcp) |
| IwaraTool | MIT | Iwara 标签模型 | [Moeary/IwaraTool](https://github.com/Moeary/IwaraTool) |
| PotPlayer JAV 中文字幕插件 | MIT | SubtitleCat 来源与语言选择 | [736368217/PotplayerJavChineseSubs_subtitlecat](https://github.com/736368217/PotplayerJavChineseSubs_subtitlecat) |
| BugDrop | MIT | 带图片的反馈转 GitHub issue | [bugdrophq/bugdrop](https://github.com/bugdrophq/bugdrop) |
| JavBoss | GPL-3.0 | 容器镜像更新检查 | [Solr159/JavBoss](https://github.com/Solr159/JavBoss) |
| javm | 未核实 | 馆藏健康计数与列表 | javm |
| Jellyfin `Emby.Naming` | GPL-3.0-only | 花絮与预告片命名规则 | [jellyfin/jellyfin](https://github.com/jellyfin/jellyfin) |
| BtbN FFmpeg-Builds | MIT | 交叉编译 AMF 与 libvpl | [BtbN/FFmpeg-Builds](https://github.com/BtbN/FFmpeg-Builds) |
| CleanFnOS | 不适用（未声明许可） | 飞牛回收站路径 | [kyeo-hub/CleanFnOS](https://github.com/kyeo-hub/CleanFnOS) |
| HackBrowserData | MIT | 浏览器配置目录位置 | [moonD4rk/HackBrowserData](https://github.com/moonD4rk/HackBrowserData) |
| OpenList | AGPL-3.0 | STRM 行为 | [OpenListTeam/OpenList](https://github.com/OpenListTeam/OpenList) |
| Open Claude UI | MIT | 设计准则 | [Caho1/open-claude-ui](https://github.com/Caho1/open-claude-ui) |
| Base UI | MIT | 交互模式 | [mui/base-ui](https://github.com/mui/base-ui) |
| use-gesture | MIT | 橡皮筋公式 | [pmndrs/use-gesture](https://github.com/pmndrs/use-gesture) |
| CPython | PSF-2.0 | venv 启动器协议、Proactor 清理 | [python/cpython](https://github.com/python/cpython) |

## 许可全文

| 位置 | 内容 |
| --- | --- |
| [LICENSE](LICENSE) | Peach（AGPL-3.0-or-later） |
| `web/vendor/*-LICENSE.txt` | BoardUI、EvilCharts、loading.dev、d3-sankey、Lucide、Health Icons、Phosphor、Remix Icon |
| `web/vendor/<包名>/<版本>/LICENSE` | Video.js（含 hls.js 与 dash.js 的声明）、Swiper、Inter |
| `resources/licenses/` | 复制静态文件时使用的 hls.js、dash.js 与 Skullet 许可全文 |
| `docs/licenses/` | pyahocorasick |
| `docs/reference-snapshots/upstream/` | 已锁定参考快照的许可全文 |
| 桌面安装包与对应源码包 | FFmpeg、x264、dav1d、libvpl、AMF 与 NVIDIA 头文件、MinGW-w64 与 GCC 运行库、untrunc、人脸模型、WebView2 SDK、Sparkle、amane 环境 |
| Python 与 npm 包 | 各包自身发行物里的许可文件（wheel 的 `dist-info`、npm 包目录） |
