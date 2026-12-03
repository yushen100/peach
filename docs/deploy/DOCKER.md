<!-- translated-from: docs/zh-CN/deploy/DOCKER.md sha256:57487f9b17b1 -->

# Docker deployment

**English** · [简体中文](../zh-CN/deploy/DOCKER.md)

This page is for anyone who runs Peach with Docker on a NAS, a VPS, or another Linux host. It covers installation, data and media mounts, first-time setup, paths, hardware transcoding, health checks, diagnostics, updates, and folder operations in the web app. For every settings file option, the full list of environment variables, and the CLI, see [Configuration reference](CONFIGURATION.md). For access password and access token rules, see [Security](../../SECURITY.md). For the Windows installer, see [Windows installation](INSTALL_WINDOWS.md). For how the image is built and published, see [Releasing](../maintain/RELEASING.md).

The Peach Docker image is for a single-user VPS or NAS. You open it from a browser; it has no desktop tray. The image is available for `linux/amd64` and `linux/arm64`, and Docker picks the architecture that the host supports. If Docker Hub rate-limits your pulls, use the same image from GitHub Container Registry. [Docker Hub](https://hub.docker.com/r/longmeidao/peach) · [GitHub Container Registry](https://github.com/peach-mitao/peach/pkgs/container/peach)

For a new installation, start at [NAS quick start](#nas-quick-start). Before you recreate or migrate a container, check the [data volume and media mounts](#data-and-media). For manual updates, pinned versions, or Watchtower, see [Updates and scope](#updates-and-scope).

## NAS quick start

1. In the same folder as `compose.yaml`, create `.env` and add `PEACH_MEDIA_ROOT=<media folder on the host>` and `PEACH_BIND=<NAS LAN IP>`. By default Compose binds only to `127.0.0.1`. If you don't change it, only the NAS itself can open Peach, even though the container shows as running.
2. Import the Compose configuration into your NAS container manager and start the project, or run `docker compose up -d` in a terminal.
3. On another computer, open `http://<NAS LAN IP>:8900` in a browser. On the first-time setup page, set an access password or choose to skip sign-in. Peach has no default password.

For each `.env` entry and LAN access, see [fnOS, other NAS systems, and LAN access](#fnos-other-nas-systems-and-lan-access). For first-time setup details, see [First run and access](#first-run-and-access).

## Use a ChatGPT subscription

On a phone, tablet, or computer connected directly to the NAS, open **Settings → AI connections → ChatGPT plan**. In password mode, devices use their Peach browser sign-in. If Peach allows access without sign-in, the administrator can choose whether LAN devices may use the subscription quota.

1. On a Windows or Mac computer with Peach and an SSH client, [open NAS subscription management](http://127.0.0.1:8900/settings/ai?connection=chatgpt&nas=1). If desktop Peach uses a custom port, replace `8900` in the link. Enter the trusted SSH host or alias and the Peach container name. The SSH account must be able to sign in with a key and manage that container.
2. Select **Check NAS connection**, then **Connect ChatGPT to NAS**. Complete the authorization in the browser that opens. The NAS handles token refreshes, so you can turn off the computer afterwards. The desktop form can change quota sharing for LAN devices without sign-in or disconnect the account so you can connect another.
3. To manage an existing subscription from a NAS browser, expand **Authorize NAS browser** on the desktop. Enter the HTTPS address you use to access Peach on the NAS (a loopback address can also use HTTP). Open the pairing page, generate a code, paste it into the desktop form and approve it. Refresh the connection status on the NAS. The pairing code expires after 10 minutes. Approval lasts 24 hours and replaces the previous management browser.

Administrators using the CLI can authorize with `peach chatgpt-transfer` and manage the subscription with `peach chatgpt-manage` inside the container. [Access scope and credential handling](../adr/0184-self-hosted-chatgpt-authorization.md)

## Data and media

`/data` holds the configuration, the SQLite database, credentials, and the image cache. It must live on a volume, and you must keep that volume when you recreate the container. The `compose.yaml` at the repository root stores `/data` in the named volume `peach-data`. Don't run anything that deletes this volume. If you switch to binding an existing data directory instead, make a full backup first and make sure the UID/GID that runs Peach can write to it. Don't let another Peach instance write to the same database at the same time.

`PEACH_MEDIA_ROOT` points to an existing media folder on the host. It is mounted into the container at `/media`, read-only by default. Scanning and playback don't need write access; organizing, moving, and deleting files need a writable mount that you provide explicitly. Folder permissions must let the UID/GID that runs Peach read the files. The default is `1000:1000`.

CloudDrive2 and Peach run separately:

- If your NAS already runs CloudDrive2, reuse it. On a new machine, install CloudDrive2 and connect your cloud drives by following the [official CloudDrive2 Docker guide](https://www.clouddrive2.com/docker.html). Finish the CloudDrive2 mounts before you start Peach.
- For the Peach container to see cloud drive folders that CloudDrive2 mounts later, the Linux host must support FUSE, and the CloudDrive2 mount folder must be configured to share mount changes. The `rslave` option in Compose passes those changes into the Peach container. This doesn't work with Docker Desktop; see [Docker bind propagation](https://docs.docker.com/engine/storage/bind-mounts/#configure-bind-propagation). The Peach container itself needs neither FUSE nor privileged mode.
- If you need cloud downloads or automatic discovery of new files, set the CloudDrive2 address in Peach to the service name on the same container network or to a reachable host address. Inside the container, `127.0.0.1` points only to Peach itself.

You can also connect an SMB share on the NAS directly as an [SMB media source](../guide/SMB.md). Peach then reads and writes with that account's permissions, and you don't need to mount the share into the media folder. Keep the Peach data volume separately either way.

On Windows or macOS with Docker Desktop, the host running CloudDrive2 can expose its mounted media folder as an SMB share. If Peach reads media only through SMB, remove the entire bind mount targeting `/media` from `peach.volumes` in Compose and keep the data volume. In Peach, add an SMB share under **Settings → Library**, enter a share address the container can reach and its account details, test the connection, then save. A read-only account supports scanning and playback. Repairing original media files requires a writable local mount. [SMB media sources](../guide/SMB.md)

### Runtime UID/GID

By default the image runs as the non-root `1000:1000`. If your NAS folders belong to a different fixed UID/GID, set it in the Compose `.env` or in your NAS panel:

```dotenv
PEACH_UID=1026
PEACH_GID=1027
```

Rules:

- Both values must be decimal numbers, not user or group names.
- `PEACH_UID`/`PEACH_GID` take priority. If they aren't set, Peach reads `UID`/`GID`. If both pairs are set with different values, the container refuses to start.
- `0`, negative numbers, and values outside the Linux ID range fail before Peach initializes.
- Put the values in a persistent `.env` or in the NAS configuration. Otherwise the container returns to `1000:1000` when it is recreated and may change the owner of the data directory again.

The entrypoint uses root only during preparation. When needed, it changes the owner of `/data`, the one-click update token volume `/update`, and their existing contents to the target owner. It then switches to the target UID/GID (called the "runtime identity" below; supplementary groups are kept) and starts Peach and its child processes. When you enter the container with `docker compose exec peach peach …`, you are root; the `peach` command switches to the runtime identity before it runs, so it doesn't leave root-owned files in `/data`. `/media` is never re-owned; provide media permissions through the host owner, ACLs, or `group_add`.

Before you bind an existing host folder to `/data`, stop Peach and make a full backup: changing the owner modifies files on the host. If you don't want that, make the folder and its contents writable by the target UID/GID beforehand.

Rootless Docker and `userns-remap` are still limited by the host's ID mapping. Setting a numeric ID inside the container doesn't get around NAS ACLs outside the mapped range. First confirm on the target machine which host permissions `PEACH_UID`/`PEACH_GID` map to.

### Migrate the data directory

Where `/data` lives is decided by the mount on the host and can't be changed from inside the container. So the **Disk usage** section in Settings has no **Change location** button and only lists the steps to migrate on the host:

1. Find the data volume name, which ends in `_peach-data`: `docker volume ls`.
2. In the folder that contains `compose.yaml`, stop Peach: `docker compose down`.
3. Copy the data volume to the new folder. On startup, the entrypoint fixes the owner of `/data` according to `PEACH_UID`/`PEACH_GID`: `docker run --rm -v <data volume name>:/from -v <new folder>:/to alpine cp -a /from/. /to/`.
4. In `compose.yaml`, change `peach-data:/data` to `<new folder>:/data`, then start Peach: `docker compose up -d`.

Don't delete the old data volume until you have confirmed that everything works in the new location.

## First run and access

### Generate a NAS install configuration

The generator in the image prints a Compose file that you can import into Container Station, Container Manager, or another NAS container manager. It doesn't start Docker, doesn't read your media, and doesn't change existing deployments, and you don't need to install Python on the NAS. Run it in a new install folder:

```sh
docker run --rm --entrypoint python longmeidao/peach:latest -m peach.nas_setup --bind 192.0.2.10 --media /srv/videos
```

Save the output as a new `compose.yaml`, replace the example IP and media folder with the host's real values, and run `docker compose up -d` in that folder. You can also import the content into your NAS's Compose management screen. In the generated configuration, the media path inside the container is always `/media`, data is stored in the `peach-data` named volume, and media is read-only by default. If the media folder on the host doesn't exist, the container refuses to start; it doesn't create an empty folder that would hide a mount error.

| Option | Purpose |
| --- | --- |
| `--output compose.yaml` | Saves the file directly when you run `python -m peach.nas_setup` from source; refuses to overwrite an existing file |
| `--port` | Access port |
| `--image` | Image, `longmeidao/peach:latest` by default; NAS panels use it to offer updates |
| `--uid`, `--gid` | Write `PEACH_UID` and `PEACH_GID`; see [Runtime UID/GID](#runtime-uidgid) |
| `--hostname` | Hostname, `peach-nas` by default |
| `--render-device`, `--render-gid`, `--prepare-render` | Integrated GPU transcoding; see [Hardware transcoding](#hardware-transcoding-amd--intel-vaapi) |

The generator fixes `hostname` so that, after the container is recreated, unfinished tasks still recognize the same Peach instance as their owner. If you move an existing installation to this configuration, first get the original name with `docker inspect --format '{{.Config.Hostname}}' <container name>`, then keep it with `--hostname`. Also keep the original Compose project name and data volume name, so that a new project doesn't create an empty data volume by mistake.

The repository's `compose.yaml` uses the `edge` tag by default, and the generator uses `latest` by default. Both point to the same image; for the difference, see [Updates and scope](#updates-and-scope).

### fnOS, other NAS systems, and LAN access

If your browser runs on another computer, use the NAS's LAN IP in the address. The Compose default `127.0.0.1` allows access only from the host. A container that shows as running doesn't mean the LAN port is open. Don't use `127.0.0.1` on another computer to reach the NAS.

In the same folder as `compose.yaml`, create `.env` and replace the example IP and folder below with your NAS's real values. `PEACH_PORT` is the host port that the browser uses; you can pick any port:

```dotenv
PEACH_BIND=192.0.2.10
PEACH_PORT=8900
PEACH_MEDIA_ROOT=/srv/videos
```

`192.0.2.10` is a documentation example address and can't be used as-is. If your NAS management screen supports Compose environment variables, you can enter these three values there instead. After you apply the configuration and recreate the container, open `http://<NAS LAN IP>:<PEACH_PORT>`.

Inside the container the HTTP port is always 8900, listening on both IPv4 and IPv6. The external address and port are set by `PEACH_BIND` and `PEACH_PORT`.

- If `PEACH_BIND` is an IPv6 address, put it in square brackets, for example `[fd00::10]`. If it is `0.0.0.0`, Docker publishes the port on both the host's IPv4 and IPv6 addresses.
- Docker's default network has no IPv6. It forwards the host's IPv6 port to the container's IPv4 address, and the container sees the Docker gateway as the source.
- For the container to see the client's IPv6 address, enable IPv6 on the network and list the host's LAN IPv6 prefixes in `PEACH_LAN_IPV6_PREFIXES`, separated by commas, for example `2001:db8:1:2::/64`. IPv6 sources outside these prefixes, ULA, and link-local ranges get 403.

If you keep the default and publish only to the host's `127.0.0.1`, use a private VPN or an SSH tunnel for remote access. For LAN access, bind the host's LAN address with `PEACH_BIND` and set an access password. For the limits on hosting on the public internet, see [Security](../../SECURITY.md). The Docker image doesn't provide multiple user accounts or tenant isolation.

### First-time setup

When you open a fresh data volume for the first time, Peach starts the same first-time setup as on Windows and macOS: confirm the media folder (`/media` by default), set an access password or turn off the switch to skip sign-in, and choose a proxy and whether to scan right away. The data directory is always `/data`, and Compose decides the port and access address, so the page doesn't ask for them. After you finish, the service switches to normal mode and the page returns to the home page shortly. If you set a password, sign in with it.

- First-time setup accepts only pages opened from the host or from a device on the same LAN. If you open it through a reverse proxy or from the internet, the page asks you to open it from one of those addresses instead. The first person on the LAN to open the page can complete setup; if that concerns you, preset a password with `PEACH_ACCESS_PASSWORD`.
- Until first-time setup is complete, the service runs unconfigured, with no configuration and no database. When you submit, Peach creates the configuration, the database, and a random access token.
- An existing configuration keeps its values. If a database exists but the configuration file is missing, the service refuses to start, and you need to restore the configuration file.
- On a deployment that is already configured but never had an access password, a browser that isn't signed in sees "Access settings": set an access password or choose to skip sign-in. The source requirements are the same as for first-time setup.

To preset the access password, add `PEACH_ACCESS_PASSWORD=<password>` to `.env` (for length requirements, see [Security](../../SECURITY.md#access-password)), and uncomment the matching line in `compose.yaml`. If there are no access settings yet, the container uses it to set the access password at startup, the access item on the first-time setup page shows as already set, and the logs don't show the password. If access settings already exist, the variable is ignored; change the password in Settings.

The access token is generated automatically for userscripts and the API. It isn't the sign-in password. To see it, run `peach token` in the container terminal, or run `docker compose exec peach peach token` on the host.

Settings requires you to sign in, and the connection must come from the container itself or a private network. Management requests that carry proxy forwarding headers are rejected. After you save in Settings, the service reads the new configuration automatically; if you selected scanning, it starts processing your files.

After configuration, run `docker compose exec peach peach doctor` to check the configuration, database, tools, and mounts. A running container doesn't mean the metadata sources are reachable. Check source connectivity separately; see [Check metadata sources and cover connections after installation](#check-metadata-sources-and-cover-connections-after-installation).

### Configure AI connections from the NAS terminal

If you manage your NAS over LAN HTTP, enter the AI API key in the container terminal. The terminal hides the key as you type, and Peach saves it in the credentials folder on the data volume. After saving, open **Settings > AI connections** in the web app to see models or test the connection. You don't need to restart the container.

Run the following command in the folder that contains `compose.yaml`, replacing `openai` and `gpt-5.4-mini` with the real provider ID and model ID. If you use a NAS container manager, run `peach ai-configure openai gpt-5.4-mini` in the Peach container's terminal.

```sh
docker compose exec peach peach ai-configure openai gpt-5.4-mini
```

For a custom connection, use `custom` and provide `--label`, `--protocol`, and `--base-url`. Replace the domain and model ID in the example below.

```sh
docker compose exec peach peach ai-configure custom example-model --label 'My provider' --protocol openai --base-url https://api.example.com/v1
```

If you submit the key in the web app, open Peach directly over HTTPS or a local loopback address.

## Configuration file and paths

The configuration file is `/data/config.toml` on the data volume. When you add a folder under **Library** in Settings, enter only the folder path inside the container, for example `/media` or `/media/115`, choose the media source and read policy, and save. Peach saves the required path mapping automatically. If an existing folder moves, change the media folder in that row.

Back up the configuration file before you edit it by hand, and restart the container afterwards. Updating the image keeps this file, including the comments in it. After the container is updated and restarted, run the command below in the folder that contains `compose.yaml` to see the new version's comments together with your current values. The command only prints content and doesn't rewrite `/data/config.toml`:

```sh
docker compose exec peach python -c "from peach import settings_file as s; print(s.render(s.active()), end='')"
```

The default template contains only initial values, without your deployment's media folders or custom settings. Replacing the whole file with the default template replaces those values too and may make existing videos unreadable. To update only the descriptions, replace the comments and keep the values. If you must replace the whole file, back it up first and compare every difference.

For what `[media.locations]` and `[media.mounts]` mean, how to list multiple folders, and how to reuse another Peach instance's database, see [Path mapping](CONFIGURATION.md#path-mapping). In a Docker deployment, three paths each do one job. Suppose the media folder on the host is `/srv/videos` and Compose mounts it at `/media` in the container:

| Location | Example | Purpose |
| --- | --- | --- |
| Host folder | `/srv/videos` | Set as `PEACH_MEDIA_ROOT` in Compose; the folder must already exist |
| Container folder | `/media` | Set as the media folder in Settings or in `[media.mounts]`; Peach actually reads from here |
| Folder prefix in the database | `R:\media` | Example value for `[media.locations]`, matching the start of video paths in the database; usually managed by Peach |

The Peach database stores video paths in Windows format on every system. On Linux you don't need to create the same drive letter or folder. If you configure a brand-new local collection by hand, you can use the mapping below; the prefix that the web app generates may differ, and you don't need to change it to the example value. Merge the entries of both tables into your existing configuration; don't add a second table with the same name:

```toml
[media.locations]
local = 'R:\media'

[media.mounts]
local = '/media'
```

After `/media/a.mp4` is scanned, the database stores `R:\media\a.mp4`. During playback, Peach replaces `R:\media` with `/media` and reads `/media/a.mp4` in the container.

If you already have videos, `[media.locations]` must keep matching the path prefix in the database. Changing it to `/media` doesn't update existing video records; it only makes the paths stop matching. If you only move the actual media folder, keep `[media.locations]` and adjust `[media.mounts]` and the folder mount in Compose. If you reuse another Peach instance's database, every folder in `[media.mounts]` must also already be mounted into the container by Compose.

`host` and `port` under `[server]` apply only when you run `peach serve` directly; in a Docker deployment, Compose decides them. A standalone Docker deployment keeps `[replication] enabled = false` and doesn't need the desktop tray or SMB replication.

## Cloudflare remote access

Set an access password for Peach on the LAN, then start a quick tunnel under **Settings → Network → Cloudflare remote access**. cloudflared forwards requests to the HTTP loopback port on which Peach is listening inside the container. For a fixed address, create a named tunnel and a public hostname in Cloudflare. For the standard image, set the service URL to `http://127.0.0.1:8900`. Select the named tunnel in Peach and save the public hostname and tunnel token. The published host port is for clients accessing Peach from outside the container. [Network access](NETWORK_ACCESS.md#named-tunnel)

## Image contents

- FFmpeg, FFprobe, OpenSSL, the Mesa VAAPI driver, the Intel iHD driver (`intel-media-va-driver`, amd64 image only), and `vainfo`.
- Both amd64 and arm64 images include cloudflared and untrunc. The build verifies the architecture-specific SHA-256 of the official Cloudflare Linux binary. Its Apache-2.0 license is at `/usr/local/share/doc/cloudflared/LICENSE`. untrunc repairs MP4 indexes. Its corresponding sources, licenses and rebuild scripts are in `/usr/local/share/doc/untrunc`. Pull the updated image and recreate the container to use these tools. [Cloudflare release](https://github.com/cloudflare/cloudflared/releases/tag/2026.9.0)
- OpenCV and the face models used for avatar framing and matching (YuNet under MIT, SFace under Apache-2.0; licenses are in the same folder), located at `/app/tools/face-models` and pointed to by `PEACH_FACE_MODELS`. They work without network access in the container.
- The scraping runtime amane, located at `/app/amane-runtime` and found through `PEACH_AMANE_RUNTIME`. A fresh `/data` volume can use the scraping sites right away; the first run doesn't need to install dependencies. Site requests go through the connection method you choose. The version is pinned by [`tools/amane-bridge/uv.lock`](../../tools/amane-bridge/uv.lock), and `manifest.json` in that folder records the version and the pinned revision. Whether sources are reachable has to be checked in your deployment. If the runtime is damaged, pull the image again and recreate the container, keeping the `/data` volume.
- That folder also contains the GPL-3.0 license, a source notice, and `amane-corresponding-source.zip` (the complete amane source, the Peach bridge, the lock file, the build entry point, and the pinned certifi source). For other third-party components, see [Third-party notices](../../THIRD_PARTY_NOTICES.md).

The Linux container doesn't read the browsing history on your computer and doesn't include an interactive browser. Sources that need you to complete verification in a local browser aren't available in this kind of deployment.

## Hardware transcoding (AMD / Intel VAAPI)

The default Compose file doesn't attach any devices, so machines without a GPU can run it directly. To transcode on an integrated GPU, the host must load the matching kernel driver (Intel `i915` / `xe`, AMD `amdgpu`) and firmware, and provide `/dev/dri/renderD*`. The iHD driver in the image targets the Intel GPUs it supports; older devices need a driver chosen for their model. Installing a user-space driver doesn't replace kernel support on the host.

Merge the following entries into `services.peach` in Compose, adjusting the device path for your host:

```yaml
    devices:
      - /dev/dri/renderD128:/dev/dri/renderD128
    group_add:
      - "${PEACH_RENDER_GID}"
    environment:
      PEACH_TRANSCODE_BACKEND: auto
      PEACH_VAAPI_DEVICE: /dev/dri/renderD128
```

Set `PEACH_RENDER_GID` to the numeric GID of the group that owns the render node on the host. The runtime identity (`1000:1000` by default) needs read and write access to that node; the entrypoint keeps the `group_add` supplementary groups when it switches identity. Passing through the device without group permission still fails to initialize. On Unraid, add the same device mapping, environment variables, and extra group in the container settings; you don't need privileged mode.

| Environment variable | Values and purpose |
| --- | --- |
| `PEACH_TRANSCODE_BACKEND` | `auto` by default; can be set to `vaapi`, `nvenc`, or `software`. A specified hardware backend is still tested for encoding first and falls back to software if it fails. |
| `PEACH_VAAPI_DEVICE` | The render node inside the container. If empty, Peach probes `/dev/dri/renderD*` in name order and uses the first one that works. |

With the generator, the matching options are `--render-device /dev/dri/renderD128 --render-gid <numeric GID>`. If the node on your NAS has `0600` permissions and no extra group has read and write access, use `--render-device /dev/dri/renderD128 --prepare-render` instead. The generated configuration then writes `PEACH_VAAPI_PREPARE=1`:

- During preparation, the entrypoint checks that the passed-through node really is a separate DRM render node in the container's `/dev`, gives read and write access to the runtime identity's primary group, and then switches to `PEACH_UID`/`PEACH_GID` and starts as usual. Non-root supplementary groups are kept; group 0 is removed.
- Media and data volumes aren't touched, and the node's permissions on the host don't change.
- Binding the host's `/dev/dri`, symbolic links, non-DRM devices, and startups that fail to switch to the runtime identity are all rejected.
- `--prepare-render` must be paired with a single-node `devices` passthrough. It can't be changed to a bind mount, and it doesn't need `privileged`, `SYS_ADMIN`, or the host PID namespace. Existing installations can also use device ACLs provided by the NAS manager; the entrypoint doesn't manage host ACLs or kernel drivers.
- It can be combined with `--uid` and `--gid`.

How transcoding chooses hardware:

- On Linux, the first re-encode probes which hardware encoders actually work. Full MP4 transcodes and HLS segments share the probe result. AMD / Intel use VAAPI; when an NVIDIA device is present, NVENC is probed. A backend that fails the probe isn't tried again while the service keeps running; restarting the service probes again. Playback that only changes the container format doesn't need a probe.
- VAAPI tries, in order: hardware decoding plus `scale_vaapi` / `h264_vaapi`, software decoding plus `hwupload` / `h264_vaapi`, then `libx264`. Decoding is also limited by the GPU model, the source codec, and bit depth. Working hardware encoding doesn't mean every source can be hardware-decoded.
- Covers, nine-frame grids, and timeline frame extraction also use the same render node for VAAPI decoding, limited to H.264, HEVC, VP9, and AV1. If a VAAPI device can't be created, the codec is out of range, or a frame fails to decode, Peach falls back to software decoding. When **Frame decoding** is set to software, no probe runs.
- NVIDIA passthrough also needs the host driver and the NVIDIA Container Toolkit. Mesa doesn't provide CUDA / NVENC.

If CPU usage is high, troubleshoot as follows:

1. Look for "Transcode hardware backend" and "Transcode hardware probe failed" in the logs. After "Full transcode finished" or "HLS segmenting finished", `vaapi` means hardware decoding and encoding, `vaapi-encode` means software decoding with hardware encoding, and `libx264` means software transcoding.
2. In the same container, as the same user, check the device permissions and the output of `vainfo --display drm --device /dev/dri/renderD128`. Investigate `No VA display found` together with the driver and device permissions; the node existing doesn't rule out a permission problem.
3. `ffmpeg -hwaccels` lists the hardware acceleration methods the build supports, and `ffmpeg -h decoder=h264` and similar commands list the hardware devices that decoder supports. VAAPI decoding is enabled through the hardware acceleration interface of the regular decoders, so the absence of a decoder named `vaapi` in `ffmpeg -decoders` doesn't mean VAAPI decoding is missing. For what the options mean, see the [official FFmpeg documentation](https://ffmpeg.org/ffmpeg.html#Advanced-Video-options).

You need to confirm actual decoding, GPU usage, and playback on the target GPU yourself, on the deployment machine.

## Health checks and container logs

The image's `HEALTHCHECK` requests `/healthz?ready=1` every 30 seconds with a 5-second timeout. Failures in the first 60 seconds after startup don't count, and 3 consecutive failures mark the container unhealthy. The `healthcheck` in `compose.yaml` sets only the timing values and keeps the image's check command; its values override the image's settings and match the image when `.env` leaves them empty. Logs from the container's standard output are set by `logging`: `json-file` by default, 10 MB per file, 3 files kept. Peach's own runtime logs are written to `/data/logs`, which the diagnostics report reads; these two settings don't affect them.

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `PEACH_HEALTHCHECK_INTERVAL` | `30s` | Interval between health checks |
| `PEACH_HEALTHCHECK_TIMEOUT` | `5s` | Timeout for a single check |
| `PEACH_HEALTHCHECK_START_PERIOD` | `60s` | Startup grace period; failures during it don't count toward retries |
| `PEACH_HEALTHCHECK_RETRIES` | `3` | Consecutive failures before the container is marked unhealthy |
| `PEACH_LOG_DRIVER` | `json-file` | Log driver; only `json-file` or `local` |
| `PEACH_LOG_MAX_SIZE` | `10m` | Size limit per log file |
| `PEACH_LOG_MAX_FILE` | `3` | Number of log files kept |

Each health check makes dockerd rewrite the container's `config.v2.json` and fsync it. On hosts that are sensitive to writes, such as a single SSD, a btrfs system disk, or Synology, you can lengthen the check interval in `.env` and switch the log driver to `local`, which stores logs compressed:

```dotenv
PEACH_HEALTHCHECK_INTERVAL=60s
PEACH_LOG_DRIVER=local
PEACH_LOG_MAX_SIZE=5m
PEACH_LOG_MAX_FILE=2
```

- The longer the interval, the later Peach is marked unhealthy after it stops responding. Docker Engine before version 25 waits a full interval after the container starts before the first check, so Watchtower, if enabled, also starts a bit later.
- Logs from the `local` driver can still be viewed with `docker compose logs`.
- Other drivers, such as the `db` driver that Synology Container Manager uses by default, don't accept the size options above; override `logging` in `compose.override.yaml`.
- After making changes, run `docker compose up -d` to recreate the container for them to take effect. Without Compose, the `docker run` options `--health-interval` and the like, plus `--log-driver` and `--log-opt`, are the same settings.

## Export a diagnostics report

In a Docker deployment, go to **Settings > Diagnostics** in the web app and click **Download report**; you don't need the desktop tray. Signed-in clients on a private network can download it. If you access Peach through a reverse proxy or from the internet, export from inside the container instead.

If the web app doesn't open, run the command below in the folder that contains the Compose file to generate a redacted ZIP in the running `peach` service container. If the target file already exists, the command refuses to overwrite it; to export again, change the file name in both commands.

```text
docker compose exec peach python -m peach.support_bundle /tmp/peach-support.zip
```

Copy the ZIP to the current folder:

```text
docker compose cp peach:/tmp/peach-support.zip ./peach-support.zip
```

The report contains the version, runtime logs, and task status. It doesn't contain the database, media, or the original configuration. Check the contents before you send it; for what the report includes and how it is redacted, see [Troubleshooting](../guide/TROUBLESHOOTING.md).

## Updates and scope

Each release pushes a tag with its version number and points `edge` and `latest` at the same image. Compose uses `edge` by default, and `docker pull` uses `latest` when you omit the tag. If your NAS panel checks `latest` for updates, set `PEACH_VERSION=latest` in `.env`. Both `edge` and `latest` support one-click updates through Watchtower; if you pin a version number, update by hand.

**Check for updates** in Settings shows the installation type "Docker image" inside a container. In a container, "A new version is available" is based on Docker Hub: it counts only once the version tag has been pushed and `edge` points to the same image. If the release page already has a new version but the image hasn't been pushed yet, Peach says the image isn't published yet and suggests checking again later. The check reads only the image manifest digest and doesn't download the image.

If one-click updates aren't enabled, a new version lists two steps to run on the host: `docker compose pull` pulls the new image, and `docker compose up -d` recreates the container. If `.env` pins `PEACH_VERSION` to a version number, change it to the new version before pulling.

Keep `/data` when you update the image and recreate the container. When the new container starts and the existing database has pending migrations, Peach first backs it up to `ledger.pre-migrate-<time>.db` in `/data/database/`, then runs the migrations, and only then starts the service. This applies to both manual and one-click updates. A migration can take up to 180 seconds. If it fails or times out, the container exits, `restart: unless-stopped` keeps restarting it, and each restart makes another backup. In that case, check the cause with `docker compose logs peach` first, and stop it with `docker compose stop peach` if needed.

### One-click updates (optional Watchtower)

A container can't replace itself. The `watchtower` profile in `compose.yaml` provides an optional [Watchtower](https://github.com/nicholas-fedor/watchtower) container (`nickfedor/watchtower`). After you click **Update now** in Settings, Peach asks Watchtower to pull the new image and recreate the Peach container with its original configuration; the `/data` volume is kept. Watchtower manages only the Peach container labeled `com.centurylinklabs.watchtower.enable=true`, updates only on request, doesn't poll on a schedule, and doesn't publish any ports on the host. For the design trade-offs, see [ADR-0140](../adr/0140-docker-one-click-update-via-watchtower.md).

**Watchtower mounts the host's Docker socket and can create and stop any container, which is equivalent to root access on the host.** Enable it only if you trust the Compose configuration on this host. The Peach container itself doesn't mount the socket; it holds only the token for Watchtower's update API.

To enable it, run `docker compose --profile watchtower up -d` in the folder that contains `compose.yaml`. You don't need to fill in anything in Settings. From then on, add `--profile watchtower` to every `docker compose` command, or write `COMPOSE_PROFILES=watchtower` in `.env`. Don't pin `PEACH_VERSION` to a version number in `.env`: Watchtower only swaps in a newer image for the same tag, so when the tag is a version number, Settings lists the two commands instead.

Token:

- Peach generates the token on first startup and stores it in the `peach-update` volume. It doesn't change after that.
- Watchtower starts only after Peach is healthy and mounts this volume read-only; it can't read `/data`. If you change `/data` to a host folder, you don't need to change Watchtower's configuration.
- Deployments that don't enable the profile get only one extra small volume containing the token file.
- If clicking **Update now** reports a token mismatch, run `docker compose restart watchtower` to make it reload the token.

Usage: when the update check finds a new image, **Update now** replaces the two commands. After you click it and confirm, Peach disconnects for a moment, and once the new version starts, the page asks you to refresh. If you don't see the new version within 15 minutes, check the cause with `docker compose logs watchtower` and `docker compose logs peach`. If you already ran `docker compose pull` on the host but not `up -d`, the old container's image may have lost its tag; the Watchtower log then shows `Failed to retrieve image info` and skips the update. In that case, run `docker compose up -d` directly.

Rollback: Watchtower doesn't roll back automatically if the new container fails to start. After switching to the new image, it deletes the replaced old image, along with other local tags that point to the same image. Docker Hub keeps every version tag, so pull it again to roll back. Before rolling back to an older version, stop Peach, replace `ledger.db` with the `ledger.pre-migrate-<time>.db` created during the upgrade, then set `PEACH_VERSION` in `.env` to the old version number and run `docker compose up -d`. An older version doesn't write to a database schema it doesn't recognize.

## Work with NAS folders in the web app

In a NAS deployment, the files are on the server. **Choose directory** in first-time setup, the media folder settings, and organize targets opens an in-page folder picker for the server (desktop deployments use the system dialog). In Docker it can start from `/media` or browse the configured media mount folders. Use container paths here: if the host's `/srv/videos` is mapped to `/media`, enter `/media` in Peach.

What the folder picker does:

- It lists only subfolders. It doesn't read videos and doesn't create, move, or delete files.
- It doesn't go above the media root and doesn't follow symbolic links in the list.
- It reads at most 500 entries at a time and stops a read that hasn't returned within ten seconds. If there are many entries, click **Read more**, or type the full subfolder path and press Enter.
- If an old path no longer works or a mount is offline, the dialog keeps the mount folder entry so you can choose again. Browsing local folders doesn't probe other cloud drive roots.
- If a new mount isn't in the configuration yet, type the container path directly into the media folder field and save.

**Show file location** and other actions that locate a file show the server or container path in headless deployments. For media files, Peach also shows the configured media root and the location within it. You can select and copy the path, open the matching shared folder in your NAS file manager, and then look for the file by its location within that folder. The container can't know the host's share path, so Peach doesn't guess a File Station address or mapping. The location entries in **Junk files**, details, the image viewer, and Settings all work this way. Moving, organizing, and deleting files still depend on the container's actual mount permissions; a read-only media mount rejects writes.

The data directory and media folders are handled separately. Where the Docker data volume lives is decided by the host's container configuration. The web app only explains it and doesn't offer a migration option inside the container; see [Migrate the data directory](#migrate-the-data-directory).

## Check metadata sources and cover connections after installation

After you complete first-time setup or save a proxy or source cookies, open **Manage > Library tools > Sources** and click **Check all** under **Connection check**. The check runs in the background, and the page shows how many sources have been checked. Leaving the page doesn't stop it; when you come back, you still see the last results, and **Tasks** also keeps a record of the run.

To recheck only a few sources, or if you need machine-readable results, run the same check in the container terminal. You can repeat `--source`:

```bash
python -m peach check-sources
python -m peach check-sources --source dmm --source javdb --json
```

- The check runs from inside the NAS container and uses this instance's existing source network settings, cookies, and cooldown records. You can run it again after changing the NAS's outbound connection or proxy.
- Up to four sources are checked in parallel, and each source is limited in requests, data read, and time. Peach reads only the source pages, plus the first 64 KB of one sample image from each image host of DMM, r18.dev, JavDB, JavBus, and MGStage. Other sources have no fixed image host, so their image item is marked "Not checked". No videos are read and no browser is started.
- Each result distinguishes reachable, sign-in or human verification, HTTP error, cooldown, and network failure. The web app and the command line report the same results. A source that is cooling down is reported as cooling down without sending a request. Rate limiting or denied access reuses the existing cooldown; Peach doesn't turn off the source or change the proxy automatically.
- Reachable only means the check address can be reached. It doesn't mean all release metadata, covers, or sign-in sessions work. Studio websites need a code (release ID), so they are marked as not checked, which doesn't count as a connection failure.
- The command line exits with code 1 if any target fails.

For what each source needs and why scraping might fail, see [Sources](../guide/SOURCES.md).
