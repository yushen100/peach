<!-- translated-from: docs/zh-CN/adr/0004-network-and-profile-boundary.md sha256:187d5bdf342e -->

# ADR-0004: Local by default, formal network capabilities, and remote access boundaries

**English** · [简体中文](../zh-CN/adr/0004-network-and-profile-boundary.md)

- Status: Accepted
- Date: 2026-08-14
- Revised by: [ADR-0009](0009-restore-verified-mdns-publication.md) (the partial decision to publish mDNS on Windows with `DnsServiceRegister`)

## Decision

- By default, Peach is still single-user, self-hosted locally, and ready to use after installation; no full multi-account system is built.
- Online assets, follow updates, and external data sources are formal capabilities and are no longer bound by the old "never go online" constraint; every connector must be explicitly authorized, rate-controlled, and labeled with its source and retention policy.
- The schema reserves `app_user`/`profile`, but currently only creates a local default identity; there is no sign-up, password recovery, public sessions, or complex RBAC.
- Remote access can later choose a VPN/tunnel, or DDNS + reverse proxy + HTTPS; the application itself never exposes ports directly to the internet.
- The LAN service publishes a fixed entry point per platform through the FastAPI lifecycle: `peach.local` on macOS and `peach-writer.local` on Windows. It can be turned off with `--no-mdns` and no longer depends on the old HTTP server. macOS uses the system mDNSResponder, and Windows keeps the Python zeroconf semantics of listening on all eligible network interfaces. Conflicts must not be inferred only from the number of UDP 5353 listeners, and DNS-SD registration callbacks must not replace client resolution checks. For the detailed retrospective, see ADR-0009. This item's original partial decision to use Windows `DnsServiceRegister` has been superseded by [ADR-0009](0009-restore-verified-mdns-publication.md); the zeroconf publishing semantics it restored take precedence.
- Uvicorn supports local TLS with an explicit certificate and private key. `.local` names can't get publicly trusted Let's Encrypt certificates; when the LAN needs TLS, use a local CA that each client trusts (such as mkcert), and keep certificate material only in each machine's `peach-data\secrets`.
- Before enabling public internet access, strong passwords/identity, TLS, trusted reverse proxy headers, CSRF/rate limiting, secret storage, auditing, and backup and restore must all pass acceptance.

## Consequences

"Local by default" is the deployment baseline and no longer means "features are forbidden from going online". mDNS and optional TLS don't open anything to the internet; Peach doesn't change the firewall, doesn't configure DDNS, and doesn't automatically generate or trust a local CA.
