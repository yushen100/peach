# 发版

[English](../../maintain/RELEASING.md) · **简体中文**

这份文档写给维护者，讲怎样把 master 发成一个可下载的版本：什么时候发、依赖升级批次、冻结输入与验证、定版与发布说明审阅、打标签、签名、下载镜像与备份、Docker 镜像、Sentry 的发布侧配置和 README 下载直链换版。安装包怎么构建见 [构建安装包](BUILDING.md)，遥测后台见 [遥测后台](TELEMETRY_BACKEND.md)，测试入口见 [测试](../dev/TESTING.md)。文中的项目术语见 [术语表](../dev/GLOSSARY.md)。

## 发布路径

发布只走 GitHub Actions。`scripts/release_tag.py` 是唯一入口：版本提交 `chore(release): 版本 X` 推上 master 后，Release 工作流（`.github/workflows/release.yml`）对这个提交做一次发布演练，只构建、验收，不发布；`--ship` 等 Test 转绿、演练成功才打标签；标签触发同一工作流，取回同一提交演练出的制品原样发布，不重新构建。依据见 [ADR-0121](../adr/0121-release-rehearsal-and-atomic-publication.md) 与 [ADR-0127](../adr/0127-verified-release-artifact-promotion.md)。

| 工作流 | 触发 | 作用 |
| --- | --- | --- |
| `test.yml`（Test） | 推送与拉取请求 | `--ship` 与补打标签都要求同一提交最新的 Test 为绿 |
| `release.yml`（Release） | 版本提交、`v*.*.*` 标签、手动 | 版本提交与手动运行：构建并验收候选制品；标签：发布 |
| `docker.yml`（Docker） | 拉取请求与 master 上的镜像相关改动、手动 | 只构建验收镜像，不发布 |
| `upgrade-smoke.yml`（Windows in-place upgrade check） | 手动 | 用已发布制品验证覆盖升级 |
| `gitgud-mirror.yml`（GitGud backup） | master 与标签推送、手动 | 推送代码；手动带标签时备份该版制品 |
| `ghcr-mirror.yml`（Republish to GHCR） | 手动 | 把 Docker Hub 上已发布的版本按摘要复制到 ghcr |
| `dockerhub-readme.yml`（Docker Hub overview sync） | master 上概览变更、手动 | 更新 Docker Hub 概览正文 |

GitGud 只保存代码与发布制品，不跑 CI：`gitgud-mirror.yml` 推送时带 `ci.skip`，仓库里也没有 GitLab 的构建或发布流水线；发布只走 GitHub Actions（[ADR-0183](../adr/0183-github-only-release-pipeline.md)）。

## 什么时候发

`scripts/agent_worktree.py integrate` 不改版本号，只报当前版本，并输出 `release` 字段（`scripts/changelog.py` 的 `due()`）。`due` 为真时提出发布，理由在 `why`：

- 节奏是每周一次（`DUE_DAYS`）。
- 使用者看得见的变更条目攒够 `DUE_ENTRIES` 条时提前；只数变更条目，不数提交。这个条数是没有样本时的保守起点，`due()` 每次报出实际条目数与分组，供积累几次真实发布后校准。
- 破坏性变化和安全修复不等周期。

Claude 与 Codex 的 `Stop` 钩子运行 `scripts/release_due.py --hook-event`：只在主检出、master、工作区干净、这个 master 提交还没提醒过且 `due` 为真时输出一句提醒。已提醒记录在 `<Peach 数据目录>/state/release-due.json`，master 前进后才会再提醒。手工查看用不带参数的 `python scripts/release_due.py`，它只读，不改记录。

## 依赖升级批次

依赖升级是定版前的固定批次。发版授权包含检查、适用升级、兼容修改、派生产物、验证和集成，不能只列出可用更新就进入定版。定版后发现需要改依赖时，先保存发行说明草稿，撤回本轮尚未提交的版本修改，完成升级后重新定版。依赖准入规则见 [依赖政策](../dev/DEPENDENCY_POLICY.md)。

### 发版前的依赖审阅

开工先做只读审阅，再定升级方案，然后才是全量回归与制品构建：

1. 运行 `scripts/release_review.py`（匿名读取 GitHub 元数据时加 `--public-github`），覆盖三份 Python 清单与锁、两份 npm 清单、Docker 镜像、GitHub Actions、按 SHA 固定的运行依赖及登记的参考来源。报告写到 `build/release-review.json`，含提交、时间、差异与逐项错误。网络失败记为「未取得」，其余检查继续。Docker 与 GitHub Actions 的更新以 Dependabot PR 为线索，不能凭空 PR 列表断言全部最新。
2. 用 `scripts/npm_audit.py` 分别审计仓库根和 `frontend`（`--prefix frontend`）。未经补丁核对的 high 或任意 critical 漏洞会阻止发布。
3. 用户手动提供的公开参考正文可以用 `--reference-evidence SOURCE=FILE` 交给本次检查。报告记录取证渠道、原始 URL 与正文 SHA-256；这个参数不修改来源登记、快照或之后发版的默认检查。参考来源的审阅与 `accept` 按 `peach-reference-evidence` 技能执行，人工笔记不被网页覆盖。

经审阅的 npm 临时回移补丁登记在 `scripts/npm-backports.json`：适用目录、包名和版本、公告、固定源码、压缩包路径、SHA-512 完整性和到期时间。审计仍输出完整报告，只有所有高危项都能追溯到已核对的补丁包时才记为 `verified_backport`。未登记的高危、严重漏洞、过期记录、缺失或不匹配的锁及压缩包继续阻止发布。上游修复版可用时升级并移除对应登记。

### 接手 Dependabot 的升级

Dependabot 的 PR 一律在本地接管，不在网页上合：

- npm 的两份清单各有一层派生产物：根 `package.json` 对应 `web/vendor/**` 与 `web/index.html` 的版本注释，`frontend/package.json` 对应 `web/dist/` 的主界面与独立页面包。Dependabot 算不出这些，它的 workflow 拿到的 token 又是只读的，推不回 `dependabot/**`，所以 `npm run check:vendor` 或前端产物检查会失败。这不代表依赖本身有兼容问题。
- uv 与 github-actions 没有派生产物，但 master 在本机集成、通常领先 origin。在网页上合会让两边分叉，回并要在主检出 master 上 merge，会被 `scripts/githooks/` 拒收。

每周的升级在一个隔离[工作树](../dev/GLOSSARY.md)里一次接完：

1. 运行 `scripts/adopt_dependency_bump.py --all-open --co-author '<工具> (<模型>) <厂商 noreply>'`，看它列出的 PR 与各自的清单。
2. 加 `--apply`，按编号从小到大一个 PR 一个提交：取回分支，只把它对清单的改动三方合并套进来，npm 重算派生产物，uv 跑 `uv lock --check`。
3. 两个 PR 改到相邻行时脚本停下，报出冲突文件，并在 `build/adopt-pr-<编号>.txt` 备好提交说明。按它印出的步骤解冲突、重算、提交，再跑一次 `--all-open --apply`；已接管的 PR 按提交说明跳过。
4. 跑 `test.ps1 full`，走 `ready` / `integrate`，推送 master 后按它印出的 `gh pr close` 逐个关 PR。PR 显示为 Closed 而不是 Merged，因为提交是在本地重做的。
5. 同一轮跑 `scripts/check_reference_updates.py check --cadence weekly --diff`，查 Dependabot 管不到的上游：按 SHA 钉住的 amane 是否前移，Peach 直接消费或逐字复制的参考来源是否变化。amane 前移单开分支升级。

单个 PR 用 `--pr <编号>`，流程相同。`.github/dependabot.yml` 把每个生态的 minor 与 patch 合成一个 PR，semver-major 一个包一个 PR，接管前先读变更说明。需要改代码的大版本在隔离工作树完成迁移和验证。

不能升级的依赖逐项记录新旧版本、具体兼容问题、失败证据和恢复条件，其余升级继续完成。运行时遵守平台范围和官方支持周期；参考来源的变化只作证据。

## 冻结输入与验证

1. 完成定向回归和适用的预览确认后，在重型验证之前复核依赖及安全更新，记录提交、清单、锁与固定来源，冻结本批输入。检查未完成或仍有待处理的安全更新时，先处理输入，不启动全量回归或制品构建；冻结检查不能推迟到集成、打包或生产重启之后。
2. 对冻结输入完成 Windows、macOS 正式全量与适用的制品验证，再走 `ready` / `integrate` 和运行核验。同环境的有效测试记录按正式入口复用，只补受变更影响的检查；制品按实际源码、锁、构建入口和目标平台判断能否复用。文档或维护 CLI 的改动不触发运行内容未变的 amane 桥与 Docker 验证制品重建。
3. 冻结后出现的普通更新登记到下一批。发现必须处理的安全更新时单独补充，重新冻结并验证实际受影响的部分，不整批无差别重跑。

### 发布演练验收什么

版本提交触发的 Release 演练在 GitHub 托管 runner 上完成下列验收，全部通过 `--ship` 才打标签。普通 master 推送在 `validate` 作业就结束，不构建安装包；手动运行只构建验收，不上传公开资产。版本发布不取消进行中的同目标运行。

| 作业 | 验收内容 |
| --- | --- |
| `ffmpeg` | 交叉编译 Windows 版 FFmpeg、untrunc 与对应源码包；缓存身份绑定固定源码、构建脚本、工具链与平台，未命中或校验不符时重新构建 |
| `windows` | 用 `uv sync --locked --all-extras` 准备完整依赖，安装目录回归与 PyInstaller 构建共用这份 venv；跑 `test.ps1 -Scope packaging -Focus test_desktop_installer`，构建并拆分发行包 |
| `desktop-smoke` | 不检出完整源码，只下载候选制品：完整 ZIP、由应用更新包与工具包重建的目录、安装包静默安装与卸载、轻量安装包、`smoke_update_tasks.py --apply` 的在途任务保护与覆盖后续跑 |
| `macos` | Apple Silicon（`macos-15`）与 Intel（`macos-15-intel`）各自构建，解释器、依赖与目标架构一致 |
| `macos-smoke` | 只下载候选 DMG：`hdiutil verify`、只读挂载、Applications 链接、许可证、`codesign` 校验、Sparkle 框架、原生架构，再在源码树外运行 `scripts/smoke_macos.py` |
| `docker` | amd64 与 arm64 在原生 runner 上构建，`scripts/smoke_docker.py` 用临时卷验收，并保存镜像与 image ID 记录 |

验收宿主从同一检出的 `scripts/` 加载辅助模块，按发行锁核对随包的 amane 运行时；被测应用启动时清除 `PYTHONPATH`，使用移除开发工具的 PATH。所有数据都在临时目录。

Docker 验收从 Docker Hub 实际发布的 `latest` 和 `edge` 取升级起点，两个标签指向同一镜像时只测一次：先用已发布镜像完成首次设置和样本扫描，再让候选镜像用原测试卷启动，核对鉴权、数据库记录、待执行迁移和迁移前备份。amd64 另用一个固定摘要的旧镜像验证一次跳版升级。

下面两项不在 Release 工作流里，按需手动执行：

- Actions 的「Windows in-place upgrade check」：填写已发布的起始版本、目标版本和目标制品的完整构建提交，分别验证 ZIP 原位解压和安装包原位安装，每种都覆盖默认数据目录与 `PEACH_DATA_ROOT` 指定目录。它使用已发布制品，不重新构建或发布。
- `scripts/smoke_online_update.py` 验证在线更新与失败回滚。

### 旧版客户端升级兼容检查

已装的独立包用自己的代码读新版本的发布条目与更新包，发版时改不了。`scripts/update_compat.py` 用支持范围内每个已发布版本标签里的更新代码原样读这一版：选不中新版本、读不了工具清单，或清单里有旧版不认得、运行时又补不齐的工具时失败（[ADR-0120](../adr/0120-standalone-update-client-compatibility.md)）。

Release 工作流的 `windows` 作业在发行包拆分和增量包生成之后、上传候选制品之前运行这道检查；失败时作业中止，标签没有可发布的演练产物。作业为此做完整检出以取得全部版本标签，取不到标签时检查失败，不跳过。`tests/test_standalone_update.py` 用合成制品覆盖同一套核对逻辑。需要在本机对真实制品核对时，在带全部发布标签的检出里、对拆分后的发行目录运行：

```text
python scripts/update_compat.py --packages release --version <版本>
```

## 定版

在干净的 master 主检出上运行：

```text
python scripts/release_tag.py --bump auto --apply
```

它按上一个版本标签到 HEAD 的区间定档：有 `feat` 提交、带破坏性标记 `!` 的提交，或 `migrations/` 有新文件时推 minor，其余推 patch。major 只在 1.0 那一次手工给 `--bump major`，并另立 ADR（[ADR-0012](../adr/0012-version-and-update-boundary.md)）。版本号只在 `src/peach/__init__.py` 的 `__version__` 里定义，采用 pre-1.0 SemVer，一次发布加一格，所以每个 `X.Y.Z` 都有一份能下载的制品；Git 提交是构建标识，`vX.Y.Z` 标签是发布点。

`--bump` 写入 `__version__`，并把 `CHANGELOG.md` 的 `Unreleased` 一节定成这个版本号。每条写成「English / 中文」；Release 正文英文在前，中文与下载段折叠（`scripts/changelog.py`）。它只写文件不提交，并打印定版的那一节供人检查；不带 `--apply` 只打印计划。

下列情况直接拒绝：

- 区间没有改到运行内容（只改了文档、技能、测试等），这样打出的包与上一个标签相同。
- 中英文 README 的下载直链没有指向当前已发布版本。
- minor 及以上的版本没有在 `src/peach/release_notices.py` 写好这一版的更新公告（[ADR-0152](../adr/0152-release-notice-after-upgrade.md)），或缺少对公告逐条审阅的记录 `build/release-notice-review.json`：每条要写明使用者为什么能明显感知、图标的登记含义为什么贴切，以及其余条目为什么不进公告；记录与当前公告的摘要对不上也拒绝。公告的 `features` 连同 `refs` 里的 issue 或 PR 编号是 Release 正文开头的重点，旧版本检查更新时只显示这一组。
- 写文件前复查两份 npm 审计，有高危漏洞就停，版本文件不动。`--apply` 还会先跑一遍 `release_review.py`，检查不全时版本文件保持原样。

## 发布说明审阅

汇总 `Unreleased` 时，以最后一个公开发布标签的实际行为为基准。用提交主题和 PR 找遗漏，对照上一个发布版本与候选提交核实用户看得到的变化。同一功能的新增、改法和同版修正合成最终说明。上版已有的能力只记录本版新增的行为。同一个 PR 包含多项独立变化时可分条。

应用内「更新重点」与 Release 开头共用同一组条目。安全修复和破坏性变化自动入选，随后列出手选条目和升级公告的 `features`。审阅时优先考虑恢复启动、播放、采集或数据访问的修复，以及会影响升级决定的变更。在已入选的双语条目句末加 `<!-- release-highlight -->`，两处显示都复用原条目。补丁版可以只靠变更日志生成重点。升级后必须手动操作时，在公告的 `attention` 写明步骤；用户需要在升级前准备的，在对应的破坏性变化条目里写明操作。

定版后运行：

```text
python scripts/changelog.py --review <版本> --to build/changelog-review.json
```

清单包含上一个发布版本的原日志、候选与基准的差异入口，以及与每条文字或来源编号相关的历史记录。逐条在 `change` 写明相对上一个发布版本的真实变化。发现重复或误列为新增时直接修订变更日志，再重新生成清单。为较早的固定发布提交生成清单时，用 `--review-ref` 指定提交。

`--ship --apply` 与补打标签都读这份清单：清单缺失、与候选提交和最终日志对不上，或有条目没写 `change` 时拒绝，也拒绝本版重复的条目。

## 标签与发布

### 一次发完：`--ship`

人确认过定版那一节之后运行：

```text
python scripts/release_tag.py --ship --apply
```

它依次：提交 `src/peach/__init__.py` 与 `CHANGELOG.md`（消息 `chore(release): 版本 <新版本>`）→ 推送 master → 每 30 秒查一次这个提交的 Test 工作流 → Test 转绿后等同一提交的 Release 演练成功 → 复查两份 npm 审计 → 创建并推送 annotated tag → 等 GitHub Release 把 README 下载直链用到的制品全部上传完，再单独提交 `docs(readme): 下载直链指向 <标签>` 并推送。不带 `--apply` 只打印步骤。

- 动手前拒绝：不在 master、变更日志缺这一节、标签已被占用（本地或远端）、工作区除了那两份定版文件还有别的改动。标签指向发布提交，夹带什么就等于发布什么。
- 每一段等待默认最多 4 小时（`--timeout`，单位秒）。这个上限按整条演练定：macOS 两个架构可能要从源码编译媒体工具。
- 能确定等不到结果的立刻停，不耗到超时：Test 已结束但不是绿色；推送 5 分钟后仍没有 Test 或演练记录；自建 runner 的任务排着队，而带这些标签的 runner 都不在线（列 runner 需要管理员权限，读不到时按排队满 5 分钟判停）。托管 runner 排队照常等。报错写明任务名、标签和已等时长。
- 中途停下（断网、CI 还在跑、超时）就再运行同一条命令：每一步先看当前状态，已提交的不重复提交，已推送的不重复推送，Test 没绿绝不打标签。
- 打标签后 README 仍指向上一个发布版本，直到制品齐全；中断后用 `--point-readme --apply` 补做。

### 补打标签

适用于发布提交已推送、只差标签的情况：

- `python scripts/release_tag.py` 只检查：本地与 GitHub master 一致、这个提交最新的 Test 全绿、`CHANGELOG.md` 有这个版本的一节、标签不存在。加 `--apply` 才创建 annotated tag，并且只推送这个标签。
- 已确认的发布提交推送后 master 又前进了，用 `--release-sha <完整提交 SHA>` 核对固定提交的发布计划：版本与变更日志从选定提交读取，并核对主线归属、同一提交最新的绿色 Test、可用的演练产物和标签占用；确认输出后加 `--apply`。它只推送标签，保留当前 master。

变更日志那一节是硬性要求，缺了先用 `--bump` 起草。版本标签不覆盖，下一版先改 `__version__`。推送失败留下本地标签时，先确认归属再人工处理，不强推。打标签代表公开预发布，不等于替换本机生产入口（见 [本机运行实例](LOCAL_RUNTIME.md)）。

### 发布公告

在 Git 本机配置中把 `peach.releaseAnnouncementScript` 设为受信任 Python 脚本的绝对路径，GitHub 发版后会执行公告。`--ship`、补打标签和 `--point-readme` 把本次 `--repo`、`--tag`、`--timeout` 交给该脚本；脚本负责等待发布完成、发送和去重，从标准输出返回 JSON 记录。失败时发布结果保留并附 `announcement_error`，进程返回非零；处理好后用 `--announce-tag vX.Y.Z --apply` 补做。预演和未配置的检出跳过公告。

### `release_tag.py` 参数

| 参数 | 作用 |
| --- | --- |
| `--bump auto\|patch\|minor\|major` | 推进 `__version__` 并起草变更日志 |
| `--ship` | 提交、推送、等 Test 与演练、打标签、换 README 直链 |
| `--point-readme` | 当前版本制品齐全后把 README 下载直链换过去并推送 master |
| `--announce-tag vX.Y.Z` | 为已存在的 GitHub 版本标签补做公告 |
| `--release-sha <SHA>` | 为指定的已通过 CI 的主线提交补打标签 |
| `--verify-sha <SHA>` | 只核对指定提交的主线归属与 Test，供 Release 工作流的 `validate` 作业使用 |
| 不带上述模式 | 为当前 master 补打标签 |
| `--apply` | 真的执行；不带时只打印计划 |
| `--timeout <秒>` | 每段等待的上限，默认 4 小时 |
| `--reference-evidence SOURCE=FILE` | 只能与 `--bump` 合用，提供本次参考正文 |
| `--repo` | 目标仓库，默认 `peach-mitao/peach` |

模式参数互斥：`--release-sha` 不能与 `--bump`、`--ship` 或 `--verify-sha` 合用。

### 标签流水线

| 作业 | 依赖 | 做什么 |
| --- | --- | --- |
| `validate` | — | 核对标签提交在 master 历史里、同一提交的 Test 已通过、标签与 `__version__` 一致、变更日志有这一版 |
| `release` | `validate` | 用 `scripts/github_release_candidate.py` 取回同一提交成功演练的桌面与 macOS 制品，生成并签名 `SHA256SUMS.txt`，创建 GitHub 预发布 |
| `sparkle-appcast` | `release` | 仓库变量 `SPARKLE_APPCAST_ENABLED` 为 `true` 时生成并发布 macOS 更新源 |
| `r2-mirror` | `release` | 转存到 R2 下载镜像并登记版本索引 |
| `docker-publish` | `release` | 推送已验收的镜像；仓库变量 `DOCKERHUB_USERNAME` 为空时跳过 |
| `project-board` | `release` | 触发项目看板同步 |
| `gitgud-backup` | `release` | 触发 GitGud 制品备份 |
| `publication-report` | 以上全部 | 汇总「发布同步回执」 |

发布作业失败时重跑同一作业，标签不动。

发布后查看标签运行的「发布同步回执」，分别核对 GitHub Release、Docker Hub 与 GHCR、R2 备用下载和 macOS 更新源。GitGud 和项目看板只显示「已触发」，要跟到各自工作流的最终结果。回执还列出在线演示实际使用的应用版本和提交；与本次发布不同时，按本次改动涉及的演示场景决定是否另行同步。

## 签名

### Windows 更新包签名

Windows 独立包用内置公钥（`src/peach/release_signing.py` 的 `PUBLIC_KEYS`）校验每个版本 `SHA256SUMS.txt` 的 Ed25519 签名，带公钥的客户端只安装签名校验通过的版本；两个下载来源都验不过时停在当前版本，提示到发布页手动下载。取舍见 [ADR-0137](../adr/0137-release-sums-ed25519-signature.md)。

- 标签流水线的 `release` 作业生成 `SHA256SUMS.txt` 后，把 `release` environment 的 secret `PEACH_RELEASE_SIGNING_KEY` 经标准输入交给 `scripts/sign_release.py`，签名文件 `SHA256SUMS.txt.sig` 随 Release 上传。`release` environment 只允许 `v*` 标签部署。
- 源码已有公钥而 secret 为空时作业失败，不发布未签名的版本。源码没有公钥且没给私钥时跳过签名。
- 生成密钥对：`scripts/sign_release.py --generate-key <私钥文件>`。私钥只写进该文件，已存在就拒绝覆盖，输出里只有公钥；私钥文件放进离线备份，用 `gh secret set PEACH_RELEASE_SIGNING_KEY --env release` 从标准输入写入。
- 轮换：把新公钥追加进 `PUBLIC_KEYS`，secret 里一行一把放新旧两把私钥，签名文件各写一行；仍要自动升级的客户端都认得新公钥后，再删旧私钥和旧公钥。

### macOS 更新源（Sparkle）

macOS 应用随包带 Sparkle 2，版本与摘要固定在 `scripts/sparkle-macos.json`；`src/peach/sparkle_update.py` 的 `PUBLIC_ED_KEY` 有值时构建写入 `SUPublicEDKey` 与更新源地址，清空后构建不写这些键，菜单栏「检查更新」改回版本检查与系统通知。取舍见 [ADR-0130](../adr/0130-macos-sparkle-in-app-update.md)。

发布侧的设置：

1. 私钥在 `release` environment 的 secret `SPARKLE_ED_PRIVATE_KEY`，维护者另有离线备份。导入 Mac 钥匙串用 Sparkle 发布包的 `generate_keys -f <私钥文件>`。应用是 ad-hoc 签名，这把密钥无法轮换；丢失后已装客户端只能手动重装。
2. 同一 environment 需要 R2 的 secret `PEACH_R2_ACCESS_KEY_ID`、`PEACH_R2_SECRET_ACCESS_KEY`、`PEACH_R2_ENDPOINT` 与变量 `PEACH_R2_BUCKET`。
3. 仓库变量 `SPARKLE_APPCAST_ENABLED` 为 `true` 时，标签运行 `sparkle-appcast` 作业：官方 `generate_appcast` 生成两个架构的 appcast，`scripts/sparkle_appcast.py` 补写迁移号，并从 `CHANGELOG.md` 写入英文和简体中文更新日志；核对版本、下载地址、大小、更新日志和签名后，上传到 `https://downloads.peach.video/sparkle/macos-<架构>.xml`。没有 appcast 时，Sparkle 的检查会报更新源不可用。
4. 作业为每个架构从上一份公开且签名有效的磁盘映像生成增量包（`scripts/macos_update_delta.py`），实际应用补丁、检查重建应用的签名后再签名。增量包上传到 GitHub Release，同时备份到 R2 的 `sparkle/deltas/`；两处都回读校验后，才发布指向 GitHub 增量包的 appcast。增量包没通过校验时，本版 appcast 只提供完整磁盘映像。
5. 不带公钥的旧版本不能经 Sparkle 升级到带公钥的版本，需要手动安装一次。

macOS 包使用本地 ad-hoc 签名，没有 Developer ID 签名和公证，不作为已签名发行包发布。

## 下载镜像与备份

### 客户端从哪里取更新

独立包的版本检查同时读 GitHub 公开发行记录与 R2 的公开版本索引，选可下载的最高版本，同版本优先 GitHub；发行说明统一指向 GitHub。任一来源不可用时仍检查另一来源，两个都未取得时显示检查失败。更新包、完整包和轻量安装器的工具包下载失败或校验不符时，改从另一来源取同版本同名文件，每次都按原发布记录的大小与 SHA-256 校验；不换成其他版本，也不放宽校验。所以 R2 镜像是连不上 GitHub 的客户端唯一的更新来源。

### R2 下载镜像

标签流水线的 `r2-mirror` 作业在 Release 公开后下载它的制品、`SHA256SUMS.txt` 与签名，交给 `scripts/release_r2.py` 原样上传到 R2，逐个从 `https://downloads.peach.video` 完整下载核对大小与 SHA-256 后，才改写公开版本索引 `releases.json`。凭据与 Sparkle 共用 `release` environment 里的 R2 secret 和变量。

- 镜像只留最新三个版本（`KEEP`）：新版本登记进索引后删除更老的版本目录，GitHub 上的制品不受影响。比保留范围还旧的版本拒绝上传。
- 上传前按桶内实际占用加本次文件估算峰值，默认超过 8 GB 时停止（`PEACH_R2_MAX_BYTES` 可调）。这个检查不能限制同账户的其他桶，也不代替请求量计费保护。
- 版本文件设置长期缓存，公开版本索引只缓存一分钟。版本文件禁止覆盖上传，重跑作业必须写出同样的字节。
- 作业失败时，连不上 GitHub 的客户端停在上一个镜像版本；重跑这个作业即可。
- R2 公网下载流量免费，存储与请求按账户共享额度计费。预算告警只通知，不会停止服务，R2 不提供零费用硬封顶。要求绝不产生按量费用的部署不应启用 R2 发布。

### GitGud 备份

GitGud 只做备份，不跑验收：

- `gitgud-mirror.yml` 在 master 和版本标签推送后，带 `ci.skip` 把同一个 ref 推到 GitGud，不强推，两边分叉就报错停下。
- Release 发布后，`gitgud-backup` 作业按标签手动触发这个工作流的制品备份。制品由 GitGud 自己的 Linux runner 上传，因为从 GitHub Actions 上传超过 100 MB 的文件会被 GitGud 前面的 Cloudflare 以 413 拒绝。工作流把 `.github/gitgud-backup.gitlab-ci.yml` 作为唯一的 `.gitlab-ci.yml` 推到 GitGud 的 `release-backup` 分支，用 API 带上 `PEACH_BACKUP_TAG` 触发流水线并等它结束。
- 流水线从 GitGud 上同步过去的 master 取脚本，运行 `scripts/publish_gitlab_release.py --github-release <标签>`：下载 GitHub Release 的制品、`SHA256SUMS.txt` 与签名，按 GitHub 记录的 SHA-256 逐个核对，存进 GitGud 包仓库并登记 Release，摘要与签名原样保存。GitGud 上已有这一版的 Release 时直接跳过。
- 旧版本在 Actions 里手动运行「GitGud backup」，填写版本标签即可补存。
- 凭据是仓库 secret `GITGUD_MIRROR_TOKEN`：GitGud 上带 `api` scope、Maintainer 角色的项目访问令牌，过期后推送与备份都会失败。项目机器人令牌不能再建新的项目令牌，新建或续期要用项目所有者账号在网页上操作。

R2 只留最近三个版本，GitHub Release 与 GitGud 保留全部版本。

## Docker 镜像发布

镜像内容由 [Dockerfile](../../../Dockerfile) 决定：Python 基础镜像和 uv 版本在其中固定；应用与 amane 独立环境分别使用各自的 `uv.lock`；应用以非 editable 包安装，包含 Web 与迁移资源；镜像默认以 UID/GID 1000 运行，两个架构均内置 FFmpeg、FFprobe、OpenSSL、amane 独立环境、cloudflared 和 untrunc；uv 与 Git 只用于构建阶段。构建上下文只允许代码与资源，不包含工作树、媒体、真实数据库或凭据。

untrunc（GPL-2.0-or-later）静态链接用于修复的 FFmpeg 库（LGPL-2.1-or-later）。镜像的 `/usr/local/share/doc/untrunc` 包含两份许可证、原始源码归档、固定哈希、构建脚本和编译配置。要离线重建，可将该目录复制到同架构的 Debian 构建环境，准备与镜像一致的 Python、build-essential、NASM 和 pkg-config。从复制出的目录建立 `rebuilt/sources`，把 `sources/` 内两份归档复制进去，执行 `bash scripts/build_untrunc_linux.sh "$PWD/rebuilt"`。生成的程序位于 `rebuilt/untrunc`。[源码锁](../../../scripts/untrunc-sources.json)

- 演练中的 `docker` 作业在 amd64 与 arm64 原生 runner 上构建候选镜像，不经 QEMU 模拟，验收后保存镜像与 image ID 记录。
- 标签上的 `docker-publish` 排在 GitHub Release 成功之后：核对两个候选的 image ID，推送 `<版本>-amd64`、`<版本>-arm64`，再合成一个多架构 index，版本号、`edge` 与 `latest` 都指向它，然后回读核对摘要与架构。Docker Hub（`longmeidao/peach`）先推，GHCR（`ghcr.io/peach-mitao/peach`）推同一镜像（[ADR-0147](../adr/0147-image-also-published-to-ghcr.md)）。桌面包没发出去时，Docker 的版本号、`edge` 与 `latest` 都不动。
- Docker Hub 发布用仓库变量 `DOCKERHUB_USERNAME` 和 secret `DOCKERHUB_TOKEN`，GHCR 用工作流令牌。变量为空时 `docker-publish` 整个跳过，演练里的构建验收照常执行。
- 版本已推到 Docker Hub 却没推到 GHCR 时，手动运行「Republish to GHCR」，它按摘要原样复制，不重新构建。
- Docker Hub 概览正文取自 [docs/dockerhub/README.md](../../dockerhub/README.md)。镜像、端口、目录或 Compose 示例变化时同批修改该文件；合入 master 后「Docker Hub 概览同步」更新正文和简介并从公开接口回读核对，需要补同步时在 master 上手动运行。它优先使用概览专用 secret `DOCKERHUB_DESCRIPTION_TOKEN`，未配置时用 `DOCKERHUB_TOKEN`；Docker Hub 拒绝更新时核对专用令牌是否有描述编辑权限。

## Sentry 的发布侧配置

### DSN 从哪里来

`release.yml` 在工作流级环境里从 GitHub 仓库变量读取 `PEACH_SENTRY_DSN` 与 `PEACH_LIBRARY_SENTRY_DSN`，PostHog 的 `POSTHOG_PROJECT_TOKEN` 与 `POSTHOG_HOST` 也从仓库变量读取。构建时由 `scripts/write_reporting_config.py` 写进包根的 `sentry.json`：Windows 由 `build_windows.ps1` 调用，macOS 由 `build_macos_standalone.py` 调用，Docker 镜像以同名构建参数传入，文件位于 wheel 的 `peach/_resources/`。

Release 工作流的 Windows、macOS 与镜像三处构建都带强制开关（`-RequireReporting`、`--require-reporting`、`PEACH_REQUIRE_REPORTING`）：两个 DSN 缺失、不合法或指向同一项目时发行构建失败。在 fork 上手动运行 Release 工作流时，也要先配好这两个仓库变量。本地构建不带开关时写空值。接收端项目与查询方法见 [遥测后台](TELEMETRY_BACKEND.md)。

### Source maps

正式前端构建在 `build/sentry/browser/` 生成匹配的 JavaScript、source maps 与确定性 Debug ID，公开的 `web/dist` 只包含正式 JS/CSS。Windows 与 macOS 构建作业在各自构建后运行 `npm --prefix frontend run sentry:upload`：需要 secret `SENTRY_AUTH_TOKEN` 和仓库变量 `SENTRY_ORG`、`SENTRY_PROJECT`，缺任何一项时跳过上传。上传前核对私有 JS 与分发 JS 逐字节一致、map 与 Debug ID 对应。映射能否用于 Sentry 定位，要以接收端收到的新事件核对；构建成功不等于线上符号化成功。

## README 下载直链

中英文 README（`README.md`、`README.zh-CN.md`）的下载直链指向当前已发布版本：

- 定版前，`--bump` 核对两份 README 都指向当前版本，不对就拒绝。
- 打标签后，`--ship` 等 Release 把直链用到的制品全部上传完，再单独提交换链并推送；换链提交之后核对远端 master 的两份 README 都指向新版本。
- 换链中断时，在对应版本的 master 上运行 `python scripts/release_tag.py --point-readme --apply` 补做：已换的不重换，已提交未推送的只补推送。
