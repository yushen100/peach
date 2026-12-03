<!-- translated-from: docs/zh-CN/deploy/NETWORK_ACCESS.md sha256:fa40882d7ded -->

# Network access

**English** · [简体中文](../zh-CN/deploy/NETWORK_ACCESS.md)

This page is for users and deployers who want to open Peach from a phone, tablet, or another computer. It covers access addresses, IPv6, where to manage the access password and access token, trusting the HTTPS certificate on other devices, and Cloudflare remote access. The rules and security boundaries for the access password and access token are defined in [Security](../../SECURITY.md); this page covers only the steps. If the page doesn't open, see [Troubleshooting](../guide/TROUBLESHOOTING.md). For ports and environment variables, see [Configuration reference](CONFIGURATION.md).

## Which address to open

- **Windows and macOS installers**: if you chose **Only the computer running Peach** during first-time setup, you can open `http://127.0.0.1:<port>` only on this computer. If you chose **Devices on the same LAN**, other devices open `http://<mdns_name>.local:<port>`. The installers use HTTP on the LAN, so traffic isn't encrypted.
- **Source deployment**: open `https://<mdns_name>.local` in your browser. HTTP addresses redirect to HTTPS automatically. For ports, see [Run from source](INSTALL_SOURCE.md#access-address-and-https).
- **Docker**: open the port that Compose maps; see [Docker deployment](DOCKER.md#fnos-other-nas-systems-and-lan-access).

`<mdns_name>` is the value of `[server].mdns_name` in the settings file, `peach` by default. Peach announces this name on the LAN. The LAN IPv4 address is chosen automatically by default; you can also set it with a startup option or `PEACH_LAN_ADDRESS`.

**Network** in Settings shows the local address, the address for connecting from a phone, and available fallback IP addresses. With the installers, you can switch between **Only the computer running Peach** and **Devices on the same LAN** here and change the LAN name.

Android browsers often can't open `.local` addresses. In that case, use the LAN IP instead.

## IPv6

When `[server].host` is `0.0.0.0` or `::`, Peach accepts both IPv4 and IPv6 connections on the same port. If the system has no IPv6, it listens only on IPv4. `peach serve --ipv4-only` listens only on IPv4.

- When the service actually accepts IPv6, `<mdns_name>.local` announces both IPv4 and IPv6 addresses. The IPv6 addresses are the public and ULA addresses on the same network interface as the announced IPv4 address, excluding link-local addresses. After your ISP changes the prefix, the new addresses are announced within about 20 seconds.
- IPv6 addresses can be reached directly from the internet, so Peach accepts IPv6 connections only from loopback, link-local, ULA (`fc00::/7`), and the same /64 prefix as a local network interface. Other IPv6 sources get 403. If IPv6 is enabled in Docker, list the host's LAN prefixes in `PEACH_LAN_IPV6_PREFIXES`.
- A macOS source deployment listens only on IPv4 and doesn't announce IPv6 addresses.
- The certificate covers only the LAN IPv4 address. Opening `https://[<IPv6 address>]` directly reports a certificate mismatch; opening `https://<mdns_name>.local` isn't affected.

## Access password and access token

Browsers sign in with the access password; scripts and API calls use the access token. For the rules for both (validity period, sign-in attempt limits, where they're stored, and what they invalidate), see [Security](../../SECURITY.md).

To set the access password:

1. Enter it on the first-time setup page, or change it later under **Network > Access password** in Settings. If you leave it empty, any device that can reach Peach gets in without signing in. If other people use your LAN, be sure to set one.
2. Changing the password requires the current password. To turn off the password, select the checkbox that confirms the access scope; the new password and confirmation fields collapse, and saving still verifies the current password.

To manage signed-in devices: **Network > Signed-in devices** in Settings lists every browser that has signed in, including the browser and system, source network range, and last activity. The current browser is marked **This device**. On the computer running Peach, you can revoke one of them or revoke all except this one. Changing or turning off the password still signs out all other devices. A browser whose sign-in is still valid but isn't in the list is added the next time it connects, and can then be revoked the same way.

To rotate the access token: on the computer running Peach, open **Network > Access token** in Settings and click **Rotate token**. The new token takes effect immediately and is shown on the page only this once; after that, view it with `peach token`. You can also run `peach token --rotate` in a terminal, but the service must be restarted for it to take effect. If the token is set with `--token` or `PEACH_TOKEN`, it can't be rotated in Settings. If [replication between two computers](CONFIGURATION.md#replication-between-two-computers) is on, copy the token file to the other computer after rotating.

## Trust the HTTPS certificate on other devices

This section applies to source deployments. A source deployment issues HTTPS certificates from a self-signed local CA; the certificate and private key are both in `<Peach data directory>/secrets/tls/` on the local computer. The installers use HTTP on the LAN and don't need this step.

On the computer running Peach, open **Network > Trust the HTTPS certificate on other devices** in Settings. It shows the CA certificate's SHA-256 fingerprint, its expiry date, a download button, and a QR code for phones. The download is only the public part of `peach-local-ca.crt` and contains no private key.

1. Get the certificate:
   - Phone or tablet: scan the QR code with the camera to download it directly, without signing in first. The QR code is valid for 10 minutes and refreshes automatically while the page is open. Old QR codes stop working when Peach restarts.
   - Computer: click **Download certificate**, or copy the single file `peach-local-ca.crt`.
2. Install and trust it on the device:
   - iPhone/iPad: open it in Safari and allow the profile download. Install it under **Settings > General > VPN & Device Management**, then turn on full trust under **Settings > General > About > Certificate Trust Settings**.
   - Android: go to **Settings > Security > Encryption & credentials > Install a certificate > CA certificate** and choose the downloaded file. Menu names vary by manufacturer.
   - Windows: double-click the file and install it into **Trusted Root Certification Authorities**.
   - macOS: set it to **Always Trust** in **Keychain Access**.
3. In the certificate details on the device, check that the SHA-256 fingerprint matches the one shown in Settings. On a computer, you can also check it with `openssl x509 -noout -fingerprint -sha256 -in peach-local-ca.crt`.

If Android can't open the `.local` address, open Settings on the computer running Peach through its LAN IP instead; the QR code then switches to the IP address.

Each computer that runs Peach has its own separate CA. If a different computer serves Peach, devices need to install that computer's `peach-local-ca.crt`.

When the tray starts or the local address changes, Peach checks the server certificate's coverage and expiry and reissues it from the same CA when needed. Devices that already trust this CA don't need to reinstall it.

## Cloudflare remote access

**Cloudflare remote access** under **Network** in Settings is off by default. **You must set an access password before you can start it**; without a password it is stopped and stays off. It is meant only for temporary previews. For long-term access from the internet, use a private channel such as a VPN; see [Security](../../SECURITY.md#network-exposure).

### Quick tunnel

1. After setting an access password, click **Start remote access**.
2. The page shows a random address generated by cloudflared, `https://<id>.trycloudflare.com`. Use it to access Peach. `https://try.cloudflare.com/` is only an introduction page.
3. After you click **Stop remote access** or quit Peach, the address stops working. The next start uses a new address.

Notes:

- This isn't a stable domain, and there is no team account or Cloudflare Access layer.
- The random address is stored only in a state file in the data directory. Don't save it in bookmarks, documents, or public configuration.
- cloudflared needs outbound access to TCP/UDP port `7844`. If a firewall or proxy blocks it, the page shows a failure. A random address appearing on the page doesn't mean the connection succeeded.
- The Windows and macOS installers and the standard Docker image include cloudflared verified with SHA-256. When you run from source, install the official cloudflared yourself; for the lookup order, see [Tool lookup order](CONFIGURATION.md#tool-lookup-order).
- With the installers and the standard Docker image, remote access connects to the HTTP port on the local loopback interface. A source deployment connects to the actual local HTTPS service and verifies it with the project CA and the mDNS name.

### Named tunnel

A named tunnel provides a fixed address across restarts in source and Docker deployments. Source deployments use the local HTTPS service. Containers use their internal HTTP loopback service. See [Run from source](INSTALL_SOURCE.md#named-tunnel) and [Docker deployment](DOCKER.md#cloudflare-remote-access).

### Search engines

The whole site refuses search engine indexing: every response carries `X-Robots-Tag: noindex, nofollow, noarchive`, `/robots.txt` returns `Disallow: /` without sign-in, and the main page and sign-in page also have `<meta name="robots">`. This can't be turned off.
