<!-- translated-from: docs/zh-CN/adr/0179-native-peach-windows-with-browser-fallback.md sha256:f60159e6c17a -->

# ADR-0179: Native desktop main window with browser fallback

**English** · [简体中文](../zh-CN/adr/0179-native-peach-windows-with-browser-fallback.md)

- Status: Accepted
- Date: 2026-11-26
- Revised by: [ADR-0181](0181-windows-tray-opens-default-browser.md) (the Windows tray and standalone launcher open Peach in the system default browser instead)
- Revised by: [ADR-0182](0182-macos-menu-opens-default-browser.md) (the macOS menu bar and Finder open Peach in the system default browser instead)

## Context

Feedback screenshots need to record the page at the moment the user clicks, including the scroll position, open popovers, and the glass sidebar rendered by the browser. Ordinary web page screenshots need the browser to confirm sharing. SnapDOM can generate an image of the current viewport directly, but some of the browser's compositing effects are hard to reproduce.

## Decision

- On Windows, after first-time setup is complete, the tray or `Peach.exe` opens the same local Peach window. The window uses the Evergreen WebView2 Runtime already on the system and is reused per deployment data folder and local origin. Starting from the tray doesn't preload the window.
- The Windows build carries a pinned version of the WebView2 SDK DLL, the window program, and the accompanying licenses. The program is written by content into the local user cache, independent of the tray installation folder or the temporary extraction folder. User configuration is kept separate from browser data, and WebView2 keeps the system certificate validation.
- Clicking feedback opens the form and prepares a screenshot. The native window first keeps the visible picture from before the feedback overlay appears, then generates the attachment. When the system runtime, the window, or the screenshot is not obtained, the original entry point is used, and the web screenshot uses SnapDOM. First-time setup is still completed in the default browser.
- When the macOS menu bar or Finder reopens the app, the WKWebView window in AppKit is reused. Closing the window releases the WebView, while the menu bar and the service keep running. Screen capture is handled by the system WebKit, and the bridge bindings are installed with the `macos` dependencies. First-time setup and load failures open the default browser.
- Docker only serves the web pages, and SnapDOM generates screenshots in the visitor's browser. A real browser screen capture needs the user to choose a sharing source in a secure context. A new browser in the container would reload the page and can't get the rendering state of the visitor's current tab.

## Impact

Opening the Windows window for the first time starts a separate WebView2 process group. After the window is closed, the tray and the service keep running as usual. Access from the default browser, LAN access, and container deployments don't need WebView2 installed. Native screenshot attachments are still uploaded together by the submit action.
