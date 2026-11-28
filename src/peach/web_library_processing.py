"""统一处理任务的启动、只读状态查询与失败项重试。"""
import json
import hashlib
import logging
from datetime import datetime
from pathlib import Path

from . import interface_text, product_usage, settings_file
from .library_processing_scope import directory_choices, directory_config, scoped_config, scoped_assets
from .library_processing import (ALL_STAGES, COLLECT_STAGE, COVERS_STAGE, SCAN_STAGE, STAGES,
                                METADATA_STAGE, PREVIEWS_STAGE, _asset_selection,
                                decorate, issues_path, process_library, snapshot)
from .processing_control import control_for, initial_estimate, valid_mode, mode_ratio
from .task_stages import stage as stage_fields
from .user_messages import UserValueError

ACTIVE = ('running', 'pausing', 'paused', 'stopping')
LOGGER = logging.getLogger(__name__)

#: 回给页面的状态字段：`frontend/src/react/library-processing/library-processing.ts` 的
#: `LibraryProcessingData`，加上对应任务中心那一行的 `run_id` 与发起方式 `trigger`。状态文件里另有续跑用的 `local_metadata`（带完整媒体路径）、
#: `asset_ids`、`completed_metadata` 等大字段，页面一个都不读；照发的话每页每 10 秒轮询一次
#: 就是两兆多，还把媒体路径交给了浏览器。续跑与重试读的是 `_current()`，不经过这里。
PUBLIC_FIELDS = frozenset({
    'library_id', 'library_name', 'run_id', 'metadata_only', 'status', 'outcome', 'speed_mode', 'eta_seconds_min', 'eta_seconds_max', 'eta_kind',
    'eta_scope', 'eta_scope_code', 'eta_initial', 'job_id', 'stage', 'stage_code', 'requested_stage', 'steps', 'checked', 'total',
    'scanned', 'scanned_bytes', 'identified', 'candidates', 'auto_applied', 'covers', 'previews',
    'performer_aliases', 'performer_avatars', 'performer_profile_conflicts',
    'performer_profile_failed', 'error', 'error_code', 'error_params', 'issue_count', 'paused_count', 'issue_preview',
    'issues_log', 'issues_truncated', 'retryable_asset_ids', 'notes', 'current_asset_id',
    'current_asset_name', 'current_action', 'current_started_at', 'last_progress_at', 'stalled',
    'waited_seconds', 'completed_at', 'current_source', 'skip_requested', 'archived', 'new_asset_count', 'trigger',
})


def public_state(state):
    """任务状态的页面投影：只留 `PUBLIC_FIELDS`。"""
    return {key: value for key, value in state.items() if key in PUBLIC_FIELDS}


def _pending_recovery(contract, recovery):
    if (recovery.get('status') != 'active' or not recovery.get('job_id')
            or not isinstance(recovery.get('request'), dict) or recovery.get('run_id') is None
            or not getattr(contract.task_runs, 'enabled', True)):
        return None
    run = contract.task_runs.get(recovery['run_id'])
    if (run is not None and run.task_key == 'library-processing' and run.host == contract.task_runs.host
            and run.status == 'pending' and run.pid == 0):
        return run
    return None


def _recovered_state(contract, recovery, stored, run):
    from .job_recovery import library_action

    request = recovery['request']
    progress = stored if stored.get('job_id') == recovery['job_id'] else {}
    return {'requested_stage': request.get('stage'), 'library_id': request.get('library_id'),
            **(recovery.get('checkpoint') or {}), **progress,
            'job_id': recovery['job_id'], 'run_id': run.id,
            'status': {'pause': 'paused', 'cancel': 'stopping', 'resume': 'running'}[
                library_action(contract.db_path, recovery)],
            'error': '', 'error_code': None, 'error_params': {}, 'outcome': None, 'completed_at': None}


def _current(contract):
    live = contract.library_processing_job.snapshot()
    thread = getattr(contract.library_processing_job, 'thread', None)
    if live and live.get('status') in ('cancelled', 'failed', 'complete') and thread is not None and thread.is_alive():
        return {**live, 'status':'stopping'}
    if live and live.get('status') in ACTIVE:
        return live
    from .job_recovery import read
    recovery = read(contract.db_path, 'library-processing')
    pending = _pending_recovery(contract, recovery) if recovery else None
    stored = snapshot(settings_file.active(), recovering_job=recovery['job_id'] if pending else None)
    if pending:
        return _recovered_state(contract, recovery, stored, pending)
    if recovery.get('status') == 'active' and recovery.get('job_id') == stored.get('job_id'):
        stored['run_id'] = recovery.get('run_id')
    if live and live.get('job_id') == stored.get('job_id'):
        return {**stored, **live}
    if live and live.get('started_at', 0) > stored.get('started_at', 0):
        # 抢处理锁之前失败时还未写进度文件，不能再用上一轮终态遮住这次错误。
        return live
    return stored


def _active_run(contract, state):
    """进行中这一轮在任务中心的那一行。

    命令行那一轮没有恢复记录，状态里也就没有 `run_id`：按任务键找还在跑的那一行。
    """
    if state.get('run_id') is not None:
        return contract.task_runs.get(state['run_id'])
    if not getattr(contract.task_runs, 'enabled', True):
        return None
    runs = contract.task_runs.query(status='active', task_key='library-processing', limit=1)
    return runs[0] if runs else None


def _speed_fields(previous, mode):
    """切换档位时同步公开速度和估算范围。"""
    fields = dict(speed_mode=mode, eta_initial=True)
    if previous.get('speed_mode') != mode:
        ratio = mode_ratio(mode, previous.get('speed_mode') or 'standard')
        for key in ('eta_seconds_min', 'eta_seconds_max'):
            if isinstance(previous.get(key), (int, float)):
                fields[key] = max(0, int(previous[key] * ratio))
    return fields


def _project_speed(contract, state, run, control):
    """读取本轮档位及旧状态，空闲时展示下一轮待选值。"""
    previous_mode = state.get('speed_mode')
    if run is not None:
        from .task_control import speed_mode
        mode = speed_mode(contract.db_path, run.id, (run.parent_run_id, run.root_run_id),
                          default=previous_mode or control.mode)
    elif state.get('status') in ACTIVE:
        mode = control.mode
    else:
        from .processing_control import default_mode
        from .repository import LedgerDatabase
        mode = control.next_mode or default_mode(LedgerDatabase(contract.db_path))
    if state.get('status') in ACTIVE and previous_mode and previous_mode != mode:
        state.update(_speed_fields(state, mode))
    state['speed_mode'] = mode


def _estimate(contract, args):
    """按查询参数拼出与启动处理同形的请求，估算这一趟的联网流量，不启动任务。"""
    config = settings_file.active()
    body = {'stage': args.get('stage') or ALL_STAGES}
    if 'incremental' in args:
        body['incremental'] = args['incremental'] == '1'
    if 'scope' in args:
        body['scope'] = args['scope']
    if 'asset_ids' in args:
        body['asset_ids'] = json.loads(args['asset_ids'])
    if 'library_id' in args:
        body['library_id'] = args['library_id']
    config = scoped_config(config, body.get('library_id'))
    _, asset_ids, stage = _processing_request(contract, config, {}, body)
    from .processing_inventory import preview
    return {'traffic': preview(config, contract.db_path, stage, asset_ids, args.get('inventory'),
                               incremental=body.get('incremental', False), library_id=body.get('library_id'))}


def q_library_processing(contract, _args):
    if _args.get('directories') == '1':
        return directory_choices(scoped_config(settings_file.active(), _args.get('library_id')),
                                 _args.get('directory'))
    if _args.get('estimate') == '1':
        return _estimate(contract, _args)
    state = _current(contract)
    run = _active_run(contract, state) if state.get('status') in ACTIVE else None
    if run is not None:
        # 忙碌回执要说清这一轮是谁发起的：托盘保存设置后起的扫描在网页上看不出来源。
        state['trigger'] = run.trigger
    if run is not None and state.get('run_id') is not None:
        from .task_control import projection
        control_state = projection(contract.task_runs, run)
        if control_state is not None:
            status = control_state['state']
            state['status'] = 'stopping' if status == 'cancelling' else status
    state = decorate(state)
    control = control_for(settings_file.active())
    control.refresh(force=True)
    _project_speed(contract, state, run, control)
    state['skip_requested'] = (state.get('status') == 'running' and state.get('current_asset_id') is not None
                               and control.skip_asset_id == state.get('current_asset_id'))
    from .media_processing_policy import metadata_only
    state['metadata_only'] = metadata_only(settings_file.active().directory('state'))
    from .job_recovery import read
    recovery = read(contract.db_path, 'library-processing')
    if control.job_id == state.get('job_id') and control.cancelled and state.get('status') in ACTIVE:
        state.update(status='stopping', eta_seconds_min=None, eta_seconds_max=None)
    if recovery.get('status') == 'cancelled' and recovery.get('job_id') == state.get('job_id'):
        state.update(status='cancelled', outcome='cancelled', error='')
    _project_pending_issues(contract, state)
    from .library_new_assets import pending
    state['new_asset_count'] = len(pending(contract.db_path))
    if state.get('status') not in ACTIVE and recovery.get('status') == 'blocked':
        # 恢复记录带 code 时把原因嵌成同一语言的一句，旧记录只有原文。
        reason = ({"code": recovery['error_code'], "params": recovery.get('error_params') or {}}
                  if recovery.get('error_code') else recovery.get('error'))
        code, params = (("errors.webLibraryProcessing.recoveryFailed", {"reason": reason}) if reason
                        else ("errors.webLibraryProcessing.recoveryFailedRestart", {}))
        state.update(status='failed', outcome='interrupted', error=interface_text.text(f"server:{code}", params),
                     error_code=code, error_params=params)
    # 上一趟任务的状态文件里没有这个字段，而它那份完整清单还在磁盘上：按 job_id
    # 推出地址补回去，界面才有得可给。
    if state.get('issue_count') and state.get('job_id') and not state.get('issues_log'):
        path = issues_path(settings_file.active(), str(state['job_id']))
        if path.is_file():
            state['issues_log'] = str(path)
    return public_state(state)


def _request_skip(control, previous, body):
    asset_id = body.get('asset_id')
    if (isinstance(asset_id, bool) or not isinstance(asset_id, int)
            or previous.get('status') != 'running'
            or previous.get('current_asset_id') != asset_id
            or previous.get('current_action') not in ('querying_metadata', 'fetching_cover')):
        raise UserValueError('api.libraryProcessing.currentVideoChanged')
    control.skip_current(str(body['job_id']), asset_id)


def _archive_notice(contract, config, body, archived):
    """归档与撤销归档只翻这一趟的 `archived`，问题记录和任务历史原样留着。"""
    previous = _current(contract)
    if not body.get('job_id') or body['job_id'] != previous.get('job_id'):
        raise UserValueError('api.libraryProcessing.taskChanged')
    if previous.get('status') in ACTIVE:
        raise UserValueError('api.libraryProcessing.archiveAfterFinish')
    from .library_processing import _save, state_path
    saved = json.loads(state_path(config).read_text(encoding='utf-8'))
    if saved.get('job_id') != body['job_id']:
        raise UserValueError('api.libraryProcessing.taskChanged')
    _save(state_path(config), {**saved, 'archived':archived})
    return q_library_processing(contract, {})


def _cancel_processing(contract, config, control, previous, job_id):
    control.request('cancel', job_id)
    _announce_control(contract.library_processing_job, job_id, 'stopping')
    live = contract.library_processing_job.snapshot()
    thread = getattr(contract.library_processing_job, 'thread', None)
    if not (live and thread is not None and thread.is_alive()) and not _writer_active(config):
        from .job_recovery import finish
        from .library_processing import _save, state_path
        previous.update(status='cancelled', outcome='cancelled', **stage_fields('job.stopped'), error='')
        _save(state_path(config), previous)
        finish(contract.db_path, 'library-processing', job_id, 'cancelled')
        if previous.get('run_id') is not None:
            contract.library_processing_job.runs.finish(previous['run_id'], 'cancelled')
        contract.library_processing_job.update(job_id, **{
            key:value for key,value in previous.items() if key!='job_id'})
    return q_library_processing(contract, {})


def _set_processing_speed(contract, control, previous, body):
    mode = valid_mode(body.get('speed_mode'))
    run = _active_run(contract, previous) if previous.get('status') in ACTIVE else None
    if run is not None:
        from .task_control import request
        request(contract.task_runs, run.id, 'set_speed', mode=mode)
    elif previous.get('status') not in ACTIVE:
        control.select_next_mode(mode)
        return q_library_processing(contract, {})
    control.request('set_speed', mode=mode)
    if previous.get('status') in ACTIVE:
        contract.library_processing_job.update(previous['job_id'], **_speed_fields(previous, mode))
    return q_library_processing(contract, {})


def _resume_detached_task(contract, previous, job_id, mode):
    from .job_recovery import read, current_job_id, current_run

    recovery = read(contract.db_path, 'library-processing')
    matching = recovery.get('job_id') == job_id and recovery.get('status') == 'active'
    saved_request = recovery.get('request') if matching else None
    body = ({**saved_request, 'speed_mode': mode} if isinstance(saved_request, dict)
            else _resume_request(previous, mode))
    identity = current_job_id.set(str(job_id))
    run = current_run.set(recovery.get('run_id') if matching else None)
    try:
        return w_library_processing(contract, body, resume=True)
    finally:
        current_job_id.reset(identity)
        current_run.reset(run)


def _control_action(contract, config, body):
    action = body['action']
    if action in ('archive', 'unarchive'):
        return _archive_notice(contract, config, body, action == 'archive')
    if action not in ('pause', 'resume', 'set_speed', 'skip_current', 'cancel'):
        raise UserValueError('api.libraryProcessing.actionInvalid')
    previous = _current(contract)
    job_id = body.get('job_id')
    if action != 'set_speed' and not job_id:
        raise UserValueError('api.libraryProcessing.taskRequired')
    if job_id and str(job_id) != str(previous.get('job_id') or ''):
        raise UserValueError('api.libraryProcessing.taskChanged')
    if action != 'set_speed' and previous.get('status') not in ACTIVE:
        raise UserValueError('api.libraryProcessing.noActiveTask')
    control = control_for(config)
    control.refresh(force=True)
    if job_id:
        control.select_job(str(job_id))
    if action == 'cancel':
        if previous.get('run_id') is not None:
            from .task_control import request
            request(contract.task_runs, previous['run_id'], action)
        return _cancel_processing(contract, config, control, previous, str(job_id))
    if previous.get('status') == 'stopping':
        raise UserValueError('api.libraryProcessing.waitingForStop')
    if action == 'skip_current':
        _request_skip(control, previous, body)
        return q_library_processing(contract, {})
    if action == 'set_speed':
        return _set_processing_speed(contract, control, previous, body)
    if previous.get('run_id') is not None:
        from .task_control import request
        request(contract.task_runs, previous['run_id'], action)
    status = ('paused' if previous.get('status') == 'paused' else 'pausing') if action == 'pause' else 'running'
    _announce_control(contract.library_processing_job, str(job_id), status)
    control.request(action, str(job_id))
    live = contract.library_processing_job.snapshot()
    thread = getattr(contract.library_processing_job, 'thread', None)
    if action == 'resume' and not (live and thread is not None and thread.is_alive()) and not _writer_active(config):
        return _resume_detached_task(contract, previous, job_id, control.mode)
    result = q_library_processing(contract, {})
    if not live and result.get('status') in ACTIVE:
        result['status'] = status
    return result


def _announce_control(job, job_id, status):
    with job.editing(job_id) as state:
        if state is not None and state.get('status') in ACTIVE:
            state['status'] = status


def _writer_active(config):
    from filelock import FileLock, Timeout
    from .library_processing import state_path
    try:
        with FileLock(str(state_path(config)) + '.lock', timeout=0):
            return False
    except Timeout:
        return True


def _legacy_issue_rows(config, job_id):
    from .library_processing import state_path
    saved = json.loads(state_path(config).read_text(encoding='utf-8'))
    if str(saved.get('job_id') or '') != job_id:
        return []
    return saved.get('issues', [])


def q_library_processing_issues(contract, args):
    state = _current(contract)
    job_id = str(args.get('job_id') or '')
    if not job_id or job_id != str(state.get('job_id') or ''):
        raise UserValueError('api.libraryProcessing.taskChanged')
    path = issues_path(settings_file.active(), job_id)
    if path.is_file():
        raw = path.read_text(encoding='utf-8')
        rows = [json.loads(line) for line in raw.splitlines() if line.strip()]
    else:
        rows = []
        if state.get('issue_count'):
            rows = _legacy_issue_rows(settings_file.active(), job_id)
            if not rows:
                raise UserValueError('api.libraryProcessing.issuesUnavailable')
        raw = json.dumps(rows, ensure_ascii=False)
    revision = hashlib.sha256(raw.encode()).hexdigest()
    if args.get('revision') and args['revision'] != revision:
        raise UserValueError('api.libraryProcessing.issuesChanged')
    offset = max(0, int(args.get('offset') or 0))
    limit = max(1, min(200, int(args.get('limit') or 50)))
    return {'job_id': job_id, 'revision':revision, 'total': len(rows), 'offset': offset,
            'rows': rows[offset:offset + limit]}


def _active_issue_assets(contract, ids):
    active = {}
    ids = sorted(ids)
    with contract.database.read_connection() as connection:
        for offset in range(0, len(ids), 900):
            batch = ids[offset:offset+900]
            active.update((asset_id, (path, seen, code)) for asset_id, path, seen, code in connection.execute(
                'SELECT id,path,last_seen,code FROM asset WHERE disposal IS NULL AND id IN ('
                + ','.join('?' * len(batch)) + ')', batch))
    return active


def _remaining_retry_ids(contract, previous):
    ids = list(previous.get('retryable_asset_ids') or [])
    active = _active_issue_assets(contract, ids) if ids else {}
    return [value for value in ids if value in active]


#: 终态日志的待处理投影只需要 issue_preview 的字段与恢复判据。
_ISSUE_PREVIEW = ('asset_id', 'title', 'path', 'message', 'message_code', 'message_params', 'severity')
_ISSUE_LOG_FIELDS = (*_ISSUE_PREVIEW, 'retryable', 'last_failed_at')
_ISSUE_LOG: dict = {}
_ROOT_ISSUES = frozenset({'errors.libraryProcessing.sourceRootOffline', 'errors.libraryProcessing.sourceRootUnreadable'})


def _issue_rows(path):
    from .library_processing import _note_key
    try:
        info = path.stat()
        key = (str(path), info.st_mtime_ns, info.st_size)
        if (cached := _ISSUE_LOG.get(key)) is not None:
            return cached
        with path.open(encoding='utf-8') as handle:
            rows = [{key: item[key] for key in _ISSUE_LOG_FIELDS if key in item}
                    for item in (json.loads(line) for line in handle if line.strip())
                    if not _note_key(item)]
    except (OSError, ValueError, AttributeError, TypeError):
        return None
    _ISSUE_LOG.clear()
    _ISSUE_LOG[key] = rows
    return rows


def _media_seen_again(issue, asset, state):
    from .library_diagnostics import _local_access
    if not _local_access(issue):
        return False
    path, seen, _ = asset
    # 路径只在登记新文件、改名或移动成功后改变。原路径回来则用更新过的扫描水位。
    if path and issue.get('path') and issue['path'] != path:
        return True
    failed = issue.get('last_failed_at') or state.get('completed_at')
    if not seen or type(failed) not in (int, float):
        return False
    try:
        return datetime.fromisoformat(seen).timestamp() > failed
    except (ValueError, OverflowError, OSError):
        return False


def _reachable_sources(contract, rows):
    monitor = getattr(contract, 'mount_reachability', None)
    if monitor is None or not any(row.get('message_code') in _ROOT_ISSUES for row in rows):
        return {}
    # 旧日志只写来源名。该来源所有登记根都有新的成功快照，才能确认是原来失败的根恢复了。
    return {row['location']: row['checked_at'] for row in monitor.sources()
            if row['state'] == 'ok' and row['checked_at'] is not None}


def _verified_catalog_cover(contract, issue, code):
    from .images import measure_image_file
    from .jav_cover_fetch import CATALOG_UNFINISHED_CODE
    from .library_processing import cover_settled, cover_verified
    from .western_artwork import artwork_key

    if issue.get('message_code') != 'errors.libraryProcessing.coverUnfetched':
        return False
    params = issue.get('message_params')
    problem = params.get('problem') if isinstance(params, dict) else None
    if not isinstance(problem, dict) or problem.get('code') != CATALOG_UNFINISHED_CODE:
        return False
    path = Path(contract.cover_root) / (artwork_key(issue['asset_id'], code) + '.jpg')
    return cover_settled(path) or cover_verified(path, measure_image_file(path))


def _resolved_issue(contract, row, active, reachable, state):
    asset_id = row.get('asset_id')
    if type(asset_id) is int:
        asset = active.get(asset_id)
        return asset is None or _media_seen_again(row, asset, state) or _verified_catalog_cover(contract, row, asset[2])
    if row.get('message_code') in _ROOT_ISSUES:
        params = row.get('message_params')
        source = params.get('source') if isinstance(params, dict) else None
        failed = row.get('last_failed_at') or state.get('completed_at')
        return (not state.get('directory') and isinstance(source, str)
                and type(failed) in (int, float) and reachable.get(source, 0) > failed)
    return False


def _pending_issue_rows(contract, state):
    if (state.get('status') != 'failed' or state.get('outcome') != 'partial'
            or not state.get('issue_count') or not state.get('job_id')):
        return None
    config = settings_file.active()
    job_id = str(state['job_id'])
    path = Path(state['issues_log']) if state.get('issues_log') else issues_path(config, job_id)
    rows = _issue_rows(path)
    if rows is None and not path.exists():
        from .library_processing import _note_key
        try:
            rows = [row for row in _legacy_issue_rows(config, job_id) if not _note_key(row)]
        except (OSError, ValueError, AttributeError, TypeError):
            return None
    if rows is None or len(rows) != state['issue_count']:
        return None
    active = _active_issue_assets(contract, {row['asset_id'] for row in rows if type(row.get('asset_id')) is int})
    reachable = _reachable_sources(contract, rows)
    return [row for row in rows if not _resolved_issue(contract, row, active, reachable, state)]


def _project_pending_issues(contract, state):
    """更新待处理提示，原任务的结果和问题日志供历史与导出继续读取。"""
    pending = _pending_issue_rows(contract, state)
    if pending is None:
        state['retryable_asset_ids'] = _remaining_retry_ids(contract, state)
        return
    if len(pending) == state['issue_count']:
        return
    from .library_processing import ISSUE_PREVIEW_LIMIT, _error_fields, issue_summary
    retry_ids = {row.get('asset_id') for row in pending if row.get('retryable', True)}
    paused = sum(row.get('severity') == 'paused' for row in pending)
    state.update(
        issue_count=len(pending), paused_count=paused, issues_truncated=len(pending) > ISSUE_PREVIEW_LIMIT,
        issue_preview=[{key: row[key] for key in _ISSUE_PREVIEW if key in row}
                       for row in pending[:ISSUE_PREVIEW_LIMIT]],
        retryable_asset_ids=[value for value in state.get('retryable_asset_ids', []) if value in retry_ids],
        **_error_fields(issue_summary(len(pending), paused)),
    )
    if not pending:
        state['archived'] = True


def _retry_ids(previous, body):
    """请求带 `retry` 时按上一任务的失败集合重试；普通启动仍处理整个馆藏。

    返回 `None` 表示全量任务；返回列表表示只处理这些资产。空列表由调用方
    按「没有可重试项」处理，不允许滑回全库重跑。
    """
    if not body or 'retry' not in body:
        return None
    job_id = str(body.get('job_id') or '')
    if not job_id or job_id != str(previous.get('job_id') or ''):
        raise UserValueError('api.libraryProcessing.originalTaskChanged')
    requested = body.get('retry')
    if not isinstance(requested, list):
        raise UserValueError('api.libraryProcessing.retryItemsInvalid')
    allowed = list(previous.get('retryable_asset_ids') or [])
    if not requested:
        return allowed
    chosen = []
    for value in requested:
        if isinstance(value, bool) or not isinstance(value, int) or value not in allowed:
            raise UserValueError('api.libraryProcessing.retryItemNotFailed')
        chosen.append(value)
    return chosen


def _expand_new_scope(db_path, body):
    """校验增量发现与待补全集合的互斥关系，并冻结已登记的范围。"""
    if 'incremental' in body:
        if type(body['incremental']) is not bool:
            raise UserValueError('api.libraryProcessing.incrementalNotBoolean')
        if body['incremental'] and any(key in body for key in ('asset_ids', 'retry', 'scope')):
            raise UserValueError('api.libraryProcessing.incrementalExclusive')
    if 'scope' in body:
        if body['scope'] != 'new' or 'asset_ids' in body or 'retry' in body:
            raise UserValueError('api.libraryProcessing.newScopeExclusive')
        from .library_new_assets import pending
        ids = pending(db_path)
        if not ids:
            raise UserValueError('api.libraryProcessing.noNewVideos')
        body['asset_ids'] = ids


def _processing_request(contract, config, previous, body):
    """校验馆藏、阶段与互斥的处理范围。"""
    if not config.configured or not config.locations:
        raise UserValueError('api.libraryProcessing.addMediaDirectory')
    if contract.db_path.resolve() != (config.directory('database') / 'ledger.db').resolve():
        raise UserValueError('api.libraryProcessing.collectionConfigMismatch')
    body = dict(body or {})
    _expand_new_scope(contract.db_path, body)
    retry_ids = _retry_ids(previous, body)
    if 'asset_ids' in (body or {}) and body['asset_ids'] is None:
        raise UserValueError('api.libraryProcessing.selectionInvalid')
    asset_ids = _asset_selection(contract.db_path, (body or {}).get('asset_ids'))
    if asset_ids is not None and retry_ids is not None:
        raise UserValueError('api.libraryProcessing.selectionRetryExclusive')
    stage = str((body or {}).get('stage') or
                (previous.get('requested_stage') if retry_ids is not None else None) or ALL_STAGES)
    if stage not in STAGES:
        raise UserValueError('api.libraryProcessing.stageInvalid')
    if body.get('incremental') and stage not in (ALL_STAGES, SCAN_STAGE):
        raise UserValueError('api.libraryProcessing.incrementalStageUnsupported')
    from .media_processing_policy import metadata_only
    if stage == PREVIEWS_STAGE and metadata_only(config.directory('state')):
        raise UserValueError('api.libraryProcessing.previewsDisabled')
    return retry_ids, asset_ids, stage


def _resume_request(previous, speed_mode):
    """继续一趟暂停的任务：照原任务的阶段、媒体库、范围与流量保护授权重发，不另起范围。"""
    return {
        'stage': previous.get('requested_stage') or ALL_STAGES,
        'library_id': previous.get('library_id'),
        **({'directory': previous['directory']} if previous.get('directory') else
           {'incremental': True} if previous.get('incremental') else
           {'asset_ids': previous['asset_ids']} if previous.get('asset_ids') else {}),
        **({'allow_metered': True} if previous.get('allow_metered') else {}),
        **({'recheck': True} if previous.get('recheck') else {}),
        'speed_mode': speed_mode,
    }


#: 一次「重新采集」最多点名几部。它绕过来源快照逐站重问，是给详情页那一部（或少数几部）用的，
#: 整库重问走升级补修的分批派发。
RECHECK_LIMIT = 20


def _recheck_grant(body, stage, asset_ids):
    """点名的几部片重新采集资料：不复用来源快照、已有字段也按来源再核一遍（#208）。

    快照里的乱码与过时资料只能这样换掉；用户改过、复核批准过的字段归属受保护，重采不覆盖。
    只接受显式点名的影片与资料阶段，整库同步不接受这个开关。
    """
    granted = (body or {}).get('recheck', False)
    if type(granted) is not bool:
        raise UserValueError('api.libraryProcessing.recheckNotBoolean')
    if granted and (stage not in (METADATA_STAGE, COLLECT_STAGE) or not asset_ids
                    or len(asset_ids) > RECHECK_LIMIT):
        raise UserValueError('api.libraryProcessing.recheckSelectedOnly', {'limit': RECHECK_LIMIT})
    return granted


def _metered_grant(body, stage, asset_ids):
    """开了流量保护的目录只在人点名的影片上、只为抽帧读：整库同步与资料采集都不接受这个授权。"""
    granted = (body or {}).get('allow_metered', False)
    if type(granted) is not bool:
        raise UserValueError('api.libraryProcessing.meteredGrantNotBoolean')
    if granted and (stage != PREVIEWS_STAGE or asset_ids is None):
        raise UserValueError('api.libraryProcessing.meteredGrantPreviewsOnly')
    return granted


def retry_after_network_recovery(contract, sync=None):
    """外网判回联网时，上一趟因断网跳过的外部资料自动补一次，等于替人点「立即重试」。

    只认最近一趟以失败收尾、记过断网跳过（`offline_skipped`）且还有可重试项的；只是别的原因
    失败的不碰。任务还在跑时回 `False`，探测器据此把这次恢复留到下一次判回联网再通知：断网
    那一趟可能正在收尾。只读端（`sync.read_only`）不发起，路由层会拒的写入从探测线程绕进来也不该做。
    由 `NetworkReachability.on_recovered` 在探测线程里调，这里的任何异常都只记日志。
    """
    if sync is not None and sync.read_only:
        return None
    try:
        previous = _current(contract)
        if previous.get('status') in ACTIVE:
            return False
        if (previous.get('status') != 'failed' or not previous.get('offline_skipped')
                or not previous.get('retryable_asset_ids')):
            return None
        return w_library_processing(contract, {'job_id': previous.get('job_id'), 'retry': []}, automatic=True)
    except Exception:
        LOGGER.warning('Automatic retry of unfinished items after the network came back failed', exc_info=True)
        return None


def _initial_speed(contract, control, previous, body, *, resume):
    """恢复沿用任务及旧记录的档位，新任务消费显式选择、待选值或默认值。"""
    from .processing_control import default_mode
    from .repository import LedgerDatabase
    control.refresh(force=True)
    if resume:
        run = _active_run(contract, previous)
        if run is not None:
            from .task_control import speed_mode
            return speed_mode(contract.db_path, run.id, (run.parent_run_id, run.root_run_id),
                              default=previous.get('speed_mode') or (body or {}).get('speed_mode') or control.mode)
        return valid_mode(control.mode)
    return valid_mode((body or {}).get('speed_mode') or control.next_mode
                      or default_mode(LedgerDatabase(contract.db_path)))


def _scoped_processing_request(contract, config, previous, body, resume):
    """冻结媒体库范围，拒绝重试换库与跨库的显式资产选择。"""
    library_id = (body or {}).get('library_id')
    if resume or (body or {}).get('retry') is not None:
        previous_library = previous.get('library_id')
        if library_id is not None and library_id != previous_library:
            raise UserValueError('api.libraryProcessing.libraryMustMatch')
        library_id = previous_library
    config = scoped_config(config, library_id)
    retry_ids, asset_ids, stage = _processing_request(contract, config, previous, body)
    if library_id and asset_ids is not None:
        selected = scoped_assets(config, contract.db_path, library_id, asset_ids)
        if (body or {}).get('scope') != 'new' and set(selected) != set(asset_ids):
            raise UserValueError('api.libraryProcessing.videoOutsideLibrary')
        if not selected:
            raise UserValueError('api.libraryProcessing.libraryNoPending')
        asset_ids = selected
    return config, library_id, retry_ids, asset_ids, stage


def _directory_request(config, previous, body, stage, asset_ids, retry_ids, resume):
    """新任务验证目录；继续与重试沿用已保存的范围。"""
    previous_path = previous.get('directory')
    directory = (body or {}).get('directory', previous_path if resume or retry_ids is not None else None)
    if directory is None and 'directory' not in (body or {}):
        return config, {}
    if (stage != SCAN_STAGE or asset_ids is not None or (body or {}).get('incremental')
            or (resume and previous_path not in (None, directory))
            or (retry_ids is not None and previous_path != directory)):
        raise UserValueError('api.libraryProcessing.directoryStageUnsupported')
    return directory_config(config, directory), {'directory': directory}


def _track_processing_usage(config, operation, stage, asset_ids, *, resume, automatic):
    if resume or automatic:
        return operation
    features = (
        *(('library_scan',) if asset_ids is None and stage in (SCAN_STAGE, ALL_STAGES) else ()),
        *(('library_collection',) if stage in (COLLECT_STAGE, METADATA_STAGE, COVERS_STAGE, ALL_STAGES) else ()),
    )

    def run(job_id):
        finish = product_usage.measure(config, features)
        try:
            result = operation(job_id)
        except Exception:
            finish(False)
            raise
        if result.get('status') in ('complete', 'failed'):
            finish(result['status'] == 'complete')

    return run


def w_library_processing(contract, body, *, resume=False, automatic=False):
    config = settings_file.active()
    if (body or {}).get('action'):
        return _control_action(contract, config, body)
    previous = _current(contract)
    if previous.get('status') in ACTIVE and not resume:
        return public_state(previous)
    if (body or {}).get('retry') is not None:
        _project_pending_issues(contract, previous)
    config, library_id, retry_ids, asset_ids, stage = _scoped_processing_request(
        contract, config, previous, body, resume)
    incremental = (body or {}).get('incremental', False)
    estimate_config, directory_scope = _directory_request(config, previous, body, stage, asset_ids, retry_ids, resume)
    allow_metered = _metered_grant(body, stage, asset_ids)
    recheck = _recheck_grant(body, stage, asset_ids)
    if (body or {}).get('scope') == 'new':
        from .library_new_assets import remember
        remember(contract.db_path, asset_ids)
    if retry_ids is not None and not retry_ids:
        return public_state(previous)
    control = control_for(config)
    mode = _initial_speed(contract, control, previous, body, resume=resume)
    control.request('set_speed', mode=mode)

    def process(job_id):
        try:
            result = process_library(config, contract.db_path, contract.candidate_root, contract.cover_root,
                job_id=job_id, retry_ids=retry_ids, stage=stage, asset_ids=asset_ids, incremental=incremental, library_id=library_id,
                allow_metered=allow_metered, recheck_existing=recheck, **directory_scope,
                # 自动落库与页面写的是同一个 `LedgerDatabase`：进程内写锁在实例上，
                # 另建一个就是在同一个进程里开第二条写入路径。
                database=contract.database,
                resume_state=previous if resume else None,
                speed_mode=control_for(config).mode,
                network=getattr(contract, 'network_reachability', None),
                active=lambda:(contract.library_processing_job.snapshot() or {}).get('job_id') == job_id,
                report=lambda state: contract.library_processing_job.update(job_id, **{
                    key: value for key, value in state.items() if key != 'job_id'}))
            contract.library_processing_job.update(job_id, **{key: value for key, value in result.items() if key != 'job_id'})
            return result
        finally:
            contract.cache_bust()
    # 起步那行字按这一趟真正要做的事写：点了「只扫描」却看到「读取本地资料」，
    # 人会以为点错了。
    labels = {ALL_STAGES: 'library.startAll', SCAN_STAGE: 'library.startScan', COLLECT_STAGE: 'library.startCollect',
              METADATA_STAGE: 'library.startCollect', COVERS_STAGE: 'library.fetchCovers',
              PREVIEWS_STAGE: 'library.startPreviews'}
    estimate_ids = asset_ids if asset_ids is not None else retry_ids
    if incremental:
        from .library_processing import incremental_pending
        estimate_ids = incremental_pending(config, contract.db_path)
    estimate_ids = scoped_assets(config, contract.db_path, library_id, estimate_ids)
    if directory_scope:
        estimate_ids = scoped_assets(estimate_config, contract.db_path, next(iter(estimate_config.library_catalog)), estimate_ids)
    library_name = config.library_catalog.get(library_id, {}).get('name', '')
    work = _track_processing_usage(config, process, stage, asset_ids, resume=resume, automatic=automatic)
    result = contract.library_processing_job.start(
        work, restart=True, initial={**stage_fields(labels[stage]), 'requested_stage': stage,
                                    'library_id': library_id, 'library_name': library_name,
                                    **directory_scope,
                                    **({'allow_metered': True} if allow_metered else {}),
                                    **({'recheck': True} if recheck else {}),
                                    **initial_estimate(estimate_config, contract.db_path, stage, estimate_ids, mode,
                                                       allow_metered=allow_metered)},
        recovery={'stage': stage, 'speed_mode': mode, 'incremental': incremental, 'library_id': library_id,
                  **directory_scope,
                  **({'allow_metered': True} if allow_metered else {}),
                  **({'recheck': True} if recheck else {}),
                  **({'asset_ids': asset_ids or retry_ids}
                                    if asset_ids is not None or retry_ids is not None else {})})
    if not resume:
        control.select_next_mode(None)
    return public_state(result)
