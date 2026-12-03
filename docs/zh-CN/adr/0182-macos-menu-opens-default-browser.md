# ADR-0182：macOS 菜单栏在默认浏览器中打开 Peach

[English](../../adr/0182-macos-menu-opens-default-browser.md) · **简体中文**

- 状态：已采纳
- 日期：2026-12-01
- 修订：[ADR-0179](0179-native-peach-windows-with-browser-fallback.md)（macOS 菜单栏和访达改在系统默认浏览器里打开 Peach）

## 背景

[ADR-0179](0179-native-peach-windows-with-browser-fallback.md) 使用 WKWebView 承载 macOS 主窗口。用户希望从菜单栏打开 Peach 时沿用系统默认浏览器已有的登录会话，和 [Windows 托盘](0181-windows-tray-opens-default-browser.md) 一致。

## 决策

- 菜单栏的「打开 Peach」、状态里的地址、访达重新打开运行中的 Peach，以及启动时的 `--show` 共用 `SetupGate.open()`。首次设置时传入引导页地址。
- 网页反馈通过浏览器捕获当前标签页，无法捕获时使用 SnapDOM 生成截图。

## 影响

浏览器使用自身的标签页和会话。WKWebView 独立窗口的会话保存在原有存储中，浏览器按其自身会话状态决定是否需要登录。菜单栏和 Sparkle 更新流程继续使用 AppKit。
