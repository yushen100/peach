---
kind: howto
---

<!-- translated-from: docs/zh-CN/dev/DEMO_DATASET.md sha256:ba8ec2b93d46 -->

# Demo dataset

**English** · [简体中文](../zh-CN/dev/DEMO_DATASET.md)

This document is for contributors and maintainers who need a library without any real collection content for local testing, performance benchmarks, or screenshots: how to generate one with `scripts/demo_dataset.py`, what it generates, how to make Peach read it, and how the portrait list is maintained. For where the screenshots used in the public README and website come from and what they may show, see [README maintenance](../maintain/README_MAINTENANCE.md#boundaries-for-public-material).

The generator writes only to the target folder and doesn't touch any database. Videos, labels, series, and tags are all fictional and don't overlap with the adult vocabulary in `catalog_rules`: real stage names are paired with fictional videos, so the demo material never asserts something it has no standing to assert, such as "this person appeared in that video".

## Generate

```powershell
& .\.venv\Scripts\python.exe -X utf8 scripts\demo_dataset.py --output <folder> --count 24
```

On macOS and Linux, use `.venv/bin/python scripts/demo_dataset.py` with the same arguments.

| Argument | Default | Meaning |
| --- | --- | --- |
| `--output` | Required | Generate into this folder; it's created if it doesn't exist |
| `--count` | `24` | Number of videos, at least 1 |
| `--seed` | `7` | Random seed; the same seed generates the same content |
| `--art` | `portrait` | Cover source; see the table below |
| `--video` | `ffmpeg` | `ffmpeg` encodes real short clips; `stub` writes only placeholder bytes, for scale tests, and doesn't need FFmpeg |
| `--duration` | `8` | Length of each clip in seconds (`ffmpeg` mode) |
| `--ffmpeg` | Found automatically | Explicitly set the ffmpeg executable |

| `--art` | Covers and people | Network | Purpose |
| --- | --- | --- | --- |
| `portrait` | Portraits come from the [portrait list](#portrait-list), which was checked by hand image by image from the Gfriends gallery; covers and galleries are laid out from the portraits, and performers use the canonical stage names in the list | Fetches images on the first run, then uses the cache | Makes the interface look like a real collection |
| `synthetic` | Geometric posters drawn with Pillow; performers also have fictional names | No network | Scale benchmarks and tests |

In both modes, the clips are gradients, test patterns, and fractals generated with FFmpeg lavfi. They exist only to give scanning, probing, and the player something to read, and aren't meant to be used as demo videos.

## What it generates

Three shapes, matching three product paths:

| Shape | Layout | Path it takes |
| --- | --- | --- |
| Code-based | `<code>/<code>.mp4` with an NFO of the same name and `-poster.jpg`, some with a `P/` gallery | Local metadata import; the NFO provides complete metadata, so processing sends no requests to external sources |
| Creator-based | `<creator>/<title>.mp4` with a PNG of the same name and an NFO without a code | The poster lands in `posters/<id>_4.jpg` |
| Bare file | Only the video, with no code (release ID) and no NFO | Registered only, without reporting problems; demonstrates "Unrecognized code" and the contact sheet fallback |

The output folder also has a manifest, `demo-manifest.json` (seed, count, mode, and every entry). Portraits fetched in `portrait` mode are cached in `.portrait-cache/`, so reruns don't go online again.

## Make Peach read it

When the generator finishes, it prints the following steps together with the settings lines for the current platform:

1. Create a Peach data directory for the demo: `peach init --data-root <folder> --no-input`.
2. In that data directory's settings file, declare the generated folder as `local` in `[media.locations]`; on systems other than Windows, also write the actual folder in `[media.mounts]`. For how to write them, see [Path mapping](../deploy/CONFIGURATION.md#path-mapping).
3. Run `peach scan local`, then `peach process`. On the review page, select all the [candidates](GLOSSARY.md) produced by local NFOs and approve them, or write them field by field with `scripts/apply_metadata_tags.py <candidate CSV> --db <database> --source local_nfo --field <field> --apply --backup <backup>`.
4. If you want contact sheets on the cards, also run `scripts/probe.py` and `scripts/sheets.py`; then run `peach serve`.

[Entities](GLOSSARY.md) in a new library come only from review writes. Scanning doesn't derive creators or attach images to entities, so the demo library's creator pages and entity galleries are empty. This is how the product currently works, not something missing from the dataset.

## Portrait list

The list is `scripts/demo-portraits.json`: each person has a gallery key, file name, dimensions, and the expected SHA-256. Image bytes aren't committed to the repository ([ADR-0026](../adr/0026-legal-entity-marks-ship-with-repo.md)); the generator fetches them once at run time. A mismatch between the bytes and the hash in the list is a hard error, with no degraded fallback. When the list is empty, the generator refuses to run and suggests `--art synthetic` instead.

**The list may only be updated after checking each image by hand; never take images automatically in gallery order.** The gallery sorts by folder prefix as source priority, so the first entry answers "which image to try first", not "which image can go into public documentation". The large images near the top are mostly studio promotional material, including lingerie, swimwear, and even nudity, and tiers that look like photo agencies also mix in semi-nude images. Public images must not show nudity.

When you replace an image or add a person:

1. Fetch the candidates, combine them into a contact sheet to review all at once, and remove those that cross the line.
2. Write the **file name** matching the name (not the key name in the index, which may be an alias or abbreviation) and the byte hash into the list.
3. Deduplicate by content hash: a person often has several keys in the gallery pointing to the same file.

## Tests that guard it

`tests/test_demo_dataset.py` checks that: the video vocabulary doesn't overlap with the adult vocabulary; the same seed gives deterministic results, and the three shapes have the correct layout; NFOs and posters follow the companion-file rules for local metadata; scanning and processing finish without sending external requests; the final message prints the settings lines and the list path and follows the local language; portrait list entries are complete, not duplicated, and large enough; mismatched bytes and hashes are refused; the name on each video's card is the person on the cover; and covers are written at the required dimensions.
