# README 维护

[English](../../maintain/README_MAINTENANCE.md) · **简体中文**

这份文档写给维护项目首页的维护者：README 什么时候改、改的时候拿什么核对事实、公开画面能放什么，以及结构取舍参照了什么。默认入口 `README.md` 使用英文，简体中文版为 `README.zh-CN.md`。具体功能、参数和交互的变化写进变更日志或专题文档，不写进 README。

## 维护范围

README 面向初次访问项目的人，依次讲它是什么、界面导览与截图、能做什么、怎么装、常见问题、问题反馈和文档入口。只有核心能力概括、安装入口、平台支持或必要限制需要修正时才改 README。

1. 先判断这次改动是否影响 README 的核心介绍；需要修改时，按下面的[核验入口](#核验入口)核对事实。
2. 中英文同批修改，平台支持、安装方式和能力限制保持一致；保留使用入口和安全说明。
3. 用 documd 生成当前稿的可视化预览，确认后再推送。
4. 按 [文档与界面文案](../dev/WRITING.md#检查与复核) 检查，再运行 [正式测试入口](../dev/TESTING.md#正式入口)。

写法规则：

- 用使用者的话写：说能做什么、会不会动文件，不写数据库内部结构、[候选](../dev/GLOSSARY.md)、[实体](../dev/GLOSSARY.md)这类内部概念；内部机制与开发流程只留链接。
- 主线能力、已安装的运行状态和发行制品分别以实现、本机健康检查和 Releases 为准。README 不写本机 IP、端口归属、真实馆藏数字或会变的版本号。
- 下载直链里的版本号由 `scripts/release_tag.py --ship` 在 Release 制品上传完后改写并单独提交；中断时用 `--point-readme --apply` 补做。
- README 改动和代码一样经 PR 交付。

## 核验入口

| 内容 | 核验入口 |
| --- | --- |
| Python 与桌面命令 | `pyproject.toml`、`src/peach/cli.py`、`src/peach/tray.py` |
| 前端工具与产物 | `frontend/package.json`、[前端](../dev/FRONTEND.md) |
| 桌面包与平台范围 | [Windows 安装](../deploy/INSTALL_WINDOWS.md)、[macOS 安装](../deploy/INSTALL_MACOS.md)、[Docker](../deploy/DOCKER.md)、`.github/workflows/release.yml` |
| 当前行为与已部署范围 | 实现与测试、[运行与配置](../deploy/OPERATIONS.md)、[公开路线图](https://github.com/orgs/peach-mitao/projects/7) |
| 来源、配置与数据边界 | [支持的来源](../guide/SOURCES.md)、[配置参考](../deploy/CONFIGURATION.md)、[CloudDrive](../guide/CLOUDDRIVE.md) |

自动检查：

| 检查 | 守什么 |
| --- | --- |
| `tests/test_readme_contracts.py` | 两份 README 的 Python 下限、语言入口与安装声明一致；下载直链指向当前版本或它之前的那一个版本 |
| `tests/test_repo_hygiene.py` | `docs/assets/` 只收少量演示视频，单个文件不超过上限 |
| seiso 与文案检查 | 链接与文字，见 [检查与复核](../dev/WRITING.md#检查与复核) |

## 公开素材边界

README、教程与官网的截图取自演示库，不取自真实馆藏。用分类模型从真实馆藏里筛「看起来无害」的帧不能替代：筛出来的多是黑场与标题卡，卡片上的番号、姓名与厂牌照样泄露来源。项目定位与公开附件的总规则见 [公开与私有记录](../dev/WRITING.md#公开与私有记录)。

- README 复用官网已发布的电影演示库截图，展示馆藏、人物、关注、统计与播放器；界面导览链接到官网 `#live`，只嵌入已核对内容、来源和许可的视频。
- 截图与文案区分演示数据、实际功能和影片访问权，保留来源的年龄、地区和访问限制，不把外部来源的访问权说成 Peach 提供的能力。
- 展示素材的来源、署名与许可链接到官网 [素材来源与许可](https://peach.video/credits/)；软件许可不替代第三方素材许可。
- 公开画面不得出现访问凭据、局域网地址、隧道地址、文件系统完整路径或个人馆藏。
- 截图由官网静态资源提供 WebP 展示图与无损 PNG 原图，README 的图片链接指向 PNG，不用 Release 附件的下载地址。WebP 展示图小于 4 MB，并核验 GitHub 图片代理能返回图片、浏览器能完整解码；原图保持 3840×2160。更新链接时核对官网实际发布的范围，不能只因本地文件存在就认为线上可用。
- 截图不进仓库：`resources/` 会整个打进安装包。仓库里确需留存的少量演示视频（mp4、webm）放 `docs/assets/`，单个文件压到 8 MB 以内。

本地测试、性能基准和临时截图用的演示库由生成器产生，用法与人像清单规则见 [演示数据集](../dev/DEMO_DATASET.md)。生成器的人像模式不作为公开 README 的素材来源。

## 参考依据

结构或品牌调整时，重读已登记的参考快照；上游变化只作参考，能力说明以实际实现为准。参考原文的地址、取得日期与 SHA-256 登记在 `docs/reference-sources.json` 的 `readme-*` 条目，快照只为取证，保留原文及上游许可入口。

- **结构**：参照 Immich、Bruno、Hoppscotch 的 README，采用短定位、小尺寸具象 Logo、集中下载导航和精简能力分组。只用 Peach 自有图标，不复制外部商标、截图、功能承诺或宣传内容。
- **信息顺序**：参照映库、OpenAver、amane、Stash、MetaTube、MDCx 等同类项目，页头链接行、视频与截图靠前、功能一行一条、下载三步走、常见问题、反馈要附什么。不借文案、截图和附加使用条款，Peach 的边界以 AGPL 与 [安全说明](../../../SECURITY.zh-CN.md) 为准。
- **篇幅**：参照 amane 的一行一功能与安装入口、SakuraMedia 的主图与折叠截图。README 保留一行一条的特色、安装表、文档导航和必要限制；参数、缓存、任务恢复、诊断与升级细节由专题文档承载。
- **截图**：五张电影演示库截图，首页主图直接展示，其余四张折叠；WebP 均链接 PNG 原图。
- **Star 历史**：由 `scripts/render_star_history.py` 按逐日记录生成，横轴从第一个 Star 开始，蜜桃色霓虹描边、线性绝对值坐标，分深浅主题。独立的 GitHub Actions（`.github/workflows/star-history.yml`）每日生成 SVG，只写入 `star-history` 分支，README 不承诺即时刷新。
