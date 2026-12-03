<!-- translated-from: docs/zh-CN/guide/DIRECTORY_BROWSING.md sha256:6a06bc5b8572 -->

# Directory browsing

**English** · [简体中文](../zh-CN/guide/DIRECTORY_BROWSING.md)

This document is for people who want to browse their collection by folder, or have a folder automatically credited to a person, label, or creator. It covers how to turn on directory mode, how to set a directory's purpose, and how the rules affect new files and existing videos. To move or rename media files, use **Organize** in **Library tools**; that isn't covered here. At the end are the card and list views in the video area, and playing from Favorites.

## Turn on directory mode

The **Directory mode** switch in the video area of the home page and profile pages shows a directory tree and breadcrumbs. The tree is grouped by the top-level directories in the library configuration and shows the directories registered in the database, keeping the original directory names and hierarchy. On a profile page, the directory filter intersects with the current person, label, creator, or tag scope. When you turn the switch off, the page's other filters are kept.

The directory tree reads paths from the Peach database, so you can still browse registered content while a mount is offline. Files that haven't been scanned yet and empty directories aren't shown; import them first. A path only indicates where a file is stored.

## Find content

- Click a directory name to enter that scope, and click the arrow to expand its subdirectories. Use the breadcrumbs to go back up, and **All directories** to return to the library root list.
- **Include subdirectories** controls whether the video list includes videos from lower-level directories.
- On desktop, the directory tree is to the left of the content. When there isn't enough space, open it as a popover with the directory button next to the breadcrumbs.
- Subdirectory entries show the first 12 by default. If there are more, **Expand all** and **Collapse directories** appear. Entering another directory collapses them again.
- The directory location is written to the address bar, so refreshing and the browser's Back button restore it.
- Search, tags, Unwatched, Watch later, Flagged, sorting, card layout, and video details work the same as on the collection home page.

## Set a directory's purpose

After you select a directory, click **Set directory purpose** to the right of the breadcrumbs.

| Purpose | What is saved |
| --- | --- |
| Personal category | The directory scope and its category purpose |
| People | Credits linking videos to the person |
| Creator / account | Credits linking videos to the creator account |
| Seller | Credits linking videos to the account, plus the seller purpose you confirmed |
| Label | Credits linking videos to the label |

Purposes that create credits require a name. If the name is the official name or a unique alias of an existing person, label, or account, it maps directly to that entry. If it is ambiguous, you are asked for the official name. A new name creates a new profile when you confirm the directory purpose.

1. Choose **Apply to subdirectories** and **Apply to new files**.
2. Click **Preview changes** to see the current scope, how many items it can apply to, and conflicts with existing credits. If you change any option, preview again.
3. After you confirm the scope, click **Save directory purpose**.

Credits you confirmed item by item, different credits set on individual files, and credits you manually excluded are all kept; the rule applies only to the rest. If the rule has conflicts, a link to view them appears below the directory title. You can see the affected videos and the reasons for conflicts in the details and in the directory purpose dialog.

## New files and removing rules

**Apply to new files** only affects files registered later. During a scan, credits are decided by the nearest matching directory rule; a personal category rule in a subdirectory can stop inheritance from rules above it. If it isn't turned on, a scan registers only the path and file information.

**Remove rule** withdraws the credits created by this directory rule. Credits created by other sources, later item-by-item edits, and the media files are all kept. The profile pages for the person, creator, seller, or label remain the same profile.

Neither directory browsing nor setting credits moves or renames media files. Directory names are used only as identity clues; for the boundaries, see [ADR-0013](../adr/0013-folder-names-are-candidate-evidence.md).

## Cards and list

The **Cards / List** switch on the right side of the video area changes the display. The home page and profile pages share it, and your choice is saved in Peach and shared by all devices. The list shows the cover, name, credits, duration, size, and play count. On narrow screens, duration and size are shown under the name.

- The list shows 20 videos per page by default; you can choose 10, 20, 50, or 100. After you change pages or the page size, the page returns to the top of the table.
- The sort buttons at the top, such as release date, rating, and duration, share the current sort with the list's sort menu and column headers. Sorting applies to the whole filtered result.
- Select all selects only the current page. Selected videos stay selected across pages, and the batch actions at the bottom apply to all selected videos.
- When you return from details, the page number and sort within the same filter scope are kept.
- The count and the action buttons share one row. When the row isn't wide enough, it scrolls horizontally, and the count and buttons keep their full width.

## Play from Favorites

In **Favorites → Saved filters**, click **Play**. Peach takes the collection videos that match the current conditions and sort, and opens a play queue in the video details with at most the first 200 matching videos. The result is recalculated each time you open it from Favorites; a single playback session keeps the queue it had when it opened.
