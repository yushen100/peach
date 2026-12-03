<!-- translated-from: docs/zh-CN/adr/0009-restore-verified-mdns-publication.md sha256:f409fed0f1f5 -->

# ADR-0009: Restore verified mDNS publication semantics

**English** · [简体中文](../zh-CN/adr/0009-restore-verified-mdns-publication.md)

- Status: Accepted
- Date: 2026-08-14
- Notes: Dual-host naming and the macOS system publisher added on 2026-08-21
- Revises: [ADR-0004](0004-network-and-profile-boundary.md) (the partial decision to publish mDNS on Windows with `DnsServiceRegister`)

## Context

Before the migration, `rm-web.py` used `Zeroconf()` with no arguments and published `peach._http._tcp.local` on all eligible network interfaces, with `peach.local` as its host. Real LAN clients had accessed it successfully.

The FastAPI migration first changed the publisher to `Zeroconf(interfaces=[address])`, but did no client regression testing for this change in network semantics. After one client resolution failure, because processes such as Steam and CrossPaste were also listening on UDP 5353, the shared port was taken as the root cause outright, and publishing switched to Windows `DnsServiceRegister`. That implementation's registration callback and health check both succeeded, but it could only reliably publish the service and the real computer's SRV host; it couldn't provide the `peach.local` host record the product needs.

## Decision

- Restore the pre-migration `Zeroconf()` semantics of listening on all eligible network interfaces and publishing with `allow_name_change=True`.
- Windows/Linux use the Python zeroconf publisher on all eligible network interfaces; on macOS, the system `dns-sd -P` / mDNSResponder publishes on Peach's behalf, avoiding the local network permission gate on the launchd principal. Delete the Windows ctypes DNS-SD branch and the duplicate alias responder.
- The official LAN entry point is `peach.local` on macOS and `peach-writer.local` on Windows; the computer name is only diagnostic information and doesn't appear in product navigation.
- Changes to mDNS must be compared against the known-good baseline, changing only one network variable at a time.
- Acceptance must include unit tests, runtime health, DNS-SD service discovery, host name resolution, and another LAN client. Port enumeration, successful callbacks, and same-machine health checks only count as partial evidence.

## Rejected alternatives

- **Windows `DnsServiceRegister`**: suitable for service discovery, but can't meet the branded host name contract.
- **A Peach-built UDP 5353 alias responder**: duplicates zeroconf's mature implementation and adds protocol and coexistence risks.
- **Static DNS on the router**: introduces device configuration and mixes the mDNS semantics of `.local` into unicast DNS.

## Consequences

The implementation is shorter and restores known working behavior. Multi-interface hosts may publish on several eligible interfaces, but that is exactly how this project has been verified to run on Windows. If the interfaces need to be narrowed in the future, a real client regression test must be added first; network availability can't be inferred from code tidiness.
