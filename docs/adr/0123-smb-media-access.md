<!-- translated-from: docs/zh-CN/adr/0123-smb-media-access.md sha256:be7f2a64971a -->

# ADR-0123: SMB media read/write and tool input

**English** · [简体中文](../zh-CN/adr/0123-smb-media-access.md)

- Status: Accepted
- Date: 2026-10-25
- Notes: Compatibility with real NAS devices is still to be verified
- Relations: Supplements ADR-0021 and ADR-0115

## Decision

Use `smbprotocol==1.17.0` to read and write explicitly declared shares with the share account's permissions. Storage root directories record `transport = 'smb'` and a `mount` that contains no credentials; the library, root directory identity, and ledger prefix stay stable. Credentials are saved separately per root directory identity in the local CredentialStore.

The explicit `SmbResource` doesn't implement the operating system path protocol. Scans consume directory response metadata, and parsers consume seekable read-only handles; browsers use byte range responses under Peach authentication. FFmpeg and ffprobe use an HTTP Range entry that only listens on the loopback address and carries an in-process random access credential; this entry is independent of the public playback endpoint and the Web service lifecycle.

Each transport instance has its own connection, and the request deadline covers negotiation, authentication, and file operations. A timeout cancels and closes the owning socket. Share roots are fixed, and DFS and reparse points are refused; shared read-only handles on ancestor directories are held during child operations. Handle types are checked before writing, and renames don't overwrite the target or cross declared roots; organizing and permanent deletion keep the existing transaction and recovery entry points. The HTTP entry for tool input is read-only, and repairing originals doesn't download remote media automatically. Being offline or failing to read a directory can't produce an assertion that a file was deleted.

## Trade-offs

Separate connections increase the number of authentications; a connection pool would first need proof that cancelling one request doesn't affect other consumers. Plain pipes can't provide general random seeks, and fully staging large files adds waiting time and disk usage; FFmpeg's native SMB depends on per-platform binary builds, so tool input uses an HTTP bridge. fsspec's SMB wrapper can't replace request cancellation and tool input, so it wasn't introduced.

Isolated regression tests cover transport, configuration, scanning, and real media tools. Compatibility and throughput with real NAS devices still need verification in the target environment.
