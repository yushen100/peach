<!-- translated-from: docs/zh-CN/adr/0175-community-sharing-participation.md sha256:59ad8b8c0c4c -->

# ADR-0175: The community program uses a single participation entry

**English** · [简体中文](../zh-CN/adr/0175-community-sharing-participation.md)

- Status: Accepted
- Date: 2026-11-24
- Revises: [ADR-0112](0112-complete-library-sharing.md) (settings page interaction: the community program uses a single participation entry)
- Revises: [ADR-0173](0173-public-metadata-contributions.md) (settings page interaction: the community program uses a single participation entry)

The settings page uses one participation switch under "Contribute to Peach". Before it's turned on, a single preview shows the sharing scope, purpose, and actual local content for both collection and preference research and public metadata candidates. Clicking "Agree and participate" confirms both purposes at once, and turning the switch off stops both kinds of sharing. Technical diagnostics are set separately.

The two kinds of snapshots keep using their own authorization records, projections, and send receipts. The server first verifies both preview credentials and then saves whichever authorizations are missing. When the save step partly fails, it returns the actual participation status and the failed items, and lets the user try again. Older installations keep participating in whichever kind they had already authorized, and the page marks the partial participation status. Joining the complete program requires the user to preview and confirm again.

First-time setup and the installer can join collection research with the disclosed field scope. After setup is complete, the user can preview the local public metadata candidates and decide, based on the actual content, whether to join the complete program.
