<!-- translated-from: docs/zh-CN/deploy/INSTALL_SOURCE.md sha256:99773b6e9c74 -->

# Run from source

**English** · [简体中文](../zh-CN/deploy/INSTALL_SOURCE.md)

This page is for deployers who want to run Peach directly from source on Windows or macOS. It covers dependencies, cloning and installing, starting the tray, HTTPS certificates, startup at login, media tools, and named tunnels. Everything here applies only to source deployments. For the installers, see [Windows installation](INSTALL_WINDOWS.md) and [macOS installation](INSTALL_MACOS.md). For NAS, see [Docker deployment](DOCKER.md). For the settings file, environment variables, and command line, see [Configuration reference](CONFIGURATION.md). To contribute to development, see [Getting started with development](../dev/DEVELOPING.md).

## Prerequisites

You need Git and [uv](https://docs.astral.sh/uv/getting-started/installation/). Python 3.14 is the minimum; the project pins its runtime version in `.python-version`, and uv downloads a missing interpreter automatically. Running from source doesn't require the Windows installer.

## Clone and install dependencies

In PowerShell 7 (Windows) or zsh (macOS), run the following in order:

1. Clone the repository: `git clone https://github.com/peach-mitao/peach.git peach-app`.
2. Go to the project folder: `cd peach-app`. Run all later commands in this folder.
3. Install dependencies:
   - Windows: `uv sync --locked --python 3.14`
   - macOS: `uv sync --locked --python 3.14 --extra macos`

## Start

- Windows: `& .\.venv\Scripts\peach-tray.exe`
- macOS: `./.venv/bin/peach-tray`

The tray opens the first-time setup page in your browser; for the steps, see [First-time setup page](OPERATIONS.md#first-time-setup-page). You can also run `peach init` in a terminal to complete setup by answering prompts; for its options, see [Configuration reference](CONFIGURATION.md#peach-init).

When you run from source, the Peach data directory is `peach-data/` next to the project folder by default. For the lookup rules, see [Where the settings file is](CONFIGURATION.md#where-the-settings-file-is).

On a server without a desktop environment, you can use the headless service `python -m peach.server` instead of the tray. It starts the web service and restarts it when the configuration is reloaded or the data directory is migrated. Running `peach serve` directly also serves the pages, but without a supervising process, so you can't migrate the data directory from the settings page.

## Access address and HTTPS

In a source deployment, the tray runs both an HTTP service and an HTTPS service. The HTTP service only redirects the browser to the HTTPS address. Open `https://<mdns_name>.local` in your browser, where `<mdns_name>` is the value of `[server].mdns_name` in the settings file.

- **Windows**: the tray listens on ports 80 and 443 directly.
- **macOS**: only administrators can listen on ports below 1024, so the tray's HTTP service uses 8900 and its HTTPS service uses 8443. To open `peach.local` without a port, run `sudo sh scripts/setup_macos_port80.sh install`, which makes the system's pf forward 80 to 8900 and 443 to 8443. `sh scripts/setup_macos_port80.sh check` only checks without changing anything, and `uninstall` removes the forwarding. pf forwards only IPv4, so both services in a macOS source deployment listen only on IPv4.

A source deployment issues HTTPS certificates from a self-signed local CA (a public CA can't be used for `.local` names). The CA is generated in `<Peach data directory>/secrets/tls/` during first-time setup. Each computer that runs Peach has its own separate CA. Phones and other computers must first install and trust this computer's CA certificate; for the steps, see [Trust the HTTPS certificate on other devices](NETWORK_ACCESS.md#trust-the-https-certificate-on-other-devices).

On Windows, permission inheritance is turned off for the TLS private key, and only the account that actually runs the service, SYSTEM, and Administrators can read it.

The LAN IPv4 address is chosen automatically by default. You can set it with the environment variable `PEACH_LAN_ADDRESS`; see [Environment variables](CONFIGURATION.md#environment-variables).

## Startup at login

Turn it on or off under **Maintenance > Startup** in Settings. You can also select **Start only the tray, without opening the web app** and **Create a desktop shortcut**.

On macOS, startup at login is a LaunchAgent, which you can also manage in a terminal: `python scripts/install_macos_agent.py install`, `status`, `uninstall`. When it's on, launchd automatically restarts the menu bar app after an unexpected exit; for the rules, see [Automatic recovery after an unexpected exit](INSTALL_MACOS.md#automatic-recovery-after-an-unexpected-exit). When you double-click the source `.app` wrapper, it is also started through launchd, so it has the same recovery while startup at login is on.

## Media tools

Formats that browsers can play directly (for example common MP4 files) don't need extra software. Transcoding, frame extraction, and repairing damaged MP4 files need FFmpeg, ffprobe, and untrunc:

- **Windows x64**: under **Maintenance > Runtime** in Settings, click **Install** on the matching row. Peach downloads the same `tools-ffmpeg.zip` or `tools-untrunc.zip` from the latest release through **Peach proxy**, verifies the whole package and each file in it, and extracts it to `tools/ffmpeg` or `tools/untrunc` in the data directory. Once installed, the row shows the version. If the download is interrupted or verification fails, existing files stay unchanged; click again to download again. If the tool is installed and verification passes, it isn't downloaded again.
- **macOS and Linux**: there are no published tool packages. Install the tools yourself from the official download links on the page, or add them to PATH.

If OpenSSL is missing during first-time setup, a download link is shown as well. For the order in which Peach looks for these tools, see [Tool lookup order](CONFIGURATION.md#tool-lookup-order).

On Linux, the junk file check uses RapidOCR in a separate Python 3.14 environment to read on-screen text. In a source deployment, uv prepares this environment from a separate manifest the first time it's used, then downloads a pinned model of about 30 MiB, verifies it with SHA-256, and saves it in the tools folder.

## Cloudflare remote access

When you run from source, you need to install the official cloudflared yourself; for the lookup order, see [Tool lookup order](CONFIGURATION.md#tool-lookup-order). For how to use quick tunnel links, see [Cloudflare remote access](NETWORK_ACCESS.md#cloudflare-remote-access). In a source deployment, Cloudflare connects to the actual local HTTPS service and verifies it with the project CA and the mDNS name.

### Named tunnel

A named tunnel keeps its address after a restart. The steps below apply to source deployments. For the service address inside a container, see [Docker deployment](DOCKER.md#cloudflare-remote-access). Desktop installers provide quick tunnel links.

1. In Cloudflare Zero Trust, under Networks → Tunnels, create a Cloudflared tunnel and copy its tunnel token.
2. Add a Public hostname to the tunnel, using your own domain as the hostname. Set Service to this computer's HTTPS address: `https://<LAN IP>:443` (on macOS, use the actual TLS port). Under Additional settings, set Origin Server Name to `<mdns_name>.local` and add the project CA to CA Pool; otherwise the self-signed local certificate fails verification.
3. In Settings, go to **Network > Cloudflare remote access**, switch to **Named tunnel**, enter the public hostname and the tunnel token, and click **Save settings**. The token is written only to `[tunnel] token` in the settings file. The page doesn't show it again, and it doesn't appear in the database, logs, or `/healthz`. To change the token, enter the new one; leave the field empty to keep the saved one.
4. We recommend adding an identity policy for this hostname in Cloudflare Access. This layer is configured entirely in the Cloudflare dashboard; Peach doesn't read or manage it. Peach's own access password is still required to start the tunnel, so both checks apply.

## Update

After pulling new code in the project folder, run `uv sync` again (with the same options as during installation), then restart the tray. On startup, Peach migrates the database automatically and makes a backup first; see [What happens automatically after an upgrade](OPERATIONS.md#what-happens-automatically-after-an-upgrade).

## Uninstall

A source deployment can't be uninstalled automatically:

1. In Settings, turn off startup at login and quit the tray. On macOS, if you installed the port forwarding, run `sudo sh scripts/setup_macos_port80.sh uninstall`.
2. Delete the data directory by hand, using the paths listed under **Maintenance > Uninstall Peach** in Settings.
3. Delete the project folder. Peach doesn't delete Git working trees automatically.
