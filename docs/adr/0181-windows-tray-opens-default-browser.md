<!-- translated-from: docs/zh-CN/adr/0181-windows-tray-opens-default-browser.md sha256:588837d6be39 -->

# ADR-0181: The Windows tray opens Peach in the default browser

**English** · [简体中文](../zh-CN/adr/0181-windows-tray-opens-default-browser.md)

- Status: Accepted
- Date: 2026-11-28
- Revises: [ADR-0179](0179-native-peach-windows-with-browser-fallback.md) (the Windows tray and standalone launcher open Peach in the system default browser instead)

## Context

[ADR-0179](0179-native-peach-windows-with-browser-fallback.md) handed the Windows tray's open action to WebView2, so that feedback could capture the native window's viewport. When the user opens the collection from the tray, they need to keep the sessions and tabs in the system default browser.

## Decision

- The Windows tray and the standalone launcher open Peach in the system default browser. First-time setup still uses the onboarding page address.
- The WebView2 host keeps its feedback screenshot capability, which can only capture its own viewport. Feedback started in the browser reuses capture of the current tab or SnapDOM.

## Impact

Opening Peach from the tray uses the default browser's existing session. Tab capture needs the browser's permission, and SnapDOM generates screenshots from the current page content.
