# 社区补丁采纳记录

[English](../../maintain/ADOPTED_PATCHES.md) · **简体中文**

这份记录给维护者用，只登记 Git 作者字段看不出来的社区采纳：部分采纳、改写后采纳、只采纳测试，以及 PR 关闭后在主线重新实现的情况。完整合入的 PR 以 Git 提交作者和 GitHub 贡献者统计为准，不在这里重复。处理社区 PR 的流程见 [维护者处理 issue 与 PR](TRIAGE.md)；依赖升级 PR（Dependabot）的接管记录由 Git 历史承载，也不进本表。

新增一行时写全五列：固定提交写完整 SHA；PR 已关闭、没有合入提交时写 PR head 并注明。

| PR | 贡献者 | 固定提交 | 采纳内容 | 未采纳或改写 |
| --- | --- | --- | --- | --- |
| [#205](https://github.com/peach-mitao/peach/pull/205) | bbingz | `bbf5aac8e9562211c324c2019bff35888266df84` | 首页筛选聚合：作品筛选集合在独立子查询中求出，创作者、标签和演员按既有关系聚合 | — |
| [#298](https://github.com/peach-mitao/peach/pull/298) | kevin552216 | `65ebedf32189c191020d0eb00fc7b399a1b949e5`（PR head） | 后端查询与解析差集：纯分类回调按数据库实例复用有界结果；馆藏总数、体积与作品数按筛选集合和媒体根缓存 | 卡片展示顺序、统计加载时机和前端布局沿用主线实现 |
| [#151](https://github.com/peach-mitao/peach/pull/151) | RAAMENN | `eb5f6b49210ed330c767166ea204103a8193250a` | 任务历史的父任务、根任务关联用 SQLite `SET NULL` 与删除触发器维护（迁移 `0049`） | — |
| [#172](https://github.com/peach-mitao/peach/pull/172) | kevin552216 | `d1803c28e0b1a2a086d9756a67b0ec313387db29` | `issue-export.ts` 的分页 JSON 下载思路 | 单片重抓、字段保护和来源策略改动未采纳；主线另加日志内容摘要、总数与页偏移校验 |
| [#120](https://github.com/peach-mitao/peach/pull/120) | FriendlyPasser | `b586ff907aa01b48432e51b6101b7ce4bc7f8126` | Windows 读句柄验证；状态保存的短暂拒绝、持续拒绝和并发完整性回归 | 不另加保存策略，写入沿用 `fsutil.atomic_write_text` |
| [#155](https://github.com/peach-mitao/peach/pull/155) | simon1561 | `7ee5f2d6e0da03983fe943cb8179bee69c4f5639` | 全屏视频比例（`object-fit: contain`）及社区浏览器用例 | — |
| [#177](https://github.com/peach-mitao/peach/pull/177) | peach-patcher | `62927d4b975bdad3420ef214bc9330382a4233d6` | 叶子证书签入 SKI／AKI 扩展，缺 AKI 的存量叶子证书补签 | 社区用例按 OpenSSL 与 LibreSSL 的签发行为适配 |
| [#123](https://github.com/peach-mitao/peach/pull/123) | simon1561 | `edde1fffb2c4690b7b78224dbd70dd7dfed786b3` | 论坛 URL 包装与明确的 BD Remux 尾部番号 | 改写：包装只解开一层，内部复用现有文件名与用户识别规则 |
| [#119](https://github.com/peach-mitao/peach/pull/119) | FriendlyPasser | `90d4972f9edf8b84dd866869a1a562cc7d1d24eb` | 普通 HTTP 下的浏览器与组件回归 | 只采纳测试 |
| [#122](https://github.com/peach-mitao/peach/pull/122) | FriendlyPasser | `b49806a8685e128088a3c4825891fd425e279db1` | HLS 请求断开监听与子进程回归 | 只采纳测试；会话校验、硬件后端和转码异常处理保留主线实现 |
| [#158](https://github.com/peach-mitao/peach/pull/158) | simon1561 | `cade12900c368daec9933e491c73c8c661ce7057`（PR head，PR 已关闭） | MKV 关键帧索引的分级策略 | PR 关闭，实现在主线重新提交 |
| [#175](https://github.com/peach-mitao/peach/pull/175) | peach-patcher | `4106d30cc740863cd1d44a207f80c5f75291141f` | MP4 编辑列表的半帧舍入判据 | — |
| [#157](https://github.com/peach-mitao/peach/pull/157) | simon1561 | `e67ead5a35a63fc36aa8153e5d62998a001779db` | MP4 尾部索引布局：扩展盒头、单个媒体盒和索引读取边界 | — |
| [#190](https://github.com/peach-mitao/peach/pull/190) | ww123cqrt-prog | `e41222e312443b5d0fc7be87d2f7eca9c1d61055` | 共享分片按消费者计数，最后一个消费者离开才取消生成并回收子进程 | 界面、依赖和测试调度改动未采纳；响应头中间件、SMB 输入和图像预处理保留主线实现 |
| [#150](https://github.com/peach-mitao/peach/pull/150) | simon1561 | `219803c2b644f529efeb49592f4accd119e8c3f4`（PR head，PR 已关闭） | 匿名签名校验的唯一入口、时间戳表达式与字符串约束 | 改写：适配主线已有的动态变量解析接口 |
| [#131](https://github.com/peach-mitao/peach/pull/131) | kcinzgg | `e4b9de85a47909ad000264fe26ec5ab294f7c179`（PR head，PR 已关闭） | 媒体响应的被动类型校验、CSP `sandbox` 与 `nosniff`；站点圆标出网的 `public_http` 连接钉定 | PR 关闭，实现在主线重新提交 |
