# 资料包发布

[English](../../maintain/SEED_RELEASE.md) · **简体中文**

这份文档写给维护者：怎样从自己的数据导出实体事实种子、收取用户贡献的公开资料、逐项复核后生成公共复核包，并随版本发布。资料包的格式与加载规则见[实体事实种子](../dev/SEED.md)；用户侧的贡献入口见[诊断与数据分享](../guide/DIAGNOSTICS.md#公开资料贡献)。项目术语见[术语表](../dev/GLOSSARY.md)。

| 资料包 | 输入 | 命令 |
| --- | --- | --- |
| `resources/seed/entities.json` | 维护者已纠错的[账本](../dev/GLOSSARY.md)（只读） | `scripts/seed_pack.py export`、`validate` |
| `resources/seed/metadata.json` | 研究项目收到的贡献附件 | `scripts/seed_contributions.py import`、`summary`、`review`、`validate` |

两份包都随正常版本发布，没有单独的发布通道；发版流程见[发版](RELEASING.md)。

## 更新实体事实种子

1. 在[工作树](../dev/GLOSSARY.md)里完成资料采集与纠错。真实账本只作为只读导出来源，数据库文件不进仓库。
2. 导出：

   ```text
   python scripts/seed_pack.py export --db <已维护的账本> --version <新版本>
   ```

   - 显式给出 `--db` 和递增的 `--version`（例如 `2026-10-23.1`；不给时默认当天日期）。
   - 默认输出 `resources/seed/entities.json`。格式 2 的修订号自动递增，也可用 `--revision` 指定；累计撤销从现有输出文件继承。
   - 需要指定基准时用 `--previous`；已复核的精确撤销由 `--withdrawals` 提供。
3. 校验：`python scripts/seed_pack.py validate`。它只校验包，不打开账本。
4. 复核 Git 差异里的事实、来源、关系、资料与累计撤销，确认没有凭据、本机路径或刮削残片。
5. 把资料包与相关纠错一起测试、提交，经 PR 合入后随下一个版本发布。

私人备份用 `--out` 写到仓库外。公共种子与私人备份格式相同，分发目标由维护者明确选择；需要保密的私人备份可以另用私人密钥加密，加密不能代替发布授权。维护者接受收录的实体组合可能反映自己的馆藏，但这不授权发布用户账本、媒体、凭据或私人运行记录。

## 收取公开资料贡献

用户开启可选遥测后，贡献随每周快照作为附件 `peach-seed-contributions.json.gz` 发到 Sentry 研究项目（配置见[遥测与反馈后台](TELEMETRY_BACKEND.md)）。

1. 从研究项目下载附件。
2. 导入私有归档：

   ```text
   python scripts/seed_contributions.py import --archive <私有目录> --attachment <附件> --instance <来源事件的研究实例> --received-at <带时区的接收时间>
   ```

3. 汇总：`python scripts/seed_contributions.py summary --archive <私有目录> --out <报告>`，输出最新一周的待复核资料及冲突。

报告分别保留安装数、来源域和人工支持数；这些数量都不等同于正确的证明。

## 复核并生成公共复核包

1. 写决定文件（JSON 数组）：
   - 采纳：`key`、`action: "approve"`、`evidence_url`、`reason`；选为显示写法或字段首选时附 `preferred: true`。
   - 撤销已有事实：`key`、`action: "withdraw"`、`reason`。
2. 生成新包：

   ```text
   python scripts/seed_contributions.py review --report <汇总报告> --decisions <决定文件> --previous resources/seed/metadata.json --revision <递增修订号> --out resources/seed/metadata.json
   ```

3. 校验：`python scripts/seed_contributions.py validate --pack resources/seed/metadata.json`。
4. 与实体事实种子一样提交、合入、随版本发布。

新证据、用户支持和人工复核不能互相替代：每条采纳都要有维护者核对过的 `evidence_url`。

## 撤回

- 公共复核包里撤销一项（`withdraw`）后，后续版本停止分发它；已经写入用户本机的字段，由用户本机的复核与批次撤回处理。
- 实体事实种子写错的事实，用 `--withdrawals` 记成累计撤销，见 [ADR-0106](../adr/0106-seed-correction-history-and-explicit-withdrawals.md)。
- 用户关闭分享不会撤回已经收到的数据。
