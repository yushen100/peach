---
kind: reference
---

<!-- translated-from: docs/zh-CN/dev/VIDEO_PREVIEWS.md sha256:a83c7902ee6f -->

# Existing timeline previews

**English** · [简体中文](../zh-CN/dev/VIDEO_PREVIEWS.md)

This document is for contributors who change the seek-bar preview in the player, or who want to know which existing preview files Peach recognizes: the supported formats, how files are paired with videos, and how Jellyfin's timing information is handled. For API fields, see the [API reference](API.md); for format evidence and dependency choices, see [Preview format evidence](../reference-snapshots/video-preview-formats.md).

## Read order

The player's seek bar first reads an existing preview that is paired exactly with the video, then Peach's own timeline cache, and finally falls back to the contact sheet (see the [Glossary](GLOSSARY.md)).

- Reading an existing preview only accesses the index and images; it doesn't start FFmpeg. When timeline generation finds a usable existing preview, it counts the video as skipped and doesn't extract frames again.
- The seek bars in the detail view, the mini player, and immersive mode share the same preview (`frontend/src/player/seek-preview.ts`): it appears on mouse hover, and on touch screens it appears while you press and drag, then hides when you lift your finger.
- The contact sheet fallback only crops cells from an existing snapshot; if no snapshot is available either, only the time is shown.
- Peach's own cache prefetches one page, at most 12 images, the first time the pointer touches the seek bar; external sources are read on demand.
- If an existing preview doesn't cover the target time or its image couldn't be fetched, Peach reads its own cache first, then falls back to the contact sheet.

## Formats and pairing

Using `movie.mp4` as an example: pairing keeps the full file stem, including edition and part suffixes, and never merges different videos by code (release ID).

| Format | Entry next to the video | What is read |
| --- | --- | --- |
| WebVTT image index | `movie.vtt`, `movie.mp4.vtt`, `movie.thumbnails.vtt`, `movie-thumbs.vtt`, `movie.storyboard.vtt` | Cue time ranges with separate images, or JPEG, PNG, and WebP sprite sheets with `#xywh=x,y,w,h`; uneven intervals and time gaps are supported |
| HLS image playlist | `.m3u8` files with the same stem | VOD `EXT-X-IMAGES-ONLY`, `EXT-X-TILES`, and separate image segments; a multivariant playlist points to the image playlist through `EXT-X-IMAGE-STREAM-INF` |
| DASH image track | `.mpd` files with the same stem | Image AdaptationSets in static MPDs, `thumbnail_tile`, `SegmentTemplate`, `SegmentTimeline`, timescale, start number, presentation time offset, and multiple Periods; templates support `$Number$`, `$Time$`, `$RepresentationID$`, `$Bandwidth$`, and zero padding |
| BIF v0 | `movie.bif`, `movie-320-10.bif`, `movie-sd.bif`, `movie-hd.bif`, `movie-fhd.bif` | The real timestamps, timestamp multiplier, and JPEG offsets inside the file; BIF files from Emby, Roku, and exported from Plex share this reader |
| Jellyfin Trickplay | `movie.trickplay/320 - 10x10/0.jpg`, `1.jpg`… | The grid is read from the directory, and numbers must be consecutive from 0; the last sheet keeps the full grid, and the selection range is limited by the number of valid frames |

If a video has several usable formats, the first one in table order is used; missing or damaged ones are skipped.

Cases that aren't read:

- Images and child playlists referenced by an index must be in the video's directory or one of its subdirectories; absolute paths, remote URLs, and references that leave the directory are not read.
- Encrypted or byte-range-addressed HLS and live playlists are not read.
- DASH SegmentList, SegmentBase, and dynamic manifests are not read.
- Plex's internal `index-sd.bif` must be exported first and paired by the video's stem. Peach doesn't scan Plex's internal metadata directories automatically, and doesn't guess which video a BIF belongs to just because the directory contains only one video.
- Kodi's `.tbn` is a single image without a time index, so it isn't used as a timeline preview.

## Jellyfin timing information

`320 - 10x10` only expresses the frame width and the grid; it can't record the sampling interval or the number of valid frames on the last sheet. Only TrickplayInfo in Jellyfin's database and API has fields such as `Interval` and `ThumbnailCount`.

- You can save TrickplayInfo exported from Jellyfin as `trickplay.json` in the resolution directory so that Peach reads it exactly. This is an export file that Peach accepts, not something Jellyfin generates natively. The fields are `Width`, `TileWidth`, `TileHeight`, `Interval` (milliseconds), and `ThumbnailCount`, and they must match the directory dimensions and the number of sprite sheets.
- If only JPGs are present, Peach offers an estimated preview when the duration, the number of sprite sheets, and the default 10-second interval agree, and marks it as estimated. A custom interval can't be reliably recovered from the directory name; if the counts don't match, the default isn't applied.
- A black frame might be real content, so the proportion of black isn't used to guess the number of valid frames.

## Cache

Indexes and cropped results use a bounded, short-lived in-app cache and are not written to the ledger. Peach doesn't expand an entire BIF or copy sprite sheets on disk; the original indexes and images stay read-only. Cropped images support HEAD, ETag, and private cache revalidation.
