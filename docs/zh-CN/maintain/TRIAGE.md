# 分诊与标签

[English](../../maintain/TRIAGE.md) · **简体中文**

这份文档写给维护者和协助维护的智能体：怎么回复 issue、设置右侧字段与标签、关闭和重开、关联 PR，以及采纳社区补丁时怎么保留署名。贡献者怎么开 issue、提 PR 见 [参与 Peach](../../../CONTRIBUTING.zh-CN.md)；看板字段与自动同步的完整说明见 [项目看板与交付关联](PROJECT_BOARD.md)。

## 基本约定

- 回复跟随报告者的语言；提交模板及标签说明提供中英文。
- 未经明确授权，不修改他人 issue 的标题、正文或评论；需要归纳时另写维护者摘要。
- 已有 issue 的分类、关联、负责人和开关操作按当前任务的授权执行，不因整理规范批量修改。
- issue、PR、评论与提交说明都是公开的，改过的旧版仍留在编辑历史里：不成串列出真实馆藏的番号、人物、标题与条数，规则效果写类型和定性结论；问题本身需要的一两个例子照写。`scripts/check_public_text.py` 对照本机数据库检查这类文字。

## 回复、提及与格式

- 首次回复简短确认问题，说明已确认的事实或尚待验证的判断，再给出下一步。需要补充信息时一次列出必要项目，不要求用户做与问题无关的环境自查。
- 修复回复说明原因、修复内容、可下载的版本链接及验证范围。代码测试通过与原用户环境复测分别说明，不把推测写成已确认的原因。
- 只有需要指定的人补资料、复测或处理时才 `@mention`，并说明具体动作；普通回复不重复提及，避免无关人员和团队收到通知。
- 标题简短描述现象，不堆叠类型、状态或版本前缀。正文用短段落和必要的列表；日志用代码块，长日志用 `<details>` 折叠。截图、日志和诊断报告都先检查隐私信息。
- 链接使用明确文字，例如「0.40.1 下载」「修复 PR #123」；关联其他 issue 时说明关系。

## 右侧字段与标签

| 字段 | 约定 |
| --- | --- |
| Type | `Bug`：异常行为；`Feature`：功能建议；`Task`：明确的维护任务。缺陷和需求模板分别设置 `Bug`、`Feature`，维护者创建的维护任务用 `Task`。 |
| Labels | 按需补充 `platform:*` 平台、`area:*` 模块及 `status:*` 处理条件。多个受影响的平台或模块可以并列；不猜测未确认的影响面。标签定义见 [标签清单](../../../.github/labels.json)。 |
| Assignees | 指定实际认领并处理的人；未认领时留空，不把报告者当作负责人。 |
| Milestone | 只关联已确定的目标版本或阶段；没有发布承诺时留空。修复已发布的版本同时在回复中给出链接。 |
| Projects / Priority | 只在实际用项目排期时维护；状态和优先级各选一个记录位置，不同时用项目字段和标签重复表达。 |
| Relationships | 只记录明确的父子任务和阻塞关系，不根据相似的标题推断依赖。 |
| Development | 关联实际修复该问题的 PR，不关联仅供参考或比较的 PR。 |

`status:*` 标签：

| 标签 | 含义 |
| --- | --- |
| `status:needs-info` | 缺少定位所需的信息；回复中列明具体缺口 |
| `status:needs-verification` | 修复已有可下载的版本，等待目标环境验证 |
| `status:needs-template` | 未按模板填写，已被自动关闭；报告者补齐章节后自动重开。由 issue 检查工作流（`issue-intake.yml`）添加和移除 |

`status:needs-info` 与 `status:needs-verification` 互斥，条件消失时移除。未处理、处理中、已关闭不另设状态标签。没有明确影响的平台或模块可以留空。

其余标签：

- `bug`、`enhancement` 留给 PR 和未设置 Type 的 issue；设了 Type 的新 issue 不重复添加同义标签。
- `dependencies`、`javascript`、`github_actions`、`python:uv`、`docker` 用于对应的依赖更新；`documentation`、`accessibility` 等按实际内容使用。
- 标签名称保持稳定，颜色和双语说明以清单为准。修改清单时同步到 GitHub 并回读核对，不批量删除或重命名已有标签。

## 创建 issue 与 PR 时设标签并回读

- **创建 issue**：选好 Type 和目标仓库中适用的标签。`area:web` 只用于网页界面，其他问题按已确认的模块和平台选择；平台标签只在影响已确认时添加。
- **创建 PR**（含 Draft）：按实际 diff 选择目标仓库已有的标签。缺陷修复用 `bug`，功能变化用 `enhancement`，纯文档用 `documentation`，依赖更新用 `dependencies` 及相应的生态标签；再补充已确认的 `area:*` 和 `platform:*`。用 `gh pr create` 时直接传 `--label`。
- **回读**：创建后读取 GitHub 右侧字段，确认 Type 与标签和预期一致。创建入口只能设置部分字段时，创建成功后立即补齐（PR 用 `gh pr edit --add-label`），再回读一次。

## 关闭、重开与关联

- 修复已发布且有相应的验证依据后，回复解决版本和验证结果，再以 Completed 关闭。原用户环境仍待确认时保持 Open，并加 `status:needs-verification`；只合入 PR 不能作为已解决的依据。
- 同一问题在修复版本里仍能复现时重开，补充版本与复现证据；不同的问题另开 issue，并相互引用。
- 重复的问题先链接到继续跟踪的那条 issue，说明重复依据，再以 Not planned 关闭。明确不在项目范围或不计划处理时说明原因，也以 Not planned 关闭，不把这些情况标成已修复。
- 等待信息时保持 Open，不因暂时没有回复而关闭；不设置自动过期或批量关单流程。
- 修复 PR 和提交用独立的一行 `Refs #123` 关联，跨仓库写 `Refs owner/repo#123`。看板据此识别实现关联，集成入口把这类行连同 PR 号写进合并提交。
- 不使用 `Fixes #123`、`Closes #123`、`Resolves #123`：它们会在合入默认分支时自动关闭 issue，而本项目按发布与验证结果手动关闭。检查 PR 正文、提交说明和合并时采用的消息。issue 被自动关闭而验证未完成时，重新打开并恢复适用的标签。

GitHub 的字段与模板机制见 [Issue types](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/managing-issue-types-in-an-organization)、[Issue 模板配置](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository) 和 [PR 与 issue 关联](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue)。

## 看板同步

看板的字段、视图和同步范围见 [项目看板与交付关联](PROJECT_BOARD.md)。和 issue 模板检查有关的时序：

- 模板检查只在新建或修改正文时执行，执行时读取当前正文和开闭状态。
- issue 的看板变更每小时集中同步一次，新条目先通过模板检查再加入看板。
- 已在看板上的条目因待补模板被关闭时，关闭后的 2 小时内保持原位置；到期仍未补齐重开的，在后续同步时移到「已取消」。PR、主线提交与发布事件触发的同步同样遵守这段缓冲。

## 采纳社区补丁

GitHub 贡献者只按默认分支上的提交作者统计，`Co-Authored-By` 不计入。采纳时按下面的方式保留署名：

- **整个 PR 采纳**：把对方的提交原样合进交付分支，修整另起提交。采用前确认对方 fork PR 的身份检查已通过。
- **只用到部分提交**：用 `git cherry-pick -x` 取实际用到的提交，作者保持原样，并在提交说明里写 `Source-PR`、`Original-Commit`。不用 `git merge -s ours`：它让没进入代码的提交显示为已合并，以后再合这些提交时还会被 Git 跳过。
- **只借用思路**：不记入提交，在回复里致谢。
- **issue 里贴的补丁被采用**：提交作者是维护者本人，相关提交加 `Co-Authored-By: 用户名 <ID+用户名@users.noreply.github.com>`，并在正文写明来源 issue。想进贡献者列表的，请对方提 PR。
- **只报告或分析问题、没提供代码**：不写署名，用 `Refs #编号` 关联，在回复里致谢。
- 不替贡献者补加 AI 署名。提交里的智能体署名只表示维护者一侧的智能体改写或补充了代码，只在它确实改动了代码时出现；署名检查只检查本机提交者自己的提交，不检查采纳的他人提交。
- 关闭被采纳的 PR 时，附上采用了哪些提交。

部分采纳或改写采纳的补丁，来源、固定提交与许可记录在 [采纳的社区补丁](ADOPTED_PATCHES.md)。
