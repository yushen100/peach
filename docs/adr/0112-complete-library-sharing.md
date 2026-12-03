<!-- translated-from: docs/zh-CN/adr/0112-complete-library-sharing.md sha256:4f357b1de66e -->

# ADR-0112: Complete collection and taste details with explicit consent

**English** · [简体中文](../zh-CN/adr/0112-complete-library-sharing.md)

- Status: Accepted
- Date: 2026-10-18
- Revised by: [ADR-0175](0175-community-sharing-participation.md) (settings page interaction: the community program uses a single participation entry)
- Related: ADR-0109, ADR-0110

## Decision

Population research keeps video IDs, tags, people, creators, labels, series, media type, duration, ratings, like status, and viewing summaries, as well as the names, strengths, and evidence source categories of seven kinds of preferences. All dimensions use the existing taste model and aren't randomized or reduced to category statistics. The field version is `3`, and consent must explicitly correspond to this contract.

Research is off by default and shares the "Data upload" section with technical diagnostics, with its own switch that's always visible. The settings page lists all fields, generates a local preview, and requires active confirmation of consent. After consent, the fields, preview, and consent box collapse, and the preview entry stays. The installer offers a separate details upload option that's unchecked by default; after it's actively selected, a page with the complete fields and receiving notes is shown, continuing means consent, and going back can cancel the selection. The helper process only saves the choice. A silent install keeps the existing choice.

Accounts, device or install identifiers, internal row numbers, file names, paths, titles, media, URLs, search terms, and per-item browsing and viewing timelines aren't sent. Complete details may still be linked across sends or matched with outside information, and Sentry sees the connecting IP; de-identification doesn't guarantee anonymity or unlinkability. This contract accepts that boundary; "anonymized" in the interface only means direct identifiers are removed, and it doesn't change the fields or linkability of the complete details. See [NIST IR 8053](https://csrc.nist.gov/Pubs/ir/8053/Final).

## Transport and cost

Snapshots use an in-memory gzip attachment in a separate Sentry project, with at most one attempt per UTC calendar week. gzip losslessly keeps all JSON fields; the raw JSON limit is 100 MiB and the compressed attachment limit is 18 MiB, and exceeding either limit refuses the whole snapshot without uploading a truncated piece. Sentry's documentation gives a request limit of 20 MB compressed and an attachment limit of 100 MB uncompressed per event, and the client leaves headroom for request overhead; the SDK rechecks the consent version, fields, and attachment size before sending in the background. For details, see [Diagnostics implementation](../dev/DIAGNOSTICS_INTERNALS.md#collection-and-taste-population-research).

Previews and background collection don't write the real ledger, the preference cache, or the browsing preference cache. A large preview shows the first 24,000 characters on the page and offers a download of the complete local JSON. The complete preview and the gzip attachment keep sensitive preferences, and downloaded files should be managed by whoever uses them. Turning it off stops later sends, and data already received can't be withdrawn through the local switch.
