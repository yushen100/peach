<!-- translated-from: SECURITY.zh-CN.md sha256:248b69037ba8 -->

# Security

This document explains what Peach protects against and what it doesn't: the threat model, the rules for the access password and access token, the limits of network exposure, and how to report security issues privately. It is the single source of these rules; other documents only describe the steps and link here. 简体中文: [SECURITY.zh-CN.md](SECURITY.zh-CN.md)

## Threat model

Peach is a single-user self-hosted app: one deployment serves one person. It has no account system, no permission levels, and no multi-tenant isolation.

Anyone who can open Peach can see the entire collection and make any change. Peach protects against only one thing: other devices on the same LAN getting in unintentionally. Shared use by multiple people and cloud hosting are out of scope.

## Access password

The access password decides whether a browser has to sign in when it opens Peach.

- You can set an access password on the first-time setup page or leave it empty. Later, change or turn it off under **Network > Access password** in Settings.
- **Without a password, any device that can reach Peach gets in just by opening the address.** If other people use your LAN, be sure to set one.
- Passwords are 8–256 characters long. Changing the password requires the current password; turning it off also requires selecting the checkbox that confirms the access scope.
- If you select **Stay signed in** when signing in, the sign-in lasts 30 days. Otherwise it lasts only for this browser session, up to 12 hours. Refreshing the page doesn't extend it.
- After the password changes, sign-ins in all other browsers become invalid; the current device stays signed in.
- **Network > Signed-in devices** lists the browsers that have signed in. If a device is lost, revoke it on the computer running Peach; other devices aren't affected. Device records store only a digest of the sign-in token and the source network range.
- Each source can try to sign in at most 10 times per minute; after that, it must wait one minute.
- The password is stored as an scrypt hash in `<Peach data directory>/secrets/access.json` on the local computer. It isn't stored in the database and isn't part of any sync.

In Docker deployments, first-time setup and access settings accept only the host or LAN sources, and you can also preset the password at startup with `PEACH_ACCESS_PASSWORD`; see [ADR-0149](docs/adr/0149-docker-first-access-setup.md). Other existing deployments without `access.json` use the access token below on the sign-in page.

## Access token

The access token is for scripts and API calls. It is a separate credential from the access password.

- The token is stored in `<Peach data directory>/secrets/auth-token` and generated automatically by `peach init`.
- On the computer running Peach, you can rotate the token under **Network > Access token** in Settings, and it takes effect immediately. The new token is shown only in the response to that rotation; reading the configuration doesn't return it. `peach token` shows the token; `peach token --rotate` also rotates it, but the service must be restarted for it to take effect.
- Rotating the token invalidates the old token immediately. Browsers signed in with the access password aren't affected. On deployments without an access password, other browsers signed in with the old token are all signed out; the current browser stays signed in. If the token is set with `--token` or `PEACH_TOKEN`, it can't be rotated in Settings.
- The read order is the `--token` argument, the `PEACH_TOKEN` environment variable, then the token file. Don't pass it with `--token <token>` long term: other programs on the same computer can see the command line in the process list. The token also isn't written to `config.toml`, because that file may be pasted into issues.
- Scripts send the token in the `X-Token` request header. The `?t=<token>` query parameter also works, but the token then stays in access logs, proxy logs, and browsing history, so use it only for one-off cases.
- **If `peach serve` listens on a non-loopback address without a token, it refuses to start** instead of only printing a warning: the tray starts the service in the background, where no one sees the warning, while the service would already be open to the whole LAN. When it listens only on `127.0.0.1`, no token is required.
- When replication between two computers is on, both must use the same token file; just copy it over.

Both token and password comparisons use constant-time comparison.

## Network exposure

- `peach serve` listens only on `127.0.0.1` by default. The address and port are in the `[server]` section of `<Peach data directory>/config.toml`. Devices on the same network can reach it only if you change `host` to `0.0.0.0` or a LAN address. The standalone test package listens on `0.0.0.0` when you choose **Devices on the same LAN** during first-time setup.
- Listening on `0.0.0.0` or `::` also accepts IPv6. IPv6 has no NAT isolation, so Peach accepts IPv6 sources only from loopback, link-local, ULA, and the same /64 prefix as a local network interface; other IPv6 connections get 403 before reaching the app. This check doesn't replace the access password, and you should also keep your router's IPv6 firewall on.
- Source deployments use HTTPS, with certificates issued by a self-signed local CA rather than a public CA. `peach init` generates the CA and server certificate in `<Peach data directory>/secrets/tls/`. The server certificate is valid for 397 days (Apple's limit for TLS server certificates is 398 days). When the local address changes, Peach reissues it from the same CA, and devices that already trust this CA don't need to reinstall it.
- Devices that need access install and trust only `peach-local-ca.crt`; no private key ever leaves the computer. Settings offers only the re-encoded public certificate for download. The download address for scanning with a phone carries a signature valid for 10 minutes, can only fetch this public certificate, and stops working when Peach restarts. For installation and fingerprint checks, see [Network access](docs/en/deploy/NETWORK_ACCESS.md).
- The standalone Windows test package uses HTTP on the LAN, so traffic isn't encrypted.
- Settings management in Linux headless deployments accepts only authenticated loopback and private network connections, and rejects management requests from public, link-local, and reserved addresses, as well as those carrying forwarding headers. Addresses are classified with the Python standard library. Container ports are published to the host's loopback by default; for deployment, see [Docker deployment](docs/en/deploy/DOCKER.md).
- **Don't expose Peach directly to the internet with port forwarding or a reverse proxy.** Peach has no audit log and no second authentication factor, so doing this hands over your entire collection and full write access.
- **Cloudflare remote access** in Settings requires an access password before it can start and is meant only for temporary previews. For long-term access from the internet, use a private channel such as a VPN.
- Every response asks search engines not to index it (`X-Robots-Tag: noindex`, and `/robots.txt` disallows crawling). This can't be turned off.

## Credentials and data

- Site cookies, tokens, the access password, and TLS private keys are all kept in `<Peach data directory>/secrets/`. They don't go into Git, aren't written to logs, and don't appear in any API response. Backing up the data directory also backs up these credentials, so store backups with the same care as credentials.
- The database `<Peach data directory>/database/ledger.db` records file paths, metadata such as performers, and watch history. Like your media, it isn't part of the code repository. Before you submit an issue, logs, or screenshots, remove paths, LAN addresses, and account names.

## Report a vulnerability

Submit it through **Private vulnerability reporting** on the **Security** tab of this repository on GitHub. Don't open a public issue.

In your report, include the affected version or commit, steps to reproduce, and the actual impact. The repository is maintained by one person, so responses are best-effort, and fixes are prioritized by actual impact.
