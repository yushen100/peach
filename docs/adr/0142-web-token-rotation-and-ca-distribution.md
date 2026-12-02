<!-- translated-from: docs/zh-CN/adr/0142-web-token-rotation-and-ca-distribution.md sha256:b8be5415a7fe -->

# ADR-0142: Change the access token and distribute the local CA from the configuration page

**English** · [简体中文](../zh-CN/adr/0142-web-token-rotation-and-ca-distribution.md)

- Status: Accepted
- Date: 2026-11-04
- Related: ADR-0004, ADR-0137

## Context

The access token (`secrets/auth-token`) could only be changed with `peach token --rotate`, and a running service had to be restarted to pick up the new token. To make a phone or other device trust the local HTTPS certificate, you had to copy `peach-local-ca.crt` to the device by hand and check the fingerprint with `openssl`. Both required a terminal or copying files by hand.

The access token and the access password are two separate credentials. In a deployment with an access password, browser sessions are signed with the key in `access.json`, which has nothing to do with the token; in old deployments without `access.json`, the sign-in page accepts the token, and the session signing key is also the token.

When a phone installs the certificate for the first time, it is neither signed in nor trusts the certificate yet.

## Decision

1. **Takes effect immediately**: `POST /api/configuration/access/token/rotate` atomically replaces the token file and switches the runtime settings in the process to the new token, also updating the token sent by the review mirror, with no restart. The command-line `peach token --rotate` runs in a different process and still requires restarting the service.
2. **Only the token in the file is changed**: at startup, the service records where the token came from. When the token is overridden by `--token` or `PEACH_TOKEN`, it returns 409; changing the file would make no difference, since the next startup still uses the override, so a change on the page wouldn't count. It also returns 409 when this startup has no token.
3. **Sign-out depends on the access method**: with an access password set, no browser sessions or device records are touched. In old deployments, the token is the session signing key, so after changing it all other browsers are signed out and device records are cleared, while this machine gets a newly signed session in the same response, so the operator isn't signed out. In both cases, scripts, API calls, and `?t=` links stop working immediately. When two-computer replication or the review mirror is on, the page reminds you to give the other computer the same token file.
4. **The new token is shown only this once**: following the practice of never echoing credentials, reading the configuration only returns whether the token can be changed and why not, never the token itself. The response to the change carries the new token (`Cache-Control: no-store`), and the page shows it until you leave the page. This is an interface convention, not a one-time secret: `peach token` in a local terminal can still show the token.
5. **Only the public part of the certificate is served**: the download route takes no file name parameter, only reads `secrets/tls/peach-local-ca.crt`, parses it with `cryptography`, and re-encodes it as PEM, so even if a private key were concatenated into the file, it wouldn't be sent. The SHA-256 fingerprint is given in the format of `openssl x509 -fingerprint -sha256`. When there is no HTTPS service or no CA, the whole block is hidden.
6. **Scanning with a phone doesn't require signing in first**: the address in the QR code carries a signature issued with an in-process key, valid for 10 minutes, which can only be exchanged for this public certificate; old QR codes become invalid after the service restarts. Requiring sign-in first would mean entering a password on a connection the phone doesn't trust yet, which is exactly what installing the certificate is meant to prevent. Downloads without a signature still require sign-in as usual. The fingerprint and QR code are only provided with local administrator access.
7. **The QR code reuses the pinned `qrcode==8.2`**: it was originally a transitive dependency of `p115client` and is now a direct dependency. Only the module matrix is taken and drawn as SVG by the page, without going through Pillow.

## Costs

- While the page is open, the signature is refetched every 9 minutes, so the QR code is always valid when scanned.
- In old deployments, after the token is changed, other devices have to sign in again with the new token.
- Deployments whose token is overridden by startup arguments still have to change the token in the startup configuration.
- Android browsers often can't resolve `.local` names. In that case, open the configuration page on the computer running Peach using its LAN IP, and the QR code switches to the IP address.
