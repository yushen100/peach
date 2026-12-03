# 本机运行实例

[English](../../maintain/LOCAL_RUNTIME.md) · **简体中文**

这份文档写给在自己电脑上长期运行源码检出的维护者，讲本机实例的入口、怎样重启与替换托盘、托盘怎样按检出自行重建、数据库备份与日志怎样清退，以及维护脚本的用途与写入范围。用安装包的使用者不需要这些，更新方式见 [Windows 安装](../deploy/INSTALL_WINDOWS.md) 与 [macOS 安装](../deploy/INSTALL_MACOS.md)。文中的项目术语见 [术语表](../dev/GLOSSARY.md)。

## 入口与标识

### Windows

- 日常入口是当前用户「启动」文件夹里唯一的 `Peach.lnk`，指向检出内的 `dist\Peach\Peach.exe`。它由不带参数的 `scripts/build_windows.ps1` 构建，是单文件托盘：托盘只打包了自己，服务进程仍由项目 venv 的 `peach.exe` 运行（从 EXE 所在位置逐级向上找 `.venv\Scripts\peach.exe`）。它不能拷到别处使用，也不是绿色版。
- 也可以不经打包、直接从 venv 运行源码托盘 `.venv\Scripts\peach-tray.exe`。
- 桌面快捷方式和开机自启在配置页「开机自启」一组里开关，由 `src/peach/desktop_startup.py` 写入。

### macOS

- 日常入口是 LaunchAgent `io.github.longmeidao.peach.tray`，由 `python scripts/install_macos_agent.py install|status|uninstall` 管理。
- `.app` 外壳的 bundle ID 是 `io.github.longmeidao.peach.app`，由 `scripts/build_macos_app.py` 构建；80/443 的转发在 pf anchor `io.github.longmeidao.peach`，由 `sudo sh scripts/setup_macos_port80.sh install` 安装。
- 三个标识都取自 `src/peach/appid.py`；`setup_macos_port80.sh` 里的同名字面量由 `tests/test_tray.py` 保证一致。
- 异常退出后的恢复交给 launchd，行为见 [macOS 安装](../deploy/INSTALL_MACOS.md)。

## 重启源码托盘：`restart_windows_tray.py`

代码已经在检出里、只需要让运行中的托盘重新加载、不换二进制时使用：

```text
.venv\Scripts\python.exe scripts\restart_windows_tray.py
```

| 参数 | 作用 |
| --- | --- |
| `--source` | 跳过打包入口，直接重启源码托盘 |
| `--force` | 越过任务检查 |
| `--swap-from <暂存包>` | 只供 `deploy_windows_tray.py` 内部使用，不要单独调用 |
| `--target`、`--timeout` | 指定托盘 EXE 与等待上限 |

规则：

- 不要用 Computer Use 点托盘。脚本按精确的 EXE 路径找到 pystray 隐藏窗口，发送正常停止消息，等托盘自己关掉子服务，再静默启动新托盘，并确认新托盘接管了两个服务。
- 找不到唯一的窗口或退出超时就拒绝执行，不强杀后另起。旧托盘退出后，要等它名下的子服务退干净才起新托盘。端口被不归旧托盘管的 `serve` 进程占着时，开工前就拒绝并报出它们的 PID。
- 找不到打包托盘的窗口时自动改走源码托盘：按同一窗口类名加「命令行含 `peach.tray`」认出它，照原命令行（含 `--show`、Peach 数据目录）在它退出后重新启动，不换包也不备份。
- stdout 是一行 JSON，`ok` 为 false 时退出码 1：被任务检查拒绝、依赖同步失败、迁移失败或服务未就绪都算。

重启自动准备运行环境，不用手工补依赖、跑迁移（[ADR-0091](../adr/0091-restart-prepares-runtime.md)）：

1. **任务检查**：开工前只读查本机还在运行的任务。[后继任务](../dev/GLOSSARY.md)和定时任务重启后会续跑，放行；手动、命令行等续跑不了的任务在跑时拒绝重启，`--force` 越过。进程已死的记录只列出，不拦。
2. **依赖**：源码部署（有 `uv.lock` 与 `.venv`、能找到 uv）在旧托盘和子服务退净之后、新托盘启动之前运行 `uv sync --locked --all-extras --inexact --no-install-project`，已一致时不动。同步前还有别的进程在用项目 venv（例如调试用的 `serve`）就拒绝重启并报出 PID：Windows 上被加载的 `.pyd` 换不掉。
3. **迁移**：新托盘在第一次拉起子服务之前，对本机写入端的数据库运行 `peach migrate upgrade --yes`，迁移前自动留 `ledger.pre-migrate-<时间>.db`。读取端、数据库不存在、首次设置未完成时不迁移。
4. **就绪**：子服务起来后托盘再问 `/healthz?ready=1`，数据库结构与迁移不一致等未就绪项写进日志和启动通知。

新托盘把这几步写进 `<Peach 数据目录>/state/runtime-prepare.json`，脚本读回来一起报告。

托盘菜单的「重启服务」：依赖一致时只重启子服务，在子服务停着时迁移；依赖与 `uv.lock` 不一致时分离地拉起 `restart_windows_tray.py --source --force` 整体重启托盘，输出追加在 `<Peach 数据目录>/logs/tray-restart.out.log`。脚本拒绝或没起来时，通知写明原因，并退回只重启子服务。

### 托盘进程的独立性与恢复

- 托盘独立于启动它的终端和智能体运行：启动、重启与异常恢复由当前会话的 Windows 桌面进程承接父身份，关闭 Codex、Claude 或终端不会停止托盘。拿不到桌面进程或 Windows 拒绝创建时明确报错，不在启动器的私有 Job 里继续运行。
- 托盘把自己拉起的子服务放进 kill-on-close Job：托盘被强杀时整棵 `serve` 子树一起退出，不会留下孤儿进程继续占着 80/443 跑旧代码。托盘每轮健康检查发现端口没响应会补拉；看到健康但不归自己的服务只记 warning，不接管。启动与补拉记录在 `<Peach 数据目录>/logs/tray.log`。
- 托盘取得单实例锁后启动独立的监视器。意外退出（包括没有登记退出意图的零退出码）按 2、5、10 秒延迟恢复，5 分钟内至多 3 次，达到上限后保持停止，需检查日志后手动启动。手动启动的新实例会取消旧实例尚未执行的恢复。
- 菜单退出、更新、卸载、外部停止消息和系统会话结束都会登记退出意图并停止监视器；正常重启由重启脚本负责拉起。监视器自身被结束、整棵进程树被结束或系统关机时不能自动恢复。
- `logs/tray-lifecycle.log` 每行一条 JSON：UTC 时间、实例标识、托盘及监视器 PID、启动父进程、退出意图、外部消息发送者 PID、异常退出码和恢复结果。强制结束进程时操作者记为 `unknown`，不能从退出码判断是谁关闭了它。
- 监视器与托盘共用当前用户权限，不注册计划任务或 Windows 服务。

## 替换生产托盘二进制：`deploy_windows_tray.py`

生产入口的 EXE 本身要换成新构建时使用。换生产入口是发布动作，执行前需要人工确认，脚本不代替这次确认。

```text
.venv\Scripts\python.exe scripts\deploy_windows_tray.py
```

- 在主检出里用项目 venv 运行。步骤：拒绝有改动的检出 → 按 HEAD 提交号在 `<Peach 数据目录>/state/source-sync-build/<commit>/` 构建 → 让暂存包自己跑一次 `migrate status` → 停旧托盘，原地替换 `dist/Peach/Peach.exe`（旧文件留成 `Peach.pre-source-sync-<时间>.exe`），起新托盘 → 用项目 CA 严格校验读取生产 HTTPS 口的 `/healthz`。
- 结果打印成一份 JSON，`step` 说明停在哪一步。新托盘起不来或接管不了两个服务时，自动换回备份并重开旧托盘。`--staged <路径>` 复用已经打好的包，跳过构建。
- 验收看是谁在回话：冻结进程响应时，核对 `build_commit` 等于打包提交；源码部署由项目 venv 的进程响应，`build_commit` 为空，这时核对生产入口文件的 SHA-256 等于暂存包。两种验收都不看版本号：同一个版本号下有很多个构建。
- 不要就地构建 `dist/Peach/`：运行中的托盘占用着那个文件，PyInstaller 清目录会遇到 WinError 5。

## 托盘自重建与「同步开发进度」

本机的打包托盘会自己发现「比检出旧」并重建。判据是构建提交与本地检出的差距，不是与 GitHub 的差距：这台机器的提交先落在本地再推远端。

- 版本菜单显示 `master@<HEAD> · 托盘构建 <构建提交>，落后 N 个提交`，N 由 `rev-list --count <构建提交>..HEAD` 数出。数不出来（构建身份未取得、提交不在本检出历史里）时按陈旧处理，重建范围收窄到 `src/peach/`。
- 「同步开发进度」只做 `merge --ff-only`，不 stash、不 rebase、不 `--force`：并行工作树和主检出共用同一个对象库与 reflog，改写历史会波及其他分支。工作区有改动或两边分叉时原样报告，交给人处理。
- 本地不落后远端或连不上远端时，按构建身份判断要不要重建；这条路径不拦有改动的工作区，因为构建用的就是检出里的代码。健康轮询另外每 5 分钟读一次本地 HEAD 自动触发，同一个 HEAD 只自动试一次，首次设置没完成时不触发。
- 重建流程：完整测试 → 暂存构建 → 检查打包的迁移资源 → 备份 → 替换。任一步失败只发通知，旧托盘和服务继续运行，通知写明卡在哪一步，日志在 `<Peach 数据目录>/logs/windows-source-sync.log`。
- macOS 上快进涉及 `tray.py`、`menubar.py`、`versioning.py`、`certs.py`、`netwatch.py`、`config.py` 或 `pyproject.toml` 时，只重启子服务不够，托盘先停掉自己拥有的服务，再用 `launchctl kickstart -k` 重启自己，前提是 launchd 报的 pid 等于自己的 pid。
- 独立测试包和直接运行的源码托盘不走这条路：测试包用配置页的在线更新，源码托盘提示源码已是最新。

## 迁移与真实写入

- 真实迁移前依次执行：SQLite 备份、asset/tag 计数、`PRAGMA integrity_check`、迁移版本检查、服务冒烟测试。已应用与待应用的迁移只认 `peach migrate status` 的输出。
- 已应用的迁移文件不能修改，后续变更都新增一个版本。已应用的迁移被改写会造成校验和漂移，只能用迁移前备份重放、逐条比对差异为 0 后再校正 `schema_migration`。
- 可重建缓存的删除范围由当前数据库路径决定：生产库只能清理同一个 `peach-data` 下的缓存，临时库只能清理它的临时目录，范围之外一律跳过。测试里的清空回收站必须用临时 Peach 数据目录，漏配会删到真实封面。
- 真实数据库写入、实体合并与删除按 `peach-ledger-write` 技能执行。

## 备份与日志清退

| 对象 | 规则 | 何时执行 | 手动入口 |
| --- | --- | --- | --- |
| 数据库备份 `ledger.pre-*.db`（含设置页手动备份 `pre-manual`、恢复前另存的 `pre-restore`） | 「最近几份」（默认 5 份，配置「保留期限」可选 2、5、10、20）、24 小时内、比 `ledger.db` 新，三类全部保留，其余连同 `-wal`、`-shm` 删除；数据库 `integrity_check` 不是 ok 时拒绝清退，退出码 2 | Windows 托盘每次启动 | `scripts/prune_ledger_backups.py`，默认只列计划，`--apply` 才删 |
| 整理备份 `generated/organize-backups/ledger.pre-download-*.db`、`ledger.pre-organize-*.db` | 只留最近 5 份，不按年龄保留；正在被整理引用的那份跳过；目录里其他文件名不动 | 每次写整理备份后 | `prune_ledger_backups.py --organize`；引用登记不跨进程，整理进行中不要给 `--keep 0` |
| `<Peach 数据目录>/logs/*.log` | 默认保留半年（「保留期限」可选 30、90、183、365 天），超过保留期没写过的整份删除；还在写的按自然月分段，改名为 `<名字>.until-<最后写入日期>.log`，再过保留期删除 | 托盘启动任何子进程之前 | — |
| `dist/Peach/Peach.pre-source-sync-*.exe` | 只留最近 2 份 | 托盘每次启动 | — |
| `state/source-sync-build/` 里的暂存构建 | 删除不属于待应用记录的 | 托盘每次启动 | — |
| `build/windows/app` | 删除 | `build_windows.ps1` 成功后 | — |
| `%TEMP%` 里的 `_MEI*` 解压残留 | 删除超过一天、不属于自己的 | 单文件托盘每次启动 | — |

保留份数和日志天数存在本机 `state/retention.json`。日志按文件处理不按行处理，因为子进程直接追加 stdout，不经过 `logging`。自动清理只认上表的命名：`Peach.exe` 本体、手工放进 `dist/` 的目录、`build/release-*`、`attic/` 都不碰，手工构建的残留要自己删。

## 维护脚本

运维脚本被导入时不能产生文件、网络或数据库副作用。写数据库的脚本默认只列计划；`--apply` 必须同时给 `--backup <路径>`，备份用 SQLite 备份 API 写出并当场校验完整性（`peach.scripting`）。

| 脚本 | 做什么 | 写数据库 | 能否撤回 |
| --- | --- | --- | --- |
| `restart_windows_tray.py` | 重启托盘并准备依赖与迁移 | 迁移时写，迁移前自动备份 | 用迁移前备份恢复 |
| `deploy_windows_tray.py` | 构建并替换生产托盘 EXE | 不直接写；新托盘启动时迁移 | 失败时自动换回旧 EXE；旧 EXE 留在 `dist/Peach/` |
| `install_macos_agent.py` | 安装、查看、卸载 macOS LaunchAgent | 否 | `uninstall` |
| `setup_macos_port80.sh` | 安装 80/443 到服务端口的 pf 转发 | 否 | 卸载 pf anchor |
| `manage_tray_startup.ps1` | 发布包的开机自启排障 | 否 | 可重新设置 |
| `prune_ledger_backups.py` | 按保留规则清退数据库备份或整理备份 | 否（删除备份文件） | 否 |
| `upgrade_media_identity.py --data-root <数据根>` | 把路径配置升级为稳定的媒体库与根目录身份；默认预演，`--apply` 执行，备份配置并原子写入，重复执行保留身份 | 否（只写 `config.toml`，不打开数据库） | 用备份的配置恢复；首次保存时还会留 `config.pre-media-identity.toml` |
| `revert_auto_landing.py --source <来源>` | 整批撤回某一来源自动写入的结果，例如 `--source upgrade:quality-resolution` 撤回画质分档的自动修正；尺寸或画质已变化的行不还原 | 是 | 用 `--backup` 的备份恢复 |
| `trash_junk.py` | 默认生成垃圾文件候选清单；`--apply --backup` 把达到分数线的文件移入回收站；`--purge --review-csv` 只永久删除复核 CSV 里 `decision=delete` 且置信度至少 0.95 的行，执行同样需要 `--apply --backup` | 是 | 移入回收站可还原；`--purge` 不可撤回 |
| `clean_names.py` | 按数据库里已确认的番号保守地规范文件名，先出 CSV，`--apply` 才改名并同步路径 | 是 | 用 `--backup` 的备份与改名日志恢复 |
| `prune_follow_compilations.py` | 按当前的合集规则清退追更里的跨作者合集条目；默认只列清单并写复核 CSV | `--apply` 时删除，先备份成 `ledger.pre-follow-compilations-*.db` | 用该备份恢复；已保存成资产的条目不动 |
| `build_entity_thumbs.py` | 提前生成头像缩小版 `generated/avatar-thumbs`；可反复运行 | 否 | 派生文件，删掉即可 |
| `fetch_jav_covers.py --restore-successes` | 按成功记录 `generated/cover-fetch-log.csv` 里的原 URL 恢复丢失的封面并原子替换；失败的仍记失败，不拿缩略图顶替 | 否 | 封面文件被替换，无自动撤回 |
| `scrape_codes.py` | 批量采集元数据，写可续跑的复核 CSV | 否 | 不涉及 |

`trash_junk.py` 的复核 CSV 每行包含 `id`、`path`、`size`、`decision`、`confidence`、`why`。评分只决定复核顺序，不能单独决定永久删除；文件路径或体积变化时整批拒绝。安装附件、网页脚本和未探测时长的推广短片也进入复核；字幕与 NFO 不进入垃圾队列；剧情词不构成广告证据，种子、作品图集与创作者资料须按文件内容判断。判据见 [运行时内部机制](../dev/RUNTIME_INTERNALS.md#垃圾文件判据)。

`clean_names.py` 不从文件名重新猜番号。只改大小写时经同目录临时名中转；去广告后重名的，用 `(2)` 起的后缀两份都保留。

采集类脚本（`scrape_codes.py`、`fetch_jav_covers.py` 的其余用法）的参数与续跑规则见 [采集脚本](HARVESTS.md)。
