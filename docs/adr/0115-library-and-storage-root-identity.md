<!-- translated-from: docs/zh-CN/adr/0115-library-and-storage-root-identity.md sha256:1b420a80fed2 -->

# ADR-0115: Library and storage root identity

**English** · [简体中文](../zh-CN/adr/0115-library-and-storage-root-identity.md)

- Status: Accepted
- Date: 2026-10-22

## Context

A library organizes videos, and a storage root directory declares where files come from, their ledger path, and the local mount mapping. Names can repeat or change, and directory order doesn't establish identity either. A library with several directories needs to judge reachability per root directory.

## Decision

The configuration persists two kinds of independent UUIDs: `media.library_catalog.<library_id>` stores the name and icon, and `media.storage_roots.<root_id>` stores `library_id`, `location`, `root`, `mount`, and `cost`. A root directory belongs to one library, and libraries with the same name stay independent. A `root_id` represents one directory declaration, not a hard drive.

`media.locations`, `media.mounts`, path key names, icons, and the cost table are compatibility projections. When identity tables exist, they take precedence. Scanning and path authorization keep using platform path resolution, without maintaining a second set of file paths. Duplicate directories and parent-child overlaps are refused uniformly across all libraries.

Existing path configuration is upgraded by its original same-name groups. The input for a root directory's UUIDv5 is the normalized ledger prefix; the input for a library's UUIDv5 is the sorted set of member prefixes. The upgrade result doesn't depend on the order of configuration lines. Reading the configuration doesn't write files; the first save or an explicit upgrade writes these identities into the configuration. After they're persisted, changing names, order, and mount mappings all keep the IDs. A new library uses its own UUID, and ownership isn't looked up by name.

A file's stable identity is still `asset.id`. Root directory ownership is projected from the stable ledger prefix through `platform.resolve_root`, without adding ledger columns or rewriting existing `asset.path`. Lists use the existing asset query and OR scope filters, without joins that expand into multiple cards. Scans keep the existing path spelling, and paths that are equivalent apart from case are registered to the original record; existing multi-row conflicts stop automatic processing, without blindly merging copies or personal records.

Relocation must be chosen explicitly, keeps the root directory's source and ledger prefix, and only updates the actual mount mapping. Windows performs mount translation as well. Adding another directory gets a new root directory identity. A source change can't borrow an existing root directory ID to overwrite the original ownership. Removing configuration only removes the directory declaration; deleting files and cleaning up personal records are handled by their own entry points.

The source health summary only judges a whole source offline when all its root directories are offline. The API also provides each root directory's identity and reachability, and the video playback gate judges by `root_id`. Scan recovery records are bound to the actual mount location; after relocation, the scan walks the directory again and registers by the original file key.

## Upgrade and verification

`scripts/upgrade_media_identity.py` only does a dry run by default; `--apply` makes an exclusive backup of the original configuration and then writes atomically. Repeated reads and upgrades keep identities already written. It doesn't open the ledger; upgrading the production configuration requires the user's explicit authorization, and ledger migration follows its own gate.

Isolated verification covers old configuration groups, persistence round trips, renaming and reordering, independent libraries with the same name, cross-library overlap, directory relocation, personal records and case-variant path registration, and the offline state with multiple roots. The interface is accepted with a real small sample.

## Costs

Compatible consumers of the path table need the projection to stay consistent. To change the configuration by hand, edit the identity tables and restart; changing only the projection doesn't change directory ownership. Old configuration that hasn't been persisted yet should be upgraded before splitting it by hand, so that a name change isn't interpreted as a group change.
