<!-- translated-from: docs/zh-CN/adr/0039-media-stays-put-until-organize-is-asked-for.md sha256:2b15a541adf7 -->

# ADR-0039: Media stays in place by default; organizing is an explicit, previewable, revertible operation

**English** · [简体中文](../zh-CN/adr/0039-media-stays-put-until-organize-is-asked-for.md)

- Status: Accepted
- Date: 2026-09-22

## Context

The README's "data boundary" has always promised that media stays in its original directories: Peach only reads the drive and only writes the ledger, and the directory structure the user
sees in File Explorer doesn't change because Peach is installed. The trust that promise earns is real: the user is willing to hand it directories collected over more than ten years
to scan.

But the user also wants organizing: file names carry the domain names of pirate sites, the directory levels were piled up haphazardly by various sources, and the same label
is scattered across three places. `scripts/clean_names.py` and `scripts/flatten_release_dirs.py` can already produce dry-run plans,
but the step that applies them only exists in the to-do list, and each handles only one shape (domain noise, redundant directory levels); there's nothing for "name things
the way I say".

The reference implementation amane attaches path templates to the library (`video_template` and so on). Placeholders take values from database source-of-truth fields,
optional `[...]` groups are omitted entirely when a placeholder is empty, and organizing is a separate task, serialized by a library-level lock, and triggered only manually. The other half of its
premise can't be borrowed: there, files are derived by-products of the database, so it can generate STRM files and symlinks, and can also delete. In Peach, files are
the carriers of truth, and the ledger is what's derived.

## Decision

**1. By default, not a single byte is touched.** Scanning, scraping, frame sampling, and reconciliation never change paths. Organizing happens only in the one run the user clicks;
there's no automatic trigger, no scheduler, and no "organizing along the way".

**2. Templates attach to the source root.** For each source (`local` / `115` / `pikpak`), the user configures a file name template and
a directory template, stored in `organizeTemplates` in `profile.settings_json`, so they travel with the ledger. The placeholders
`{code}` `{title}` `{studio}` `{year}` `{actors}` `{series}` `{cd}` `{mosaic}` `{definition}`
take values only from approved source-of-truth fields, and candidates never take part, because renaming files from unreviewed guesses amounts to writing the guesses into
the file system, and that layer has no `source` or `confidence` to speak of. When a placeholder inside a `[...]` group is empty, the whole group is omitted.

**3. Preview and execution are two steps, separated by a CSV.** Preview generates a per-file plan and writes it to `GENERATED_DIR`;
each row carries the asset id, current path, target path, action, and skip reason; execution only accepts the same set of templates the user confirmed.
The conclusions live in a file, not only in the interface, so replays and later investigation have something to go on.

**4. Moves stay within the same volume.** The target is always either "rename in the same directory" or "move into a template subdirectory under the same source root".
Cross-drive rows are refused outright, with no copy-and-delete: a cross-drive move reads everything once and writes it once, and an interruption leaves half a file, and 115's and PikPak's
"drives" are network mounts, so one move means pulling several GB down and uploading it again.

**5. If the target already exists, the row fails; nothing is overwritten and no sequence number is added.** A name collision means two records point to the same name, which is a signal for a person
to look at, not a chance for automatic disambiguation. For the same reason, the ` (3)` sequence numbers from `clean_names.py` are kept, to distinguish files that landed in the same second.

**6. Each execution batch first makes an SQLite backup, then writes an `(old_path,new_path)` batch log.** The interface provides
**Roll back last batch**: following the log in reverse, it renames the files back and syncs the ledger. Failed rows are reported separately and don't affect the other rows.

**7. Organizing runs are mutually exclusive.** They go through the existing `BackgroundJob` + `task_run`, with task key `organize`,
and leave a record in **Tasks**. When a manual trigger hits a run already in progress, it returns 409 instead of running two batches concurrently on the same directory tree.

**8. Path existence is judged only by the mount, with no directory traversal.** When a source is offline, the whole batch is skipped. Preview doesn't send a `stat`
for every row: on 115's and PikPak's mounts, each is a network round trip, and tens of thousands of rows means tens of thousands of round trips. Name collisions are judged on the spot by the execution step right before
`rename`; a row that fails the check fails, and the other rows proceed as usual.

As a result, the README's "data boundary" now reads "media stays in its original directories by default, and organizing is an operation the user explicitly starts, which can be previewed and rolled back".

## Rejected alternatives

- **Have scanning normalize names along the way.** That turns into "Peach changed my files on its own after I installed it", and the README's promise
  could no longer be written. Organizing has to be the user's action.
- **Treat files as derivatives of the database like amane does, allowing symlinks and deletion.** Peach's source of truth is the ledger, but
  what the ledger records is "this file on the drive"; if the file is gone, that ledger row points to nothing. Symlinks don't work on the 115 mount or
  on Windows.
- **Cross-drive moves.** See decision 4. When the user wants to change drives, they use File Explorer; that's something they need to keep an eye on.
- **Automatically append `(2)` on a name collision.** The point of organizing is to make names predictable; automatic disambiguation would distinguish two different videos by a sequence number,
  and a sequence number says nothing about how they differ.
- **Put the templates in the settings file (`config.toml`).** That file holds this computer's runtime coordinates, while templates are user habits; only by traveling with
  the ledger can they stay consistent across two computers.

## Consequences

- To-do item 9 advances from "dry-run only" to "can be previewed, executed, and rolled back in the interface"; `clean_names.py` and
  `flatten_release_dirs.py` still each handle their own specialized shape.
- There's a new kind of `organize` task record and a new batch log directory, `GENERATED_DIR/organize-batches/`.
- The read-only side (reader) doesn't allow execution or rollback: its ledger is a copy, and changing it would create a fork that can't be merged back.
- For the first time, the user can really let Peach move their files, so every link in this step has to be able to answer "what was moved, and how do I
  undo it".
