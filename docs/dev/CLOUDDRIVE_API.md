<!-- translated-from: docs/zh-CN/dev/CLOUDDRIVE_API.md sha256:ab5eafa6259f -->

# CloudDrive official API integration

**English** · [简体中文](../zh-CN/dev/CLOUDDRIVE_API.md)

This document is for contributors who change the CloudDrive2 integration code in Peach: which protocol it follows, which methods it uses, and the constraints you must keep when you change it. For how users enter the address, token, and directories, see [CloudDrive setup and tuning](../guide/CLOUDDRIVE.md).

## Protocol basis

The protocol is based on the [official gRPC guide](https://www.clouddrive2.com/api/CloudDrive2_gRPC_API_Guide.html) and the [official proto](https://www.clouddrive2.com/api/clouddrive.proto). Peach copies only the subset it uses into [`src/peach/downloads_clouddrive.proto`](../../src/peach/downloads_clouddrive.proto): field numbers, types, and names follow the official file one by one, and the header comment of that file records the corresponding official version and the command that regenerates `downloads_clouddrive_pb2.py`.

## Integrated methods

| Purpose | Methods |
| --- | --- |
| Discover the local service | `GetSystemInfo` (needs no token; used to probe local ports 19798 and 29798) |
| Check token permissions | `GetApiTokenInfo` |
| Cloud download | `FindFileByPath`, `CreateFolder`, `AddOfflineFiles`, `ListOfflineFilesByPath`, `RemoveOfflineFiles`, `GetOfflineQuotaInfo` |
| Organize and rename on the cloud drive | `RenameFile` (rename within the same directory), `MoveFile` (move across directories), `GetSubFiles` (check directory members), `CreateFolder`; for the implementation and known issues, see the module docstring of `src/peach/organize_clouddrive.py` |
| Cloud drive account proxy settings | `GetAllCloudApis`, `GetCloudAPIConfig`, `SetCloudAPIConfig`, `GetMountPoints` |
| Read the local cache directory | `GetSystemSettings.fileBufferDiskCacheLocation` (requires `allow_get_system_settings`) |

- Account matching reuses the cloud path prefixes used to discover new files automatically and the CloudDrive mount points, and only shows accounts that correspond to libraries you've added.
- Reading the cache directory is read-only: Peach doesn't change CloudDrive settings or clean up its cache. Paths returned by the remote service aren't inferred as local paths; manual mapping is kept.
- Credentials are stored in the local credential store (`CredentialStore`) and don't go into the settings file.

## Constraints

- **Read-modify-write must send the whole message back.** The official protocol has fields that Peach doesn't declare. The generated protobuf messages keep unknown fields, so after changing a proxy configuration you must send the whole message back without dropping fields.
- **There are no conditional writes.** The official methods have no conditional write parameter. Comparing after reading only detects changes that already happened; it can't close the window for concurrent changes by other clients.
- **Check version and permissions per method.** Each time you integrate a method, check the CloudDrive2 version and token permissions. If an older version rejects an optional method, keep the existing mount flow and don't report an overall failure.
- **Global actions must never run as side effects.** Cache cleanup, global transfer cancellation, force-closing file readers, and changing mounts affect all of CloudDrive2, so they must never run as a side effect of an ordinary refresh or task cancellation.
- **Tests don't touch real accounts.** Reading and writing proxy settings is verified with an in-process gRPC service, covering serialization, authentication metadata, field preservation, passwords not being echoed back, revision conflicts, account ownership, and local HTTP routes. Real writes are triggered only when the user saves settings. The corresponding tests are `tests/test_clouddrive_proxy.py`, `tests/test_downloads_clouddrive.py`, and `tests/test_downloads_clouddrive_organize.py`.
