<!-- translated-from: docs/zh-CN/adr/0014-standard-range-and-videojs.md sha256:43ca42c8c2cf -->

# ADR-0014: Standard Range, Video.js, and segmented playback boundaries

**English** · [简体中文](../zh-CN/adr/0014-standard-range-and-videojs.md)

- Status: Accepted
- Date: 2026-08-15
- Revised by: [ADR-0016](0016-remote-mp4-default-range-hls-opt-in.md) (withdraws HLS VOD as the default for native 115/PikPak MP4 with a known duration: remote MP4 returns to standard Range by default, and HLS becomes on-demand)
- Supersession note (added 2026-08-29): the part of the decision that reads "from 2026-08-17, native 115/PikPak MP4 with a known duration uses HLS VOD as chosen by `MediaEngine.stream_plan`" has been withdrawn by ADR-0016: remote MP4 returns to standard Range `/stream` by default, and HLS becomes an explicit on-demand mode, `/api/stream-plan?mode=hls`. The remaining standard Range semantics, the choice of Video.js, and the session cancellation boundary still apply.

## Context

To keep CloudDrive from reading all the way through open-ended ranges, Peach used to cut responses to remote `Range: bytes=0-` down to 32 MiB by hand. Although the total file length was still written into `Content-Range`, the response no longer faithfully satisfied the client's request. In Firefox, on item 29297, this kind of response showed up as a total duration that grew with the downloaded content; the file's own `moov/mvhd` is at the beginning, and both the ledger and the container give 28,639.916 seconds, so this was neither a broken file nor a trailing-metadata problem.

## Decision

- `/stream` uses Starlette's standard Range semantics for both local and remote files; the session is only responsible for cancelling active requests from the same detail playback and rejecting late requests, and doesn't rewrite the range the client requested.
- The detail player reuses a locally pinned Video.js 8.23.9 (Apache-2.0), without a CDN. The authoritative total duration in the control bar comes from the ledger; the value the browser reports is only used as a fallback when the ledger lacks one.
- The current direct MP4 statistics show playback position, buffered seconds, resolution, and dropped frames. Once formal HLS/DASH lands, Video.js's built-in VHS statistics for bandwidth, requests, and transferred bytes are reused.
- CloudDrive's prefetch of fixed blocks of about 100 MiB is a source-layer cost. The player skin can't remove it; later, Media Engine will provide real short segments or a direct-source adapter, and non-standard Range truncation must not again pose as segmentation.
- From 2026-08-17, native 115/PikPak MP4 with a known duration uses HLS VOD as chosen by `MediaEngine.stream_plan`: `/api/stream-plan` returns a 6-second playlist, and TS segments are generated on request by FFmpeg seek/remux and cleaned up after the response; when HLS generation fails, the frontend falls back to standard `/stream`. This implementation doesn't yet provide adaptive bitrate or multi-variant playlists.

## Abandoned options

- Keeping the 32 MiB manual truncation: the protocol behavior is inconsistent, and it has already produced a wrong total duration in Firefox.
- Only changing the player's appearance: can't solve source-layer prefetching and can't guarantee correct Range behavior.
- Building a complete player in-house: reimplements accessibility, the control bar, mobile adaptation, and HLS/DASH statistics, with too high a maintenance cost.
- Adopting Shaka/hls.js directly now: the main input at this stage is still direct MP4; Video.js covers both the current HTML5 playback and the later VHS, avoiding two control layers.

## Consequences

Direct MP4 regains standard client compatibility, and closing the detail view still lets the session actively terminate server-side requests; HLS segments are also brought under the same cancellation mechanism. HLS limits the read range of large seeks to the vicinity of the target segment, but each source read is still affected by CloudDrive's fixed-block prefetching, so this ADR can't claim to have removed the source-layer cost.
