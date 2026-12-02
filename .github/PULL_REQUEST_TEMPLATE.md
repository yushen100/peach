## Changes / 改动内容

<!-- One sentence on what this PR does. / 一句话说清这个 PR 做了什么。 -->

## Nature and behavior boundaries / 性质与行为边界

<!-- Fill in by the actual change; describe each part of a mixed change separately. A `fix` title alone doesn't make it a fix.
按实际变更填写；混合变更分别说明，单纯使用 fix 标题不能代替判断。 -->

- Nature (fix / new feature / design change / maintenance) / 变更性质（修复 / 新功能 / 设计调整 / 维护）:
- For a fix, the trigger, the error, and what supports the existing expectation; for a feature, the use case and trade-offs / 修复的触发、错误及既有预期依据；或功能的场景与取舍:
- Impact on default behavior, resource ownership, and processing scope / 默认行为、资源归属和处理范围的影响:
- What confirms a new feature or design direction (write "not applicable" if none) / 新功能或设计方向的确认依据（不适用时写明）:

## Related issue / 关联 issue

<!-- Remove if unrelated. Maintainers close the issue after release and verification. / 无关联 issue 时删除此行。issue 由维护者在发布并验证后关闭。 -->
Refs #

## Checklist / 检查项

<!-- Maintainers and agents add repository labels based on the diff and verify them after creation. / 维护者及智能体创建 PR 时按实际 diff 添加仓库现有标签，创建后回读。 -->

- [ ] Large changes were discussed in an issue first (not needed for small fixes) / 大改动已先开 issue 讨论（小修不需要）
- [ ] Tests ran; the scope is written below: `& .\scripts\test.ps1 -Scope <scope>` or `./scripts/test.sh <scope>` /
      跑过测试，写明测试域，结果贴在下面
- [ ] Every affected surface is described per [Filling in the affected surfaces table](https://github.com/peach-mitao/peach/blob/master/CONTRIBUTING.md#filling-in-the-affected-surfaces-table), including rows that don't apply /
      按 `CONTRIBUTING.zh-CN.md`「影响面表怎么填」逐项说明影响面，不适用的也写出来

## Test results / 测试结果

<!-- Write the environment, test scope, and results or the formal record. List separately anything not run, skipped, samples not obtained, and acceptance still pending in the original environment; a pass count doesn't replace coverage.
写明环境、测试范围、结果或正式记录。未运行、skip、样本未取得和原环境待验收分别说明；通过数量不能代替覆盖范围。 -->
```text

```

## AI involvement / AI 参与

<!-- Write "not used" if you didn't use AI. Otherwise describe what it was involved in (design, code, tests, docs, or PR text) and what you actually checked. No prompts or model names are needed, and commits don't need an AI attribution.
未使用时写「未使用」；使用时说明方案、代码、测试、文档或 PR 文字的参与范围，以及提交者实际检查的内容。无需提示词或模型名称，提交里也不需要加 AI 署名。 -->

- Involved in / 参与范围:
- What the submitter checked / 提交者实际检查的内容:

## Affected surfaces / 影响面

| Surface / 影响面 | Applies and notes / 适用与说明 |
| --- | --- |
| Data layer / 数据层 |  |
| API |  |
| Pages / 页面 |  |
| Contracts / 契约 |  |
| Tests / 测试 |  |
| Docs / 文档 |  |
