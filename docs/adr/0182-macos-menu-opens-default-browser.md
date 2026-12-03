<!-- translated-from: docs/zh-CN/adr/0182-macos-menu-opens-default-browser.md sha256:68ce1625a8cb -->

# ADR-0182: The macOS menu bar opens Peach in the default browser

**English** · [简体中文](../zh-CN/adr/0182-macos-menu-opens-default-browser.md)

- Status: Accepted
- Date: 2026-12-01
- Revises: [ADR-0179](0179-native-peach-windows-with-browser-fallback.md) (the macOS menu bar and Finder open Peach in the system default browser instead)

## Context

[ADR-0179](0179-native-peach-windows-with-browser-fallback.md) uses WKWebView to host the macOS main window. When opening Peach from the menu bar, the user wants to keep the existing sign-in session in the system default browser, consistent with the [Windows tray](0181-windows-tray-opens-default-browser.md).

## Decision

- **Open Peach** in the menu bar, the address in the status, Finder reopening a running Peach, and `--show` at launch all share `SetupGate.open()`. During first-time setup, the onboarding page address is passed in.
- Web feedback captures the current tab through the browser, and when it can't capture, SnapDOM generates the screenshot.

## Impact

The browser uses its own tabs and sessions. The session of the separate WKWebView window stays in its original storage, and the browser decides whether sign-in is needed based on its own session state. The menu bar and the Sparkle update flow keep using AppKit.
