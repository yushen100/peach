<!-- translated-from: docs/zh-CN/guide/ROSTER.md sha256:acf9a6731417 -->

# Rosters: create profiles, assign videos, and edit profiles

**English** · [简体中文](../zh-CN/guide/ROSTER.md)

This document is for people who want to maintain their own performers, studios, series, agencies, and tags. It covers how to create profiles from a roster, how to assign library videos to a profile in bulk by search or by folder, how to change names, aliases, descriptions, and profile images in the profile window, and how to switch a roster to a sortable table. For merging, hiding, and blocking content by tag, see [Manage tags](TAG_MANAGEMENT.md). To have new files in a folder assigned automatically, use [Set a directory's purpose](DIRECTORY_BROWSING.md#set-a-directorys-purpose). To move or rename media files, see [File organizing](../deploy/OPERATIONS.md#file-organizing).

## Where rosters are

A roster is an index page that lists profiles of one kind: the **Performers** page, the **Studios** page with its **Series** and **Agencies** tabs, and the **Local** tab of the **Tags** page. The create buttons and the **Manage** entry described here appear only on these local rosters; the **Sellers** and **Online** rosters don't have them.

## Create a profile

1. In the roster header, click **New performer**, **New studio**, **New series**, **New agency**, or **New tag**.
2. Enter a **Name**. If needed, fill in **Aliases** (separate aliases with commas or line breaks) and a **Description**.
3. For a performer, you can click **Choose avatar**; for a studio, series, or agency, click **Choose image**. Tags have no image. If you picked the wrong file, click **Remove image**.
4. Click **Create**. The new profile's page opens.

- If the name matches the name or an alias of an existing profile of the same kind, Peach doesn't create a new profile. It opens that profile instead and shows "Opened the existing profile". The aliases and description you entered aren't saved.
- A tag name is first converted to its standard spelling in the Peach tag vocabulary, then matched against existing tags as above.
- If the image upload fails, the profile has already been created. You can click **Retry upload**, or click **Open profile** first and change the image later in the [profile window](#edit-a-profile).
- Names can be up to 200 characters, and tag names up to 80. You can add up to 20 aliases, each up to 200 characters. Descriptions can be up to 2,000 characters.
- Profiles you create carry a **Custom** mark in rosters and on profile pages. Performers, studios, and series created on the spot in a video's **Edit details** because they couldn't be found carry the same mark.

## Assign videos to a profile

### Open "Add videos"

- **Profile page**: Performer, studio, series, and tag profile pages have **Add videos** next to the title. Videos are assigned to that profile.
- **Roster selection**: In the roster header, click **Manage** to enter multi-select. After selecting, click **Add videos** in the bar at the bottom. You can select several performers at once, and the videos are assigned to each of them. Studios and series allow only one at a time.
- **Tag management**: On the **Local** tab of the **Tags** page, enter management mode, select tags, and click **Add videos**. You can select several tags at once.

Agencies don't have **Add videos**.

### Choose videos and confirm

1. Choose how to add:
   - **Search videos**: Search by code, title, or file name, and select the videos to assign. Online content can't be selected; only videos in your library can be assigned.
   - **Choose directory**: Pick a folder in the directory tree. **Apply to subdirectories** controls whether videos in lower directories are included; it's on by default.
   You can use both methods together, and the scope is the combination of both. Expand "Video files selected: N" to review or clear selected videos.
2. Click **Review assignment**. The window shows the total number of video files, how many will be added, and how many are already assigned. For studios and series, videos already assigned to another studio or series are skipped, and the window shows how many.
3. Click **Confirm assignment**. To change the selection, click **Back to selection** first, then review again. If the library or assignments change after you review, confirming is refused and you're asked to review the assignment again.

### What assigning changes

- It changes only the assignments in the Peach database. It doesn't move or rename media files.
- Performers and tags are added: the video's existing performers and tags are kept. Each video has only one studio and one series: Peach writes only to videos that have no studio or series yet, or that already have this profile (including its aliases).
- Assignments you write work the same as manual changes in a video's **Edit details**, and later automatic fetching doesn't overwrite them.
- There's no batch undo. To remove an assignment from a video, open the video's details and change it in **Edit details**.
- **Add videos** is a one-time operation that applies only to the videos selected now. To have files that arrive in a folder later assigned automatically, use [Set a directory's purpose](DIRECTORY_BROWSING.md#set-a-directorys-purpose).

## Edit a profile

### Open the profile window

- **Edit profile** next to the title on the profile page. Performer, seller, studio, series, agency, and tag profile pages all have it.
- In **Manage** mode, each item in the roster has an edit button.
- In local tag management mode on the **Tags** page, the pencil icon on a tag.

### Names and aliases

- **Primary name**: For performers, studios, series, and agencies, choose from the existing names, including aliases. To use a new spelling, first add it under **Manually added aliases**; it then appears among the choices. When you choose a different name, the window notes that the new name becomes the display name and the current name is kept as an alias, and that credits, search, and tags on videos update to match. After saving, you can undo the rename from the notice.
- For tags, you can type a new **Primary name** directly. This works the same as [renaming a tag](TAG_MANAGEMENT.md#rename), and the old name is kept as an alias.
- Before changing the primary name, Peach backs up the database automatically.
- **Manually added aliases**: Aliases you added yourself. You can add, remove, and edit them; separate aliases with commas or line breaks. An alias can't be the name of another profile of the same kind.
- **Aliases from sources**: Aliases collected from metadata sources. They're shown collapsed and are read-only.

### Description, details, and links

- **Description**: Shown below the name on the profile page, up to 2,000 characters. Clearing it removes it from the page.
- **Profile details**: For performers and sellers, you can change the kana reading, romaji, birthday, height, measurements, debut information, and more. For studios and agencies, you can change the company name, founding date, location, operator, and more. Your changes replace what the profile page shows; the originally fetched details are kept. Write dates as `YYYY-MM-DD`, and write URLs as complete HTTP or HTTPS addresses.
- **Links**: Change the **Link name** and **URL**, add one with **Add link**, or remove one with **Remove link**. Removing a link that came from a source only hides it; removing a link you added deletes it. Tags don't have this section.

### Avatars and profile images

- For performers and sellers, click **Change avatar**. You can choose from the candidate avatars, enter a code and click **Crop from cover**, enter an image URL and click **Use this URL**, or click **Choose from this device**.
- For studios, series, and agencies, click **Change profile image**. You can only use **Choose from this device**.
- Tags have no image.
- A chosen image takes effect right away. The window shows "Image updated", and you don't need to click **Save**.

### Save

When you're done, click **Save**. If the profile was changed elsewhere after you opened the window, saving is refused and you're asked to refresh and edit again.

When you open the window from a profile page, the bottom also has **Merge duplicate profile…** and **Delete…**, and performers also have **Contribute a Chinese name**. These buttons are unavailable while you have unsaved changes. For the three deletion scopes, see [Other ways to delete](../deploy/OPERATIONS.md#other-ways-to-delete).

## Switch a roster to a table

The headers of the performer, seller, studio, series, and agency rosters have three layouts: large, compact, and **List**. Your choice is remembered. The **Tags** page switches between **Tag cloud**, **A–Z**, and **List**.

**List** is a table:

- The columns are **Name** and **Profile summary**; on the tags page they're **Name** and **Uses**. **Profile summary** shows the number of videos, identity categories, the **Custom** mark, and so on.
- Click the **Name**, **Profile summary**, or **Uses** column header to sort, and click again to switch between ascending and descending. Sorting applies to the whole roster, not just the part already shown.
- The column settings in the table toolbar let you choose **Columns**, adjust column widths and order, or **Reset**. The column layout is saved on this Peach instance.
- In **Manage** mode, the table gains a **Select** column and an **Actions** column: select rows by checkbox or by dragging a box, and use the edit button in the **Actions** column.
