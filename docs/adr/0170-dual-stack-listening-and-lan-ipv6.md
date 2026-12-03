<!-- translated-from: docs/zh-CN/adr/0170-dual-stack-listening-and-lan-ipv6.md sha256:899d77382dfb -->

# ADR-0170: LAN listening becomes dual-stack, and IPv6 only accepts LAN sources

**English** · [简体中文](../zh-CN/adr/0170-dual-stack-listening-and-lan-ipv6.md)

- Status: Accepted
- Date: 2026-10-29
- Relations: Supplements the network boundary of ADR-0004 and the mDNS publication semantics of ADR-0009

## Context

`0.0.0.0` only accepts IPv4, HTTPS in Windows source deployments was also bound to a single LAN IPv4 address, and mDNS only published an A record. Clients with only an IPv6 address, or that prefer IPv6, couldn't connect to `peach.local`.

Changing `host` to `::` doesn't solve it either: uvicorn only creates a single-stack socket, and asyncio forces `IPV6_V6ONLY` on for IPv6 sockets, so the result is switching to IPv6 only. IPv6 addresses are also globally routable, without the isolation layer of a home NAT; if the router allows it, the public internet can connect to the service directly.

## Decision

1. When `host` is `0.0.0.0` or `::`, Peach binds a single `::` socket with `socket.create_server(dualstack_ipv6=True)` and hands it to uvicorn, accepting both IPv4 and IPv6; when the system has no IPv6, it falls back to `0.0.0.0`. `--ipv4-only` keeps the old behavior. Existing `0.0.0.0` configurations get IPv6 without any changes.
2. Before connections reach the application, they all pass through one connection boundary: IPv4-mapped addresses are restored to IPv4, so downstream local and private network checks don't change; IPv6 sources are only accepted from loopback, link-local, ULA, the same /64 prefix as the machine's network interface, and prefixes listed in `PEACH_LAN_IPV6_PREFIXES`, and everything else gets 403. The criterion is the TCP source, applied before proxy header rewriting.
3. mDNS publishes AAAA only when the listening socket actually accepts IPv6, using the global unicast and ULA addresses on the network interface of the published IPv4 address. Windows and Linux keep publishing on all interfaces with `Zeroconf()`; macOS keeps `dns-sd -P`, which carries only one address and doesn't publish AAAA.
4. HTTPS in Windows source deployments switches to listening on all network interfaces, and `--mdns-address` only pins the published IPv4 and the health check address. The pf forwarding in macOS source deployments only covers IPv4, so both services carry `--ipv4-only`.

## Rejected alternatives

- **Only change the default `host` to `::`**: because of `IPV6_V6ONLY`, IPv4 would be lost.
- **Two single-stack sockets**: uvicorn supports multiple sockets, but each socket reports its own listening address, so mDNS, diagnostics, and port usage would all have to handle two copies; one dual-stack socket already covers the need.
- **Protect IPv6 only with the access password**: the access password can be left empty, and ADR-0004 also requires that the application itself doesn't expose ports to the public internet.
- **Start another `dns-sd -R` on macOS to add AAAA**: it conflicts with the host name record of `dns-sd -P`, and in testing one of them was withdrawn because of the name conflict. macOS source deployments only forward IPv4 anyway, so AAAA isn't published for now.

## Consequences

IPv6 clients can connect through `peach.local` and the machine's IPv6 address. The certificate only covers the LAN IPv4 address, so accessing HTTPS with a literal IPv6 address reports a certificate mismatch; `.local` names aren't affected. When the ISP-assigned prefix isn't /64, or the LAN uses several prefixes, add them with `PEACH_LAN_IPV6_PREFIXES`. Docker's default network has no IPv6, and the container sees the gateway as the source; to see real IPv6 sources, enable IPv6 for the network.
