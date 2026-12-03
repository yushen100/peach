# ADR-0183：发布只走 GitHub Actions，GitGud 只做备份

[English](../../adr/0183-github-only-release-pipeline.md) · **简体中文**

- 状态：已采纳
- 日期：2026-12-01
- 修订：[ADR-0119](0119-mainline-changed-scope-release-full-suite.md)（GitGud 主线流水线与平台敏感用例清单已删除，基线判定继续供 GitHub 的 Test 使用）
- 修订：[ADR-0121](0121-release-rehearsal-and-atomic-publication.md)（GitGud 一侧的实现已删除，发布只走 GitHub Actions）
- 修订：[ADR-0127](0127-verified-release-artifact-promotion.md)（GitLab 的产物暂存与晋级已删除，只保留 GitHub 的晋级方式）
- 关系：补充 [ADR-0120](0120-standalone-update-client-compatibility.md) 的门槛运行位置

## 背景

2026-10-21 接入 GitGud 原生流水线后，发布一度以它为主路径。ADR-0121 规定同一套判据在 GitGud 与 GitHub 各有一份实现。2026-10-26 起发布回到 GitHub；2026-11-15 起 GitGud 只接收带 `ci.skip` 的推送，`.gitlab-ci.yml` 不再执行。

两份实现之间没有任何检查保证一致，两边都已经落后于对方：

| 只在 GitLab 入口里 | 只在 GitHub 工作流里 |
| --- | --- |
| 旧版客户端升级兼容核对（ADR-0120） | 发布摘要签名（[ADR-0137](0137-release-sums-ed25519-signature.md)） |
| 发行构建缺 Sentry DSN 时失败 | Sparkle 更新源与 macOS 增量包（[ADR-0130](0130-macos-sparkle-in-app-update.md)） |
| macOS 包内媒体工具验收 | 镜像的 `latest` 标签与 arm64 架构 |
| 镜像内上报配置与分发标记断言 | 下载镜像只留最新三个版本 |

左列四项是发布主路径在 GitGud 的那几天加上的，回到 GitHub 时没有跟过来，现行发布路径上一直没有运行。右列说明 GitLab 入口已经发不出完整的版本，作为备用路径不成立。

## 决策

**一、发布、演练与制品验收只有 GitHub Actions 一套实现。** 删除 `.gitlab-ci.yml`、`scripts/ci_windows.ps1`、`scripts/ci_macos.sh`、`scripts/ci_verify.sh`、`scripts/ci_r2_artifacts.py`、`scripts/release_candidate.py`，以及 `release_tag.py` 的 `--gitlab-host`。

**二、只在 GitLab 入口里的四项检查进入 `release.yml`。**

| 检查 | 位置 |
| --- | --- |
| 旧版客户端升级兼容核对 | `windows` 作业，发行包拆分之后、上传候选制品之前 |
| 缺 Sentry DSN 时失败 | `windows`、`macos`、`docker` 三处构建的强制开关 |
| macOS 包内媒体工具验收 | `macos` 作业，构建之后挂载 DMG 运行 `smoke_macos_media.py` |
| 镜像内上报配置与分发标记 | `docker` 作业，容器验收之后 |

**三、GitGud 只保存代码与发布制品。** `gitgud-mirror.yml` 推送代码时带 `ci.skip`；制品备份由 `.github/gitgud-backup.gitlab-ci.yml` 在 GitGud 的 runner 上运行 `publish_gitlab_release.py --github-release <标签>`。这个脚本只保留这一个入口，原先供 GitLab 流水线发布到 R2 或双后端的分支删除；R2 下载镜像由 `release.yml` 的 `r2-mirror` 作业负责。

**四、主线选测只保留基线判定。** `ci_scope.verified_base` 继续供 Test 工作流计算改动范围。GitHub 的 Test 在 Windows 与 macOS 上各跑完整的选测范围，ADR-0119 为 GitGud 主线列的平台敏感用例清单随流水线一起删除。

**五、自建 GitGud Runner 不再有作业。** 维护者机器上的 runner 计划任务已注销，启动器 `scripts/run_gitlab_runner.py` 随之删除。

## 已拒绝方案

- **保留 GitLab 流水线，抽出两边共用的构建入口**：能去掉 Windows 打包顺序的重复，但签名、更新源、增量包和多架构镜像仍要在 GitLab 一侧各补一遍。不执行的流水线落后时没有任何信号，这次的四项遗漏就是这样留下的。
- **保留现状，只在文档里标注停用**：重复和不一致照旧，下一次照着 GitLab 入口加的检查仍然不会运行。

## 后果

- GitHub 不可用时没有现成的第二条发布路径。代码和全部版本的制品在 GitGud 有备份，需要时以 `release.yml` 为准在别处重建流水线。
- ADR-0121 的演练、全有或全无和发布顺序不变，只剩 GitHub 一侧的实现。ADR-0119、ADR-0121 与 ADR-0127 正文里的 GitLab 作业名（`build-windows`、`seal-release` 等）指已删除的流水线。
- 新增发布检查只有 `release.yml` 一处可加。`tests/test_scripts.py` 按步骤顺序核对第二条里三项检查的位置和三处强制开关。
