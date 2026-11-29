"""模板整理按媒体根打开云端连接，并将逐文件回执与账本提交衔接。"""
from __future__ import annotations

import sqlite3
from contextlib import ExitStack, contextmanager
from pathlib import PureWindowsPath

from . import organize
from .organize_clouddrive import UnconfirmedMove
from .platform import resolve_root
from .user_messages import UserFacingError, nested_message


@contextmanager
def file_writers(moves, roots, *, rollback=False):
    """先核对整批来源；同一根复用连接，不向进程中的其他任务开放写入。"""
    from .organize_clouddrive import pikpak_drive

    writers = {}
    with ExitStack() as stack:
        drives = {}
        for source, target, location in moves:
            owner, index, _ = resolve_root(source, roots)
            other, target_index, _ = resolve_root(target, roots)
            if 'pikpak' not in (location, owner, other):
                continue
            if owner != 'pikpak' or other != owner or index != target_index or location not in (None, owner):
                raise organize.OrganizeError('errors.organizeClouddrive.pathOutsideSource')
            if index not in drives:
                intermediate = str(PureWindowsPath(source).with_name(PureWindowsPath(target).name))
                sample, alternate = (target, source) if rollback else (source, target)
                drives[index] = stack.enter_context(pikpak_drive(
                    sample, roots, alternate_samples=(alternate, intermediate), verify_mount=True))
            writers[source, target] = drives[index]
        yield writers


def confirm_pending(drive, connection, asset_id, ledger_path, source, target, intent, save):
    """失败回执必须先证实该步骤已到位；补记账本失败时保留云端文件及回执。"""
    if (ledger_path not in (source, target) or intent.get('from') != source or intent.get('to') != target
            or not isinstance(intent.get('cloud'), dict) or intent.get('compensating')):
        raise organize.OrganizeError(UnconfirmedMove.CODE)
    try:
        drive.settle_file(source, target, intent['cloud'], save, verify_only=ledger_path == target, confirm_step=True)
    except (UnconfirmedMove, OSError, UserFacingError) as error:
        raise organize.OrganizeError(UnconfirmedMove.CODE) from error
    if ledger_path == source and organize._settle_moved(connection, asset_id, source, target) != 'ok':
        raise organize.OrganizeError(UnconfirmedMove.CODE)
    return 'ok'


def settle(drive, connection, asset_id, ledger_path, source, target, pending, save, *, restoring=False):
    """云端回执先持久化，确认落点后才改账本；事务失败时按同一份回执退回。"""
    key = str(asset_id)
    intent = pending.get(key)
    if ledger_path not in (source, target):
        return organize._failure('errors.organize.rowChanged')
    if intent is None:
        if ledger_path != source or restoring:
            return organize._failure('labels.organize.failure.moveUnverified')
        intent = pending[key] = {'from': source, 'to': target, 'cloud': {}}
    if intent.get('from') != source or intent.get('to') != target or 'cloud' not in intent:
        return organize._failure('labels.organize.failure.moveUnverified')

    try:
        if restoring or intent.get('compensating'):
            drive.restore_file(source, target, intent['cloud'], save)
            if ledger_path == target:
                return organize._settle_moved(connection, asset_id, target, source)
            if restoring:
                return 'ok'
            pending.pop(key)
            return organize._failure('labels.organize.failure.ledgerRolledBack',
                                     {'error': intent['compensating']})

        drive.settle_file(source, target, intent['cloud'], save, verify_only=ledger_path == target)
    except UnconfirmedMove as error:
        raise organize.OrganizeError(error.CODE) from error
    except (OSError, UserFacingError) as error:
        if restoring or intent.get('compensating'):
            raise organize.OrganizeError(UnconfirmedMove.CODE) from error
        if ledger_path == source:
            pending.pop(key)
        if isinstance(error, FileExistsError):
            return organize._skipped(organize.SKIP_TARGET_EXISTS)
        return organize._failure('labels.organize.failure.renameFailed', {'error': nested_message(error)})

    if ledger_path == target:
        return 'ok'
    try:
        if not organize._update_row(connection, asset_id, source, target):
            raise organize.OrganizeError('errors.organize.rowChanged')
        connection.commit()
        return 'ok'
    except (sqlite3.Error, organize.OrganizeError) as error:
        connection.rollback()
        intent['compensating'] = nested_message(error)
        save()
        try:
            drive.restore_file(source, target, intent['cloud'], save)
        except (UnconfirmedMove, OSError, UserFacingError) as unknown:
            raise organize.OrganizeError(UnconfirmedMove.CODE) from unknown
        pending.pop(key)
        return organize._failure('labels.organize.failure.ledgerRolledBack', {'error': nested_message(error)})
