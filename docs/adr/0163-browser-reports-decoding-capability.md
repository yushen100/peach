<!-- translated-from: docs/zh-CN/adr/0163-browser-reports-decoding-capability.md sha256:fb180cd92d6b -->

# ADR-0163: The browser reports its decoding capability, and the server direct-plays, remuxes, or transcodes accordingly

**English** · [简体中文](../zh-CN/adr/0163-browser-reports-decoding-capability.md)

- Status: Accepted
- Date: 2026-11-15
- Revises: [ADR-0016](0016-remote-mp4-default-range-hls-opt-in.md) (points 3 and 4, "no server-side codec probing, no transcoding for HEVC", are superseded; the on-demand HLS mode still applies)

## Context

ADR-0016 said that the server doesn't probe codecs, playability is left to the browser, and browsers without HEVC support simply report an error. On 2026-09-05, so that browsers without HEVC support could play too, the server added an ffprobe codec check (`TranscodeService._browser_compatible`): in MP4, only H.264 8-bit with AAC/MP3 is played directly, and everything else is transcoded. This overturned two points of ADR-0016, and it wasn't recorded at the time.

The result was that HEVC was transcoded for every browser, including Safari, which can decode it in hardware anyway, and Chrome and Edge with hardware decoding. On low-power NAS devices, libx264 can't keep up with real time, and the player got stuck on the first segment (#616). The server knows what codec a video uses, but not whether the browser on the other end can decode it. What ADR-0016 said, "the browser's capability is the verdict", still holds; what's missing is telling the server about that capability.

## Decision

**1. The browser reports its capability.** The player probes once in the page: the answers of `video.canPlayType` for the `hvc1` Main profile, the Main10 profile, and the `hev1` tag, confirmed with `decodingInfo` when `navigator.mediaCapabilities` is available. The result is sent to `/api/stream-plan` as `decode=hevc,hevc10,hev1`, and the `/stream` URL the plan returns carries the same parameter. Unrecognized items are dropped. No parameter (older frontends, external players, card hover previews) means nothing is reported, and behavior is exactly as before.

**2. The server routes by capability, changing only the decision, not the commands.** For HEVC in MP4:

| Situation | Result |
| --- | --- |
| `hevc` reported; 10-bit also needs `hevc10`; the `hev1` tag also needs `hev1`; audio track is AAC/MP3/none | Play the original file directly over Range |
| The video can be decoded, and only the audio track or the `hev1` tag is the problem | `/stream` remuxes the whole video: the video is copied, the tag changed to `hvc1`, and the audio transcoded to AAC; the output file name carries `-copy`, kept separate from the copy transcoded to H.264 |
| Dolby Vision (`dvh1`/`dvhe`), 4:2:2, 4:4:4, or not reported by the browser | Transcode as before |

The H.264 decision doesn't change. MKV and other non-native containers are outside the scope of this ADR and are still transcoded as before.

**3. Fall back automatically when the browser says it can decode but can't.** If playback reports `MEDIA_ERR_DECODE` or `MEDIA_ERR_SRC_NOT_SUPPORTED` after starting, or if playback time advances by more than 1 second within 4 seconds without a single frame decoded (`getVideoPlaybackQuality().totalVideoFrames`, or `webkitDecodedFrameCount` on Safari; or `videoWidth` still 0), the player records locally that "direct HEVC playback failed in this browser" for 30 days, requests a plan again without `hevc`, and continues from the same position. A single playback falls back only once.

**4. Keep a setting as a safety net.** "HEVC playback" under **Playback → Playback**: Auto (by browser capability, the default), always transcode, and always play directly. It only changes the capability the browser reports to the server: always transcode doesn't report `hevc`, always play directly reports all three items, and the server stores no separate setting. Rationale: probing and fallback handle the vast majority of cases, but there are two kinds they can't see. One is when the browser reports it can decode and does decode frames, but the picture is corrupted or the colors are off (driver problems). The other is when the user would rather wait for transcoding to save power or data. Conversely, when probing conservatively reports it can't decode and the user knows for sure it plays, "always play directly" saves a transcode. It's stored per browser, so the same person can choose differently on different devices.

## Rejected alternatives

- **A global server switch** (`PEACH_BROWSER_DECODE` in #616): the switch is on the server, and different browsers have different capabilities at the same time, so one side is always wrong. Once it's on, browsers without support can only report errors, with no fallback.
- **Rely only on `canPlayType`**: some versions of Edge, and Chrome with outdated drivers, report they can decode but fail to, so the fallback in point 3 is required.
- **Send HEVC through HLS copied segments too**: Chromium's MSE doesn't support HEVC in TS (see the context of ADR-0016), and Safari's HLS only accepts HEVC in fMP4. Changing the segment format for this is beyond this ADR.

## Consequences

- Browsers that can decode HEVC in hardware no longer use server CPU to play HEVC MP4 files, and no longer write whole-video transcode caches. H.264 caches transcoded earlier for these videos no longer get hits; they're cleaned up by the storage budget in least-recently-used order, with no migration needed.
- When the same video is played alternately in different browsers, the `-copy` output and the H.264 output replace each other: the whole-video cache still keeps only the newest copy per video.
- The fallback criterion depends on the player switching sources, so it's wired in once each for the detail player and the immersive player.
- Real-device verification (iPhone Safari, Mac Safari, Windows Chrome with and without HEVC hardware decoding, Android Chrome, CPU usage on a NAS) can't be replaced by headless Chromium, since headless HEVC support varies by platform.
