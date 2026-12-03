<!-- translated-from: docs/zh-CN/adr/0016-remote-mp4-default-range-hls-opt-in.md sha256:319a27044e81 -->

# ADR-0016: Remote MP4 defaults to standard Range, and HLS becomes opt-in

**English** · [简体中文](../zh-CN/adr/0016-remote-mp4-default-range-hls-opt-in.md)

- Status: Accepted
- Date: 2026-08-18
- Revises: [ADR-0014](0014-standard-range-and-videojs.md) (withdraws HLS VOD as the default for native 115/PikPak MP4 with a known duration: remote MP4 returns to standard Range by default, and HLS becomes on-demand)
- Revised by: [ADR-0163](0163-browser-reports-decoding-capability.md) (items three and four, "no server-side codec probing, no transcoding for HEVC", are superseded; the on-demand HLS mode still applies)

## Context

- On 2026-08-18, asset 22716 (a re-encoded HEVC MP4 on 115) was tested and showed a black screen at `/item/22716`: all HLS segments returned 200, 111 MB entered the buffer, and the timeline advanced, but `videoWidth=0`, the decoded frame count was 0, and no error event fired. ffprobe confirmed that both the source and the segments were `hevc`; in the same browser, `MediaSource.isTypeSupported('video/mp2t; codecs="hvc1…"')` tested `false`: Chromium's MSE pipeline doesn't support HEVC inside MPEG-TS, and `-c copy` segmentation packed the HEVC into TS unchanged, so the data could enter the buffer but not a single frame could be decoded, which is why it was a silent black screen rather than an error. There are 248 115 videos whose file names contain `HEVC` (2 on PikPak), all affected by the same defect.
- Speed measurements: reading a 16 MB header from the mounted file took 0.02 seconds, 8 MB from the middle took 0.01 seconds, and generating a single cache-warm segment took 0.12 seconds; in the same browser, playing that HEVC file directly over Range produced frames normally (113 frames, 1920×1080, no errors). The user confirmed that the local players in CloudDrive and File Explorer load noticeably faster than Peach. The fixed overhead of the HLS path is that every time playback enters a new region, an FFmpeg process has to start to seek/remux, followed by VHS transmux and decoding; on the Range path, the browser reads the mounted file directly, which behaves the same as a local player.
- ADR-0014's motivation for introducing HLS was "large seeks only read near the target segment", but each segment still triggers CloudDrive's prefetch of fixed blocks of about 100 MiB, so HLS can't remove the source-layer cost and only limits the response bytes; in the default scenario, what it buys is a slower first frame and the HEVC black screen described above, which is no longer worth it.

## Decision

- Remote (115/PikPak) `.mp4`/`.m4v` files return a standard Range plan (`protocol=range`) by default, and the browser plays the mounted file directly through `/stream`, the same path as a local player; 6-second HLS is no longer the default.
- HLS is kept as an on-demand mode: an HLS plan is returned only for `/api/stream-plan?mode=hls` when the source duration is known, so it can be enabled explicitly for traffic-first scenarios (PikPak billing, tight proxy budgets). The playlist, TS segments, keyframe alignment, `-copyts`, and the segment cache endpoints and implementation are all kept and not rewritten.
- No server-side codec probing is introduced: `stream-plan` doesn't run ffprobe file by file (each run reads about 25 MB from the source, and even if the server knows the encoding, it can't infer the client's decoding ability). Range + MP4 is standard browser behavior, so containers that can be decoded simply play; a browser that doesn't support HEVC gets a clear media error instead of a silent black screen.
- No codec-level transcoding fallback is introduced for HEVC. If a client really can't decode HEVC later, codec-level (H.264) transcoding will be decided separately; this ADR doesn't do it.

## Abandoned options

- Keeping HLS as the default: there's no path to fixing the HEVC black screen, and every time playback enters a new block there's FFmpeg startup and remux overhead.
- Choosing the route with server-side ffprobe: puts the "can it play" decision at the wrong layer; the browser's capability is the verdict, and probing is both slow and unreliable.
- Transcoding HLS segments to H.264: every segment has to be fully decoded and re-encoded, the CPU cost conflicts with segment granularity, and it isn't needed for now.

## Consequences

- The first-frame path shortens to a single standard Range request; CloudDrive's block prefetching is still at the source layer, and this ADR doesn't claim to remove it.
- The default return value of `stream-plan` changes; the frontend already has a fallback path of "go straight to `/stream` for non-HLS plans", so it needs no changes.
- The HLS-related endpoints, cache, and tests are all kept and continue to work under the explicit `mode=hls`; the default plan, the on-demand plan, and the playlist all have tests at three levels. After a production restart, frame output must be verified with a real HEVC asset; static tests can't replace that.

## Implementation and verification (2026-08-18)

`MediaEngine.stream_plan` gets a new `mode` parameter. The default `auto` returns Range, and only `mode="hls"` uses segments; `/api/stream-plan` passes the parameter through, and `_hls_plan` explicitly gets its plan with `mode="hls"`, so the playlist and segment endpoints aren't affected by the default value.

After the production restart, the change was re-verified with asset 22716 (`hevc`, `hev1` tag, 1920×1080, 746.965 seconds):

- The default plan returns `protocol=range` and `src=/stream?id=22716`; `mode=hls` still returns an HLS plan with 76 segments; `/stream/hls/22716/index.m3u8` returns 200. All three levels of the contract hold.
- The detail page gets `/stream?id=22716`, with `readyState=4`, `videoWidth=1920`, and `videoHeight=1080`.
- Drawing the current frame onto a canvas measured an average brightness of 147.1, 99.3% non-black pixels, and a peak of 253.4, so it isn't a black screen.
- The same browser independently re-checked this ADR's premise: `MediaSource.isTypeSupported('video/mp2t; codecs="hvc1…"')` is `false`, while `video/mp4; codecs="hvc1…"` is `true`; playing the file directly over Range decoded 997 frames and dropped 8, with no error, and after seeking to 30 seconds it kept producing frames normally. Both the premise and the conclusion hold.
