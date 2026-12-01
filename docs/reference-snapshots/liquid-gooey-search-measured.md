# liquid-gooey：窄屏搜索框形变

本文件记录窄屏顶栏「搜索图标展开成搜索框」形变动效的上游源码取证与 Peach 采用范围。它是人工取证笔记，不登记进 `docs/reference-sources.json`。现行动效规则见 [界面组件契约](../dev/UI_COMPONENT_CONTRACTS.md)「动效」。

## 来源

2026-09-11 只读源码，未走浏览器通道；上游搜索交互与浏览器实测未取得。

| 文件 | 固定 revision | SHA-256 |
| --- | --- | --- |
| [`packages/liquid-gooey/src/spring.ts`](https://github.com/Jakubantalik/Libraries/blob/422180dd7a5ac646c85deedc65500c4a74339127/packages/liquid-gooey/src/spring.ts) | `422180dd7a5ac646c85deedc65500c4a74339127` | `9dc0d5e9dd269000d95743572320039404982803d1b2da9977e717b5956d5481` |
| `packages/liquid-gooey/src/observer.ts` | 同上 | `5e44c076e50ceb707572cd7b4e083f835a5d454cc21fb405f5c7dd3ff3ef4865` |

许可证为 MIT。同一 revision 的 `LiquidItem.tsx` 中，`morph.shape` 把尺寸变化描述为弹性形变、过冲和软胶回落；`observer.ts` 分别驱动位置、尺寸和圆角。

## Peach 采用

- 使用已有的玻璃弹簧参数，从图标的真实矩形变为搜索框，轮廓中途鼓起、回落；反向操作从当前可见矩形接续。
- 关键帧限制在视口内，玻璃全程可见，文字不横向缩放；尺寸动画只作用于绝对定位的搜索层，建议面板在动画结束后显示。
- 形变验收看轮廓本身在变：裁切与透明度做不出这个效果，不算证据。
- 未新增依赖，上游没有作为完整搜索组件复刻。
