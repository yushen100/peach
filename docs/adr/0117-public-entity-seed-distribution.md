<!-- translated-from: docs/zh-CN/adr/0117-public-entity-seed-distribution.md sha256:da4b6abf9f7e -->

# ADR-0117: The public entity fact seed ships with the app

**English** · [简体中文](../zh-CN/adr/0117-public-entity-seed-distribution.md)

- Status: Accepted
- Date: 2026-10-23
- Revises: [ADR-0111](0111-private-context-and-seed-exports-stay-outside-git.md) (distribution location of the entity fact seed; the boundaries for private context, the ledger, and media still apply)

## Context

The user explicitly accepted that the combination of entities may reflect the maintainer's collection, and asked to keep label and agency identifiers and restore the seed update path. The constraints on the ledger, media, credentials, and private context from the privacy cleanup still hold.

## Decision

The public entity seed is stored in `resources/seed/entities.json`; the maintainer exports it read-only, reviews it, and commits it, and it's updated with app versions. Each update uses an increasing version and revision number and inherits the cumulative exact withdrawals. Ordinary scraping doesn't export or push it automatically; releases carry the reviewed pack, and users don't need an extra downloader or have to maintain a private seed.

The seed only contains public text facts allowed by the existing format, and no media, avatars, cover bytes, real ledger, local paths, sensitive links, or raw scraping snapshots. Making the entity combination public is a distribution boundary the maintainer accepts, and it doesn't lift the confidentiality constraints on other fields. Label and agency identifiers keep being distributed per ADR-0026, with their sources recorded.

At runtime, the seed is read from the resource root shared by source, wheel, and PyInstaller. It's imported automatically after scans and collection settle, and only matches entities already on the local computer; metadata ownership by people and other sources is kept, and no copy of the maintainer's entity library is created. An install missing the seed can't pass release resource acceptance, and damaged content is refused by format and digest checks.

The public seed uses plain-text JSON. When every user needs to read it, a decryption key published with the client can't provide real confidentiality, and encryption doesn't replace authorization for third-party content. Private backups can be encrypted separately with a private key, but they don't go into the public seed distribution process. SHA-256 is used for content integrity and version binding, and isn't equivalent to an independent digital signature; source authenticity relies on the existing trusted release channel.

## Consequences

App upgrades carry the new pack, and scan settlement consumes it; the maintainer still has to refresh explicitly, check differences, and release. CI without the maintainer's ledger only validates and packages the seed in the repository, without collecting or exporting data itself. Public seeds in Git history are treated as public release artifacts and don't get privacy history cleanup.
