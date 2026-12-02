<!-- translated-from: docs/zh-CN/dev/MEDIA_CACHE.md sha256:df34bd1a111c -->

# Media cache

**English** · [简体中文](../zh-CN/dev/MEDIA_CACHE.md)

This document is for contributors who change the code that reads and caches remote media. It covers how followed images, videos, JAV previews, avatars, and icons are cached on the local computer, when they are refreshed, and the security boundaries the cache must keep. The implementation lives in `src/peach/remote_media_cache.py`, `src/peach/preview_cache.py`, and `src/peach/preview_transport.py`. For where covers and avatars come from and how they are chosen, see [Covers](COVER_ARTWORK.md).

The remote media cache lives in `generated/remote-media/` under the data directory and is not tracked in Git. DMM sample images use `generated/sample-cache/`; installed covers, avatars, and favicons use their own directories. Storage statistics count `generated/remote-media/` as cache usage.

| Content | Storage and refresh |
| --- | --- |
| Followed images, video covers, and preview images | Stored permanently after the first actual read; successful content never expires on its own |
| Followed videos | Fully received responses are stored during playback; a complete file can serve any Range locally, and a partial response is reused only for its original Range |
| JAV preview HLS | Playlists and nested playlists are stored by source URL and refreshed on the next read after 5 minutes; the browser checks the local playlist on every read. Keys, initialization segments, and played segments are stored permanently |
| Remote avatars | Refreshed on the next read after 90 days; on failure the existing image is kept, and the image is not refetched again within 1 hour |
| Favicons, source icons, and external link badges | Refreshed on the next read after 365 days; on failure the existing image is kept |

## Rules

- Fetch on demand: media that hasn't been read is not downloaded in advance.
- Install only complete responses: if playback is interrupted or the response length is incomplete, that response is not installed, and the parts not yet received must still come from the source.
- Cache first: the cache lookup happens before the remote playback URL is resolved, so fully stored media doesn't depend on temporary signed URLs.
- The browser only receives item IDs and cache object IDs. The server handles public HTTPS validation, per-hop target checks, and isolation of source credentials.
- The source information in the cache is private local data and doesn't go into logs or public artifacts.
- After the user hides an image, the card uses the versioned URL of the corresponding image.

## Transport

- If a public preview hits a TLS connection error, streaming switches to the `curl_cffi` browser transport. HTTP rejection statuses don't trigger a switch; both transports share the same per-hop target checks.
- Leaving playback closes the upstream response and the connection pool for that session.
