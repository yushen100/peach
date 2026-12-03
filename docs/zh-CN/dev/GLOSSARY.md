# 术语表

[English](../../dev/GLOSSARY.md) · **简体中文**

这份表写给读 `docs/dev/`、`docs/maintain/`、ADR、代码注释和 [`AGENTS.md`](../../../AGENTS.md) 的贡献者与维护者：Peach 内部常用、字面上看不出意思的词，一词一条。按主题分组，组内按读者遇到的先后排列。面向使用者的界面术语和它们的各语言译法不在这里，见 `resources/locales/glossary/` 下的术语库（Weblate 的 Glossary 组件）。

使用者与部署者文档（`docs/guide/`、`docs/deploy/`）不使用这里的内部术语，写作规则见 [文档与界面文案](WRITING.md)。

## 数据与资料

| 术语 | 一句话定义 | 更多 |
| --- | --- | --- |
| 数据根／Peach 数据目录 | 存放设置文件 `config.toml`、数据库、封面、缓存与运行状态的目录；按环境变量 `PEACH_DATA_ROOT`、项目目录旁边的 `peach-data/` 的顺序查找，文档里写作 `<Peach 数据目录>` | [配置参考](../deploy/CONFIGURATION.md)、`src/peach/settings_file.py` |
| ledger／账本 | 当前实例数据目录里的 `database/ledger.db`，所有资料的唯一真相源 | [ADR-0017](../adr/0017-dual-host-local-runtime-and-sync-boundaries.md) |
| 真相字段 | 直接构成资料断言的列，例如作品的标题、发行日期、厂牌、系列、番号；只经 `peach.field_owners.write_owned_fields` 写入并记录归属 | [开发上手](DEVELOPING.md#改后端数据规则) |
| 实体 entity | 女优、厂牌、创作者、系列的规范身份，带别名与外部链接 | [ADR-0005](../adr/0005-canonical-entities-and-compatibility-projection.md) |
| 兼容投影 | 由实体推导出的扁平字段，例如 `asset_tag` 与作品上的 `creator`、`studio`；读取方便，不是真相源 | [ADR-0005](../adr/0005-canonical-entities-and-compatibility-projection.md) |
| 候选 candidate | 带来源与置信度、还没经用户复核的断言；LLM 输出、打分、多候选与来源冲突只产生候选 | [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| 落库 | 把结果写进 ledger 成为正式资料；判据确定、只填空、能按来源与批次撤回的结果自动落库，其余先成为候选 | [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| 判据 | 代码里决定一个结论的明确条件，同样的输入总给出同样的结论；自动落库要求判据确定 | [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| 判词 verdict | 自动落库时随结果记下的判据名称，同时表示置信度，例如 `ok`、`padded-wordmark` | [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| 复核产物 | 承载逐项结论、可以重放的文件，通常是 CSV；人复核后据此写入 | [`peach-ledger-write`](../../../.claude/skills/peach-ledger-write/SKILL.md) |
| 回执 | 一次操作结束后留下、可以核对的结果记录，例如自动落库记下的来源与批次、集成入口输出的结果、界面里操作完成后的提示 | [组件契约](UI_COMPONENT_CONTRACTS.md) |

## 任务、来源与媒体

| 术语 | 一句话定义 | 更多 |
| --- | --- | --- |
| 后继 | 一轮任务结束时声明、由调度端统一派发的后续任务，例如刮削完成后补头像 | [ADR-0040](../adr/0040-tasks-declare-followups-at-the-end.md)、[ADR-0053](../adr/0053-followups-dispatch-when-a-run-settles.md) |
| 来源链 | 按内容类型决定一个番号依次问哪几个站、什么时候停的查询顺序表，由 `peach.metadata_routes` 维护 | [来源链如何运作](SCRAPING_INTERNALS.md) |
| 冷却 | 来源被限流或拒绝后整站暂停请求的一段时间，记录在数据目录的冷却文件里；连续被拒时延长，有上限 | [来源链如何运作](SCRAPING_INTERNALS.md)、`src/peach/scraping_access.py` |
| 桥（amane 桥） | 以子进程方式调用 amane 刮削站点的薄封装 `tools/amane-bridge/`，一次运行输出一行 JSON，不常驻 | [ADR-0043](../adr/0043-amane-sites-via-thin-bridge-subprocess.md)、[ADR-0125](../adr/0125-packaged-scraping-runtime.md) |
| 抽帧 | 用 FFmpeg 从视频里按时间点采样出静态帧 | [视频预览](VIDEO_PREVIEWS.md) |
| 九宫格 | 把九张抽帧拼成的一张汇总图，用于快速判断视频内容 | [视频预览](VIDEO_PREVIEWS.md) |
| 未取得 | 取证或请求失败时的固定写法，表示「没拿到」，不等于「没有」，也不用推测代替 | [`AGENTS.md`](../../../AGENTS.md) |

## 前端

| 术语 | 一句话定义 | 更多 |
| --- | --- | --- |
| 壳 | 遗留层的应用外壳：拥有导航、地址栏、页面容器（如 `#stats`、`#grid`）和顶栏，页面由它下令打开和收起 | [前端](FRONTEND.md)、[ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md) |
| 岛 | 挂在壳的某个容器里的一块 React 界面，例如关注页、实体资料页 | [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md) |
| 面 | 由 React 路由树画进壳的容器里的一块界面，可以是页面、页面里的附属块或常驻组件；每一面各有错误边界，一面出错不影响别的面 | [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md) |
| 常驻组件（常驻面） | 不跟某一页走、登记在常驻表里的界面层，例如舞台 `stage`、侧栏 `sidebar`、设置面板；收起时只卸组件，不撤宿主 | [前端](FRONTEND.md)、`frontend/src/react/application-residents.ts` |
| 代次 | 页面每次被打开时领到的序号；代次变了页面重挂并重取数据，代次不变时只就地更新 | `frontend/src/history/managed.ts` |

## 开发与交付

| 术语 | 一句话定义 | 更多 |
| --- | --- | --- |
| 主检出 | 维护者本机的主仓库目录，停在 master 上，只负责集成和运行；不在里面直接改代码 | [开发上手](DEVELOPING.md#用-ai-智能体开发) |
| 工作树 | 用 `scripts/agent_worktree.py create` 建的隔离 Git 工作树，有自己的虚拟环境，代码改动在这里完成 | [`peach-worktree`](../../../.claude/skills/peach-worktree/SKILL.md) |
| 协调者 | 负责合并、集成验收和整体交付的一方 | [`peach-worktree`](../../../.claude/skills/peach-worktree/SKILL.md) |
| 工作者 | 在隔离工作树里执行具体任务的一方；不自行集成、不做真实写入 | [`peach-worktree`](../../../.claude/skills/peach-worktree/SKILL.md) |
| 影响面 surface | 一次改动涉及的数据层、API、页面、契约、测试、文档；PR 模板里逐项填写 | [参与 Peach](../../../CONTRIBUTING.zh-CN.md#影响面表怎么填) |
| 门槛 | 脚本、测试或 hook 的拒绝行为，不满足就失败；区别于只在文档里提醒的约定 | [测试](TESTING.md) |
| 签发 | 正式测试入口跑完后写出一份有效的测试记录，交付入口据此判断验证是否完成；自己拼的测试命令不签发 | [测试](TESTING.md) |
| 补验 | 集成时分支在 rebase 后重新跑受影响的测试，或测试中途新增失败后按实际影响补跑 | [测试运行器](TEST_RUNNER.md) |
| 名额 | 整机共享的测试并发名额；同一台机器上的测试入口按名额排队，避免互相压满 | [ADR-0172](../adr/0172-machine-wide-test-slots.md) |
| 演练 | 版本提交触发的一次完整发布流程：全量测试、构建、安装与升级验收，只是不发布；演练成功才打标签 | [ADR-0121](../adr/0121-release-rehearsal-and-atomic-publication.md)、[发版](../maintain/RELEASING.md) |
