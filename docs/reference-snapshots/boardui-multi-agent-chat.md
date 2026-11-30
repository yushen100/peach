# BoardUI Multi-agent Chat 参考

本页记录人工交互观察和采用范围，不登记进 `docs/reference-sources.json`，因为没有可重抓的单一上游原文。

2026-11-29 查看 [公开模板](https://www.boardui.com/templates/multi-agent-chat)
与 [组件说明](https://www.boardui.com/components/multi-agent-chat)。
模板加载的 CSS 资源为 `0o8mi3708b7l1.css`、`05-kuix2257zx.css` 和 `435hwkkns-skq.css`。
浏览器中关闭默认打开的助手编辑器后，模型入口可以打开独立浮层。

用户提供的桌面截图中，用户消息和助手回复分居对话区域两侧，输入区横跨面板，
助手标识在回复下方。浏览器实测模型浮层宽约 339 CSS px。左栏按供应商排列，
顶部右侧的快速搜索按需展开，搜索结果跨供应商，保留供应商标识。
实测搜索状态沿用约 280 CSS px 高的面板。顶部输入无边框，右侧放大镜用于关闭搜索。
结果行把供应商名称紧接在模型名称后方，选择标记单独对齐到右侧。左栏在搜索时仍可切换。
选中模型的思考强度从行内胶囊按钮打开独立浮层。实测选中行高 36 CSS px，
窄侧空间时强度浮层向视口内回移。
用户提供的最高档截图显示，暗色轨道内的光束取代普通刻度，滑块仍停在右端。
Peach 保留模型实际提供的档位，只在最高档切换轨道的显示方式。

Peach 沿用现有 BoardUI 控件。助手侧栏参考 [Agent Creator](https://www.boardui.com/components/agent-creator)
的头像编辑和资料分组。实测表情沿内环排列，形状沿外环下方弧线滚动。
在两圈上分别输入滚轮量，内圈顶部的表情向右、外圈底部的形状向左，当前选中的头像保持原样。
Peach 用自有的平面头像与圆弧布局。任务提示词与默认模型仍通过 AI 接入页管理。
供应商栏按品牌分组。OpenAI 的 API Key 和 ChatGPT 订阅保留在同一品牌内部。

2026-11-30 在公开模板中实测，会话通过侧栏的会话行打开。Peach 的馆藏和使用说明共用对话记录，
使用说明的官网入口采用 [BoardUI Link Button](https://www.boardui.com/components/link-button)。

2026-11-30 核对 [Chat Starter 公开源码](https://github.com/BoardUI/boardui/blob/c87984b6bb7cb691a1cd560e9ae2a75a7ffb6c89/components/application/agent-chat/agent-chat.tsx)。
开场示例由固定字符串数组提供，只在空对话显示，点击后走与输入框相同的发送函数。
[Questionnaire 公开用法](https://www.boardui.com/components/questionnaire#single-select) 的选项有稳定值和显示标签，单选可直接继续，也可输入其他答案。
Agent Creator 的示例配置提供名称、标签、描述和偏好。Multi-agent Chat 左栏另有预填的示例会话。
Peach 保留常见问题作为开场入口。模型按当前问答生成推荐回复，界面用 BoardUI Button 逐行显示，点击后继续对话，用户也可在输入框自由回答。
