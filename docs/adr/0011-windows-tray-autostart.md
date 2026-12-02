<!-- translated-from: docs/zh-CN/adr/0011-windows-tray-autostart.md sha256:b651c02845d4 -->

# ADR-0011: The Windows tray owns the runtime after sign-in

**English** · [简体中文](../zh-CN/adr/0011-windows-tray-autostart.md)

- Status: Accepted
- Date: 2026-08-15

## Context

Peach is a single-user, locally self-hosted application, but until now HTTP/HTTPS could only be started manually from a terminal. The host had no Peach system service, scheduled task, Startup shortcut, or registry Run entry, so Peach naturally became unavailable after a restart or after leaving the session; the user also lacked an intuitive view of the running state and a way to exit.

A Windows service runs in a non-interactive session and can't reliably host notification area UI. Having a scheduled task or another background daemon start the tray would create a double lifecycle and duplicate service ownership.

## Decision

- Use a Startup shortcut for the current user that runs the project venv's `pythonw.exe -m peach.tray` directly after sign-in.
- Reuse pystray 0.19.5's Windows notification area implementation; the default left-click action opens Peach, and right-click shows a native menu.
- The tray is the only everyday process owner. It starts both the HTTP/mDNS and HTTPS services and writes their output to logs in the runtime data; a file lock prevents duplicate trays.
- Exiting and restarting only affect child processes the tray itself created. A healthy service started from another entry point isn't killed by mistake.
- The update check only reads the local version and update channel; when there is no Git remote, it clearly reports "No update source is set", and doesn't automatically pull, merge, or overwrite local changes.
- Installing, checking, and uninstalling the Startup shortcut all go through `scripts/manage_tray_startup.ps1`.

## Rejected alternatives

- **Hosting the tray in a Windows service**: session isolation makes it unsuitable for interactive UI.
- **A scheduled task plus a separate tray**: duplicate lifecycles and unclear exit semantics.
- **A registry Run entry**: less visible and less checkable than a Startup shortcut.
- **A self-built Win32 notification area protocol**: pystray already provides a native menu and default action, so reimplementing it has no product value.
- **Clicking "Check for updates" automatically overwrites the worktree**: a personal project still has parallel agents and uncommitted changes, so integration must be reviewed first.

## Consequences

After the user signs in, Peach automatically shows a notification area entry, with no console window; exit semantics are clear and can be rolled back. It isn't a system-level server that runs when nobody is signed in. If a service that runs at boot without sign-in is needed in the future, a separate ADR for the background service must be written, and service ownership must be separated from the tray control protocol; a second set of web processes must not be started in parallel.
