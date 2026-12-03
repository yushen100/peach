# Stash 遗留数据

[English](../../dev/STASH.md) · **简体中文**

这份文档写给处理旧 Stash 导入数据的贡献者：数据库里还留着哪些 Stash 痕迹、它们带着哪些已知缺陷。Peach 的代码不连接 Stash，也不提供 Stash 导入，决策见 [ADR-0021](../adr/0021-close-stash-adapter.md)。项目术语见[术语表](GLOSSARY.md)。

## 保留的遗留数据

`media_binding` 表、`asset.stash_scene_id` 列和 `source='stash:*'` 的断言都是溯源记录，一律保留，不清理。

## 已知缺陷

处理相关数据时要记着这三条：

- Stash 的身份模型是平的：上传者、合集和演员塞进同一个自由文本字段，在数据库里以 `performer:` 前缀保存。这些断言要用 `scripts/merge_duplicate_identities.py` 这类工具收拾，以规范[实体](GLOSSARY.md)为准。
- `asset_tag` 的唯一键是 `(asset_id, tag)`，同一断言存不下多个来源，来源只能靠 `source` 列近似表达。
- `asset.rating` 的量纲沿用 Stash 的 rating100（0–100），五颗星按 20 的倍数写，撤销写 NULL。

## 许可

Stash 采用 AGPL-3.0。Peach 没有复制它的 Go 实现，只通过公开协议调用过它的独立进程。

Windows 与 macOS 安装包随附的 FFmpeg 从固定源码构建，按 GPL-3.0-or-later 分发，对应源码包随同一 Release 发布；Docker 镜像使用发行版软件源的 FFmpeg。第三方组件与许可见 [THIRD_PARTY_NOTICES.zh-CN.md](../../../THIRD_PARTY_NOTICES.zh-CN.md)。

官方依据：[Stash 架构](https://github.com/stashapp/stash/blob/develop/docs/ARCHITECTURE.md)、[Scene schema](https://github.com/stashapp/stash/blob/v0.31.1/graphql/schema/types/scene.graphql)、[AGPL-3.0](https://raw.githubusercontent.com/stashapp/stash/v0.31.1/LICENSE)。
