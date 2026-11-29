"""整理端点：预览、执行、回滚上一批（ADR-0039）。

预览只读，执行与回滚是真实 ledger 写入，所以它们不进 `READ_ONLY_POST_ROUTES`——
只读端那份账本是复制来的，改了路径就是一处合不回去的分叉。

执行走后台任务：几千行改名在 115 挂载上是分钟级的事，HTTP 等不住。互斥、进度和
「这一批什么时候跑的、动了多少」都落在任务中心那张表里。
"""
from __future__ import annotations

import json
import sqlite3
import time
from contextlib import nullcontext
from pathlib import Path

from . import interface_text, junk, ledger_backups, organize
from .media_sources import SCANNABLE_LOCATIONS
from .organize_templates import PLACEHOLDERS, TemplateError, example_path, validate_template
from .platform import location_roots
from .scripting import verify_after_write
from .system_language import interface_language
from .web_settings import organize_templates
from .task_stages import stage as stage_fields
from .user_messages import UserInterruptedError, UserValueError

#: 界面上能整理的来源。`online` 是追更抓来的东西，不在任何一个媒体根下面。
ORGANIZE_LOCATIONS = SCANNABLE_LOCATIONS


def _templates(contract, body) -> tuple[str, str, str]:
    """取出这一次要用的来源与两份模板；模板缺省时用账本里存着的那一份。"""
    location = str(body.get("location") or "").strip()
    if not location:
        raise UserValueError("api.organize.sourceMissing")
    if location not in ORGANIZE_LOCATIONS:
        raise UserValueError("api.organize.unknownSource", {"location": location})
    stored = organize_templates(contract).get(location, {})
    file_template = body.get("file_template")
    dir_template = body.get("dir_template")
    file_template = stored.get("file", "") if file_template is None else str(file_template)
    dir_template = stored.get("dir", "") if dir_template is None else str(dir_template)
    return (location, validate_template(file_template),
            validate_template(dir_template, directory=True))


def _language(args) -> str:
    """示例路径用哪种语言的示例字段：界面传来的 `language`，认不出时用 zh-CN。"""
    return interface_language((args or {}).get("language")) or interface_text.SOURCE_LANGUAGE


def _failed_cloud_batch(contract, latest):
    """匹配失败任务的原计划、批次和唯一一项待核对的正向移动。"""
    from .job_recovery import read
    from .organize_clouddrive import UnconfirmedMove

    saved = read(contract.db_path, 'organize')
    checkpoint = saved.get('checkpoint') or {}
    request = saved.get('request') or {}
    stamp = checkpoint.get('batch_stamp')
    plan = checkpoint.get('plan') or {}
    continuation = request.get('continuation') or {}
    if (saved.get('status') != 'failed' or request.get('action') != 'apply' or request.get('location') != 'pikpak'
            or not stamp or latest is None or latest.name != f'organize-{stamp}.json'):
        return None
    if checkpoint.get('error_code') != UnconfirmedMove.CODE and continuation.get('batch_stamp') != stamp:
        return None
    evidence = _pending_planned_move(latest, stamp, plan)
    if evidence is None:
        return None
    pending, checked = evidence
    return request, {'batch_stamp': stamp, 'plan': plan, 'pending': pending, 'checked': checked}


def _pending_planned_move(latest, stamp, plan):
    try:
        receipt = json.loads(latest.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return None
    if not isinstance(receipt, dict):
        return None
    pending = receipt.get('pending') or {}
    if (receipt.get('stamp') != stamp or not isinstance(pending, dict) or len(pending) != 1
            or receipt.get('restored_count')):
        return None
    asset_id, intent = next(iter(pending.items()))
    if not isinstance(intent, dict) or not isinstance(intent.get('cloud'), dict):
        return None
    cloud = intent['cloud']
    if (type(cloud.get('step')) is not int or type(cloud.get('size')) is not int
            or cloud.get('restoring') or intent.get('compensating')):
        return None
    matches = [row for row in plan.get('rows', ()) if str(row.get('asset_id')) == asset_id]
    if (len(matches) != 1 or matches[0].get('location') != 'pikpak'
            or matches[0].get('action') not in ('move', 'rename')
            or (matches[0].get('current_path'), matches[0].get('target_path'))
            != (intent.get('from'), intent.get('to'))):
        return None
    return pending, len(receipt.get('entries', ())) + len(receipt.get('failures', ()))


def q_organize(contract, args=None) -> dict:
    """整理这一块的当前状态：任务快照、可选来源、占位符说明与上一批。预设的示例路径按 `language` 取示例字段。"""
    language = _language(args)
    # 任务快照摊在顶层：进度组件（`followJobProgress`）认的就是这个形状，
    # 多包一层 `job` 就要在前端再写一遍拆包。
    state = contract.organize_job.snapshot() or {"status": "idle"}
    latest = organize.latest_batch(contract.candidate_root)
    failed = _failed_cloud_batch(contract, latest) if state.get("status") == "failed" else None
    declared = location_roots()
    return {
        **{key: value for key, value in state.items() if key not in ('plan', 'batch_stamp')},
        "status": state.get("status", "idle"),
        "locations": [{"location": location, "roots": list(declared.get(location, ()))}
                      for location in ORGANIZE_LOCATIONS if declared.get(location)],
        "templates": organize_templates(contract),
        "presets": [{**preset, "example": example_path(preset["file"], preset["dir"], language)["example"]}
                    for preset in organize.PRESETS],
        "placeholders": [{"key": key, "label": label} for key, label in PLACEHOLDERS.items()],
        "last_batch": latest.name if latest else "",
        "resume_batch": failed[1]["batch_stamp"] if failed else "",
    }


def q_organize_example(_contract, args=None) -> dict:
    """以示例字段预览模板，保持账本与文件系统只读；示例里的标题、厂牌等按 `language` 取。"""
    args = args or {}
    return example_path(str(args.get("file_template") or ""), str(args.get("dir_template") or ""), _language(args))


def w_organize_preview(contract, body) -> dict:
    """出计划：写一份 CSV，回给界面会变的行（上限 200）与跳过统计。"""
    location, file_template, dir_template = _templates(contract, body)
    path_scope = organize.scope_path(location, body.get('path', ''))
    with contract.read_connection() as connection:
        plan = organize.build_plan(connection, location=location,
                                   file_template=file_template, dir_template=dir_template,
                                   path=path_scope)
    path = organize.plan_path(contract.candidate_root, location)
    organize.write_plan(path, plan["rows"])
    changes = [row for row in plan["rows"] if row["action"] != "skip"]
    return {"ok": True, "location": location, "path": path_scope, "counts": plan["counts"],
            "reasons": plan["reasons"], "reason_codes": plan["reason_codes"], "rows": changes[:200],
            "truncated": len(changes) > 200, "plan_csv": str(path)}


def _run_write(contract, job_id: str, work) -> dict:
    """备份、开一条自己的连接干活、事后自检。

    连接不走 `contract.write_transaction()`：那把写锁在整批期间会一直被握着，而任务
    中心的进度也要拿同一把锁，同一个线程里就是死锁。逐条提交让每个事务都很短，
    并发的普通写入照常进行。
    """
    name = f"ledger.pre-organize-{time.strftime('%Y%m%d-%H%M%S')}-{job_id}.db"
    with ledger_backups.organize_backup(Path(contract.db_path), contract.candidate_root,
                                        name) as backup:
        connection = sqlite3.connect(str(contract.db_path), timeout=30)
        connection.row_factory = sqlite3.Row
        try:
            before, _ = verify_after_write(connection)
            if before != 'ok':
                raise RuntimeError(f'ledger integrity check failed before writing: integrity={before}')
            baseline = {tuple(row) for row in connection.execute('PRAGMA foreign_key_check')}
            result = work(connection)
            integrity, _ = verify_after_write(connection)
            introduced = {tuple(row) for row in connection.execute('PRAGMA foreign_key_check')} - baseline
        finally:
            connection.close()
            contract.cache_bust()
    if integrity != "ok" or introduced:
        raise RuntimeError(
            f"ledger integrity check failed after writing: integrity={integrity} "
            f"new_foreign_keys={len(introduced)}")
    return {**result, "backup": str(backup), 'existing_foreign_keys': len(baseline)}


def w_organize_apply(contract, body) -> dict:
    """按确认过的范围与可选模板执行整理，计划由服务端核对。"""
    if body.get("confirm") is not True:
        raise UserValueError("api.organize.confirmRequired")
    from .job_recovery import current_job_id
    continuation = body.get('continuation') if current_job_id.get() else None
    if not current_job_id.get() and (contract.organize_job.snapshot() or {}).get('status') != 'running':
        organize.check_pending_cloud_batch(contract.candidate_root, '')
    location, file_template, dir_template = _templates(contract, body)
    path_scope = organize.scope_path(location, body.get('path', ''))
    return _start_apply(contract, location, file_template, dir_template, path_scope,
                        continuation=continuation, recovering=bool(current_job_id.get()))


def w_organize_resume(contract, body) -> dict:
    """用失败批次自己的请求和回执接续同一份计划。"""
    if body.get('confirm') is not True:
        raise UserValueError('api.organize.confirmRequired')
    failed = _failed_cloud_batch(contract, organize.latest_batch(contract.candidate_root))
    if failed is None or failed[1]['batch_stamp'] != body.get('batch_stamp'):
        raise UserValueError('api.organize.resumeUnavailable')
    request, continuation = failed
    location, file_template, dir_template = _templates(contract, request)
    path_scope = organize.scope_path(location, request.get('path', ''))
    return _start_apply(contract, location, file_template, dir_template, path_scope,
                        continuation=continuation)


def _start_apply(contract, location, file_template, dir_template, path_scope, *,
                 continuation=None, recovering=False):
    job = contract.organize_job
    initial = {**stage_fields('organize.checkingPlan'), 'location': location, 'path': path_scope}
    request = {'confirm': True, 'location': location, 'file_template': file_template,
               'dir_template': dir_template, 'path': path_scope, 'action': 'apply'}
    if continuation:
        initial.update(plan=continuation['plan'], batch_stamp=continuation['batch_stamp'],
                       checked=continuation['checked'], total=continuation['plan']['counts']['change'])
        # 安装预约期间可能先排队，恢复请求本身也要保有原计划和提交回执。
        request['continuation'] = continuation

    def work(job_id: str) -> None:
        snapshot = job.snapshot() or {}
        batch_stamp = snapshot.get('batch_stamp') or f"{time.strftime('%Y%m%d-%H%M%S')}-{job_id}"
        roots = [(location, path_scope)] if path_scope else [(location, root) for root in location_roots()[location]]
        saved_plan = snapshot.get('plan')

        def run(connection):
            def build():
                return organize.build_plan(connection, location=location, file_template=file_template,
                                           dir_template=dir_template, path=path_scope)
            plan = saved_plan
            sessions = nullcontext({})
            if location == 'pikpak':
                from .organize_cloud_batch import file_writers
                organize.check_pending_cloud_batch(contract.candidate_root, batch_stamp)
                plan = plan or build()
                moves = ((row['current_path'], row['target_path'], location) for row in plan['rows']
                         if row['action'] in ('move', 'rename'))
                sessions = file_writers(moves, location_roots())
            with sessions as writers:
                if saved_plan is None:
                    checked = junk.isolate(contract.database, roots=roots)
                    job.update(job_id, junk_isolated=checked['isolated'], junk_review=checked['review'])
                    if plan is None or checked['isolated']:
                        plan = build()
                    if not job.checkpoint(job_id, plan=plan, batch_stamp=batch_stamp):
                        raise UserInterruptedError("errors.webOrganize.stopped")
                job.update(job_id, total=plan['counts']['change'], **stage_fields('organize.running'))
                resume_pending = None
                if continuation:
                    receipt_path = organize.batch_log_dir(contract.candidate_root) / f'organize-{batch_stamp}.json'
                    receipt = json.loads(receipt_path.read_text(encoding='utf-8'))
                    if receipt.get('stamp') != batch_stamp:
                        raise UserValueError('api.organize.resumeUnavailable')
                    if not recovering or receipt.get('resuming_failed_cloud') is not True:
                        resume_pending = continuation['pending']
                result = organize.apply_plan(connection, plan['rows'], generated_root=contract.candidate_root,
                                             stamp=batch_stamp, cloud_writers=writers, resume_pending=resume_pending,
                                             progress=lambda **fields: job.checkpoint(job_id, **fields))
                return {**result, 'counts': plan['counts']}

        result = _run_write(contract, job_id, run)
        job.update(job_id, **result, status="complete",
                   completed_at=time.time())

    started = job.start(work, restart=True, initial=initial, recovery=request)
    return {key: value for key, value in started.items() if key not in ('plan', 'batch_stamp')}


def w_organize_rollback(contract, body) -> dict:
    """把上一批整理原样退回去。"""
    if body.get("confirm") is not True:
        raise UserValueError("api.organize.rollbackConfirmRequired")
    from .job_recovery import current_job_id, read
    saved = read(contract.db_path, 'organize') if current_job_id.get() else {}
    batch = (saved.get('checkpoint') or {}).get('rollback_batch')
    latest = (organize.batch_log_dir(contract.candidate_root) / batch if batch
              else organize.latest_batch(contract.candidate_root))
    if latest is None:
        raise UserValueError("api.organize.noBatchToRollBack")
    job = contract.organize_job

    def work(job_id: str) -> None:
        if not job.checkpoint(job_id, rollback_batch=latest.name):
            raise UserInterruptedError("errors.webOrganize.rollbackStopped")
        if not latest.exists():
            job.update(job_id, status='complete', restored=0, failed=0)
            return
        result = _run_write(contract, job_id, lambda connection: organize.rollback_batch(
            connection, latest, verify_cloud=True, progress=lambda **fields: job.checkpoint(job_id, **fields)))
        job.update(job_id, **result, status="complete", completed_at=time.time())

    return job.start(work, restart=True,
                     initial={**stage_fields('organize.rollingBack'), "batch": latest.name},
                     recovery={'confirm': True, 'action': 'rollback'})


__all__ = ["ORGANIZE_LOCATIONS", "TemplateError", "q_organize", "w_organize_apply",
           "w_organize_preview", "w_organize_resume", "w_organize_rollback"]
