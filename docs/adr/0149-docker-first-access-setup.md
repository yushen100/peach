<!-- translated-from: docs/zh-CN/adr/0149-docker-first-access-setup.md sha256:87774f56b762 -->

# ADR-0149: Docker first-run setup opens up by request source

**English** · [简体中文](../zh-CN/adr/0149-docker-first-access-setup.md)

- Status: Accepted
- Date: 2026-11-05
- Relations: Extends the first-start and access boundaries of [ADR-0105](0105-linux-headless-container.md)

## Context

When Docker users opened Peach for the first time, they were asked for an "Access password" they had never set (discussion #379). The image entry point `peach.server` used to run a non-interactive `peach init` on a fresh data volume, answering every question for the user, but it didn't write the access policy `secrets/access.json`. Without a policy, `access.load()` returns `legacy`, and the sign-in page accepts the automatically generated access token, which can only be seen by running `peach token` inside the container.

Windows and macOS don't run into this. When the tray finds neither `config.toml` nor a database, it starts the setup service `peach serve --setup` bound only to loopback (`build_setup_service_specs`). On the first-run setup page, you choose the media directories, set an access password or leave it empty to skip sign-in, and choose the proxy and the first scan; after submitting, `onboarding.apply()` creates the database, generates the token, and writes the settings file and access policy, and the tray then switches to the normal service.

Docker can't copy the loopback boundary: requests from the host and from the LAN both enter the container through the bridge, so from inside the container, none of them look like loopback.

## Decision

**1. Fresh Docker deployments use the same first-run setup page.** When `PEACH_DISTRIBUTION=docker` and the data volume has neither `config.toml` nor `ledger.db`, `peach.server` no longer runs `peach init` but starts the first-run setup service with `serve --setup`, and every page is the first-run setup page. Submission goes through the same `POST /api/setup` and `onboarding.apply()`. When the supervising loop sees the settings file appear, it replaces the first-run setup service with the normal service, and the first scan request is consumed by the same loop, matching the switch after the tray's first start. Deployments that already have `config.toml` upgrade the ledger and start as before; a deployment with a ledger but no configuration still refuses to start.

**2. Questions are trimmed for the container.** The data directory is fixed at the volume mount point `/data`, so there's no question for it; it's only listed on the confirmation page, and if a submission includes it, it's ignored. The listen address, port, and LAN name are decided by Compose, so there are no questions for them either, and access addresses that can't be worked out aren't shown. The first media directory row is prefilled with `/media` and validated as a path inside the container. "Use existing data" isn't offered: changing the data directory means changing the volume. Access password, proxy, and first scan are the same as the desktop version, with the access password on by default and the option to turn it off and skip sign-in. After completion, the page returns to the current address on its own after a while: the external address is decided by the host's port mapping, which the service doesn't know.

**3. The boundary switches from loopback to request source.** Reading questions and submitting for first-run setup now use `web_local_access.local_client`: a local or private network address, with no proxy forwarding headers such as `X-Forwarded-*`, `Forwarded`, or `CF-Connecting-IP`. The check is the same function as the configuration page management boundary in ADR-0105. Submission also checks `origin_allowed`, and tunnel addresses don't count as local. The first-run setup service has no token, and until setup is complete, `/api/` and write requests are all blocked by the same check; the page shell and static assets are served as usual, and a browser from a source that doesn't qualify sees one line of explanation: open it from the deployment machine or the LAN, or set `PEACH_ACCESS_PASSWORD` when starting the container. Non-Docker deployments still accept only loopback.

**4. Configured Docker deployments without an access policy get the access setup card.** These deployments come from `peach init` before this ADR. The sign-in page is replaced with access setup: set an access password, or turn off the switch to explicitly choose no sign-in; submitting `POST /api/configuration/access/first` writes a password or open policy, and if a password was set, issues a session to the submitting browser. The source check is the same as above; when the source doesn't qualify, the page shows the same explanation and keeps access token sign-in.

**5. `PEACH_ACCESS_PASSWORD` is the preset path.** When the container starts with no policy file, `peach.server` uses it to write a password policy; the log only says it was set from that variable and never prints the plain text; if a policy already exists, it's ignored with a one-time notice. Fresh deployments also write it first, and the access item on the first-run setup page is marked as already set, with no question. If the value isn't valid, only the reason is reported and startup continues as usual, and it can still be set on the page once a browser opens it. After it's read, it's removed from the environment and not passed to the service child process.

**6. The access token stays the same.** The access token is still generated, for fresh deployments at first-run setup submission; the userscript, `X-Token`, `?t=`, and token sign-in on the sign-in page are unchanged. Non-Docker deployments without an access policy still use token sign-in; the server tells the sign-in page the mode, the label reads "Access token", and the explanation below says to use `peach token` to view it.

## Differences from the desktop version

The desktop first-run setup service only listens on loopback, so only the computer running Peach can open it. The Docker first-run setup service listens on all of the container's addresses, so it can be opened from a network range: the host, plus devices on the same LAN when `PEACH_BIND` binds a LAN address.

## Costs

- **The first person on the LAN to open it can complete setup.** Until setup is complete, any device on the same LAN that can reach Peach can answer the questions first, set an access password, or choose no sign-in. First-run setup returns 409 once the settings file exists, and the access setup card confirms again under a file lock that no policy exists, so latecomers can't overwrite existing settings. Deployments concerned about this window can preset with `PEACH_ACCESS_PASSWORD`, or keep Compose's default `127.0.0.1` binding, complete setup on the host, and then rebind to a LAN address.
- **Before first start, the service is unconfigured.** With no ledger, token, or access policy, background scheduling doesn't start. During this time, `/healthz?ready=1` reports ready with `setup: true`, so the image's HEALTHCHECK and Watchtower, which waits for it to be healthy before starting, don't get stuck in the first-start window; local and private network sources can call every API, the same as the desktop setup service being open to loopback. After setup is submitted, the service switches to normal mode and drops for a second or two, and the completion page waits the same time as after a configuration page restart before redirecting. Deployments with an access password have to sign in once with that password after entering.
- Docker deployments that already use token sign-in but never set an access password will show the access setup card instead of the token sign-in box to browsers that aren't signed in after the upgrade. Browsers already signed in aren't affected.
- A private address only shows that the request came from a private network range. A reverse proxy on the host that doesn't add forwarding headers is treated as a local source and let through; this is the same as the configuration page boundary in ADR-0105.
