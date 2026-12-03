<p align="center"><img src="resources/peach-logo-128.png" alt="Peach" width="88"></p>

# Peach

本地优先的影片刮削与媒体管理工具。

[官网](https://peach.video) · [下载](#下载与使用) · [在线演示](https://demo.peach.video) · [文档](#文档) · [Telegram 频道](https://t.me/peach_mitao) · [English](README.md)

[![Release](https://img.shields.io/github/v/release/peach-mitao/peach?include_prereleases&sort=semver&label=release&logo=github)](https://github.com/peach-mitao/peach/releases)
[![CI 流水线](https://img.shields.io/github/actions/workflow/status/peach-mitao/peach/test.yml?branch=master&label=CI&logo=githubactions&logoColor=white)](https://github.com/peach-mitao/peach/actions/workflows/test.yml)
[![许可证](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue?logo=gnu&logoColor=white)](LICENSE)
[![翻译进度](https://hosted.weblate.org/widget/peach/svg-badge.svg)](https://hosted.weblate.org/engage/peach/)
[![Windows x64](https://img.shields.io/badge/Windows-x64-0078D4)](docs/zh-CN/deploy/INSTALL_WINDOWS.md)
[![macOS DMG](https://img.shields.io/badge/macOS-DMG-555555?logo=apple&logoColor=white)](docs/zh-CN/deploy/INSTALL_MACOS.md)
[![年龄限制](https://img.shields.io/badge/age-18%2B-555555)](#许可证)

## 截图

[![影片馆藏：搜索、筛选与海报墙](https://peach.video/assets/screenshots/home-wide-20261118-2-1280.webp)](https://peach.video/assets/screenshots/home-wide-20261118-2.png)

电影演示资料，来源与许可见[素材说明](https://peach.video/credits/)。

<details>
<summary>更多截图</summary>

**人物与作品**

[![查理·卓别林的资料与作品](https://peach.video/assets/screenshots/profile-wide-20261118-2-1280.webp)](https://peach.video/assets/screenshots/profile-wide-20261118-2.png)

**创作者关注**

[![创作者关注与作品更新](https://peach.video/assets/screenshots/follow-wide-20261118-2-1280.webp)](https://peach.video/assets/screenshots/follow-wide-20261118-2.png)

**馆藏统计**

[![馆藏、存储与观看统计](https://peach.video/assets/screenshots/stats-wide-20261118-2-1280.webp)](https://peach.video/assets/screenshots/stats-wide-20261118-2.png)

**播放器**

[![Big Buck Bunny 播放器](https://peach.video/assets/screenshots/play-wide-20261118-2-1280.webp)](https://peach.video/assets/screenshots/play-wide-20261118-2.png)

</details>

## 能做什么

- **影片刮削**：识别影片编号，读取 NFO，多来源补齐标题、演员、厂牌和封面，保留人工修改。
- **本地与网盘**：统一浏览本地硬盘、SMB、已挂载网盘和 PikPak 媒体库，也可以按文件夹浏览，搜索、重命名和移动文件。
- **播放与记录**：网页与外部播放器、字幕、倍速、旋转、续播、画中画和时间轴预览。
- **关注与发现**：订阅人物与创作者更新，发现作品，管理「想要」清单。
- **云下载与本地下载**：按影片编号查找或提交磁力，可交给 115、PikPak 或 qBittorrent，下载完成后整理入库。
- **馆藏管理**：新建人物、厂牌、系列和标签并批量归类影片；管理重复文件、多版本与分卷；按女优批量永久删除影片，保留人物档案和照片。资料和观看记录保存在本机。
- **AI 助手**：连接自己的 AI 服务账户（Claude、OpenAI、DeepSeek、OpenCode 或兼容接口），用自然语言搜索馆藏、翻译标题和简介、给出待确认的标签建议，并在同一对话里解答使用问题。
- **任务中心**：暂停、继续或取消本机后台任务，查看可取得的各任务 CPU、GPU 与下载活动。

## 下载与使用

| 方式 | 入口 |
| --- | --- |
| Windows x64 | [安装版](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-windows-x64-setup.exe) · [免安装版](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-windows-x64.zip) |
| macOS | [Apple Silicon / ARM64](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-macos-arm64.dmg) · [Intel / x86_64](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-macos-x86_64.dmg) |
| Docker / NAS | [部署说明](docs/zh-CN/deploy/DOCKER.md) |
| 源码运行 | [安装步骤](docs/zh-CN/deploy/INSTALL_SOURCE.md)，需要 Git、uv 和 Python 3.14+ |

安装后选择媒体目录，扫描后即可浏览与播放。Windows 测试包没有代码签名。macOS 测试包使用临时签名，尚未完成 Apple 公证。打开前请核对下载文件，详见 [Windows 指南](docs/zh-CN/deploy/INSTALL_WINDOWS.md) 与 [macOS 指南](docs/zh-CN/deploy/INSTALL_MACOS.md)。

## 文档

- [使用帮助](https://peach.video/help/)按任务查找安装、网络访问、存储、网盘和排障说明。
- [文档地图](docs/zh-CN/README.md)按读者列出仓库里的全部文档。
- [日常使用与维护](docs/zh-CN/deploy/OPERATIONS.md)涵盖首次设置、扫描、播放、备份和升级，[配置参考](docs/zh-CN/deploy/CONFIGURATION.md)和[网络访问](docs/zh-CN/deploy/NETWORK_ACCESS.md)说明设置项与访问方式。
- [支持的来源](docs/zh-CN/guide/SOURCES.md)、[本地下载](docs/zh-CN/guide/LOCAL_DOWNLOAD.md)、[AI 助手](docs/zh-CN/guide/AI.md)和[外部播放器](docs/zh-CN/guide/EXTERNAL_PLAYERS.md)说明各项功能的用法。
- [故障排查](docs/zh-CN/guide/TROUBLESHOOTING.md)和[诊断与数据分享](docs/zh-CN/guide/DIAGNOSTICS.md)说明出问题时怎么办、反馈时如何收集信息，版本变更见[更新日志](CHANGELOG.md)。

参与开发：[贡献说明](CONTRIBUTING.zh-CN.md) · [开发上手](docs/zh-CN/dev/DEVELOPING.md) · [测试](docs/zh-CN/dev/TESTING.md)

## 问题反馈

[提交问题或建议](https://github.com/peach-mitao/peach/issues/new/choose)，附版本、复现步骤与报错。公开截图使用演示资料，遮盖隐私；不要上传影片或数据库。安全问题按[安全政策](SECURITY.zh-CN.md)私下报告。

## 参与翻译

Peach 的界面翻译在 [Hosted Weblate](https://hosted.weblate.org/engage/peach/) 上进行。现有英文是 AI 初稿，欢迎提建议和投票。做法见[贡献说明](CONTRIBUTING.zh-CN.md#翻译)。

## 相关项目

Peach 直接配合这些项目使用：

- [amane](https://github.com/sqzw-x/amane)：抓取厂牌站与镜像站，作为独立子进程运行
- [Gfriends](https://github.com/gfriends/gfriends)：女优头像候选
- [CloudDrive2](https://www.clouddrive2.com/)：网盘挂载与云下载

实现时参考过 [MDCx](https://github.com/sqzw-x/mdcx)、[Javinizer-Go](https://github.com/javinizer/javinizer-go)、[MetaTube](https://github.com/metatube-community/metatube-sdk-go)、[OpenAver](https://github.com/slive777/OpenAver) 等同类项目，感谢这些作者。全部第三方组件、参考项目与许可见[第三方声明](THIRD_PARTY_NOTICES.zh-CN.md)。

## Star 历史

<a href="https://github.com/peach-mitao/peach/tree/star-history">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/peach-mitao/peach/star-history/star-history-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/peach-mitao/peach/star-history/star-history-light.svg">
    <img alt="Peach 累计 Star 数，线性坐标" src="https://raw.githubusercontent.com/peach-mitao/peach/star-history/star-history-light.svg">
  </picture>
</a>

## 许可证

[AGPL-3.0-or-later](LICENSE) · Copyright (C) 2026 The Peach contributors。第三方组件保留各自的许可证。Peach 名称与图标的使用见[名称与标识政策](docs/zh-CN/TRADEMARKS.md)。

仅管理自行持有或获授权使用的媒体，遵守法律、版权及来源平台的访问、年龄和地区限制。Peach 不提供影片资源或付费内容访问权。
