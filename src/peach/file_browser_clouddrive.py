"""文件浏览器在 CloudDrive2 拒绝挂载层排他改名时使用的 115 写入入口。"""
from contextlib import contextmanager
import errno
import os
from pathlib import PurePosixPath

from google.protobuf.empty_pb2 import Empty
import grpc

from . import settings_file
from .clouddrive_proxy import client_for, media_remote_path
from .downloads import DownloadError
from .downloads_clouddrive import CLOUDS_115
from .organize_clouddrive import MoveRequest, RenameRequest, submit_cloud_change
from .push_discovery import PushDiscoverySettings
from .user_messages import UserOSError, UserValueError


@contextmanager
def mounted_renames(root):
    config = settings_file.active()
    prefixes = PushDiscoverySettings(config.directory('state')).load(config.locations).prefixes
    with client_for(config, timeout=15) as cloud:
        # 系统信息未返回版本号，双向备份能力于 1.1.0 引入，晚于核心层改名防覆盖修复。
        if not cloud.call('GetSystemInfo', Empty(), 'verifyToken').supportsTwoWayBackup:
            raise OSError(errno.ENOTSUP, os.strerror(errno.ENOTSUP), 'CloudDrive2 v1.1.0+')
        mounts = ()
        if cloud.token_info().permissions.allow_get_mounts:
            mounts = cloud.call('GetMountPoints', Empty(), 'readMountPoints').mountPoints
        declared = media_remote_path(root['ledger_root'], root['mount'], prefixes, ())
        reported = media_remote_path(root['ledger_root'], root['mount'], (), mounts)
        remote = PurePosixPath(declared or reported)
        if (not remote.is_absolute() or remote == PurePosixPath('/') or '..' in remote.parts
                or (declared and reported and PurePosixPath(reported) != remote)):
            raise UserValueError('errors.organizeClouddrive.mountMismatch')
        folder = cloud.find(str(remote))
        if not folder or not folder.isDirectory or folder.CloudAPI.name.casefold() not in CLOUDS_115:
            raise UserValueError('errors.organizeClouddrive.mountMismatch')

        def change(source, target, directory):
            old, new = remote.joinpath(*source), remote.joinpath(*target)
            _move(cloud, old, new, directory)

        yield change


def _exact_entry(cloud, path):
    item = cloud.find(str(path))
    return item if item is not None and item.name == path.name else None


def _snapshot(cloud, old, new):
    for parent in dict.fromkeys((old.parent, new.parent)):
        cloud.refresh_directory(str(parent))
    return _exact_entry(cloud, old), _exact_entry(cloud, new)


def _move(cloud, old, new, directory):
    original, existing = _snapshot(cloud, old, new)
    if existing is not None:
        raise FileExistsError(str(new))
    if original is None:
        raise FileNotFoundError(str(old))
    if not original.id or original.isDirectory != directory:
        raise UserValueError('api.fileBrowser.changed')

    if old.parent == new.parent:
        # CloudDrive2 核心层的同目录改名会拒绝重名，挂载层的普通 rename 会覆盖。
        method = 'RenameFile'
        request = RenameRequest(path=cloud.remote(str(old)), newName=new.name)
    else:
        if old.name != new.name:
            raise UserValueError('api.fileBrowser.invalidTarget')
        method = 'MoveFile'
        request = MoveRequest(theFilePaths=[cloud.remote(str(old))], destPath=cloud.remote(str(new.parent)),
                              conflictPolicy=MoveRequest.Skip, moveAcrossClouds=False, handleConflictRecursively=False)
    try:
        reply = submit_cloud_change(cloud, method, request)
    except grpc.RpcError as error:
        if error.code() == grpc.StatusCode.ALREADY_EXISTS:
            raise FileExistsError(str(new)) from error
        if error.code() in (grpc.StatusCode.PERMISSION_DENIED, grpc.StatusCode.UNAUTHENTICATED):
            raise PermissionError(error.details()) from error
        reply = None
    try:
        previous, landed = _snapshot(cloud, old, new)
    except DownloadError as error:
        raise UserOSError('api.fileBrowser.unverified') from error
    if (previous is None and landed is not None and landed.id == original.id
            and landed.isDirectory == directory):
        return
    if previous is not None and previous.id == original.id:
        if landed is not None and landed.id != original.id:
            raise FileExistsError(str(new))
        if landed is None and reply is not None and not reply.success:
            raise UserOSError('api.fileBrowser.operationFailed', {'error': reply.errorMessage})
    raise UserOSError('api.fileBrowser.unverified')
