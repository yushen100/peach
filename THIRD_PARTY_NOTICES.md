<!-- translated-from: THIRD_PARTY_NOTICES.zh-CN.md sha256:2a5eb96cbc27 -->

# Third-party notices

**English** · [简体中文](THIRD_PARTY_NOTICES.zh-CN.md)

Peach is licensed under the GNU Affero General Public License v3.0 or later ([LICENSE](LICENSE)). The components, models and assets listed below remain under their own licenses; this file only lists them and does not change those terms. Trademarks and third-party marks are covered in [docs/TRADEMARKS.md](docs/TRADEMARKS.md).

This file lists names, licenses and purposes only. Exact versions are pinned in the manifests and lock files: [pyproject.toml](pyproject.toml) and [uv.lock](uv.lock), [frontend/package.json](frontend/package.json) and its lock file, the root [package.json](package.json) and its lock file, [tools/amane-bridge/pyproject.toml](tools/amane-bridge/pyproject.toml), [resources/ocr/environment/pyproject.toml](resources/ocr/environment/pyproject.toml), and the tool manifests under [scripts/](scripts/) (`ffmpeg-sources.json`, `untrunc-sources.json`, `cloudflared-windows.json`, `sparkle-macos.json`). Source code copied verbatim into this repository is identified by the commit or hashes in its `ORIGIN.md`. Where the license texts live is listed in the [last section](#license-texts). 简体中文: [THIRD_PARTY_NOTICES.zh-CN.md](THIRD_PARTY_NOTICES.zh-CN.md)

## Python runtime dependencies

Direct dependencies from `[project.dependencies]` in `pyproject.toml`.

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| APScheduler | MIT | Scheduled background jobs | [agronholm/apscheduler](https://github.com/agronholm/apscheduler) |
| beautifulsoup4 | MIT | HTML parsing for metadata sources and bookmarks | [Beautiful Soup](https://www.crummy.com/software/BeautifulSoup/) |
| bencode2 | MIT | Decoding torrent files to compute info hashes | [trim21/bencode-py](https://github.com/trim21/bencode-py) |
| browserexport | MIT | Reading browser history databases | [purarue/browserexport](https://github.com/purarue/browserexport) |
| cryptography | Apache-2.0 OR BSD-3-Clause | Release signature verification, certificate parsing | [pyca/cryptography](https://github.com/pyca/cryptography) |
| curl_cffi | MIT | HTTP transport with browser TLS fingerprints | [lexiforest/curl_cffi](https://github.com/lexiforest/curl_cffi) |
| ebmlite | MIT | Reading MKV keyframe indexes | [MideTechnology/ebmlite](https://github.com/MideTechnology/ebmlite) |
| fastapi | MIT | Web application framework | [fastapi/fastapi](https://github.com/fastapi/fastapi) |
| filelock | MIT | Cross-process file locks | [tox-dev/filelock](https://github.com/tox-dev/filelock) |
| grpcio | Apache-2.0 | gRPC client for CloudDrive2 | [grpc/grpc](https://github.com/grpc/grpc) |
| httpx | BSD-3-Clause | HTTP client | [encode/httpx](https://github.com/encode/httpx) |
| ifaddr | MIT | Enumerating network interface addresses | [pydron/ifaddr](https://github.com/pydron/ifaddr) |
| itsdangerous | BSD-3-Clause | Signed browser sessions | [pallets/itsdangerous](https://github.com/pallets/itsdangerous) |
| m3u8 | MIT | HLS playlist parsing | [globocom/m3u8](https://github.com/globocom/m3u8) |
| pillow | MIT-CMU | Image decoding and processing | [python-pillow/Pillow](https://github.com/python-pillow/Pillow) |
| protobuf | BSD-3-Clause | Protocol Buffers messages for CloudDrive2 | [protocolbuffers/protobuf](https://github.com/protocolbuffers/protobuf) |
| psutil | BSD-3-Clause | Process identity, task pause and resume, resource readings | [giampaolo/psutil](https://github.com/giampaolo/psutil) |
| pyahocorasick | BSD-3-Clause AND Public-Domain | Multi-pattern name matching | [WojciechMula/pyahocorasick](https://github.com/WojciechMula/pyahocorasick) |
| pydantic | MIT | Validating the bundled entity seed pack | [pydantic/pydantic](https://github.com/pydantic/pydantic) |
| pystray | LGPL-3.0 | Windows tray icon | [moses-palmer/pystray](https://github.com/moses-palmer/pystray) |
| qrcode | BSD-3-Clause | QR code for downloading the local CA certificate | [lincolnloop/python-qrcode](https://github.com/lincolnloop/python-qrcode) |
| resvg-py | MIT (bundles resvg, Apache-2.0 OR MIT) | Rasterizing site SVG icons | [baseplate-admin/resvg-py](https://github.com/baseplate-admin/resvg-py) |
| sentry-sdk | MIT | Optional remote diagnostics | [getsentry/sentry-python](https://github.com/getsentry/sentry-python) |
| smbprotocol | MIT | Reading and writing media over SMB | [jborean93/smbprotocol](https://github.com/jborean93/smbprotocol) |
| socksio | MIT | SOCKS proxy support | [sethmlarson/socksio](https://github.com/sethmlarson/socksio) |
| starlette | BSD-3-Clause | ASGI toolkit under FastAPI, file and range responses | [Kludex/starlette](https://github.com/Kludex/starlette) |
| tldextract | BSD-3-Clause | Public suffix checks | [john-kurkowski/tldextract](https://github.com/john-kurkowski/tldextract) |
| torznab | MIT | Parsing Torznab indexer responses | [miikaoskari/torznab](https://github.com/miikaoskari/torznab) |
| tzlocal | MIT | Host time zone name in logs | [regebro/tzlocal](https://github.com/regebro/tzlocal) |
| uvicorn | BSD-3-Clause | ASGI server | [Kludex/uvicorn](https://github.com/Kludex/uvicorn) |
| watchdog | Apache-2.0 | Local file system events | [gorakhargosh/watchdog](https://github.com/gorakhargosh/watchdog) |
| zeroconf | LGPL-2.1-or-later | mDNS service publishing on the local network | [python-zeroconf/python-zeroconf](https://github.com/python-zeroconf/python-zeroconf) |

### Optional Python groups

Optional groups from `[project.optional-dependencies]`, plus the isolated Linux OCR environment. The `dev` and `build` groups are listed under [build, test and CI tools](#build-test-and-ci-tools).

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| pyobjc-framework-Cocoa | MIT | macOS menu bar (`macos` group) | [ronaldoussoren/pyobjc](https://github.com/ronaldoussoren/pyobjc) |
| opencv-python-headless | Apache-2.0 | Face, text and QR code detection (`vision` group, OCR environment) | [opencv/opencv-python](https://github.com/opencv/opencv-python) |
| numpy | BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0 | Image buffers for OpenCV (`vision` group, OCR environment) | [numpy/numpy](https://github.com/numpy/numpy) |
| pyobjc-framework-Vision | MIT | macOS text recognition (`vision` group) | [ronaldoussoren/pyobjc](https://github.com/ronaldoussoren/pyobjc) |
| p115client | MIT | 115 file listing in a maintenance script (`maintenance-115` group) | [ChenyangGao/p115client](https://github.com/ChenyangGao/p115client) |
| opencc | Apache-2.0 | Traditional and Simplified Chinese conversion (`naming` group) | [BYVoid/OpenCC](https://github.com/BYVoid/OpenCC) |
| wordninja-enhanced | MIT | Splitting English media file names (`naming` group) | [timminator/wordninja-enhanced](https://github.com/timminator/wordninja-enhanced) |
| rapidocr | Apache-2.0 | Linux text recognition, isolated subprocess | [RapidAI/RapidOCR](https://github.com/RapidAI/RapidOCR) |
| onnxruntime | MIT | Inference runtime for RapidOCR | [microsoft/onnxruntime](https://github.com/microsoft/onnxruntime) |

## Frontend dependencies and static vendor files

Runtime dependencies from `frontend/package.json`, bundled into `web/dist/`.

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| @internationalized/date | Apache-2.0 | Date values for React Aria components | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) |
| @remixicon/react | Remix Icon License 1.0 | Icons used by BoardUI components | [Remix-Design/RemixIcon](https://github.com/Remix-Design/RemixIcon) |
| @tanstack/query-core | MIT | Data fetching cache (core) | [TanStack/query](https://github.com/TanStack/query) |
| @tanstack/react-query | MIT | Data fetching cache | [TanStack/query](https://github.com/TanStack/query) |
| @tanstack/react-table | MIT | Tables: sorting, selection, pagination, column visibility | [TanStack/table](https://github.com/TanStack/table) |
| @zumer/snapdom | MIT | Screenshot fallback for in-app feedback | [zumerlab/snapdom](https://github.com/zumerlab/snapdom) |
| clsx | MIT | Class name composition for charts | [lukeed/clsx](https://github.com/lukeed/clsx) |
| d3-sankey | BSD-3-Clause | Flow chart layout on the taste page | [d3/d3-sankey](https://github.com/d3/d3-sankey) |
| diff | BSD-3-Clause | Character diffs on the review page | [kpdecker/jsdiff](https://github.com/kpdecker/jsdiff) |
| driver.js | MIT | Guided interface tours | [kamranahmedse/driver.js](https://github.com/kamranahmedse/driver.js) |
| i18next | MIT | Interface translation | [i18next/i18next](https://github.com/i18next/i18next) |
| motion | MIT | Interface animation | [motiondivision/motion](https://github.com/motiondivision/motion) |
| react | MIT | Interface rendering | [facebook/react](https://github.com/facebook/react) |
| react-aria | Apache-2.0 | Accessible interaction hooks | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) |
| react-aria-components | Apache-2.0 | Accessible interface components | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) |
| react-dom | MIT | Interface rendering | [facebook/react](https://github.com/facebook/react) |
| react-markdown | MIT | Rendering help documents in the assistant | [remarkjs/react-markdown](https://github.com/remarkjs/react-markdown) |
| react-router | MIT | Browser history and client-side navigation | [remix-run/react-router](https://github.com/remix-run/react-router) |
| recharts | MIT | Charts on the statistics and taste pages | [recharts/recharts](https://github.com/recharts/recharts) |
| remark-gfm | MIT | GitHub-flavored Markdown tables in help documents | [remarkjs/remark-gfm](https://github.com/remarkjs/remark-gfm) |
| skullet | MIT | Skeleton shape measurement | [lochie/skullet](https://github.com/lochie/skullet) |
| sonner | MIT | Notification stack | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) |
| tailwind-merge | MIT | Merging utility class names | [dcastil/tailwind-merge](https://github.com/dcastil/tailwind-merge) |

Static files vendored into `web/vendor/` from the root `package.json` by `scripts/vendor_web_dependencies.ts`.

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| @videojs/cdn | Apache-2.0 | Video player modules | [videojs/video.js](https://github.com/videojs/video.js) |
| hls.js (inside @videojs/cdn) | Apache-2.0 | HLS playback engine | [video-dev/hls.js](https://github.com/video-dev/hls.js) |
| dash.js (inside @videojs/cdn) | BSD-3-Clause | DASH playback engine | [Dash-Industry-Forum/dash.js](https://github.com/Dash-Industry-Forum/dash.js) |
| swiper | MIT | Photo lightbox carousel | [nolimits4web/swiper](https://github.com/nolimits4web/swiper) |
| @fontsource-variable/inter | OFL-1.1 | Interface font (Inter) | [rsms/inter](https://github.com/rsms/inter) |
| lucide-static | ISC | Icon sprite | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) |
| healthicons | CC0-1.0 | Domain icons | [resolvetosavelives/healthicons](https://github.com/resolvetosavelives/healthicons) |
| @phosphor-icons/core | MIT | Filled glyphs | [phosphor-icons/core](https://github.com/phosphor-icons/core) |
| remixicon | Remix Icon License 1.0 | Settings navigation icons | [Remix-Design/RemixIcon](https://github.com/Remix-Design/RemixIcon) |

## Bundled binaries and models

Tools shipped in the Windows and macOS packages or fetched at first use. GPL-licensed tools are distributed together with their complete corresponding source archives from the same release.

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| FFmpeg | GPL-3.0-or-later (as built with x264) | Media probing, frame capture, transcoding | [ffmpeg.org](https://ffmpeg.org/) |
| x264 | GPL-2.0-or-later | H.264 encoding inside the bundled FFmpeg | [VideoLAN x264](https://code.videolan.org/videolan/x264) |
| dav1d | BSD-2-Clause | AV1 software decoding inside the bundled FFmpeg | [VideoLAN dav1d](https://code.videolan.org/videolan/dav1d) |
| nv-codec-headers | MIT | NVIDIA encoder and decoder interfaces in FFmpeg | [FFmpeg/nv-codec-headers](https://github.com/FFmpeg/nv-codec-headers) |
| AMF headers | MIT | AMD encoder interface in FFmpeg | [GPUOpen-LibrariesAndSDKs/AMF](https://github.com/GPUOpen-LibrariesAndSDKs/AMF) |
| libvpl | MIT | Intel Quick Sync dispatcher in FFmpeg | [intel/libvpl](https://github.com/intel/libvpl) |
| MinGW-w64 and GCC runtime libraries | unverified | Runtime of the cross-compiled Windows FFmpeg | [mingw-w64.org](https://www.mingw-w64.org/) |
| untrunc | GPL-2.0-or-later | Rebuilding MP4 files with a missing index | [anthwlock/untrunc](https://github.com/anthwlock/untrunc) |
| cloudflared | Apache-2.0 | Cloudflare Quick Tunnel | [cloudflare/cloudflared](https://github.com/cloudflare/cloudflared) |
| Sparkle | MIT | macOS in-app updates | [sparkle-project/Sparkle](https://github.com/sparkle-project/Sparkle) |
| Microsoft WebView2 SDK | BSD-3-Clause | Windows feedback screenshot host | [NuGet Microsoft.Web.WebView2](https://www.nuget.org/packages/Microsoft.Web.WebView2) |
| CPython | PSF-2.0 | Python runtime inside the desktop packages | [python/cpython](https://github.com/python/cpython) |
| PyInstaller bootloader | GPL-2.0-or-later with bootloader exception | Launcher of the frozen desktop application | [pyinstaller/pyinstaller](https://github.com/pyinstaller/pyinstaller) |
| YuNet face detection model | MIT | Face detection | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| SFace face recognition model | Apache-2.0 | Face comparison | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| PP-OCRv3 text detection model | Apache-2.0 | Watermark and spine text detection | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| CRNN text recognition model | Apache-2.0 | Reading release codes on cover spines | [opencv/opencv_zoo](https://github.com/opencv/opencv_zoo) |
| NudeNet 320n model | AGPL-3.0 | Locating the subject on full-wrap covers | [notAI-tech/NudeNet](https://github.com/notAI-tech/NudeNet) |
| RapidOCR models (PP-OCRv6, PP-OCRv4) | Apache-2.0 | Linux text recognition | [RapidAI/RapidOCR](https://github.com/RapidAI/RapidOCR) |
| Debian packages in the Docker image (FFmpeg, Mesa VA drivers, vainfo) | Per package, see `/usr/share/doc/*/copyright` in the image | Media tools and hardware acceleration in the container | [Debian](https://www.debian.org/) |

The OpenCV model files are pinned to an opencv_zoo commit and verified by SHA-256 in `scripts/fetch_face_models.py`; their license files ship next to them in `tools/face-models/`.

## Source code copied into this repository

Files copied verbatim are not edited in place; each `ORIGIN.md` records the upstream commit or file hashes and what Peach changed around them.

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| BoardUI registry components | MIT | Interface components | [frontend/src/react/boardui/ORIGIN.md](frontend/src/react/boardui/ORIGIN.md) |
| EvilCharts (Recharts branch) | MIT | Bar, radial and radar charts | [frontend/src/react/evilcharts/ORIGIN.md](frontend/src/react/evilcharts/ORIGIN.md) |
| Folia wall templates | AGPL-3.0 | Video wall block templates | [frontend/src/react/video-wall/folia/ORIGIN.md](frontend/src/react/video-wall/folia/ORIGIN.md) |
| loading.dev animations | MIT | Activity animations, ported to HTML and CSS | [frontend/src/ui-kit/ORIGIN.md](frontend/src/ui-kit/ORIGIN.md) |
| peach-userscript | AGPL-3.0-or-later | Browser userscript installed from Peach (`web/integrations/`) | [peach-mitao/peach-userscript](https://github.com/peach-mitao/peach-userscript) |

## Assets and marks

Third-party marks are used only to identify their owners. See [docs/TRADEMARKS.md](docs/TRADEMARKS.md).

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| browser-logos | MIT (marks belong to their owners) | Browser icons on the taste page | [alrra/browser-logos](https://github.com/alrra/browser-logos); records in `resources/browser-icons/manifest.json` |
| Other browser icons | Marks belong to their owners | Browser icons not covered by browser-logos | `resources/browser-icons/manifest.json` |
| Site icons | Marks belong to the sites | Source settings and diagnostics | [resources/site-marks/ORIGIN.md](resources/site-marks/ORIGIN.md) |
| External player icons | Marks belong to their owners | External player menu | [resources/player-logos/SOURCES.md](resources/player-logos/SOURCES.md) |
| Studio and agency marks | Rights remain with their holders; not covered by Peach's license | Studio and agency identity | `resources/marks/manifest.json`, [ADR-0026](docs/adr/0026-legal-entity-marks-ship-with-repo.md) |

Icon sets and the Inter font are listed with the [static vendor files](#frontend-dependencies-and-static-vendor-files).

## Upstream used across a process boundary

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| amane | GPL-3.0 | Scraping studio and mirror sites, run as a separate subprocess | [sqzw-x/amane](https://github.com/sqzw-x/amane); revision pinned in `tools/amane-bridge/pyproject.toml` |

amane runs in its own environment, locked by `tools/amane-bridge/uv.lock`, and talks to Peach only through a subprocess ([ADR-0043](docs/adr/0043-amane-sites-via-thin-bridge-subprocess.md)). Desktop and Docker builds ship that environment with its license and the pinned revision; source and wheel installs download it on first use.

## Build, test and CI tools

These tools build, check or deploy Peach. They are not part of the running application, except where noted in the table above (PyInstaller bootloader).

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| setuptools | MIT | Python build backend (`build-system`) | [pypa/setuptools](https://github.com/pypa/setuptools) |
| pyinstaller | GPL-2.0-or-later with bootloader exception | Desktop packages (`build` group) | [pyinstaller/pyinstaller](https://github.com/pyinstaller/pyinstaller) |
| dmgbuild | MIT | macOS disk images (`build` group) | [dmgbuild/dmgbuild](https://github.com/dmgbuild/dmgbuild) |
| httpx2 | BSD-3-Clause | HTTP client used by the test client (`dev` group) | [pydantic/httpx2](https://github.com/pydantic/httpx2) |
| ruff | MIT | Python lint (`dev` group) | [astral-sh/ruff](https://github.com/astral-sh/ruff) |
| seiso | MIT | Documentation checks (`dev` group) | [scarletkc/seiso](https://github.com/scarletkc/seiso) |
| uv | Apache-2.0 OR MIT | Python environments and lock files | [astral-sh/uv](https://github.com/astral-sh/uv) |
| setup-uv | MIT | Installing uv in CI | [astral-sh/setup-uv](https://github.com/astral-sh/setup-uv) |
| grpcio-tools | unverified | Generating the committed CloudDrive2 message code | [grpc/grpc](https://github.com/grpc/grpc) |
| vite | MIT | Frontend build | [vitejs/vite](https://github.com/vitejs/vite) |
| tailwindcss | MIT | Utility CSS generation | [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) |
| @tailwindcss/vite | MIT | Tailwind CSS Vite plugin | [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) |
| typescript | Apache-2.0 | Type checking | [microsoft/TypeScript](https://github.com/microsoft/TypeScript) |
| @types/react | MIT | React type definitions | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| @types/react-dom | MIT | React DOM type definitions | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| @types/d3-sankey | MIT | d3-sankey type definitions | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| oxlint | MIT | JavaScript and TypeScript lint | [oxc-project/oxc](https://github.com/oxc-project/oxc) |
| oxc-parser | MIT | Source text checks for interface copy | [oxc-project/oxc](https://github.com/oxc-project/oxc) |
| @shadcn/lint | MIT | Design rules for React sources | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) |
| outtrue | MIT | Design-system lint rules for React sources | [jakubkrehel/outtrue](https://github.com/jakubkrehel/outtrue) |
| vitest | MIT | Frontend unit tests | [vitest-dev/vitest](https://github.com/vitest-dev/vitest) |
| happy-dom | MIT | DOM implementation for frontend tests | [capricorn86/happy-dom](https://github.com/capricorn86/happy-dom) |
| playwright-core | Apache-2.0 | Browser tests | [microsoft/playwright](https://github.com/microsoft/playwright) |
| @sentry/vite-plugin | MIT | Debug IDs and source maps at build time | [getsentry/sentry-javascript-bundler-plugins](https://github.com/getsentry/sentry-javascript-bundler-plugins) |
| @sentry/cli | FSL-1.1-MIT | Local source map resolution and explicit upload | [getsentry/sentry-cli](https://github.com/getsentry/sentry-cli) |
| agentation | PolyForm-Shield-1.0.0 | Local interface annotation tool; separate build, not shipped | [agentation on npm](https://www.npmjs.com/package/agentation) |
| Meson | Apache-2.0 | Compiling macOS media tools | [mesonbuild/meson](https://github.com/mesonbuild/meson) |
| Ninja | Apache-2.0 | Compiling macOS media tools | [ninja-build/ninja](https://github.com/ninja-build/ninja) |
| pkgconf (PyPI package) | MIT | Compiling macOS media tools | [pkgconf on PyPI](https://pypi.org/project/pkgconf/) |
| NASM | BSD-2-Clause | Compiling macOS media tools | [netwide-assembler/nasm](https://github.com/netwide-assembler/nasm) |
| Inno Setup | Inno Setup License | Windows installer | [jrsoftware.org](https://jrsoftware.org/isinfo.php) |
| glab | MIT | GitLab releases from CI | [gitlab-org/cli](https://gitlab.com/gitlab-org/cli) |
| rclone | MIT | Uploading release files to Cloudflare R2 | [rclone/rclone](https://github.com/rclone/rclone) |
| GitHub CLI | MIT | Releases, project board and pull request checks | [cli/cli](https://github.com/cli/cli) |
| actionlint | MIT | Checking GitHub Actions workflows | [rhysd/actionlint](https://github.com/rhysd/actionlint) |
| dockerhub-description | MIT | Docker Hub overview text | [peter-evans/dockerhub-description](https://github.com/peter-evans/dockerhub-description) |
| watchtower | Apache-2.0 | Optional one-click Docker updates (`compose.yaml` profile, separate container) | [nicholas-fedor/watchtower](https://github.com/nicholas-fedor/watchtower) |

## Interoperability: services and specifications

Peach talks to these services or follows these formats. No code is copied from them.

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| CloudDrive2 | n/a (service); the official proto subset in the repository is unverified | Mounted cloud drives, cloud downloads, proxy settings | [clouddrive2.com](https://www.clouddrive2.com/) |
| Gfriends | n/a (no license declared; read remotely, not redistributed) | Avatar candidate index | [gfriends/gfriends](https://github.com/gfriends/gfriends) |
| Jav-Actors-Mapping | n/a (no license declared; private input, not redistributed) | Performer name mapping | [li-peifeng/Jav-Actors-Mapping](https://github.com/li-peifeng/Jav-Actors-Mapping) |
| r18.dev | n/a (service) | Metadata and first avatars | [r18.dev](https://r18.dev/) |
| Sentry | n/a (service) | Optional remote diagnostics, envelope format | [develop.sentry.dev](https://develop.sentry.dev/sdk/foundations/envelopes/) |
| SubtitleCat | n/a (service) | Online Chinese subtitles | [subtitlecat.com](https://www.subtitlecat.com/) |
| GitHub REST and GraphQL APIs | n/a (service) | Releases, artifacts, project board, feedback | [docs.github.com](https://docs.github.com/en/rest) |
| GitLab API | n/a (service) | Mirrored releases and packages | [docs.gitlab.com](https://docs.gitlab.com/api/) |
| Cloudflare R2 and Quick Tunnel | n/a (service) | Release downloads, remote access | [developers.cloudflare.com](https://developers.cloudflare.com/) |
| Anthropic, OpenAI, DeepSeek and OpenCode APIs | n/a (service) | Optional AI connections that use your own account; OpenAI Chat Completions and Anthropic Messages are also the protocols for custom providers | [platform.claude.com](https://platform.claude.com/docs/en/api/overview), [platform.openai.com](https://platform.openai.com/docs/api-reference), [api-docs.deepseek.com](https://api-docs.deepseek.com/), [opencode.ai](https://opencode.ai/) |
| Magpie | MIT (separate program on your machine, not bundled) | Optional local AI gateway preset on the OpenAI connection: default loopback port, OpenAI Chat Completions, model catalog and the `magpie-<app>` key convention | [yetone/magpie](https://github.com/yetone/magpie) |
| Docker Registry HTTP API | n/a (specification) | Checking for container image updates | [distribution spec](https://distribution.github.io/distribution/spec/api/) |
| Tampermonkey GM API | n/a (specification) | Userscript storage and requests | [tampermonkey.net](https://www.tampermonkey.net/documentation.php) |
| qBittorrent WebAPI v2 | n/a (specification) | Local downloads | [qBittorrent wiki](https://github.com/qbittorrent/qBittorrent/wiki) |
| Torznab 1.3 | n/a (specification) | Resource indexers (Prowlarr, Jackett) | [torznab.github.io](https://torznab.github.io/spec-1.3-draft/) |
| WebDAV (RFC 4918) | n/a (specification) | PikPak moves | [RFC 4918](https://www.rfc-editor.org/rfc/rfc4918) |
| WebVTT | n/a (specification) | Subtitles | [W3C WebVTT](https://www.w3.org/TR/webvtt1/) |
| Kodi, Jellyfin and Plex naming and NFO conventions | n/a (specification) | Local NFO import, multi-part and extras naming | [Kodi wiki](https://kodi.wiki/view/NFO_files/Movies) |
| Schema.org Person and Role | n/a (specification) | Occupation and role model | [schema.org](https://schema.org/Person) |
| Linux DRM fdinfo, `/proc/self/mountinfo`, XNU libproc | n/a (operating system interfaces) | Task resource readings, mount detection | [kernel.org](https://docs.kernel.org/gpu/drm-usage-stats.html) |
| FreeDesktop Trash and NAS vendor directory names | n/a (specification) | Skipping system directories during scans | [FreeDesktop Trash](https://specifications.freedesktop.org/trash/1.0/) |

## Referenced projects (no code copied)

Peach consulted these projects for protocols, data models or algorithms at pinned revisions and wrote its own implementation. Licenses were checked at the revision consulted. Evidence snapshots live in `docs/reference-snapshots/` and are locked by `docs/reference-sources.json`.

| Name | License | Used for | Source |
| --- | --- | --- | --- |
| OpenAver | MIT | Tag IDF recommendations, reachability probing, DMM GraphQL queries, custom source format | [slive777/OpenAver](https://github.com/slive777/OpenAver) |
| Javinizer-Go | MIT | DMM cover mapping, FC2 fields, organizer boundaries; historical snapshots | [javinizer/javinizer-go](https://github.com/javinizer/javinizer-go) |
| MetaTube SDK | Apache-2.0 | Source identity and field model, main-face clustering | [metatube-community/metatube-sdk-go](https://github.com/metatube-community/metatube-sdk-go) |
| MDCx | GPL-3.0 | Prestige API and JavDB protocol facts | [sqzw-x/mdcx](https://github.com/sqzw-x/mdcx) |
| SakuraMedia and sakuramediabe | GPL-3.0 for the revisions consulted in September 2026, PolyForm Noncommercial 1.0.0 for those consulted in October; no longer tracked | Diagnostics layout, Torznab handling, subtitle pairing, cover geometry, stalled download rechecks, kept duplicate groups | [tinypinglite/sakuramediabe](https://github.com/tinypinglite/sakuramediabe) |
| NeoAVDC | MIT | Release code edge cases, subtitle file pairing, cover geometry | [haoo999/NeoAVDC](https://github.com/haoo999/NeoAVDC) |
| gallery-dl | GPL-2.0 | XenForo, Iwara, Rule34 and Paheal protocol evidence | [mikf/gallery-dl](https://github.com/mikf/gallery-dl) |
| yt-dlp | Unlicense | Iwara listing model; the Unlicense file signature algorithm is reused | [yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp) |
| PixivUtil2 | BSD-2-Clause | FANBOX post data model | [Nandaka/PixivUtil2](https://github.com/Nandaka/PixivUtil2) |
| Stash CommunityScrapers | AGPL-3.0 | Babepedia and Vixen field evidence | [stashapp/CommunityScrapers](https://github.com/stashapp/CommunityScrapers) |
| stash-box | MIT | StashDB GraphQL schema | [stashapp/stash-box](https://github.com/stashapp/stash-box) |
| ThePornDB Jellyfin plugin | MIT | ThePornDB REST requests | [ThePornDatabase/Jellyfin.Plugin.ThePornDB](https://github.com/ThePornDatabase/Jellyfin.Plugin.ThePornDB) |
| theporndb-mcp | MIT | ThePornDB response model | [achenglike/theporndb-mcp](https://github.com/achenglike/theporndb-mcp) |
| IwaraTool | MIT | Iwara tag model | [Moeary/IwaraTool](https://github.com/Moeary/IwaraTool) |
| PotPlayer JAV Chinese subtitles plugin | MIT | SubtitleCat source and language choice | [736368217/PotplayerJavChineseSubs_subtitlecat](https://github.com/736368217/PotplayerJavChineseSubs_subtitlecat) |
| BugDrop | MIT | Feedback to GitHub issues with images | [bugdrophq/bugdrop](https://github.com/bugdrophq/bugdrop) |
| JavBoss | GPL-3.0 | Container image update check | [Solr159/JavBoss](https://github.com/Solr159/JavBoss) |
| javm | unverified | Library health counts and lists | javm |
| Jellyfin `Emby.Naming` | GPL-3.0-only | Extras and trailer naming rules | [jellyfin/jellyfin](https://github.com/jellyfin/jellyfin) |
| BtbN FFmpeg-Builds | MIT | Cross-compiling AMF and libvpl | [BtbN/FFmpeg-Builds](https://github.com/BtbN/FFmpeg-Builds) |
| CleanFnOS | n/a (no license declared) | fnOS recycle bin path | [kyeo-hub/CleanFnOS](https://github.com/kyeo-hub/CleanFnOS) |
| HackBrowserData | MIT | Browser profile locations | [moonD4rk/HackBrowserData](https://github.com/moonD4rk/HackBrowserData) |
| OpenList | AGPL-3.0 | STRM behavior | [OpenListTeam/OpenList](https://github.com/OpenListTeam/OpenList) |
| Open Claude UI | MIT | Design guidelines | [Caho1/open-claude-ui](https://github.com/Caho1/open-claude-ui) |
| Base UI | MIT | Interaction patterns | [mui/base-ui](https://github.com/mui/base-ui) |
| use-gesture | MIT | Rubber-band formula | [pmndrs/use-gesture](https://github.com/pmndrs/use-gesture) |
| CPython | PSF-2.0 | venv launcher protocol, Proactor cleanup | [python/cpython](https://github.com/python/cpython) |

## License texts

| Location | Contents |
| --- | --- |
| [LICENSE](LICENSE) | Peach (AGPL-3.0-or-later) |
| `web/vendor/*-LICENSE.txt` | BoardUI, EvilCharts, loading.dev, d3-sankey, Lucide, Health Icons, Phosphor, Remix Icon |
| `web/vendor/<package>/<version>/LICENSE` | Video.js (with hls.js and dash.js notices), Swiper, Inter |
| `resources/licenses/` | hls.js, dash.js and Skullet license texts used when vendoring |
| `docs/licenses/` | pyahocorasick |
| `docs/reference-snapshots/upstream/` | License texts of locked reference snapshots |
| Desktop packages and corresponding source archives | FFmpeg, x264, dav1d, libvpl, AMF and NVIDIA headers, MinGW-w64 and GCC runtime, untrunc, face models, WebView2 SDK, Sparkle, amane environment |
| Python and npm packages | The license file inside each package's own distribution (wheel `dist-info`, npm package directory) |
