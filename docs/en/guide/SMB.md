<!-- translated-from: docs/guide/SMB.md sha256:6dd9f55fbd62 -->

# SMB media sources

This document is for people who want Peach to read and write SMB shares on a NAS or another computer directly: how to add a share, and what Peach can and can't do with it. Mounting a share as a local drive letter or Docker directory isn't covered here; see [Docker deployment](../deploy/DOCKER.md#data-and-media).

Peach reads and writes network shares directly over SMB 2/3, with the permissions of the share account. The machine that runs Peach makes the connection. Browsers and external players use Peach's media URLs and never get the NAS account or password.

## Add a directory

1. In "Settings → Library", add a folder and choose "SMB share" as the source.
2. For the path, enter `smb://nas.example/Movies` or a subdirectory in the share. The address can't contain an account, password, or query parameters.
3. Fill in "SMB account" and "SMB password". The account can be a NAS username or `DOMAIN\username`.
4. Click "Test connection". After it succeeds, you can "Open a subdirectory" and test that subdirectory too. When "Require SMB encryption" is selected, servers that don't support encryption are rejected.
5. Save settings. For a directory you're using for the first time, you can choose to scan it and fill in metadata.

Account and password:

- The password isn't shown back. Leave it empty to keep the saved password; when you change the account, enter the matching password.
- Select "Clear saved sign-in details for this share" and save to delete the account saved on this computer.
- The account is stored in `secrets/follow/smb-<directory-id>.json` in the data directory. It isn't stored in the database and doesn't appear in the data the Settings page returns. This file isn't an encrypted vault, so restrict access to the data directory.

## What Peach can and can't do

Reads and writes use the share account's permissions:

- Scanning, NFO, companion images, subtitles, and videos are all read from the share; metadata, previews, and transcoding output are stored in the Peach data directory.
- Organizing and renaming support moves within the same library directory, creating directories, and undoing a whole batch. Peach refuses to overwrite a target that already exists.
- Permanent deletion first moves the file to a quarantine location in the same directory, and deletes it for real only after the database update succeeds. If the database update fails, the original file is restored.
- When the account has no write permission, these operations report a permission error, and reading works as usual.

Limitations:

- Moves across shares or across library directories aren't supported.
- Media tools such as FFmpeg read files randomly through a read-only URL that Peach provides locally. That URL only allows reads and can't be used to write back to the share.
- Repairing videos with a missing index needs a local mount path; Peach doesn't automatically download a whole remote video to a temporary directory.
- When a share is offline or has no read permission, library records are kept, and files aren't judged as deleted because of it.
- SMB sources find new files by scanning and aren't added to the local file watcher.
- DFS and reparse points aren't supported; Peach connects only to the share you explicitly enter.

When the network drops: each read uses its own connection, and when a request times out, that connection is closed. Start the operation again after the network recovers. When Peach scans a source, the whole traversal shares one connection. If the connection drops or times out, Peach retries once with a new connection; directories that still fail are recorded as problem items, and the scan continues.

Confirm authentication policies, throughput, long playback sessions, and recovery after network loss on a real NAS in your own environment.

## Configuration file

For deployments managed with a settings file, write `transport = 'smb'` and `mount = 'smb://nas.example/Movies'` in `[media.storage_roots.<directory-id>]`, and keep the existing Windows-format `root` and `library_id`. The account file's structure is `{"username":"reader","password":"<password>","encrypt":"true"}`. Restrict its access permissions and don't put it in a public repository.

When you change the share address for an existing library, keep the original directory ID and explicitly choose relocation so imported videos stay matched. For other settings file options, see [Configuration reference](../deploy/CONFIGURATION.md).
