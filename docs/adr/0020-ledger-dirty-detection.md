<!-- translated-from: docs/zh-CN/adr/0020-ledger-dirty-detection.md sha256:9a98276f3716 -->

# ADR-0020: Three tiers of criteria for whether a ledger copy has been written

**English** · [简体中文](../zh-CN/adr/0020-ledger-dirty-detection.md)

- Status: Accepted
- Date: 2026-08-25
- Relations: Refines the ledger replication boundary of ADR-0017

## Context

The investigation started from a usability problem: the macOS machine is the read-only side (write endpoints always return 409, and it runs no scripts that write back to the ledger), yet `local_dirty()` judged it as "has local changes not yet written back", so `plan()` returned `conflict`, and every sync needed a person to pick a side.

**The original hypothesis was wrong.** Testing showed that the read-only side doesn't dirty the main database: after pulling generation 30 and restarting the service, then running 11 read endpoints plus one rejected write (409), the main database's `mtime` didn't change a single digit, `local_dirty` stayed `False`, and `plan` stayed `in-sync`. That one historical instance of becoming dirty had a different cause, and **didn't create any logical difference**: a set difference showed that, relative to the shared copy, the local copy only had 96 extra assets and 9 extra entities, all of which were ad entries Windows had deleted between generations 29 and 30; the local copy didn't have a single addition of its own.

But following this thread to measure the criterion itself turned up two real problems. Four situations were constructed separately on a temporary database:

| Situation | `(size, mtime_ns)` criterion | Actually written? |
| --- | --- | --- |
| Only mtime changed (content unchanged) | dirty=**True** | No → **false positive** |
| Frames stay in the WAL after a write | dirty=**False** | Yes → **false negative** |
| Checkpoint writes back | dirty=True | Yes → correct |
| Opened and closed read-only | dirty=False | No → correct |

The false positive is exactly the usability problem at hand: a content-neutral checkpoint, or a backup tool touching the timestamp, makes the read-only side be judged dirty, and sync degrades into a person picking a side.

**The false negative is much more serious: it is data loss.** A transaction that has been committed but is still in the WAL and not written back doesn't change the main database file at all; its size and mtime don't change a single digit. This state really exists when "a connection is still open" and when "the process has crashed". In that case, `plan()` judges that it can `pull`, and `copy_database()` explicitly `unlink`s the target's `-wal`, so those committed transactions disappear permanently, without any error.

## Decision

`local_dirty()` decides in three tiers, from cheapest to most expensive:

1. **WAL payload.** If the normalized size of `-wal` differs from the one recorded in the marker, the copy has been written. Normalized means that both "doesn't exist" and "smaller than one WAL header (32 bytes)" count as 0, because SQLite creates a 0-byte `-wal` when a read-only connection opens the database and may delete it again on close; without normalizing, just browsing would be judged as a write.
2. **Fast path.** If both the main database fingerprint and the WAL payload match the marker, the copy is clean, and no hashing is done. The vast majority of calls take this path.
3. **Content digest.** When the main database size is unchanged and only mtime changed, SHA-256 separates "touched" from "written". The digest is only computed when the first two tiers can't decide.

`Marker` therefore gains two fields, `digest` and `wal_size`. Old markers have neither field, so those two tiers are skipped automatically and the behavior falls back to what it was before, with no migration and no reseeding needed.

Markers for the shared copy don't compute a digest (`write_marker(..., with_digest=False)`): only the local copy is checked by `local_dirty`, and computing a digest for the shared copy would mean reading the whole SMB copy again.

## Rejected alternatives

- **The change counter in the SQLite header (bytes 24–27).** Intuitively it's designed for exactly this, but in testing it **never changed** across all four situations in WAL mode (it stayed at 2), including real writes. WAL mode doesn't use this counter, so relying on it would be no check at all.
- **`PRAGMA data_version`.** It only reflects, within the same connection, that other connections have committed; its absolute value is meaningless across processes and can't be written into a marker.
- **Computing the digest every time.** 127 MiB × every `plan()` call, for a decision that the fast path can settle almost all the time.
- **Checkpointing before comparing at sync time.** That's a write operation, and the read-only `observe()` path must not have side effects.
- **Continuing to look only at `(size, mtime_ns)`.** False negatives silently lose data, which isn't an acceptable default.

## Consequences

The read-only side no longer degrades into a person picking a side just because a timestamp was touched; at the same time, when there really are transactions not yet written back, sync blocks instead of quietly deleting them. The cost is two more fields in the marker, two more branches in the criterion, and about 78 ms extra in the one situation of "same size, different mtime".

The criterion itself is still file-level and doesn't compare logical content: if two different writes happen to produce the same WAL size and the same main database digest, the copy is still judged clean. A true logical comparison would require computing checksums table by table, which is a cost of a different order of magnitude, and there's currently no evidence that it's needed.
