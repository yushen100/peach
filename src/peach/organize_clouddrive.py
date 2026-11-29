"""PikPak 的同来源官方移动与有界核验。

改名与移动只走 CloudDrive 官方接口：同父改名用 `RenameFile`，保留名称的跨目录移动用
`MoveFile`。目录证据取自 `GetSubFiles(forceRefresh=True)` 的完整成员。核实挂载的模板批次通过
`CreateFolder` 建目录，WebDAV 通道使用 `MKCOL`。`RenameFile` 改文件时可能回 `success=true`，
目录列表却没变。
"""
from __future__ import annotations

from contextlib import closing, contextmanager, nullcontext
from contextvars import ContextVar
from dataclasses import dataclass, field
from hashlib import sha256
from pathlib import PurePosixPath, PureWindowsPath
import time
from urllib.parse import quote, unquote, urlsplit

import httpx
import grpc
from google.protobuf import descriptor_pb2, descriptor_pool, message_factory
from google.protobuf.empty_pb2 import Empty

from . import interface_text, organize
from .task_retry import TRANSIENT_STATUS, RetryableIOError, transient_delay
from .downloads_clouddrive import CloudDriveClient, SERVICE, discover
from .downloads import CLOUDDRIVE_CREDENTIAL, DownloadError, DownloadSettings
from .follow_secrets import CredentialStore
from .config import DATABASE_PATH, SECRETS_DIR, STATE_DIR
from . import downloads_clouddrive_pb2 as pb
from .peach_proxy import http_client
from .scripting import open_readonly
from .platform import translate_ledger_path
from .push_discovery import CloudPrefix, PushDiscoverySettings, map_cloud_path, normalise_prefix
from .os_errors import UserFileExistsError, UserFileNotFoundError
from .user_messages import UserFacingError, UserOSError, UserValueError

MAX_RESPONSE = 2 * 1024 * 1024
MAX_FILES = 10000
FILE_READBACK_SECONDS = 90
_FILE_READBACK_DEADLINE = ContextVar('file_readback_deadline', default=None)
TRANSIENT_DIRECTORY_CODES = {grpc.StatusCode.UNAVAILABLE, grpc.StatusCode.DEADLINE_EXCEEDED,
                             grpc.StatusCode.ABORTED, grpc.StatusCode.RESOURCE_EXHAUSTED}
DAV_ORIGIN = 'https://dav.mypikpak.com'
#: 提交结果：官方接口确认执行、确定性拒绝；`None` 表示没取得回答。
ACCEPTED, REJECTED = 200, 403
#: 官方接口对请求本身的拒绝。原样重提只会得到同样的回答，原件仍在原处。
REJECTED_CODES = frozenset({grpc.StatusCode.INVALID_ARGUMENT, grpc.StatusCode.PERMISSION_DENIED,
                            grpc.StatusCode.UNAUTHENTICATED, grpc.StatusCode.ALREADY_EXISTS,
                            grpc.StatusCode.FAILED_PRECONDITION})


class UnconfirmedMove(SystemExit):
    """原件与目标都在或都不在、成员不符或目录读不到：状态未知，保留意图并停止当前进程。

    仍是 `SystemExit`（停进程的语义不变），说明文字按 zh-CN 从资源渲染；换成带 code 的类型见延后清单。"""

    CODE = "errors.organizeClouddrive.moveUnconfirmed"

    def __init__(self, message: str | None = None) -> None:
        super().__init__(message or interface_text.text(f"server:{self.CODE}"))


class _FileVisibilityPending(UnconfirmedMove):
    """前后两端的独立目录读取尚未得到唯一位置，已看到的条目身份仍匹配。"""


def _directory_rpc_timeout():
    deadline = _FILE_READBACK_DEADLINE.get()
    if deadline is None:
        return 15
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise UnconfirmedMove()
    return min(15, remaining)


def _file_readback_delays(attempts):
    yield 0
    if attempts > 1:
        yield from (2,) * (attempts - 1)
        yield 5
        while True:
            yield 10


class MoveNotExecuted(UserFacingError, FileNotFoundError):
    """官方目录确认原件仍在、目标未出现：本条未执行，可记失败后继续下一条。"""


def _submission_status(error: grpc.RpcError):
    code = error.code() if callable(getattr(error, 'code', None)) else None
    if code == grpc.StatusCode.NOT_FOUND:
        return REJECTED
    return code if code in REJECTED_CODES else None


def _messages():
    """CloudDrive 官方 GetDownloadUrlPath/GetSubFiles 消息的所需字段。"""
    from . import downloads_clouddrive_pb2 as pb
    proto = descriptor_pb2.FileDescriptorProto(
        name='peach_organize_cloud.proto', package='peach_organize_cloud', syntax='proto3')
    proto.dependency.append(pb.DESCRIPTOR.name)
    request = proto.message_type.add(name='DownloadRequest')
    request.field.add(name='path', number=1, type=9, label=1)
    request.field.add(name='get_direct_url', number=4, type=8, label=1)
    reply = proto.message_type.add(name='DownloadReply')
    reply.field.add(name='directUrl', number=3, type=9, label=1)
    reply.field.add(name='userAgent', number=4, type=9, label=1)
    entry = reply.nested_type.add(name='HeadersEntry')
    entry.options.map_entry = True
    entry.field.add(name='key', number=1, type=9, label=1)
    entry.field.add(name='value', number=2, type=9, label=1)
    reply.field.add(name='additionalHeaders', number=5, type=11, label=3,
                    type_name='.peach_organize_cloud.DownloadReply.HeadersEntry')
    rename = proto.message_type.add(name='RenameRequest')
    rename.field.add(name='path', number=1, type=9, label=1)
    rename.field.add(name='newName', number=2, type=9, label=1)
    move = proto.message_type.add(name='MoveRequest')
    move.field.add(name='theFilePaths', number=1, type=9, label=3)
    move.field.add(name='destPath', number=2, type=9, label=1)
    policy = move.enum_type.add(name='ConflictPolicy')
    for name, number in (('Overwrite', 0), ('Rename', 1), ('Skip', 2)):
        policy.value.add(name=name, number=number)
    move.field.add(name='conflictPolicy', number=3, type=14, label=1,
                   type_name='.peach_organize_cloud.MoveRequest.ConflictPolicy')
    for name, number in (('moveAcrossClouds', 4), ('handleConflictRecursively', 5)):
        index = len(move.oneof_decl)
        move.oneof_decl.add(name='_' + name)
        move.field.add(name=name, number=number, type=8, label=1, proto3_optional=True, oneof_index=index)
    pool = descriptor_pool.DescriptorPool()
    pool.AddSerializedFile(pb.DESCRIPTOR.dependencies[0].serialized_pb)
    pool.AddSerializedFile(pb.DESCRIPTOR.serialized_pb)
    pool.Add(proto)
    return tuple(message_factory.GetMessageClass(pool.FindMessageTypeByName('peach_organize_cloud.' + name))
                 for name in ('DownloadRequest', 'DownloadReply', 'RenameRequest', 'MoveRequest'))


DownloadRequest, DownloadReply, RenameRequest, MoveRequest = _messages()
ListRequest, ListReply = pb.FileRequest, pb.SubFilesReply


@dataclass(frozen=True)
class _CloudMount:
    """CloudDrive 当前进程报告的活动挂载，按本机实际路径选择最深的挂载点。"""

    local: PureWindowsPath | PurePosixPath
    points: tuple

    def remote(self, parts):
        target = self.local.joinpath(*parts)
        candidates = []
        for point in self.points:
            raw = point.mountPoint
            if len(raw) == 2 and raw[0].isalpha() and raw[1] == ':':
                raw += '\\'
            local = type(target)(raw)
            if local.is_absolute() and target.is_relative_to(local):
                candidates.append((len(local.parts), point, target.relative_to(local).parts))
        if not candidates:
            return None
        depth = max(entry[0] for entry in candidates)
        matches = [entry for entry in candidates if entry[0] == depth]
        if len(matches) != 1:
            raise UserValueError('errors.organizeClouddrive.mountMismatch')
        _, point, tail = matches[0]
        source = PurePosixPath(point.sourceDir or '/')
        if point.localMount or not source.is_absolute() or '..' in source.parts or '\\' in str(source):
            raise UserValueError('errors.organizeClouddrive.mountMismatch')
        return str(source.joinpath(*tail))


@dataclass(frozen=True)
class PikPakPaths:
    """已声明媒体根、CloudDrive 前缀和账号内 WebDAV 目录的对应关系。"""

    root: str
    remote: str
    dav_root: str = ""
    mount: _CloudMount | None = None
    account: str = field(default="", repr=False)

    def __post_init__(self):
        root = PureWindowsPath(self.root)
        if not root.is_absolute() or root.drive.startswith('\\\\') or '..' in root.parts:
            raise UserValueError('errors.organizeClouddrive.pikpakRootInvalid')
        for path in (self.remote, self.dav_root):
            if path and (not path.startswith('/') or any(
                    part in ('.', '..') or '\\' in part or ':' in part
                    or any(ord(char) < 32 for char in part) for part in path.split('/'))):
                raise UserValueError('errors.organizeClouddrive.cloudDirectoryInvalid')
        if normalise_prefix(self.remote) == '/':
            raise UserValueError('errors.organizeClouddrive.cloudPrefixIsRoot')

    def relative(self, path: str) -> tuple[str, ...]:
        item = PureWindowsPath(path)
        if not item.is_absolute() or '..' in item.parts or any(
                ':' in part or any(ord(char) < 32 for char in part) for part in item.parts[1:]):
            raise UserValueError('errors.organizeClouddrive.pathOutsideSource')
        try:
            parts = item.relative_to(PureWindowsPath(self.root)).parts
        except ValueError:
            raise UserValueError('errors.organizeClouddrive.pathOutsideSource') from None
        if self.mount and self.mount.remote(parts) != str(PurePosixPath(self.remote, *parts)):
            raise UserValueError('errors.organizeClouddrive.mountMismatch')
        return parts

    def cloud_path(self, path: str) -> str:
        return normalise_prefix(self.remote) + ''.join('/' + part for part in self.relative(path))

    def dav_path(self, path: str) -> str:
        return self.dav_root.rstrip('/') + '/' + '/'.join(self.relative(path))


def _configured_paths(sample_path: str, roots, prefixes) -> PikPakPaths:
    """从当前 PikPak 媒体根选取样本所属的唯一云端映射。"""
    sample = PureWindowsPath(sample_path)
    candidates = [PureWindowsPath(root) for root in roots.get('pikpak', ())
                  if sample.is_relative_to(PureWindowsPath(root))]
    if not candidates:
        raise UserValueError('errors.organizeClouddrive.sampleOutsideRoot')
    root = max(candidates, key=lambda item: len(item.parts))
    matches = [entry for entry in prefixes if PureWindowsPath(entry.root) == root]
    if len(matches) != 1:
        raise UserValueError('errors.organizeClouddrive.prefixNotUnique')
    mapping = PikPakPaths(str(root), matches[0].prefix)
    mapping.relative(sample_path)
    return mapping


def _directory_listings(mapping, parents, read):
    """一次核验只读每层一次。缺失目录返回 None，已读空目录返回空列表。"""
    root = PureWindowsPath(mapping.root)
    results = dict.fromkeys(parents)
    needed, ancestors = set(results), set()
    for parent in results:
        parts = mapping.relative(str(parent))
        if len(parts) > 32:
            raise UserValueError('errors.organizeClouddrive.cloudPathTooDeep')
        ancestors.update(root.joinpath(*parts[:depth]) for depth in range(len(parts)))
    needed.update(ancestors)
    reachable = {root}
    for parent in sorted(needed, key=lambda path: (len(path.parts), path)):
        if parent not in reachable:
            continue
        rows = read(str(parent))
        if parent in results:
            results[parent] = rows
        if parent in ancestors:
            children = (PureWindowsPath(row['path']) for row in rows if row['directory'])
            reachable.update(child for child in children if child in needed)
    return results


def _listed_directory(mapping, path, read):
    parent = PureWindowsPath(path)
    rows = _directory_listings(mapping, (parent,), read)[parent]
    if rows is None:
        raise UserFileNotFoundError('errors.organizeClouddrive.cloudParentMissing')
    return rows


class PikPakDav:
    """已声明 PikPak 目录的一次移动：官方接口提交一次，官方完整目录确认结果。

    `listing(path)` 返回官方目录的完整成员；`rename`／`move_remote` 提交同父改名与保留名称的
    跨目录移动，返回成功、一般性拒绝、明确拒绝的 gRPC 状态码或未知结果。
    """

    def __init__(self, http: httpx.Client | None, mapping: PikPakPaths, expire, *, listing, rename, move_remote,
                 confirm_attempts=1, create_folder=None, account_id=None):
        self.mapping = mapping
        self.http, self.root, self.expire = http, PureWindowsPath(mapping.root), expire
        self.rename = rename
        self.listing = listing
        self.move_remote = move_remote
        self.create_folder = create_folder
        self.account_id = account_id
        if not 1 <= confirm_attempts <= 4:
            raise ValueError('confirm_attempts must be between 1 and 4')
        self.confirm_attempts = confirm_attempts

    def url(self, path: str) -> str:
        return DAV_ORIGIN + quote(self.mapping.dav_path(path), safe='/@')

    def request(self, method, path, **kwargs):
        try:
            with self.http.stream(method, self.url(path), **kwargs) as response:
                if response.status_code in TRANSIENT_STATUS:
                    error = httpx.HTTPStatusError('WebDAV temporarily unavailable',
                        request=httpx.Request(method, self.url(path)), response=response)
                    raise RetryableIOError('errors.organizeClouddrive.webdavUnavailable',
                                           {'status': response.status_code}, after=transient_delay(error) or 0)
                chunks, size = [], 0
                for chunk in response.iter_bytes():
                    size += len(chunk)
                    if size > MAX_RESPONSE:
                        raise UserValueError('errors.organizeClouddrive.webdavResponseTooLarge')
                    chunks.append(chunk)
                return response.status_code, b''.join(chunks)
        except httpx.HTTPError as error:
            delay = transient_delay(error)
            if delay is not None:
                raise RetryableIOError('errors.organizeClouddrive.webdavNoResponse', after=delay) from None
            raise UserOSError('errors.organizeClouddrive.webdavNoResponse') from None

    def list(self, path):
        return _listed_directory(self.mapping, path, self.listing)

    def refresh(self, path):
        self.expire(path)
        return self.list(path)

    def tree(self, path):
        pending, files, visited = [path], [], set()
        while pending:
            parent = pending.pop()
            if parent in visited or len(visited) >= MAX_FILES:
                raise UserValueError('errors.organizeClouddrive.webdavTreeTooLarge')
            visited.add(parent)
            for entry in self.list(parent):
                if entry['directory']:
                    pending.append(entry['path'])
                else:
                    files.append(entry)
            if len(files) > MAX_FILES:
                raise UserValueError('errors.organizeClouddrive.webdavTooManyFiles')
        return files

    def ensure_parent(self, path):
        self.mapping.relative(path)
        if PureWindowsPath(path) == self.root:
            return
        parent = PureWindowsPath(path).parent
        if parent == self.root:
            return
        self.ensure_parent(str(parent))
        grandparent = str(parent.parent)
        listing = self.list(grandparent)
        matches = [r for r in listing if PureWindowsPath(r['path']) == parent]
        if matches:
            if not matches[0]['directory']:
                raise UserValueError('errors.organizeClouddrive.targetParentNotDirectory')
            return
        if self.create_folder is not None:
            self.create_folder(str(parent))
            return
        status, _ = self.request('MKCOL', str(parent))
        if status != 201:
            raise UserOSError('errors.organizeClouddrive.webdavMkcolFailed', {'status': status})
        self.refresh(grandparent)

    def submit_move(self, source, target):
        if PureWindowsPath(source).parent == PureWindowsPath(target).parent:
            return self.rename(source, target)
        return self.move_remote(source, target)

    def _file_listings(self, route):
        return _directory_listings(self.mapping, (path.parent for path in route), self.listing)

    def _file_entries(self, route, listings):
        """按云端目录的实际拼写定位各步文件，大小写相同的另一个目标也算冲突。"""
        entries = []
        for path in route:
            matches = [row for row in listings[path.parent] or () if PureWindowsPath(row['path']) == path]
            if len(matches) > 1:
                raise UserValueError('errors.organizeClouddrive.cloudListingInvalid')
            row = next(iter(matches), None)
            if row and PureWindowsPath(row['path']).name != path.name:
                if not any(other == path and other.name == PureWindowsPath(row['path']).name for other in route):
                    raise UserFileExistsError('errors.organizeClouddrive.webdavTargetExists')
                row = None
            entries.append(row)
        return entries

    def _file_position(self, route, intent, listings, *, resuming=False):
        """同一时刻只有已准备步骤的起点或终点能持有相同体积的文件。"""
        entries = self._file_entries(route, listings)
        occupied = [(index, row) for index, row in enumerate(entries) if row is not None]
        step = intent['step']
        if any(index not in (step, step + 1) or row['directory'] or row['size'] != intent['size']
               for index, row in occupied):
            raise UnconfirmedMove()
        if len(occupied) != 1:
            raise _FileVisibilityPending()
        index = occupied[0][0]
        # 续跑时，文件仍在这一步的起点可以补建目标目录。提交与确认到位都要读到两端目录。
        origin = step + 1 if intent.get('restoring') else step
        if not (resuming and index == origin):
            if any(listings[path.parent] is None for path in route[step:step + 2]):
                raise _FileVisibilityPending()
        return index

    def _position_after_submission(self, route, intent, parents):
        for parent in parents:
            self.expire(str(parent))
        listings = self._file_listings(route)
        return self._file_position(route, intent, listings)

    def _confirmed_file_step(self, route, intent, *, restoring):
        """只读核对上次提交，确认预期端点的实际拼写及另一端已空。"""
        step = intent['step']
        expected = step if restoring else step + 1
        target = route[expected]
        for parent in {path.parent for path in route[step:step + 2]}:
            self.expire(str(parent))
        listings = self._file_listings(route)
        position = self._file_position(route, intent, listings)
        if position != expected or not any(row['path'] == str(target) for row in listings[target.parent]):
            raise UnconfirmedMove()
        return position

    def _submit_file_step(self, route, intent, position, destination, save):
        """提交一次，按有界的只读核验确认结果；部分移动的失败仍保留意图。"""
        source, target = route[position], route[destination]
        restoring = destination < position
        field = 'restore_submitted_step' if restoring else 'submitted_step'
        intent[field] = intent['step']
        save()
        try:
            listings = self._file_listings(route)
            if listings[target.parent] is None:
                self.ensure_parent(str(target))
                listings = self._file_listings(route)
            if self._file_position(route, intent, listings) != position:
                raise UnconfirmedMove()
        except (UnconfirmedMove, OSError, ValueError, DownloadError):
            # 目录核对失败发生在提交前，可以保留原来的确定位置。
            intent.pop(field)
            save()
            raise
        deadline = time.monotonic() + FILE_READBACK_SECONDS
        try:
            status = self.submit_move(str(source), str(target))
        except OSError:
            status = None
        try:
            with _FILE_READBACK_DEADLINE.set(deadline):
                self._confirm_file_submission(route, intent, position, destination, status, deadline)
        except MoveNotExecuted as error:
            intent.pop(field)
            save()
            if position != 0:
                raise UnconfirmedMove() from error
            raise

    def _confirm_file_submission(self, route, intent, position, destination, status, deadline):
        """提交一次后只读两端；只有目标唯一且身份匹配才结束这一步。"""
        parents = {route[position].parent, route[destination].parent}
        denied = isinstance(status, grpc.StatusCode)
        for delay in _file_readback_delays(self.confirm_attempts):
            if time.monotonic() + delay >= deadline:
                break
            if delay:
                time.sleep(delay)
            try:
                actual = self._position_after_submission(route, intent, parents)
            except (_FileVisibilityPending, RetryableIOError):
                if denied:
                    break
                continue
            if time.monotonic() >= deadline:
                break
            if actual == destination:
                if denied:
                    break
                return
            if denied:
                raise MoveNotExecuted('errors.organizeClouddrive.moveNotExecuted')
        raise UnconfirmedMove()

    def settle_file(self, source: str, target: str, intent: dict, save, *, verify_only=False) -> None:
        """核验可能已提交的步骤后继续；账本已在目标时只读确认整个操作。"""
        self._settle_file(source, target, intent, save, 'verify' if verify_only else 'apply')

    def restore_file(self, source: str, target: str, intent: dict, save) -> None:
        """根据同一份意图退回实际走过的步骤，原件到位才结束。"""
        self._settle_file(source, target, intent, save, 'restore')

    def _original_file_size(self, route, listings):
        """确认原件是文件，且中间路径和最终路径均未被占用。"""
        original, *destinations = self._file_entries(route, listings)
        if original is None or original['directory']:
            raise UserFileNotFoundError('errors.organizeClouddrive.webdavSourceNotFound')
        if any(destinations):
            raise UserFileExistsError('errors.organizeClouddrive.webdavTargetExists')
        return original['size']

    def _file_route(self, source, target, intent):
        old, new = PureWindowsPath(source), PureWindowsPath(target)
        try:
            self.mapping.relative(source)
            self.mapping.relative(target)
        except UserValueError:
            if intent:
                raise UnconfirmedMove() from None
            raise
        if self.root in (old, new) or str(old) == str(new):
            raise UserValueError('errors.organizeClouddrive.moveMismatch')
        route = [old]
        if old.parent != new.parent and old.name != new.name:
            route.append(old.with_name(new.name))
        route.append(new)
        return route

    def _starting_file_position(self, route, intent, mode, preparing):
        if preparing:
            return 0
        restoring = bool(intent.get('restoring'))
        field = 'restore_submitted_step' if restoring else 'submitted_step'
        if intent.get(field) == intent['step']:
            return self._confirmed_file_step(route, intent, restoring=restoring)
        return self._file_position(route, intent, self._file_listings(route), resuming=mode != 'verify')

    def _settle_file(self, source, target, intent, save, mode):
        route = self._file_route(source, target, intent)
        identity = {'source': str(route[0]), 'target': str(route[-1]), 'root': self.mapping.root, 'remote': self.mapping.remote,
                    'dav_root': self.mapping.dav_root}
        preparing = not intent and mode != 'verify'
        if preparing:
            listings = self._file_listings(route)
            size = self._original_file_size(route, listings)
            if mode == 'restore':
                return
            if listings[route[-1].parent] is None:
                self.ensure_parent(target)
            intent.update(identity, size=size, step=0, account_id=self.account_id)
        if (any(intent.get(key) != value for key, value in identity.items())
                or type(intent.get('step')) is not int or not 0 <= intent['step'] < len(route) - 1
                or type(intent.get('size')) is not int or intent['size'] < 0
                or (mode != 'restore' and intent.get('restoring'))):
            raise UnconfirmedMove()
        try:
            position = self._starting_file_position(route, intent, mode, preparing)
            self._check_file_account(intent, save, mode)
            goal = 0 if mode == 'restore' else len(route) - 1
            if mode == 'verify' and position != goal:
                raise UnconfirmedMove()
            while position != goal:
                destination = position - 1 if mode == 'restore' else position + 1
                step = min(position, destination)
                intent['step'] = step
                if mode == 'restore':
                    intent['restoring'] = True
                self._submit_file_step(route, intent, position, destination, save)
                position = destination
        except MoveNotExecuted:
            raise
        except (OSError, ValueError, DownloadError):
            raise UnconfirmedMove() from None

    def _check_file_account(self, intent, save, mode):
        previous = intent.get('account_id')
        if previous and previous != self.account_id:
            raise UnconfirmedMove()
        if self.account_id and not previous and mode != 'verify':
            intent['account_id'] = self.account_id
            save()

    def move(self, source, target):
        self.url(source)
        self.url(target)
        old, new = PureWindowsPath(source), PureWindowsPath(target)
        if old.parent != new.parent and old.name != new.name:
            raise UserValueError('errors.organizeClouddrive.crossParentRename')
        old_parent, new_parent = str(old.parent), str(new.parent)
        entries = self.list(old_parent)
        found = [r for r in entries if PureWindowsPath(r['path']) == PureWindowsPath(source)]
        if len(found) != 1:
            raise UserFileNotFoundError('errors.organizeClouddrive.webdavSourceNotFound')
        before = self.tree(source) if found[0]['directory'] else found
        self.ensure_parent(target)
        if any(PureWindowsPath(r['path']) == PureWindowsPath(target) for r in self.list(new_parent)):
            raise UserFileExistsError('errors.organizeClouddrive.webdavTargetExists')
        try:
            response_status = self.submit_move(source, target)
            if isinstance(response_status, grpc.StatusCode):
                response_status = REJECTED
        except OSError:
            response_status = None
        for attempt in range(self.confirm_attempts):
            final = attempt + 1 == self.confirm_attempts
            try:
                for parent in {old_parent, new_parent}:
                    self.refresh(parent)
                self.confirm_move(source, target, found[0], before, response_status, final=final)
                return
            except MoveNotExecuted:
                raise
            except (UnconfirmedMove, OSError, ValueError):
                if final:
                    raise UnconfirmedMove() from None
                time.sleep(2)

    def confirm_move(self, source, target, source_entry, before, response_status, *, final=True):
        """官方目录里原件仍在、目标未出现：被拒绝或确认预算用完时判为未执行，否则再等一轮。"""
        old_parent, new_parent = str(PureWindowsPath(source).parent), str(PureWindowsPath(target).parent)
        try:
            after_parent = self.list(new_parent)
            old_listing = self.list(old_parent)
            arrived = [r for r in after_parent if PureWindowsPath(r['path']) == PureWindowsPath(target)]
            still_present = any(PureWindowsPath(r['path']) == PureWindowsPath(source) for r in old_listing)
            if still_present and not arrived:
                if response_status == REJECTED or final:
                    raise MoveNotExecuted('errors.organizeClouddrive.moveNotExecuted')
                raise ValueError('move may still be in progress on the server')
            after = self.tree(target) if source_entry['directory'] else arrived
            expected = {(str(PureWindowsPath(target, *PureWindowsPath(r['path']).parts[len(PureWindowsPath(source).parts):])), r['size'])
                        for r in before}
            if still_present or len(arrived) != 1 or arrived[0]['directory'] != source_entry['directory'] or expected != {(r['path'], r['size']) for r in after}:
                raise ValueError('move state or member listing does not match')
            for parent in {old_parent, new_parent}:
                self.refresh(parent)
            if source_entry['directory']:
                self.refresh(target)
        except MoveNotExecuted:
            raise
        except Exception:
            raise UnconfirmedMove() from None


def _confirm_member_account(member, account):
    if account:
        api = member.CloudAPI
        if (api.name and api.name.casefold() != 'webdav') or (api.userName and api.userName != account):
            raise UserValueError('errors.organizeClouddrive.accountMismatch')


def _read_cloud_directory(cloud, path, mapping):
    """读取单个官方目录的全部成员，校验账号、父目录、重名和体积。"""
    parent = PureWindowsPath(path)
    request = ListRequest(path=mapping.cloud_path(path), forceRefresh=True)
    call = cloud.channel.unary_stream(SERVICE + 'GetSubFiles',
        request_serializer=ListRequest.SerializeToString, response_deserializer=ListReply.FromString)
    stream = call(request, timeout=_directory_rpc_timeout(), metadata=(('authorization', 'Bearer ' + cloud.token),))
    rows, seen = [], set()
    prefix = (CloudPrefix(mapping.remote, mapping.root),)
    try:
        for response in stream:
            for member in response.subFiles:
                name = PureWindowsPath(map_cloud_path(member.fullPathName, prefix))
                if name.parent != parent or str(name).casefold() in seen or member.size < 0:
                    raise UserValueError('errors.organizeClouddrive.cloudListingInvalid')
                _confirm_member_account(member, mapping.account)
                seen.add(str(name).casefold())
                rows.append(dict(path=str(name), size=member.size, directory=member.isDirectory))
            if len(rows) > MAX_FILES:
                raise UserValueError('errors.organizeClouddrive.cloudListingTooLarge')
    except grpc.RpcError as error:
        params = {'status': error.code().name}
        if error.code() in TRANSIENT_DIRECTORY_CODES:
            raise RetryableIOError('errors.organizeClouddrive.cloudListingUnavailable', params) from None
        raise UserOSError('errors.organizeClouddrive.cloudListingUnavailable', params) from None
    finally:
        stream.cancel()
    return rows


def _cloud_listing(cloud, path, mapping):
    return _listed_directory(mapping, path, lambda parent: _read_cloud_directory(cloud, parent, mapping))


def _fallback_samples(mapping):
    prefix = str(PureWindowsPath(mapping.root)).rstrip('\\') + '\\'
    with closing(open_readonly(DATABASE_PATH)) as db:
        return [row[0] for row in db.execute(
            "SELECT path FROM asset WHERE location='pikpak' AND disposal IS NULL AND medium='image' "
            "AND lower(substr(path,1,?))=lower(?) ORDER BY id LIMIT 2", (len(prefix), prefix))]


def _move_remote(cloud, source, target, mapping):
    """官方同来源移动保持原名，显式跳过冲突并关闭跨云及递归合并。"""
    from . import downloads_clouddrive_pb2 as pb
    old, new = PureWindowsPath(source), PureWindowsPath(target)
    old_remote, new_remote = mapping.cloud_path(source), mapping.cloud_path(target)
    if (old.name != new.name or old.parent == new.parent
            or PureWindowsPath(mapping.root) in (old, new)):
        raise UserValueError('errors.organizeClouddrive.moveMismatch')
    request = MoveRequest(theFilePaths=[old_remote],
                          destPath=str(PurePosixPath(new_remote).parent),
                          conflictPolicy=2, moveAcrossClouds=False, handleConflictRecursively=False)
    stub = cloud.channel.unary_unary(SERVICE + 'MoveFile', request_serializer=MoveRequest.SerializeToString,
                                    response_deserializer=pb.FileOperationResult.FromString)
    try:
        reply = stub(request, timeout=15, metadata=(('authorization', 'Bearer ' + cloud.token),))
        return ACCEPTED if reply.success else REJECTED
    except grpc.RpcError as error:
        return _submission_status(error)


def _rename_remote(cloud, source, target, mapping):
    """官方同父改名；`success=true` 只是提交结果，生效与否由调用方读官方目录确认。"""
    from . import downloads_clouddrive_pb2 as pb
    old, new = PureWindowsPath(source), PureWindowsPath(target)
    old_remote = mapping.cloud_path(source)
    mapping.relative(target)
    if old.parent != new.parent or PureWindowsPath(mapping.root) in (old, new):
        raise UserValueError('errors.organizeClouddrive.renameOutsideParent')
    stub = cloud.channel.unary_unary(SERVICE + 'RenameFile',
        request_serializer=RenameRequest.SerializeToString, response_deserializer=pb.FileOperationResult.FromString)
    try:
        reply = stub(RenameRequest(path=old_remote, newName=new.name), timeout=15,
                     metadata=(('authorization', 'Bearer ' + cloud.token),))
        return ACCEPTED if reply.success else REJECTED
    except grpc.RpcError as error:
        return _submission_status(error)


def _expire_directory(cloud, path, mapping):
    """使已声明目录的缓存过期，以便下一轮从云端重新取证。"""
    from . import downloads_clouddrive_pb2 as pb
    remote = mapping.cloud_path(path)
    stub = cloud.channel.unary_unary(SERVICE + 'ForceExpireDirCache',
            request_serializer=pb.FileRequest.SerializeToString, response_deserializer=Empty.FromString)
    try:
        stub(pb.FileRequest(path=remote),
             timeout=_directory_rpc_timeout(), metadata=(('authorization', 'Bearer ' + cloud.token),))
    except grpc.RpcError as error:
        if error.code() in TRANSIENT_DIRECTORY_CODES:
            raise RetryableIOError('errors.organizeClouddrive.refreshFailed', {'status': error.code().name}) from None
        if error.code() != grpc.StatusCode.NOT_FOUND:
            raise UserOSError('errors.organizeClouddrive.refreshFailed', {'status': error.code().name}) from None


def _refresh_listing(cloud, path, mapping):
    _expire_directory(cloud, path, mapping)
    return _cloud_listing(cloud, path, mapping)


def _download_headers(cloud, sample_path, mapping, alternate_samples=()):
    paths = list(dict.fromkeys((sample_path, *alternate_samples)))[:3]
    for path in paths:
        mapping.relative(path)
    tried_catalog = False
    stub = cloud.channel.unary_unary(SERVICE + 'GetDownloadUrlPath',
        request_serializer=DownloadRequest.SerializeToString, response_deserializer=DownloadReply.FromString)
    for index in range(3):
        if index >= len(paths):
            break
        path = paths[index]
        relative = mapping.dav_path(path)
        try:
            reply = stub(DownloadRequest(path=mapping.cloud_path(path), get_direct_url=True), timeout=15,
                         metadata=(('authorization', 'Bearer ' + cloud.token),))
        except grpc.RpcError as error:
            if error.code() != grpc.StatusCode.NOT_FOUND:
                raise UserValueError('errors.organizeClouddrive.directLinkAuthMissing') from None
            if index + 1 == len(paths) and len(paths) < 3 and not tried_catalog:
                paths.extend(p for p in _fallback_samples(mapping) if p not in paths)
                tried_catalog = True
            continue
        url = urlsplit(reply.directUrl)
        if url.hostname != 'dav.mypikpak.com' or url.scheme not in ('http', 'https') or url.username or url.query or unquote(url.path) != relative:
            raise UserValueError('errors.organizeClouddrive.directLinkMismatch')
        headers = dict(reply.additionalHeaders)
        if not any(k.casefold() == 'authorization' for k in headers):
            raise UserValueError('errors.organizeClouddrive.webdavAuthMissing')
        if reply.userAgent:
            headers['User-Agent'] = reply.userAgent
        return headers
    raise UserValueError('errors.organizeClouddrive.authSampleMissing')


def _webdav_directory_at(info, path):
    return (info is not None and info.isDirectory and info.fullPathName == path
            and info.CloudAPI.name.casefold() == 'webdav')


def _webdav_account_root(cloud, path, info):
    if not _webdav_directory_at(info, path):
        raise UserValueError('errors.organizeClouddrive.webdavSourceMissing')
    if info.CloudAPI.path:
        return info.CloudAPI.path
    if info.isCloudRoot:
        return path

    account = info.CloudAPI.userName
    if account:
        # 最后一层是 CloudDrive 的虚拟根；只查询媒体路径自身的云端祖先。
        for parent in PurePosixPath(path).parents[:-1]:
            parent_path = str(parent)
            ancestor = cloud.find(parent_path)
            if not _webdav_directory_at(ancestor, parent_path) or ancestor.CloudAPI.userName != account:
                break
            if ancestor.isCloudRoot:
                return parent_path
    raise UserValueError('errors.organizeClouddrive.accountRootMissing')


def _active_mount(cloud, mapping):
    if not cloud.token_info().permissions.allow_get_mounts:
        return None
    try:
        points = cloud.call('GetMountPoints', Empty(), 'readMountPoints').mountPoints
    except DownloadError:
        return None
    physical = str(translate_ledger_path(mapping.root))
    local = PureWindowsPath(physical) if PureWindowsPath(physical).drive else PurePosixPath(physical)
    mount = _CloudMount(local, tuple(point for point in points if point.isMounted))
    remote = mount.remote(())
    if remote is None:
        return None
    if remote != mapping.remote:
        raise UserValueError('errors.organizeClouddrive.mountMismatch')
    return mount


def _confirm_webdav_account(cloud, info, remote, root):
    account = info.CloudAPI.userName
    owner = info if remote == root else cloud.find(root)
    if (not account or not _webdav_directory_at(owner, root) or not owner.isCloudRoot
            or owner.CloudAPI.userName != account or (owner.CloudAPI.path and owner.CloudAPI.path != root)):
        raise UserValueError('errors.organizeClouddrive.accountMismatch')


def _create_cloud_folder(cloud, path, mapping):
    try:
        cloud.create_folder(mapping.cloud_path(path))
    except DownloadError as error:
        failure = error
    else:
        failure = None
    rows = _refresh_listing(cloud, str(PureWindowsPath(path).parent), mapping)
    if any(row['directory'] and row['path'] == path for row in rows):
        return
    if failure is not None:
        raise failure
    raise UserOSError('errors.organizeClouddrive.folderNotConfirmed')


@contextmanager
def pikpak_drive(sample_path: str, roots, *, alternate_samples=(), verify_mount=False):
    """为样本所属媒体根建立官方核验客户端。备用路径用于文件移动后的认证。"""
    prefixes = PushDiscoverySettings(STATE_DIR).load(roots).prefixes
    mapping = _configured_paths(sample_path, roots, prefixes)
    credential = CredentialStore(SECRETS_DIR).load(CLOUDDRIVE_CREDENTIAL)
    if not credential or not credential.values.get('token'):
        raise UserValueError('errors.organizeClouddrive.tokenMissing')
    address = DownloadSettings(STATE_DIR).load().clouddrive_address or discover()
    with CloudDriveClient(address, credential.values['token'], timeout=15) as cloud:
        # 下面直接调官方接口传完整路径；限定根目录的令牌会把路径接在根目录后面，移动与改名会落到别处。
        if cloud.root != '/':
            raise UserValueError('errors.organizeClouddrive.tokenRootRestricted', {'root': cloud.root})
        info = cloud.find(mapping.remote)
        account_root = _webdav_account_root(cloud, mapping.remote, info)
        try:
            tail = PurePosixPath(mapping.remote).relative_to(PurePosixPath(account_root))
        except ValueError:
            raise UserValueError('errors.organizeClouddrive.prefixOutsideAccountRoot') from None
        mount = _active_mount(cloud, mapping) if verify_mount else None
        account = info.CloudAPI.userName
        if verify_mount:
            _confirm_webdav_account(cloud, info, mapping.remote, account_root)
        mapping = PikPakPaths(mapping.root, mapping.remote, '/' + '/'.join(tail.parts), mount, account if verify_mount else '')
        account_id = sha256('\0'.join((address, 'webdav', account_root, account)).encode()).hexdigest() if account else None
        if mount is None:
            headers = _download_headers(cloud, sample_path, mapping, alternate_samples)
            client = http_client(root=SECRETS_DIR, headers=headers, timeout=20, follow_redirects=False)
        else:
            client = nullcontext(None)
        with client as http:
            yield PikPakDav(http, mapping, lambda path: _expire_directory(cloud, path, mapping),
                            listing=lambda path: _read_cloud_directory(cloud, path, mapping),
                            rename=lambda source, target: _rename_remote(cloud, source, target, mapping),
                            move_remote=lambda source, target: _move_remote(cloud, source, target, mapping),
                            confirm_attempts=4, account_id=account_id,
                            create_folder=(lambda path: _create_cloud_folder(cloud, path, mapping)) if mount else None)


@contextmanager
def pikpak_renames(sample_path: str, roots):
    """为已有目录整理入口启用官方核验改名。"""
    with pikpak_drive(sample_path, roots) as dav, organize.verified_renames('pikpak', dav.move):
        yield dav
