---
kind: howto
---

<!-- translated-from: docs/zh-CN/guide/TAG_MANAGEMENT.md sha256:833dae9af16a -->

# Manage tags

**English** · [简体中文](../zh-CN/guide/TAG_MANAGEMENT.md)

This document is for people who use Peach. It covers how to organize local and online tags: renaming, merging, hiding, blocking content by tag, adding manual tags to content, and how scraped tags are classified. To create tags, assign videos to tags in bulk, or edit a tag's aliases and description, see [Rosters](ROSTER.md). For the tag-related APIs, see [API reference](../dev/API.md).

## Enter management mode

On the **Tags** page, choose **Local** or **Online**, then click the pencil icon next to the title to enter management mode. Click the same icon again to return to browsing.

- Both modes share the header search bar and the tag filter bar. In management mode, you can switch between **In use** and **Hidden** in the filter bar, and browse by category, **Tag cloud**, or **A–Z**. Search matches both names and aliases.
- Each page shows 100 tags by default; you can switch to 50, 100, or 200. Selections in management mode persist across pages. Changing the search, category, status, or view clears the selection and returns to the first page.
- You can click the star button on both local and online tags to add or remove them from favorites. The tag section of **Favorites** includes both kinds. Online tags show the vocabulary they belong to, and clicking one opens the matching tag filter on the Following page. Online favorites update automatically when tags are renamed or merged.

## Rename

Local tags: In management mode, click the pencil icon inside a tag to open **Edit profile**, enter the new name in **Primary name**, and click **Save**. The same window also lets you change aliases and the description; see [Rosters](ROSTER.md#edit-a-profile).

Online tags: In management mode, click the pencil icon inside a tag, enter a name, and click **Preview changes**. After you confirm the number of items and the name, click **Rename tag**.

Browsing mode keeps only the favorite button; the edit button appears only in management mode.

- The tag's identity stays the same, and the old name is kept as an alias. Tags on videos, source term classifications, favorite names, and per-item hide choices all move with it. Later scraping that encounters the old name assigns it to this tag.
- If the new name already belongs to another tag, merge them instead.

## Merge

In management mode, select at least two tags, click **Merge**, and choose which one to keep. The preview shows the number of items and the number of overlapping links. Confirm to run it.

- A tag appears only once on the same item. Source relationships and old names are saved with the kept tag, and the kept tag's hidden state becomes the result of the merge.
- Online tags can only be merged with tags of the same source type.
- A merge can't be undone directly. The database is backed up automatically before writing.

**Merge duplicate tags** appears only when duplicates exist. It handles only definite rules such as registered synonyms, display names, and full-width/half-width variants. You decide whether to merge tags with similar meanings.

## Hide and unhide

Select tags, click **Hide**, preview the changes, and confirm. Hiding applies to existing items and to future scraping, and source records are kept as usual. To undo it, switch to **Hidden**, select the tags, and click **Unhide**; the browsing and filter entries come back. Per-item hide choices are kept separately.

## Block content by online tag

On the **Manage tags** tab of **Subscriptions**, select tags and click **Block content**. You can also do this in online management mode on the **Tags** page. After you preview the changes and confirm, content with any of the selected tags, and its other versions, is hidden from the Following list, creators' online videos, and filter options. Later updates follow the same choice.

- To unblock, switch to **Blocked content** in management mode, select tags, and click **Unblock content**.
- Renamed tags and aliases keep the same identity. A merged tag keeps the block choice of any of its members.
- You can still view content and manage its tags by opening the content details directly.

**Hide tags** controls whether the tag itself is shown and can be used as a filter. **Block content** controls whether videos with the tag appear in browsing lists. The two choices are saved separately.

## Manual tags for online content

Local and online details share the same tag row:

- Click the plus sign of **Add tag** to search existing tags, or type a name to create one. Tag names are 1 to 80 characters and can't contain commas or control characters. Each item can have up to 100 manual tags.
- The pencil to the right of a tag renames it: preview the changes first; after you confirm, it applies to all content with this tag, and the old name is kept as an alias.
- The X to the right of a tag hides the tag on the current item.

Manual tags and per-item hide choices are saved in local user settings. They are kept when the source updates, and the source metadata keeps the original terms. When a video has multiple versions, cards and filter options show the manual tags of each version. Adding and removing in the details applies only to the current version, and you can undo it after it succeeds.

The Tags tab on the Following page has its own search box. Renaming, merging, and hiding of online tags are also saved in local user settings, and the Tags page, Following cards, details, and filters share this classification. Old names can still be used for filtering.

## How source tags are classified

**Preferences → JAV → Scraped tags** determines how scraped content tags are written:

- **Peach curated** (default): merges synonyms and normalizes spelling according to the Peach vocabulary.
- **Source original**: later scans and scraping keep the site's spelling. The online catalog, details for videos not in your collection, Discover, and New releases also show the source spelling.

Tags already imported stay with their videos; if needed, you can scrape specific videos again. Whichever you choose, non-content categories such as promotions and video quality are excluded by rule.

Classification rules when **Peach curated** is selected:

- Source tags are mapped to Chinese tags through the Peach vocabulary. JavDB's "類別" (genres) share the same vocabulary as Japanese and English source terms. Terms not in the vocabulary keep the source's original text.
- Both Simplified and Traditional Chinese spellings of Chinese source terms are recognized and assigned to the same tag.
- Each meaning keeps only one tag name: old spellings are assigned to the canonical name, and the old name is kept as an alias (for example, `OL` is assigned to `秘书OL`). `OL制服` and `JK制服` keep their full names; a uniform counts as appearance, while `秘书OL` counts as a role.
- Overly broad categories such as `乳系` and `足系` have no matching canonical tag and are discarded during scraping.
- When a source term isn't in the vocabulary, the metadata card in **Review** lists it under **Unmapped genres**. You can **Map** it to a Chinese tag on the spot, or mark it as **Not content**. Mapping only updates the vocabulary; that metadata still needs your approval before it is written.

## Maintenance script

`scripts/repair_duplicate_tags.py` uses the same rules as **Merge duplicate tags** on the page. By default, it only generates a CSV for review. To actually write changes, provide both `--apply` and `--backup`. For backup and restore, see [Operations and configuration](../deploy/OPERATIONS.md).
