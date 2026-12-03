<!-- translated-from: docs/zh-CN/adr/0161-browser-add-registers-wants.md sha256:d5fecae9fffd -->

# ADR-0161: Browser add can register videos in "Wanted"

**English** · [简体中文](../zh-CN/adr/0161-browser-add-registers-wants.md)

- Status: Accepted
- Date: 2026-11-14
- Relations: Extends the entry points for registering "Wanted" items in [ADR-0090](0090-want-list.md); the table structure, reconciliation, and list page don't change

## Context

When browser add (the userscript) finds no downloadable magnet link, the code only stays under "Other tasks" in the userscript, and it's gone once marked as read. The video pages the user visits also often carry codes that haven't been released yet or have no resources for now. These are exactly what "Wanted" is meant to record, but the wanted list could only be filled inside Peach, by code, from the Feed, or from followed items.

## Decision

**1. Register automatically by setting when no resources are found.** After the browser add queue decides "no resources", if the ledger setting `javBrowserWantOnNoMatch` isn't `false` (on by default), the code is registered in Wanted. Codes already in the library or already registered are skipped as before, and a failed write is only logged and doesn't affect the queue. The setting travels with the ledger, and its entry point is the **Download → Add from browser** section.

**2. The userscript can register directly.** A new `POST /api/jav-browser/want` endpoint authenticates with the browser add token, takes the body `{"code": ...}`, and returns the code's status and `want: {phase, created}`. The single-item status endpoints `GET /api/jav-browser` and `GET /api/jav-browser/identify` include `want`: `null` when not registered, and when registered, the stage it's in on the list (Searching, Unreleased, On hold, Imported). Older Peach versions don't have this field, and the userscript uses that to decide whether to show **Add to Wanted**.

**3. Both entry points use the wanted list's register-by-code path** (`wants.add_code`), with `origin` recorded as `code`: what's registered is an outside-library code, the same shape as a code typed by hand. No new origin value is added, and the CHECK constraint and migrations for `want_item.origin` don't change. The userscript path goes through `web_wants.w_wants` at the route layer and fetches details right after registering. Automatic registration in the import queue only writes this one row; the cover and details are filled in along the way by the scheduled refresh of new releases, and the import module doesn't depend on the web layer.

## Rationale

- Wanted records intent. If the user clicked "Add" in the browser and nothing was found, or looked at a video that hasn't been released, the intent has already been expressed once and doesn't need to be typed into Peach again.
- Reusing the same write entry point means there's only one copy of the criteria for fetching details, covers, deduplication, and "refuse if already in the library".
- Automatic registration is the default behavior, so it gets a switch. A wrong registration can be removed on the list page; no batch rollback is needed.

## Consequences

- The wanted list currently doesn't search for resources again automatically (`wants.record_search` and `pending_targets` have no callers yet), so automatically registered items depend on on-demand resource lookups from the list page or manual handling by the user.
- Automatic registration and codes typed by hand can't be told apart by `origin`.
