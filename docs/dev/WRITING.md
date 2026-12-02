# 文档与界面文案

Peach 使用 [seiso](https://github.com/scarletkc/seiso) 检查 Markdown 的职责、链接和规则例外。中文表达遵循 tech-doc-style-chinese；界面文字还需对照实际操作、错误状态和可用的恢复方式复核。

## 文档职责

`docs/` 按读者分目录。一份文档只承担一类读者、一种主要性质；同时要写给两类读者的内容，拆成两份并互相链接。

| 目录 | 读者 | 放什么 |
| --- | --- | --- |
| `docs/guide/` | 使用者 | 功能怎么用、支持哪些来源、遇到问题怎么办 |
| `docs/deploy/` | 部署者 | 安装、配置、网络访问、Docker、日常维护 |
| `docs/dev/` | 贡献者 | 开发上手、架构、代码导航、测试、前端、接口约定、内部机制、依赖政策、术语表 |
| `docs/maintain/` | 维护者 | 发版、构建、分诊、看板、采集脚本、后台 |
| `docs/adr/` | 贡献者 | 决策记录，按编号命名，索引在 `docs/adr/README.md` |

仓库根目录另有几份入口：[README](../../README.md)（产品用途、安装入口、文档导航，中英两版）、[参与 Peach](../../CONTRIBUTING.zh-CN.md)（贡献者怎么开 issue、提 PR）、[`SECURITY.zh-CN.md`](../../SECURITY.zh-CN.md)、[变更日志](../../CHANGELOG.md)、`THIRD_PARTY_NOTICES.md`，以及写给智能体的 [`AGENTS.md`](../../AGENTS.md)。

按内容性质决定放在哪里：

| 内容性质 | 归属位置 |
| --- | --- |
| 使用步骤 | `docs/guide/`；应用内帮助按 `resources/help-routing.json` 取其中的章节 |
| 安装、配置与运维步骤 | `docs/deploy/` |
| 参考事实（设置项、路由、接口、命令、端口） | 面向部署者的放 `docs/deploy/`，面向开发者的放 `docs/dev/`；能由代码或清单给出的直接指向它们 |
| 设计原理 | `docs/dev/` 的少数几份（如 [总体架构](ARCHITECTURE.md)），一两段说清，细节链到 ADR |
| 决策（选了什么、否了什么、代价） | `docs/adr/`；其他文档只留一句结论加链接 |
| 实现笔记（复用了哪个函数、为什么这样写、调用时序） | 代码注释与提交说明；贡献者不看就会踩坑的约束写成规则，放进对应的开发文档 |
| 验收与实测（某次测了什么、数值、样本数） | PR 描述与测试记录；文档只写仍在使用的判据和复现方法 |
| 维护者流程（分诊、发版、签名、采集） | `docs/maintain/` |
| 历史（已删除的实现、事故经过、弃用的做法） | [变更日志](../../CHANGELOG.md)、ADR 的状态行与 Git 历史 |
| 第三方许可 | 根目录 `THIRD_PARTY_NOTICES.md`，许可全文在 `resources/licenses/` 与 `docs/licenses/` |
| 社区署名 | 以 Git 提交作者与发布说明为准；部分采纳的补丁记在 [`docs/maintain/ADOPTED_PATCHES.md`](../maintain/ADOPTED_PATCHES.md) |
| 尚未完成的工作 | [公开路线图](https://github.com/orgs/peach-mitao/projects/7) |

实现笔记、实测流水和历史这三类不进 `docs/` 正文。

文件的 seiso 分类（`kind`）由 [seiso.toml](../../seiso.toml) 按路径映射；路径映射不符合内容时，在 frontmatter 声明 `kind`。

同一事实只维护一处，其他页面链接到文件或章节。版本、文件数量、部署状态优先指向清单、代码或查询入口；保留观察值时写明核验日期。代码版本不能用来推断服务已更新。

README 保留开始使用所需的信息。保留现有章节锚点；移动内容时同步修复引用。

## 怎么写一份文档

- **开头一段**说清这份文档讲什么、给谁看、不讲什么，不讲的内容指向别处。
- **按读者的任务顺序排章节**：先放读者要做的事，解释和参考用链接带出去；不按写入时间追加，不用带日期的小节标题。
- **一份文档一类读者、一种主要性质**：步骤、参考、原理分开写；发现一份文档同时装着几种东西时拆分。
- **不复述会变的数字**：依赖版本、常量取值、文件数量指向清单或代码；只写行为和有意义的上限。
- **`docs/guide/`、`docs/deploy/` 不用内部术语**。下表左列的词只在 `docs/dev/`、`docs/maintain/` 里用，首次出现时链到 [术语表](GLOSSARY.md)：

| 内部术语 | 面向使用者与部署者的写法 |
| --- | --- |
| 账本、ledger | 数据库 |
| 候选 | 待确认的资料 |
| 实体 | 人物、厂牌、系列（按实际对象写） |
| 闸门、门槛 | 限制、检查 |
| 判词、判据、契约 | 规则 |
| 后继 | 后续任务 |
| 回执 | 记录、结果 |
| 影响面、真相字段、工作树、主检出 | 不出现；需要时改写成具体对象 |

## 英文版

中文是源，英文是译本。先改中文，再在同一个 PR 里更新对应的英文。

| 中文源文件 | 英文译本 |
| --- | --- |
| `docs/guide/`、`docs/deploy/`、`docs/dev/` 下的每一份 | `docs/en/` 下同一相对路径，文件名不变 |
| `docs/README.md`、`docs/TRADEMARKS.md`、`docs/adr/README.md` | `docs/en/README.md`、`docs/en/TRADEMARKS.md`、`docs/en/adr/README.md` |
| `CONTRIBUTING.zh-CN.md`、`SECURITY.zh-CN.md` | 仓库根的 `CONTRIBUTING.md`、`SECURITY.md` |
| `README.zh-CN.md` | `README.md`，维护方式见 [README 维护](../maintain/README_MAINTENANCE.md) |

不翻译的：`docs/maintain/`、ADR 正文、`docs/reference-snapshots/`、`AGENTS.md` 与技能。`THIRD_PARTY_NOTICES.md` 只有英文一份，`CHANGELOG.md` 每条自带中英两半。

译本的写法：

- 标题的数量、层级和顺序与源文件一一对应，表格行列不变；代码块里的命令、路径和标识符不动。
- 界面上的按钮、菜单和设置项名称用 `resources/locales/en/` 里同一个键的英文，不另译。
- 链接指向英文译本；目标没有译本时指向中文原文。
- 每份译本带一行来源声明，记录源文件路径和源文件内容 SHA-256 的前 12 位，放在文件开头（有 frontmatter 时放在它后面）：

  ```text
  <!-- translated-from: docs/deploy/DOCKER.md sha256:0123456789ab -->
  ```

`tests/test_repo_hygiene.py` 核对译本与源文件一一对应、来源声明里的摘要与源文件当前内容一致。源文件改了，测试会给出应写的新声明；先照源文件的改动更新译文，再改这一行。新增一份源文件时同时新增译本，移走或删除源文件时一并处理译本。

## 公开与私有记录

- 项目介绍使用「影片刮削与媒体管理」定位，说明实际功能、访问条件与限制。来源名称、协议标识、依赖署名与许可证保持准确；通用介绍不以内容题材宣传产品。
- README、网站、演示站、Release、issue、PR 与讨论区的截图、录屏和附件使用不含露骨画面的演示资料，保留来源、署名与许可记录；不发布个人馆藏画面或可直接播放的馆藏媒体。
- 本机交接、运行状态、个人待办、会话复盘、馆藏盘点和逐条复核记录保存到 `<Peach 数据目录>/state/project-context/`、`review/` 或 `archive/`，不进入 Git。
- 公开文档使用中性账号、`<项目目录>` 等占位路径与 RFC 5737 文档地址。主机名、网络布局、媒体文件名与馆藏数量不从真实部署复制。
- 公开参考证据保留来源、许可和复现方法；本机样本清单、原始日志与账号信息留在私有记录中。

## 界面文字

- 设置说明只补充适用条件、额外耗时、资源占用或操作后果。相邻设置各自说明成本，删去「见下方」等只指向页面位置的句子。
- 按钮写动作和对象，如「保存配置」「删除播放列表」。导航、按钮与提示中的同一概念使用同一名称。
- 空状态区分尚未创建、筛选无结果、没有权限与读取失败。说明下一步时，只写页面实际提供的操作。
- 错误标题指出对象；正文保留原因，并说明可行的恢复方式。请求超时不能说明后台任务已经停止，先查看任务状态再决定是否重试。
- 删除、清空、卸载等确认文字说明对象、保留内容和可撤销范围；保留现有安全条件。
- 界面面向使用者说明行为。数据库列、内部状态码、实现细节放开发文档；配置所需的路径、域名和字段保持准确。
- 中文使用中文标点，数字与单位、中文与英文间按语义留空格。代码标识、API 字段、URL、站点原名、引用及第三方许可原文不作文字替换。

界面文字写进哪个语言文件、英文由谁写、哪些中文可以豁免，见 [界面文字与翻译](I18N.md)。

共享请求错误由 [requestErrorMessage](../../frontend/src/core/index.ts) 提供，React 的 [API 封装](../../frontend/src/api.ts) 复用它；页面在错误标题中补充操作对象。文案编辑不改变字段值、路由、任务状态或数据写入条件。

配置页外部入口说明由 [configuration-copy.ts](../../frontend/src/configuration-copy.ts) 维护，首屏骨架和正式表单共用。修改说明时，两处的换行和高度也须一致，由浏览器几何用例验证。

## 检查与复核

先按 [开发上手](DEVELOPING.md#第一次跑起来) 安装锁定的开发环境。以下命令在仓库根目录执行，检查全部项目 Markdown：

```text
uv run --locked --extra dev seiso check
```

查看实验规则提示，逐条核对事实和上下文：

```text
uv run --locked --extra dev seiso check --preview --output-format concise
```

查看实际分类、排除范围及启用的规则：

```text
uv run --locked --extra dev seiso policy
```

正式测试入口的文案检查执行 seiso 稳定规则，并保留 [最终状态检查器](../../scripts/check_copy_final_state.py)。预览规则仅供人工复核，不作为 CI 门槛；语言风格、内容真伪和界面适配也不能由 seiso 的通过结果证明。

最终状态检查共用 `scripts/copy-rules.json`。明确叙述实现变更、测试名称描述变更过程时拒绝通过；可能属于条件说明的词语只提示人工核对。合法条件说明不需要添加豁免标记。明确需要保留的事故原文仍用 `copy-lint-disable-line` 逐行说明例外。

Markdown 里的「兜底」「落盘」「闭环」「链路」意思含糊，检查拒绝通过，改写成具体机制，如后备来源、写入磁盘、下载流程；「链路本地」是网络地址类别，保留。`对齐`、`复盘` 是项目术语与技能触发词，`DOM/CSS/JS` 是证据三元组的固定写法，均保留。 <!-- copy-lint-disable-line -->

Python 检查读取 AST 字符串、f-string 静态片段及注释；HTML 读取正文、注释和可见属性。JS/TS 由 `frontend/scripts/copy-check.ts` 使用 Oxc 解析注释、字符串、模板及 JSX，忽略变量名、静态属性键和模块路径。前端文案检查随正式入口的前端 lint 用例执行，CI 由 `web-bundle` 执行；纯 Python 文档检查不要求安装 Node。

提交模板不是成稿；`docs/reference-snapshots/upstream/` 保存第三方原文，相对链接属于上游仓库。这两类在配置中排除。Peach 自己撰写的取证摘要、ADR、技能和依赖来源说明仍接受检查；构建目录、依赖安装目录不属于项目文档。

必要例外按 [seiso 的例外语法](https://github.com/scarletkc/seiso/blob/main/docs/guides/checking.md#explain-an-exception) 写明完整规则编号和原因。规则提示需先判断是否成立，不能通过扩大排除范围掩盖项目问题。
