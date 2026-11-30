# BoardUI 对话附件交互

本页记录人工交互观察和采用范围，不登记进 `docs/reference-sources.json`，因为没有可重抓的单一上游原文。

取证于 2026-11-30。来自 BoardUI 公开预览和组件说明，当前页面为可变来源。

- 实测 [Composer Attachments](https://www.boardui.com/components/composer-attachments) 的三文件演示。启动后约 250 毫秒读到第一项约 6%，再过约 1.4 秒读到前一项 100% 和下一项 0%。动画发生在附件候选项上。
- [组件说明](https://www.boardui.com/components/composer-attachments#bring-your-own-uploader) 说明描边可由实际进度驱动。Peach 的附件缩略卡在输入框内部，文字与按钮位于其下方。读取图片和视频的字节进度驱动角标百分比，无法量化的读取显示活动描边。附件准备好后，卡片短暂显示 100%，随后露出移除按钮。
- [AI Chat](https://www.boardui.com/components/ai-chat) 的用户参考截图显示，菜单展开时左侧触发器显示叉号。Peach 保留自己的查询条件菜单，加入附件入口，让同一个加号旋转 45 度表示展开状态。
