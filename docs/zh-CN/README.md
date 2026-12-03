# Peach 文档

[English](../README.md) · **简体中文**

这里是仓库文档的地图，按「你是谁」分组。每份文档只写给一类读者；项目介绍与下载入口见 [README](../../README.zh-CN.md)，按任务查找的使用帮助见 [peach.video/help](https://peach.video/help/)。

| 你想做什么 | 从哪里开始 |
| --- | --- |
| 装起来用 | [Windows](deploy/INSTALL_WINDOWS.md)、[macOS](deploy/INSTALL_MACOS.md)、[Docker / NAS](deploy/DOCKER.md)、[从源码运行](deploy/INSTALL_SOURCE.md) |
| 某部片刮不到资料 | [支持的来源](guide/SOURCES.md) |
| 页面打不开、要反馈问题 | [故障排查](guide/TROUBLESHOOTING.md)、[诊断与数据分享](guide/DIAGNOSTICS.md) |
| 改代码、提 PR | [参与 Peach](../../CONTRIBUTING.zh-CN.md)、[开发上手](dev/DEVELOPING.md) |
| 弄清为什么这样设计 | [总体架构](dev/ARCHITECTURE.md)、[决策记录索引](adr/README.md) |

## 使用功能（`guide/`）

写给使用 Peach 的人：功能怎么用，出了问题怎么办。

| 文档 | 内容 |
| --- | --- |
| [支持的来源](guide/SOURCES.md) | 从哪些站取资料与封面，各需要什么配置，刮不到时看什么 |
| [自定义元数据来源](guide/CUSTOM_SOURCES.md) | 接入自己的资料接口 |
| [CloudDrive 配置与调优](guide/CLOUDDRIVE.md) | 挂载 115、PikPak 等网盘 |
| [SMB 媒体来源](guide/SMB.md) | 添加 NAS 共享目录 |
| [本地下载](guide/LOCAL_DOWNLOAD.md) | 把磁力交给 qBittorrent |
| [资源搜索配置](guide/RESOURCE_SEARCH.md) | 配置磁力与资源索引器 |
| [外部播放器与 VR](guide/EXTERNAL_PLAYERS.md) | 用外部播放器打开影片 |
| [目录浏览](guide/DIRECTORY_BROWSING.md) | 按文件夹浏览馆藏 |
| [浏览器添加 JAV](guide/JAV_BROWSER.md) | 用户脚本在资料站上直接添加作品 |
| [JAV 发现与想要](guide/JAV_DISCOVERY.md) | 按口味推荐作品，用「想要」清单定时查资源 |
| [界面：通知、新手教程与自定义](guide/INTERFACE.md) | 通知中心与浏览器、桌面提醒，新手教程，工具栏、导航、表格列、框选、右键菜单和查找框的用法，各项设置保存在哪里 |
| [名册](guide/ROSTER.md) | 新建艺人、厂牌、系列、事务所和标签，按搜索或文件夹归类视频，编辑名称、别名、简介与档案图片 |
| [管理标签](guide/TAG_MANAGEMENT.md) | 合并、改名与隐藏标签 |
| [口味](guide/TASTE.md) | 口味画像读哪些记录，怎么导入浏览器历史 |
| [AI 功能](guide/AI.md) | 连接 AI 服务，用 AI 助手查问题、搜索和处理馆藏，会发给 AI 服务的内容 |
| [诊断与数据分享](guide/DIAGNOSTICS.md) | 反馈入口、诊断报告内容、可选遥测与怎么关闭 |
| [故障排查](guide/TROUBLESHOOTING.md) | 页面打不开、设置文件出错、数据库恢复 |

## 安装与运行（`deploy/`）

写给把 Peach 装到自己机器或 NAS 上的人。

| 文档 | 内容 |
| --- | --- |
| [Windows 安装与首次使用](deploy/INSTALL_WINDOWS.md) | 安装包、首次设置、更新与卸载 |
| [macOS 安装包](deploy/INSTALL_MACOS.md) | 安装、首次打开、更新与卸载 |
| [Docker 部署](deploy/DOCKER.md) | NAS 与容器部署、路径、硬件转码、更新 |
| [从源码运行](deploy/INSTALL_SOURCE.md) | 用 uv 从源码启动 |
| [日常使用与维护](deploy/OPERATIONS.md) | 首次设置、扫描、播放与转码、按模板整理文件与回滚、存储、备份与恢复 |
| [配置参考](deploy/CONFIGURATION.md) | 设置文件、路径映射、环境变量、命令行 |
| [网络访问](deploy/NETWORK_ACCESS.md) | 访问地址、证书、IPv6、从外网访问 |
| [安全政策](../../SECURITY.zh-CN.md) | 访问密码与口令规则、网络暴露边界、漏洞报告 |

## 开发（`dev/`）

写给改代码的贡献者。项目术语见 [术语表](dev/GLOSSARY.md)。

| 文档 | 内容 |
| --- | --- |
| [开发上手](dev/DEVELOPING.md) | 准备环境、跑起来、改代码要守的规则、提交与 PR |
| [总体架构](dev/ARCHITECTURE.md) | 由哪几块组成、数据怎么流动、明确不做什么 |
| [代码导航](dev/CODEBASE_MAP.md)、[开发检索指南](dev/CODE_SEARCH.md) | 按能力找源码入口与对应测试 |
| [测试](dev/TESTING.md)、[测试运行器](dev/TEST_RUNNER.md) | 测试入口与写法；运行器的内部机制 |
| [依赖与复用政策](dev/DEPENDENCY_POLICY.md) | 引入依赖的条件、必须复用与必须自研的部分 |
| [文档与界面文案](dev/WRITING.md)、[界面文字与翻译](dev/I18N.md) | 文档放哪、怎么写；界面文字的中英文流程 |
| [术语表](dev/GLOSSARY.md) | 项目内部用语的定义 |

前端与界面：

| 文档 | 内容 |
| --- | --- |
| [前端结构与开发](dev/FRONTEND.md) | 前端的组成、共享状态、构建与新增页面 |
| [页面地址](dev/ROUTES.md)、[API 参考](dev/API.md) | 页面路由与 `/api/*` 约定 |
| [设计准则](dev/DESIGN_GUIDELINES.md) | 界面为什么这样做、怎样算好 |
| [界面组件契约](dev/UI_COMPONENT_CONTRACTS.md) | 用哪个组件、哪个状态怎么表现 |
| [BoardUI 对照](dev/BOARD_UI.md) | 各控件对应的 BoardUI 条目与主动差异 |
| [界面验收预览](dev/UI_PREVIEW.md) | 起一份给人确认的界面预览 |
| [新手教程](dev/ONBOARDING.md) | 教程中心的实现与维护 |

资料采集与媒体：

| 文档 | 内容 |
| --- | --- |
| [写一个来源解析器](dev/PARSER_CONTRACT.md) | 解析器接口、失败分类、登记与测试 |
| [来源链如何运作](dev/SCRAPING_INTERNALS.md) | 内容分类、何时停止、限流与缓存 |
| [名称、身份与番号](dev/IDENTITY.md) | 规范名与别名、合并、番号识别 |
| [头像与标识](dev/AVATARS_AND_LOGOS.md) | 头像与厂牌标识的来源和合成规则 |
| [封面取景与官方封面](dev/COVER_ARTWORK.md) | 封面裁切与官方封面的取用 |
| [关注来源](dev/FOLLOWS.md) | 关注功能读哪些来源、怎么去重 |
| [运行时内部机制](dev/RUNTIME_INTERNALS.md) | 首次设置、长时任务、容量保护、升级后自动处理 |
| [诊断实现](dev/DIAGNOSTICS_INTERNALS.md) | 诊断包格式与远程诊断的实现约束 |
| [媒体缓存](dev/MEDIA_CACHE.md)、[时间轴预览](dev/VIDEO_PREVIEWS.md) | 远程媒体在本机怎样缓存；进度条认哪些现成的预览文件 |
| [CloudDrive 官方 API 接入](dev/CLOUDDRIVE_API.md) | 与 CloudDrive 的接口约定 |
| [实体事实种子](dev/SEED.md)、[演示数据集](dev/DEMO_DATASET.md) | 随包资料包；生成演示用小馆藏 |
| [Stash 遗留数据](dev/STASH.md) | 从 Stash 迁入的数据有哪些已知问题 |

## 维护（`maintain/`）

写给维护者：发版、构建、处理 issue。普通贡献不需要读。

| 文档 | 内容 |
| --- | --- |
| [发版](maintain/RELEASING.md)、[构建安装包](maintain/BUILDING.md) | 定版、签名、发布；Windows 与 macOS 构建 |
| [分诊与标签](maintain/TRIAGE.md)、[项目看板](maintain/PROJECT_BOARD.md) | 处理 issue 与 PR；看板同步规则 |
| [社区补丁采纳记录](maintain/ADOPTED_PATCHES.md) | 部分采纳或改写采纳的社区补丁 |
| [README 维护](maintain/README_MAINTENANCE.md) | README 的范围、核验入口与公开素材边界 |
| [维护者采集脚本](maintain/HARVESTS.md) | 一次性采集与整理脚本手册 |
| [资料包发布](maintain/SEED_RELEASE.md) | 导出、复核与发布资料包 |
| [遥测与反馈后台](maintain/TELEMETRY_BACKEND.md) | Sentry、PostHog 与反馈接收配置 |
| [本机运行实例](maintain/LOCAL_RUNTIME.md) | 维护者本机实例的重启与维护脚本 |

## 决策、许可与其他

| 文档 | 内容 |
| --- | --- |
| [架构决策记录](adr/README.md) | 全部 ADR 的索引，按主题分组 |
| [第三方组件与许可](../../THIRD_PARTY_NOTICES.zh-CN.md) | 用到的开源组件、素材与各自的许可 |
| [名称与标识](TRADEMARKS.md) | Peach 名称与图标的使用政策 |
| [变更日志](../../CHANGELOG.md) | 每个版本的变化 |
| `reference-snapshots/` | 界面与协议的取证记录、上游原文快照，登记在 `reference-sources.json` |
