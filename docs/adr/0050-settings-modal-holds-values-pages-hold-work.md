<!-- translated-from: docs/zh-CN/adr/0050-settings-modal-holds-values-pages-hold-work.md sha256:18462e173892 -->

# ADR-0050: The settings modal holds one value per row; forms, long tasks, and dangerous actions go on full pages

**English** · [简体中文](../zh-CN/adr/0050-settings-modal-holds-values-pages-hold-work.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0047](0047-feed-subscriptions-enter-from-the-performer-page.md) (where subscription sources live, under "Consequences"; the other points are unchanged)
- Revised by: [ADR-0103](0103-jav-hub-and-settings-groups.md) (settings categories and the configuration entry point)

## Context

The settings modal and the management pages each grew the same kind of thing. The modal's "This computer" section hosted the entire configuration page, with its left column split into four entries,
"General / Media / Network / Updates & maintenance"; `/configuration` was a full-page version of the same island,
and the legacy layer wrote special cases for this section: double mounting and "tabs split again inside a tab". "Updates & maintenance" also had media repair: a run takes tens of minutes at minimum,
needs confirmation, and needs progress polling, but polling stopped as soon as the modal closed, and with it the progress disappeared. The subscription source list sat under "General",
away from the things it manages (follows, new releases). The video thumbnail sampling row polled its own progress in the modal,
while the activity page couldn't show this task's Chinese name or counts.

The division of labor the user set is: the settings modal manages preferences for the whole project, and the management pages handle viewing and managing data.

## Decision

**1. The settings modal only holds controls that are "one value per row, effective as soon as changed".** Switches, dropdowns, and number fields save immediately when changed,
with no **Save settings** button and no polling.

**2. The following three kinds always go on full pages, never in the modal:**

- multi-field forms with a **Save settings** button;
- long tasks that need progress polling;
- dangerous actions that need confirmation through `confirmModal`.

**3. Placement follows this criterion:**

- `/configuration` is the only configuration editing page and goes into the management menu; it's listed only on the computer running Peach,
  still judged by `configurable` from `/healthz`. The modal's "This computer" section keeps only a summary card: number of media libraries, port,
  update status, plus "Open configuration page". On other devices, that section is one sentence saying where to make changes.
- Media repair moves to the **Library tools** page, after **Scan & fetch**, as the same kind of task card.
- The subscription source list moves to the "Subscription sources" tab of the follow management page (`/follow-manage?tab=feeds`), still not accepting URLs per ADR-0047.
- The level dropdown for video thumbnail sampling stays under **Playback** in the modal, with the status row reduced to one sentence; progress is viewed on the activity page (**Tasks**),
  the task has its own Chinese name, and counts are reported in the fields **Tasks** reads.
- The number of search history entries is stored on the server in `/api/settings`, so every access point gets the same number. When the ledger doesn't have this value yet,
  the first device to open it syncs its locally changed number up once.
- "Stay signed in duration" gets no control. The **Stay signed in** checkbox on the sign-in page always sends 30 days; unchecked, it only lasts for the current browser session.

## Rejected alternatives

**Host one copy of the configuration page in the modal and one as a full page.** The same form would have two entry points, the legacy layer would need tab splitting,
mount deduplication, and an icon table for the copy in the modal, and every layout change would have to be verified in both shells.

**Keep media repair in the modal and keep polling in the background after the modal closes.** Progress would still only be visible with the modal open;
and the confirmation modal stacked on top of the settings modal would need its own handling of focus and closing order.

**Turn "Stay signed in duration" into a dropdown with only a 30-day option.** A control with only one option has nothing to choose.

## Consequences

- New settings first go through the second criterion: those that need **Save settings**, polling, or confirmation go on the full page they belong to.
- The settings modal's left column is no longer split by the configuration page's sections; "This computer" is just one entry.
- The `loginDays` key in the browser's local settings is deleted on load, and the sign-in page doesn't read it either.
- The management menu gains a **Configuration** item, not listed on phones or other computers.
