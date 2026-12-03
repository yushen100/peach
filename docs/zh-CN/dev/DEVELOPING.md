---
kind: howto
---

# 开发上手

[English](../../dev/DEVELOPING.md) · **简体中文**

这份文档带第一次改 Peach 代码的人走一遍：准备工具、在本机跑起来、改后端或前端时要守的规则、跑测试、提交并开 PR。每一步给出命令和预期结果，细节链接到专门的文档。怎么开 issue、PR 评审看什么见 [参与 Peach](../../../CONTRIBUTING.zh-CN.md)；文中的项目术语见 [术语表](GLOSSARY.md)。

不用 AI 智能体也能照这份文档完成一次贡献。[`AGENTS.md`](../../../AGENTS.md) 和 `.claude/skills/` 是写给智能体的工作约定，用法见最后一节。

## 准备

| 工具 | 要求 | 说明 |
| --- | --- | --- |
| Git | 任意现行版本 | 提交用你自己的 `user.name` 与 `user.email` |
| [uv](https://docs.astral.sh/uv/getting-started/installation/) | 不低于 `pyproject.toml` 里 `[tool.uv] required-version` 的下限 | 管理 Python 解释器、虚拟环境与锁文件 |
| Python | 3.14（`.python-version` 固定） | 不用单独装，uv 会自动下载 |
| Node.js | 24 或更高（`frontend/package.json` 的 `engines`） | 只在改前端或跑前端测试时需要；运行 Peach 本身不需要 |
| FFmpeg | 可选 | 生成预览、转码、演示数据和浏览器测试会用到；查找顺序见 [配置参考](../deploy/CONFIGURATION.md) |
| Google Chrome | 可选 | 浏览器测试使用；本机缺少时这些用例显式跳过，CI 里会判失败 |

Windows 上的命令在 PowerShell 7 里执行，macOS 与 Linux 在 zsh 或 bash 里执行。下文命令都在仓库根目录执行。

## 第一次跑起来

使用者从源码安装的完整步骤见 [从源码运行](../deploy/INSTALL_SOURCE.md)。开发时走下面这条最短路径，并且用一个单独的数据目录，避免碰到你自己正在用的 Peach 数据。

1. 克隆仓库并进入目录（贡献者通常克隆自己的 fork）：

   ```text
   git clone https://github.com/peach-mitao/peach.git peach-app
   cd peach-app
   ```

2. 安装全部 Python 依赖，包括开发与测试用的可选依赖：

   ```text
   uv sync --locked --all-extras
   ```

   预期：仓库根目录出现 `.venv/`。`--locked` 会拒绝过期的锁文件；不要用 `uv pip install` 维护项目依赖。

3. 安装前端依赖（只改后端也建议装，前端测试会用到）：

   ```text
   npm --prefix frontend ci
   ```

   预期：出现 `frontend/node_modules/`。

4. 指定一个单独的开发数据目录。Peach 按「环境变量 `PEACH_DATA_ROOT` → 项目目录旁边的 `peach-data/`」的顺序找数据目录，设置环境变量后就不会用到别处的数据：

   ```powershell
   $env:PEACH_DATA_ROOT = "$HOME\peach-dev-data"   # Windows（只对当前终端有效）
   ```

   ```sh
   export PEACH_DATA_ROOT="$HOME/peach-dev-data"   # macOS / Linux
   ```

5. 准备几段测试用的视频。手上没有时，用演示数据生成器写一个虚构的小馆藏（只写目标目录，不碰任何数据库；`synthetic` 模式不联网，需要 FFmpeg）：

   ```powershell
   & .\.venv\Scripts\python.exe -X utf8 scripts\demo_dataset.py --output "$HOME\peach-dev-media" --count 12 --art synthetic
   ```

   macOS / Linux 把解释器换成 `./.venv/bin/python`，路径分隔符换成 `/`。

6. 初始化数据目录。问答里媒体目录填上一步的目录，访问范围选「只有这台电脑」，其余直接回车：

   ```powershell
   & .\.venv\Scripts\peach.exe init        # macOS / Linux：./.venv/bin/peach init
   ```

   预期：数据目录里生成 `config.toml` 和数据库；答「现在扫描」后打印扫描摘要。

7. 启动服务：

   ```powershell
   & .\.venv\Scripts\peach.exe serve --host 127.0.0.1 --port 8900 --no-auth
   ```

   `--no-auth` 只在监听本机回环地址时可用，作用是本机开发时跳过登录页，不读也不改口令文件。

8. 浏览器打开 `http://127.0.0.1:8900/`，应能看到馆藏首页。`http://127.0.0.1:8900/healthz` 返回服务状态，其中 `configured` 为 `true` 表示读到了设置文件。

日常使用的托盘、HTTPS 和局域网访问见 [从源码运行](../deploy/INSTALL_SOURCE.md) 与 [网络访问](../deploy/NETWORK_ACCESS.md)，开发时不需要。

## 改后端：数据规则

后端源码在 `src/peach/`，按能力找文件见 [代码导航](CODEBASE_MAP.md)，检索方法见 [开发检索指南](CODE_SEARCH.md)，整体结构见 [总体架构](ARCHITECTURE.md)。下面这些规则由测试或评审把关，违反了会造成难以恢复的数据问题。

**媒体路径**

- 数据库里媒体文件的路径（`asset.path`）一律保持 Windows 形态。macOS 与 Linux 读取时由 [`src/peach/platform.py`](../../../src/peach/platform.py) 按设置里的路径映射转换，映射写法见 [配置参考](../deploy/CONFIGURATION.md)。
- 不要把这列改写成 POSIX 路径，也不要从 macOS 一侧写入它。

**资料写入**

- 作品的[真相字段](GLOSSARY.md)（`catalog_title`、`original_title`、`release_date`、`studio`、`series`、`creator`、`code`）只经 `peach.field_owners.write_owned_fields` 写入，并用归属串署名：`user:manual`、`review:<来源>`、`auto:<来源>`、`scan:filename`、`script:<脚本名>`。自己拼 `UPDATE asset SET …` 会绕过覆盖规则，让自动写入悄悄改掉用户的判断。
- 自动写入只在三个条件同时成立时进行：代码判据给出确定结论、只填空不覆盖人的判断、能按来源或批次整批撤回。依据见 [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md)。
- LLM 输出、打分、多个候选和来源之间的冲突只产生[候选](GLOSSARY.md)，经人复核后才算确认；代码不能把它们自动标成 `approved`。
- 合并人物、厂牌等[实体](GLOSSARY.md)走 `peach.entities.merge_entity`，不要另写合并逻辑；合并不可逆。
- 物理删除顺序固定：先删媒体文件，再删数据库行。删不掉的文件整条跳过，并报告给界面。实现见 `peach.web_batch` 的 `stage_purge` 与 `commit_purge`。

**数据库迁移**

- 迁移文件在 `migrations/`，按四位编号命名。已经应用过的迁移文件不能修改（会造成校验和不一致），任何后续变化都新增一个编号。
- 改了迁移就跑全量测试（见下文「测试」）。

**脚本与测试数据**

- `scripts/` 下的运维脚本被导入时不能产生文件、网络或数据库副作用。会写数据的脚本默认只预览，显式加 `--apply` 才写入，并先备份。
- 测试只用临时数据库和临时媒体目录，不读写任何真实数据。临时目录先 `.resolve()` 再交给被测代码和断言，避免路径别名造成假差异。

升级后要对已有数据做一次性处理时，复用已有的升级补修机制，入口见 [代码导航](CODEBASE_MAP.md#后台任务与升级补修)；生效范围的要求见下文「修复对老用户的生效范围」。新增外部依赖前先读 [依赖政策](DEPENDENCY_POLICY.md)：优先复用现有实现，依赖精确固定版本。

## 改前端

前端源码在 `frontend/`，构建产物写到 `web/dist/` 并提交进 Git，因为 Python 服务和安装包直接读取它。

```text
npm --prefix frontend ci          # 首次或改了依赖之后
npm --prefix frontend run dev     # 监视源码，存盘后重建 web/dist
npm --prefix frontend run build   # 出一次正式产物，提交前必须跑
```

没有单独的开发服务器：页面照常从 Peach 自己的端口打开，改完刷新即可看到效果。

- 改了 `frontend/src` 就重新构建，把 `web/dist/` 和对应源码放在同一个提交里。CI 会重新构建并比对，不一致就失败。
- Node 脚本与测试写成 `.ts`（前端源码另有 `.tsx` 与少量 `.js`），由 Node 24 直接运行；不新建 `.mjs`、`.cjs`，测试会拦下。本地模块按完整文件名导入，例如 `'../scripts/copy-check.ts'`。
- 数据库里的资料不能插值进 inline JavaScript 事件属性：名称里的撇号会直接造成语法错误。
- 调接口时先检查 HTTP 状态再读 JSON。写接口在只读冲突时返回 `409` 和错误 JSON，当成成功处理会让页面静默丢掉用户的操作。
- 新增路由要登记进 `frontend/e2e/smoke.test.ts` 的 `ROUTES`，写明页面主体。

目录结构、挂载方式与新增页面的步骤见 [前端](FRONTEND.md)；控件选择与视觉规则见 [组件契约](UI_COMPONENT_CONTRACTS.md) 和 [设计准则](DESIGN_GUIDELINES.md)。

## 界面文字

界面上的文字写进 `resources/locales/<语言>/<命名空间>.json`，代码用 `t()` 取，同一个 PR 里写中文和英文，英文术语按 `resources/locales/glossary/en.tbx`。`frontend/src` 里写死的中文会被 `frontend/test/i18n.test.ts` 拦下；确实不是界面文案的中文（例如和服务端值比较），在同一行或上一行写 `// i18n-exempt: 理由`。完整做法见 [界面文字与翻译](I18N.md)，措辞规则见 [文档与界面文案](WRITING.md#界面文字)。

## 测试

每个平台只有一个测试入口，自己拼的命令拿不到有效的测试记录：

```powershell
& .\scripts\test.ps1                 # Windows：按改动的文件自动选范围
& .\scripts\test.ps1 -Scope full     # Windows：全量
```

```sh
./scripts/test.sh                    # macOS / Linux：按改动的文件自动选范围
./scripts/test.sh full               # macOS / Linux：全量
```

预期：输出最后一行固定是 `Peach test exit: <退出码>`，`0` 为通过。

- 跨多个范围、改数据库迁移、改共享测试设施、改依赖或大面积改动时跑全量；其余用默认的自动选范围。
- 在普通克隆里，入口只检查依赖是否与锁文件一致，不替你安装。缺包时以 `3` 退出，按提示重新执行「第一次跑起来」的第 2、3 步。
- 修缺陷先写一条会失败的用例，看它失败了再修。

测试范围清单、定向调试、该写什么测试见 [测试](TESTING.md)。

## 提交与 PR

1. 逐个文件暂存，再核对暂存区：

   ```text
   git add -- <文件1> <文件2>
   git diff --cached --name-status
   ```

   不用 `git add .`、`git add -A`、目录路径或通配符。

2. 提交主题写成 `type(scope): 中文描述`，例如 `fix(web): 修正列表滚动`；类型清单以 [`scripts/commit_subject.py`](../../../scripts/commit_subject.py) 为准。

3. 一个提交只做一件能单独描述的事。实现和它的测试放在同一个提交；`web/dist/` 和对应的前端源码放在同一个提交。

4. 改了使用者能感知的行为时，在同一个 PR 里给 `CHANGELOG.md` 的「Unreleased」段加一行，写法见 [参与 Peach](../../../CONTRIBUTING.zh-CN.md#提交说明与变更日志)。

5. 推送到你的 fork 并开 PR，按 PR 模板逐节填写：改动内容、性质与行为边界、关联 issue（用 `Refs #编号`，不用 `Fixes`）、测试结果、AI 参与和影响面表。影响面表每行的含义见 [参与 Peach](../../../CONTRIBUTING.zh-CN.md#影响面表怎么填)。

来自 fork 的 PR 里，提交作者不能是维护者的身份，CI 会拒收并给出重写命令。

## 修复对老用户的生效范围

修一个缺陷时，除了让新数据正确，还要说清已经升级的老用户能不能自动修好。在 PR 的「性质与行为边界」里写明：

- **替换代码或资源、刷新或重启后就生效的修复**：跑对应的行为测试即可，不需要额外的迁移或新装、升级两条路径的检查。
- **已有数据、配置、断点、缓存或派生产物需要转换、补修、作废或重算的修复**：复用升级补修机制，用临时的旧样本验证；保留用户手工填的资料和个人记录。写明有问题的数据在哪、由哪项升级补修处理、能否不经人工复核自动修好。只拦住新数据不算修完，跳过几个版本升级的用户也要能修好。
- **刮削解析、匹配或文字处理的修复**：核对旧的来源快照。旧结果会挡住修复时，在升级补修里按受影响的来源和规则定向作废，不清空正常缓存，并确认用户仍能重新采集。
- **安装器、依赖分发、数据目录或升级方式的变化**：验证对应的安装包或镜像；源码和单元测试不能代替制品验收。

## 用 AI 智能体开发

这一节可选。[`AGENTS.md`](../../../AGENTS.md) 与 `.claude/skills/` 是给 AI 智能体的工作约定：授权边界、按任务读取的技能、交付格式。Claude Code 另读 [`CLAUDE.md`](../../../CLAUDE.md)。你让智能体按它们工作时：

- 文中的「我／用户」、[数据库](GLOSSARY.md)、生产和[主检出](GLOSSARY.md)都指你自己的环境。
- 代码任务在隔离的[工作树](GLOSSARY.md)里做：`scripts/agent_worktree.py create --agent <智能体> --task <任务>` 创建，`preflight`、`ready` 自查，`integrate --branch <分支>` 合入。你的 `integrate` 只合进你自己的 master，进上游仍要开 PR。
- 走这套流程时，提交会经过署名检查，要求写明智能体工具与模型：`Co-Authored-By: 工具 (模型) <厂商 noreply 地址>`，块内不空行，块前空一行。
- 所用工具不在 [`scripts/co_author.py`](../../../scripts/co_author.py) 的 `VENDORS` 名单里时，先单独提交一次登记（工具名加厂商公开的 noreply 地址，不用个人邮箱），并在 PR 里说明。

直接用 Git 提交、不走工作树流程时，不需要加 AI 署名，只在 PR 的「AI 参与」一节说明。
