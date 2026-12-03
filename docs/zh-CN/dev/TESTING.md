# 测试

[English](../../dev/TESTING.md) · **简体中文**

这份文档写给改 Peach 代码的贡献者：改完代码怎么跑测试、`auto` 会选哪些测试、新测试该写成什么样、CI 会跑什么，以及开发依赖怎么装。测试运行器自身的分片、续跑、测试记录、整机名额与 CI 证明见 [测试运行器](TEST_RUNNER.md)；发版前的依赖升级批次、制品冒烟与覆盖升级验收见 [发版](../maintain/RELEASING.md)。

## 快速开始

### 正式入口

每个平台只有一个测试入口，在当前[隔离工作树](GLOSSARY.md)的根目录运行。入口负责准备环境、选测和签发测试记录；自己拼的 `unittest`、`npm test` 命令可以用来排查，但拿不到有效记录。

Windows（PowerShell）：

```powershell
& .\scripts\test.ps1
```

macOS/Linux：

```sh
./scripts/test.sh
```

不带参数时按改动选测（`auto`）。显式全量用 Windows `-Scope full`，macOS/Linux 把 `full` 作为第一个参数。

入口在跑测试前依次完成这些准备：

- 隔离工作树按 `uv sync --locked --all-extras` 同步自己的 `.venv`；缺少本地环境时用[主检出](GLOSSARY.md)的 Python 启动准备，测试仍在新建的本地环境里运行。同步忽略外部的 `VIRTUAL_ENV` 与 `UV_PROJECT_ENVIRONMENT`，拒绝指向工作树外的 `.venv`。
- 隔离工作树还没有 `frontend/node_modules` 时，照锁文件执行一次 `npm ci`。已有目录但与锁文件对不上、或找不到 npm 时，以 `3` 退出并给出要执行的命令，不自动重装，避免在预览服务占用目录时留下半个目录。
- 主检出只读检查依赖（[ADR-0091](../adr/0091-restart-prepares-runtime.md)），缺包时以 `3` 退出；主检出的依赖由重启流程同步。
- 核对加载的 `peach` 来自当前工作树的 `src/`，再探测本次所选域要用到的外部工具（Node、ffmpeg、Chrome 等）。

入口最后一行固定输出 `Peach test exit: <退出码>`，输出被截断或经管道转交时仍能读到结果。先完成依赖安装和代码编辑，再启动最终验证；运行中改了文件会以 `4` 退出。

### 常用参数

macOS/Linux 的第一个参数必须是范围（`auto`、`full` 或某个域），其余参数跟在后面，例如 `./scripts/test.sh auto --gate`。

| Windows | macOS/Linux | 作用 |
| --- | --- | --- |
| `-Scope <范围>` | 第一个参数 | `auto`（默认）、`full` 或某个[测试域](#测试域与-auto-选测) |
| `-Focus <选择器>` | `--focus <选择器>`，每个选择器重复一次 | [定向调试](#定向调试)，不签发记录 |
| `-Gate` | `--gate` | 推送前自查：只跑本次范围里的快速门槛与前端构建、单测，不签发记录 |
| `-Fresh` | `--fresh` | 实际执行请求范围，不复用已有结果 |
| `-Resume` | `--resume` | 全量验证按中断前的同一批次续跑，与 `-Fresh` 互斥 |
| `-RerunFailures` | `--rerun-failures` | 定向运行失败后，把失败文件单独重跑一次 |
| `-Base <提交>` | `--base <提交>` | `auto` 比较改动的基线，默认 `master` |
| `-Jobs <n>` | `--jobs <n>` | 本机并发，默认 `auto`（按核数取，最多 4 路）；`1` 为串行 |

`-ShardIndex`、`-ShardCount`（`--shard-index`、`--shard-count`）供 CI 分片使用，本机不用。

### 退出码

| 退出码 | 含义 | 怎么办 |
| --- | --- | --- |
| `0` | 验证有效，已签发记录（定向调试与 `-Gate` 不签发） | — |
| `1` | 用例失败 | 用 `-Focus` 定向复现，修好后再跑一次 `auto` |
| `2` | 参数错误，或等锁超时 | 核对参数；等锁超时后重新发起 |
| `3` | 环境预检失败：依赖、uv、锁文件、前端依赖或外部工具不可用 | 按输出的命令补齐环境后原样重跑 |
| `4` | 验证期间代码或依赖变了，还没取得当前状态的完整记录 | 停止编辑后再跑一次 `auto`，未受影响的结果会保留 |

外部工具的路径存在但当前权限启动不了时，入口在建分片前以一条环境结论退出，不让同一个权限错误散落到多个用例。整条入口要在正常权限的 PowerShell 或 shell 里运行；权限不足时补权限再原样重跑，不拆成单测，也不跳过用例。只有本次所选域会用到的工具才判失败，其余启动受限的工具只打印一行提示。确认本次与外部工具无关时，可用 `PEACH_SKIP_PREFLIGHT=1` 跳过这项预检。

### 什么时候跑什么

1. 调试时先跑相关用例（`-Focus`）。测试失败先定向复现，不要手写逐域循环重复跑公共用例。
2. 代码冻结后、推送前跑一次 `-Gate`，在完整回归之前拦下快速门槛和前端构建、单测的错误。
3. 普通改动的正式证明默认取 PR 上的 GitHub Test（[ADR-0178](../adr/0178-one-verification-per-content.md)）。改测试证明或执行协议、需要本机桌面或真实数据验收、没有网络时，用本机 `auto` 取得正式记录；同一份代码、环境与范围的有效记录会被复用。

## 测试域与 auto 选测

测试按功能分成 11 个域，登记在纯数据文件 `scripts/scope_registry.toml`，由 `scripts/test_runner.py` 读取。下表是各域的主要内容，准确的文件清单以登记表为准。

| 域 | 主要覆盖 |
| --- | --- |
| `checks` | 只读的仓库检查：文档与文案、依赖政策、Python lint、复杂度与源码断言棘轮、选测登记完整性 |
| `follow` | 关注与订阅更新 |
| `catalog` | 馆藏、人物与厂牌等[实体](GLOSSARY.md)、下载、标签、主要 Web 接口与页面脚本 |
| `media` | 播放、转码、预览、抽帧、任务中心与各类媒体来源 |
| `sync` | 同步、挂载、托盘、证书、局域网发现与 macOS 独立包 |
| `metadata` | 来源刮削、番号、头像与标识、实体合并、资料包 |
| `tooling` | 维护脚本、CLI、诊断与反馈、更新与发版脚本、配置 |
| `delivery` | 工作树、集成、测试证明与整机名额等交付设施 |
| `web` | 前端构建、Vitest、浏览器用例与界面脚本 |
| `core` | 鉴权、配置、迁移、平台路径、挂载、托盘、证书与 Windows 更新 |
| `packaging` | 打包入口、随包工具、wheel、Docker 入口与构建脚本 |

### auto 怎么选

`auto` 把当前工作树与 `-Base`（默认 `master`）比较，按每个改动文件选域，多个文件取并集：

- 登记表里有整路径映射的，按映射；否则按第一个命中的路径前缀。
- `tests/test_*.py` 按它登记在哪些域选；`src/peach/` 下的模块按「模块名 ↔ 测试文件名」推断（`media.py` → `test_media.py` → `media`），再并上直接导入它的测试所在的域。推不出测试的模块，并上直接导入它的源码文件推出的域。
- 改 `scripts/<名字>.py` 选 `tooling`，再按文件补上沿 `scripts/` 内部导入链用到它的测试；补选的测试名直接出现在选测结果里，例如 `tooling, test_agency_reject.py`。
- Markdown 默认选 `checks`；登记表里显式映射到运行时验收的文档按映射选。
- 只改注释或格式的 Python 与 TOML、只改 description/keywords 的 npm 清单选 `checks`；Python 的 docstring、运行时字串和类型注释算有效内容。Python 构建元数据变化选 `packaging`。
- 构建与发版脚本、`release.yml`、`upgrade-smoke.yml` 选 `packaging` 与 `tooling`；`scope_registry.toml` `[ci]` 段 `tooling_workflows` 里列出的工作流只选 `tooling`。
- `resources/locales/*/server.json` 与 `cli.json` 改动时，在 `web` 与 `tooling` 之外补测读取改动条目的测试文件。

细则（登记表自身改动、导入图、语言资源读者识别、首次设置页的补测）见[测试运行器的选测细则](TEST_RUNNER.md#选测细则)。

### 什么时候必须全量

下列改动 `auto` 会自己退成全量，不必手动判断：

- 实际依赖变化：`pyproject.toml` 的依赖、`uv.lock`、根目录与 `frontend/` 的 `package.json` 和 `package-lock.json`。
- 迁移：`migrations/` 下的任何文件。
- 共享测试设施：`tests/support/`、`conftest.py`，以及测试运行器、选测、记录与 CI 计划脚本本身。
- 未登记的工作流、已有文件的执行权限变化与符号链接、无法解析的改动、推不出任何域的文件，以及取不到 Git 差异的情况。

需要全量证明时用 `-Scope full`（macOS/Linux 首参数 `full`），它默认实际执行全部用例，不复用旧结果；中断后用 `-Resume` 续跑同一批次。

### 新增测试文件

新的 `tests/test_*.py` 要登记进 `scripts/scope_registry.toml` 的某个域；它读到的源码路径也要能映射到这个域。`checks` 里的 `test_test_planning.py` 按测试源码实际读取的路径反查登记表，漏登记会在本机就失败。普通 `scripts/` 脚本已有 `tooling` 前缀映射，同域时不需要再加精确映射。

### 随入口执行的静态检查

- **Python lint**：开发依赖 Ruff 随每个正式测试域扫描全仓自有 Python 文件（应用、脚本、测试与打包入口）。规则集见 `pyproject.toml` 的 `[tool.ruff.lint]`：Pyflakes、Ruff 支持的 Pylint 错误规则、可变默认参数、`finally` 跳转、无效表达式、循环闭包与无效转义。命名、行数、空行和复杂度偏好不在这套规则里。生成的 `downloads_clouddrive_pb2.py` 排除；公开导出的导入用显式同名别名声明；Windows 路径用原始字符串或双反斜杠。
- **文档与文案**：seiso 稳定规则与最终状态检查，用法见[文档与界面文案](WRITING.md#检查与复核)。seiso 由开发依赖固定，运行 Peach 不需要它。

## 定向调试

`-Focus` 接受 Python 模块、类、方法或仓库相对路径，可以传数组；经 `pwsh -File` 调用时也接受一个逗号分隔的参数。macOS/Linux 对每个选择器重复传 `--focus`。

跑一个 Python 测试模块：

```powershell
& .\scripts\test.ps1 -Focus test_test_evidence
```

跑一个浏览器文件，包括它的桌面和手机用例：

```powershell
& .\scripts\test.ps1 -Focus frontend/e2e/jav-detail.test.ts
```

```sh
./scripts/test.sh auto --focus frontend/e2e/jav-detail.test.ts
```

跑一个或几个 Vitest 文件（路径从 `frontend/test/` 起）：

```powershell
& .\scripts\test.ps1 -Focus frontend/test/jav-card-title.test.ts
```

推送前自查：

```powershell
& .\scripts\test.ps1 -Gate
```

使用规则：

- 浏览器用例只收单个 `frontend/e2e/*.test.ts` 文件，不收目录；要跑多个时逐个列进数组。选择器不存在、浏览器路径超出 `frontend/e2e`、或与分片参数混用时拒绝执行。
- `-Gate` 不与 `-Focus`、`-Fresh`、`-Resume` 或分片参数同用。
- 定向调试与 `-Gate` 不签发记录，不能作为 `ready` / `integrate` 的交付证明。
- 正式入口拒绝残留的 `PEACH_TEST_FOCUS`、`PEACH_E2E_FILES`、`PEACH_VITEST_FILES`，防止局部运行被签成整域；这几个变量只在调试时由入口自己设置。
- 定向调试失败后，可以加 `-RerunFailures` 把失败文件单独重跑一次，区分偶发与真实失败（规则见[偶发重跑](TEST_RUNNER.md#偶发重跑)）。

## 写什么测试

测试应在用户可感知的行为出错时失败。一个失败模式优先在最便宜、又能真实触发它的层验证：

| 要验证的 | 写在哪 |
| --- | --- |
| 行为：点了发出什么请求、状态怎么变、算出什么值 | Vitest（`frontend/test/`）或 `tests/test_web_js.py`；后端调用真函数或真接口 |
| 纯 HTTP 请求契约 | `tests/support/web.py` 的 `route_client`：请求经过真实路由、中间件和依赖，不启动后台服务，调用方仍要准备完整的临时账本 |
| 服务启动、恢复与关闭 | 使用正常 lifespan 的集成测试 |
| 用户定过的设计决定 | 对应区域的 `frontend/e2e/design-*.test.ts`（共用 `design-fixture.ts`），用 `getComputedStyle` 读计算样式 |
| 布局与运行期不变量 | `frontend/e2e/smoke.test.ts` |
| CSS 层叠、主题、尺寸和交互后的样式 | 浏览器用例读计算值 |

源码文本检查只用于通用规范、隐私边界、产物、依赖和跨语言常量一致性。组件名称、变量名、某个函数是否被调用、端点字面量出现几次、文档的具体措辞，都不单独设检查。组件已验证的业务分支，不在 Python 里再逐段比对源码。

**源码文本断言只减不增。** `tests/test_source_assertion_ratchet.py` 按文件计数拦截新增的源码文本断言。已有行为或浏览器验证覆盖的实现文本断言直接删掉；确有行为缺口时才补用例，并同步降低计数基线。

写法：

- 先列失败模式再写用例。行为变动先按既有预期、界面选择器或调用入口查齐相关的功能与设计测试，随已确认的行为更新预期。同层多个场景检查同一约束时共用断言，各场景仍覆盖自己的入口。
- 修缺陷先写一条会失败的用例，看它红了再修；修完按同一写法搜别处，有同类就收成共用实现。没有行为缺口的改动（文案、纯样式）不补回归用例。
- 异步请求的中间态用手动放行的 Promise 验证。假 fetch 在同一个 `act` 里就返回，会掩盖请求未完成时的时序问题。
- 使用应用 lifespan 的测试显式准备账本状态：正常后台服务用完整迁移的临时账本；验证账本缺失或迁移未就绪时，断言后台服务保持停止。用 `assertNoLogs("peach", level="ERROR")` 覆盖启动、请求和正常退出；故障注入用 `assertLogs` 核对预期原因。不能只凭接口返回成功放过非预期的后台错误，也不能全局屏蔽错误日志。
- 未处理的后台线程异常在正式入口和定向调试中都记为测试错误，保留原始 traceback。后台线程测试在断言失败时同样要释放事件、请求停止并等线程退出，再清理临时账本。
- 测试数据库从真实迁移生成模板，各用例复制独立的临时库；迁移测试直接执行迁移。测试账本、仓库夹具与端口彼此隔离；用例负责回收自己的临时资源。
- 重试逻辑的测试注入 sleeper 并断言退避序列，不真的等待。
- `tests/support/gitrepo.py` 的 `seed_repository` 在命令返回前完成 Git 自动维护，仓库局部关闭后台维护，避免与模板复制、临时目录回收竞争。不要修改机器的 Git 配置。
- Starlette TestClient 依赖开发依赖 `httpx2`；应用自己的 HTTP 客户端按运行时清单安装。
- 人名对照这类业务测试保留：改相关域时执行，全量也执行。重复继承的测试只保留一份。
- 不写同义反复的用例：断言常量等于它自己、mock 掉被测对象再断言 mock 被调用，都证明不了什么。

## 浏览器测试

### 运行方式

- 覆盖 `frontend/e2e` 下全部 `*.test.ts`，包括子目录。`setup.test.ts` 在首次设置服务上执行，其余文件在已配置的演示库服务上执行。
- 文件之间并发、文件内串行。并发数取 `PEACH_E2E_CONCURRENCY`；未设时本机取逻辑核数的四分之一（最多 4），CI 上为 1。
- 每个文件单独起一次 Node，限时 600 秒，取得自己的完整 TAP；空出的通道马上领下一个文件。
- 并发时文件按 `scripts/ci-browser-timings.json` 的实测秒数先长后短排队，没测过的按 30 秒算。测量动画、密度切换与等待态替换的文件（`tests/test_web_e2e.py` 的 `TIMING_SENSITIVE_SUITES`）在并发文件全部结束后逐个串行。
- 浏览器沿用 Playwright 默认的进程模型与静音设置。原生浏览器启动限时 60 秒，页面主体等待限时 15 秒；进程启动与页面行为分别验收。
- 一个文件失败仍跑完其余文件，最后汇总各失败文件的输出与日志路径；任一文件失败或超时，整轮验证失败。
- 控制台在每个文件结束时输出成败与耗时。各文件的 `e2e-<文件名>.tap`、首启的 `setup.tap` 与服务访问日志 `serve.log` 保存在 `build/agent-verification/browser/`。

### 外联隔离与网络日志

两组测试服务都断开外网：环境代理指向测试进程里的本机代理，Python 进程另由 `sitecustomize` 只放行回环地址，漏拦的外联当场失败、不等超时。系统联网检测地址由代理照常回答，服务保持在线状态。

服务日志出现 `[e2e-offline]` 记录或代理收到请求时，整轮失败并列出目标；前后的访问记录指向触发它的接口。会去问来源站点的接口（如 `/api/jav/detail`）由用例用 `page.route` 或 `item-fixture.ts` 的桩回答。

浏览器的 Chromium 网络事件日志由 `PEACH_E2E_NET_LOG_DIR` 指定，模式为 `HeavilyRedacted`，保存在 `build/agent-verification/browser/network/`；文件通过后删掉自己的日志，只留失败文件的。排查 `ERR_NO_BUFFER_SPACE` 这类网络错误时同时核对 TAP 与该次浏览器的网络事件，不根据错误字样推断机器资源状态，也不加放行重试。

Windows 回环建连缺陷（[Chromium 572515601](https://issuetracker.google.com/issues/572515601)）由 Playwright 默认禁用的 `TcpPortRandomizationWin` 规避。隔离浏览器不另传 `--disable-features`，因为同名开关的最后一个值会覆盖整串默认值；`browser-launch.test.ts` 核对默认列表保留且包含这一项。

### 测试数据

- 路由冒烟使用临时演示库。用例依赖特定条数、次序、状态或组合时，在首次导航前安装该场景自己的合成数据。首页新作的首屏形状和条目共用一份夹具，馆藏与回收站各自按请求分页。
- 需要任务状态桩的页面，通过 `visit` 的准备回调在首次导航前安装响应，等对应的 React 主体出现后再检查任务状态；进行中的任务不作为主体等待态。
- 用例先等目标出现，再检查样式或操作。目标缺失时测试失败，不能跳过断言。
- 并发的文件共用一个服务和演示库：用例触发的写请求只能落在别的用例不断言的状态上，否则用 `page.route` 拦下，或归进时序敏感的串行文件。
- 收尾用夹具的 `close()` 或由 `launch()` 创建的 `context.close()`。夹具先挡住新请求，再撤页面桩和停止页面。
- 改共享浏览器夹具的参数或响应形状时，先全仓查调用方，再定向运行每份调用方用例。前端类型检查不包含 `frontend/e2e`，这些调用只由浏览器回归验证。
- 排查样本变化时，以首次失败的 TAP、服务日志或测试历史核对实际请求和返回。确认数据漂移后，先复现对应文件，修正场景数据或就绪条件，再按影响域验证。

### 前置条件

需要外部前置条件（Node、ffmpeg、Chrome 等）的用例，本机缺条件时跳过，在 CI（`GITHUB_ACTIONS=true`）里判失败。判定集中在 `tests/support/conditions.py` 的 `missing_prerequisite`，新用例缺前置条件时调用它，不要自己写跳过。

### 失败取证与写法

- 搜索建议、键盘列宽调整和嵌套弹层的失败输出另保留当时的输入、焦点、弹层、等待态与无障碍树，原异常作为 cause 保留。页面主体等待失败时保留 URL、关闭状态、已收集的运行期问题与无障碍树。取证不延长等待、不重试交互，也不忽略运行期错误。
- React Aria 表格首次取得焦点时先建立行导航。键盘列宽测试先进入行并确认公开的焦点状态，再聚焦手柄，核对真实的 `activeElement` 后按 Enter。不要把 `focus()` 已返回当成焦点仍在手柄上的证明，也不要用等待时长或重复按键消除竞态。
- 同一文件反复偶发，说明它的等待写法或时限需要修。`python scripts/test_history.py flaky` 按偶发次数排行，`--folder` 可另读下载的 CI 历史制品。

## 采集、任务与资料的回归边界

影响已有账本、任务断点、来源快照或派生缓存的修复，用合成的旧状态从正常升级入口验证：适用时断言目标项目自动进入补修并产出结果，重复启动时只处理未完成项，人工决定和无关条目保留。用例放进正式测试域，随对应的 PR 检查执行。哪些修复需要这样验证，见[开发指南](DEVELOPING.md)的「修复对老用户的生效范围」。

只覆盖本次的真实风险，复用既有样本和合适的测试层；相关修复可以共享临时样本与验证，不把每个任务分别扩成全量。

| 修改范围 | 验证内容 |
| --- | --- |
| 番号解析与来源匹配 | 从真实失败文件名经过规范番号、站点查询到候选身份。覆盖确需等价的分隔符、前后缀和补零写法，以及不能合并的反例；只用站内写法证明不了流水线输入有效。同番号多作品不以字符串等价直接合并。 |
| 暂停、取消与恢复 | 按已声明的控制边界分别核对父任务、已开始的工作、后续任务、浏览器及检查点；页面或状态字段显示暂停不能单独证明执行已停。 |
| 来源失败与诊断 | 区分成功、正常无结果和失败；相关记录能关联任务、影片或文件、来源、阶段、异常原因及适用的构建或采集器版本，并验证脱敏。与故障无关的字段不强制填充。 |
| 人工资料与来源刷新 | 按[人工资料与身份边界](IDENTITY.md)验证字段保护，以及清空、恢复来源、修改归属和身份合并各自的语义。 |

原生目录监视用例用实际文件事件验证入库，批量探测单独验证，避免把本机负载造成的吞吐变化当成事件丢失。

测试结论写明实际环境、覆盖范围、跳过项与「未取得」项，不以用例数量代替原场景验收。

### 来源录制回放

`tests/fixtures/source-replay/<来源>/<番号>.json` 是站点真实响应的录制。`tests/test_metadata_replay.py` 用 [`sources/replay.py`](../../../src/peach/sources/replay.py) 的 `ReplayTransport` 离线重跑同一次 `query`，结局须与录制当日一致：成功时整份 payload 逐键相同，失败时细档与措辞相同。

回放规则：

- 回放期间套接字建连与域名解析一律报错。录制里没有的请求、录了却没被问到的请求都判失败。
- 请求按「方法 + 规范化 URL + 请求体 SHA-256」匹配，不比请求头。
- 响应只存状态、最终地址与 `content-type`。图片只存尺寸与哈希，回放时生成同尺寸灰图；视频只存字节数。
- 录制里的 payload 是当日解析器的输出、经人工过目；用例另核番号、标题、日期、女优、厂牌与封面地址的形状。
- 改了取页方式或解析结果，按差异核对后重录。

录制规则：

- 只用 `scripts/record_source_fixtures.py 来源:番号` 联网录制，CI 里该脚本直接拒绝运行。已有录制要加 `--update` 才重录。
- 脚本把代理设置、连接设置与生产冷却记录复制进临时根再请求，冷却期内的站照样不发；不写账本，也不写生产冷却。
- 默认不带 Cookie。`--with-credentials` 只用于不登录拿不到作品页的站，Cookie 值、CSRF 令牌与账号标识换成固定假值。
- 去掉脚本、样式等与解析无关的区块后，脱敏与瘦身两步各回放一次，结局变了就不采用这一步。
- 连接失败、冷却、限流、验证页、封禁与地区限制不写入录制文件，记为「未取得」。
- 番号取站上公开作品，不从个人馆藏挑选。

## CI 上跑什么

GitHub 的 `Test` 工作流（`.github/workflows/test.yml`）在 PR、`master` 推送和手动触发时运行，任务如下：

| 任务 | 做什么 |
| --- | --- |
| `workflow-lint` | 用固定版 actionlint 检查全部工作流的语法、表达式、依赖与脚本 |
| `plan` | 由 `scripts/ci_plan.py` 按改动生成矩阵，导出内容与验证计划，上传 `test-proof-<尝试编号>` |
| `web-bundle` | 在 Ubuntu 上执行前端类型检查、文案检查、lint（要求无诊断且扫描文件数大于零）、Vitest、构建，核对 `web/dist` 与源码一致，并做前端 npm 高危审计 |
| `web-vendor` | 核对根目录固定的前端依赖与 `web/vendor`，并做 npm 高危审计 |
| `frontend-ready` | 汇总所选前端检查；失败时不启动后面的完整回归 |
| `python` | macOS 与 Windows 上经正式入口跑 Python 回归；需要时分片 |
| `web-e2e` | 浏览器回归，6 个 Windows runner 分担 |
| `wheel-build`、`wheel-smoke` | 构建 wheel，在 Windows 与 macOS 上各做一次源码树外的最小安装冒烟 |
| `verified` | 按计划核对必需任务；缺失、失败、取消及必需任务被跳过都判失败 |

覆盖多宽由提交类型决定：

| 场景 | 验证 |
| --- | --- |
| PR | Python 3.14，macOS 与 Windows 均按影响域验证，并按改动选择前端、vendor、wheel 与浏览器任务 |
| `master` 推送 | 合并提交的内容树已在 PR 上通过时沿用那次证明，只保留计划与汇总任务；否则相对最近成功、且是当前祖先的主线 Test 按影响域验证 |
| 实际依赖、迁移、共享测试设施、未知影响面，或没有已验证基线 | 两个平台的 Python 3.14 全量，加全部前端、浏览器与 wheel 任务 |
| 手动触发 | 完整矩阵 |

几条与本机不同的地方：

- **只改文档**：`python` 任务仍在两个平台跑 `checks`，但不装前端依赖、FFmpeg，也不配置 Chrome；混合了运行时改动或有未知输入时保留完整工具。
- **Python 分片**：全量，或 `auto` 选中的测试文件达到 150 个时，Windows 分 4 片、macOS 分 2 片，各用独立 runner；更小的 `auto` 两端都用单片。Python 任务把前端工具用例交给 `web-bundle`、把两个浏览器容器用例交给 `web-e2e`（清单见 `scope_registry.toml` 的 `[ci]` 段），同模块的其他测试照常执行。
- **浏览器任务**：按界面、Web API、认证与浏览器用例的改动选择，普通后端单测不触发。每片有自己的服务、演示库与日志，经正式入口的 `-Focus` 与 `-RerunFailures` 跑分配到的文件。只属于某个回流语言的译文与术语表（`resources/locales/`、`scripts/locales/` 下源文与英文以外的语言）不触发浏览器任务，因为前端只静态打包源文与英文。
- **管理类工作流**：只改 `scope_registry.toml` `[ci]` 段 `tooling_workflows` 列出的工作流（看板、Docker、Star 图等）时选 `tooling` 与工作流检查；其余工作流改动按全量处理。
- **前置条件**：`python` 矩阵里 `checks` 以外的行也装 Node，Windows 行另装 ffmpeg 与 Chrome，因为缺前置条件的用例在 CI 上判失败。
- **日志**：Python 分片上传完整测试输出，浏览器分片上传 TAP、服务日志与脱敏的网络日志，均保留 14 天。偶发通过的用例在作业摘要里标为警告。
- **npm 审计**：遇到未经补丁核对的 high 或任意 critical 漏洞直接失败；临时网络错误最多请求三次，未知响应不当成通过。
- **取消与保留**：PR 更新时取消同一 PR 的过期运行；`master` 的 Test 按提交各自保留结果。

`Release`、`Windows in-place upgrade check`、`Docker` 等发版与制品工作流见[发版](../maintain/RELEASING.md)。推到 GitGud 的镜像带 `ci.skip`，GitGud 上不跑测试（[ADR-0183](../adr/0183-github-only-release-pipeline.md)）。

## 环境与锁文件

Python 依赖由 uv 按 `uv.lock` 精确复现。隔离工作树用自己的 `.venv`，正式入口会自动同步；手动准备时：

安装全部开发与测试依赖：

```text
uv sync --locked --all-extras
```

前端依赖：

```text
npm --prefix frontend ci
```

构建环境只选构建依赖：

```text
uv sync --locked --extra build
```

添加直接依赖时同时更新清单和锁文件，版本必须精确固定：

```text
uv add "包名==版本"
```

规则：

- `pyproject.toml` 与 `uv.lock` 一起提交。CI 用 `--locked` 拒收过期的锁文件。
- `uv pip install` 只用于临时环境或安装产物，不用来维护项目依赖。
- 依赖更新由 Dependabot 提出；本地接管升级 PR 的流程见[发版](../maintain/RELEASING.md)。
- CI 用到的容器镜像写在本地 Docker action 里（如 `.github/actions/actionlint/Dockerfile`）：工作流里 `uses: docker://…` 形式的引用 Dependabot 不会更新，版本会一直停在原处。
- 前端安装脚本在 `frontend/package.json` 的 `allowScripts` 里逐项登记，未登记的由 `frontend/.npmrc`（`strict-allow-scripts`）拒绝安装。`@sentry/cli` 使用锁文件中的平台二进制包，`fsevents` 的可选原生构建也禁用。升级后核对实际安装、构建和 CLI 可用性，不批量放行脚本。
- 版本号来自 `src/peach/__init__.py`，已纳入 uv 的缓存键（[uv 动态元数据](https://docs.astral.sh/uv/concepts/cache/#dynamic-metadata)）；源码版本变化后再次同步会刷新安装元数据。
- 依赖精确固定、外部 import 声明归属与 Dependabot 覆盖由 `tests/test_dependency_policy.py` 检查。

## 更多

- [测试运行器](TEST_RUNNER.md)：快速门槛、分片、续跑与测试记录、环境身份、整机名额、交付预检、受信 CI 证明与测试结果历史。
- [发版](../maintain/RELEASING.md)：依赖升级批次、发版检查、制品冒烟与覆盖升级验收。
