/* 数据管理页上的「资源同步」：按馆藏记录逐条查找本地磁盘与网盘上的文件，列出文件已不在的
 * 记录、空文件夹和不再被引用的缓存，确认后一起清掉（ADR-0080）。失效记录分两档：带个人记录的
 * 标为已消失、记录留着（ADR-0087），其余永久删除、不进回收站，所以执行键是危险档，确认框写明
 * 哪一档不可撤销。
 *
 * 扫描与清理是两趟后台任务，都走 `useBackgroundJob`。扫描的结论就是那趟任务的终态，所以
 * 结果区画的是当前快照：上一趟扫出来的东西还等着清。那一趟清过之后（`applied`）读数就不是
 * 现状了，结果区改画服务器留着的最近一次清理回执。 */
import { confirmModal, MEDIA_SOURCE_ICONS } from '@peach/legacy/ui';
import { fmtSize } from '@peach/legacy/core';

import { Button, ButtonLink } from '@/components/base/buttons/button';

import { errorMessage } from '../../api';
import { RESOURCE_SYNC_TEXT } from '../../cleanup-tool-skeletons';
import { useBackgroundJob } from '../background-job';
import { Fieldset, FieldsetTitle } from '../components/fieldset';
import { Note } from '../components/note';
import { QueryErrorNote } from '../components/query-error-note';
import { ConnectionStatus } from '../components/connection-status';
import { StatusLabel } from '../components/status-label';
import { TaskProgress } from '../components/task-progress';
import { AnimatedNumber } from '../components/animated-number';
import { activityKind } from '../../activity-kinds';
import { spriteGlyph } from '../components/sprite-glyph';
import { SnapshotStat } from '../components/snapshot-stat';
import { RiDeleteBinLine, RiEyeOffLine, RiFolderLine, RiDatabase2Line } from '@remixicon/react';
import { queryClient } from '../query';
import type { WriterAccess } from '../router/shell-actions';
import { SourceMark } from '../settings/section';
import { busyProps } from '../settings/use-action';
import { TRASH_KEY } from './data-cleanup';
import {
  applyConfirmText, applyLeftovers, applyPlanText, applyText, fetchResourceApply, fetchResourceScan, hasChanges,
  purgeCount, RESOURCE_APPLY_KEY, RESOURCE_SCAN_KEY, scanLine, SOURCE_LABELS, sourceMeta, startResourceApply, startResourceScan,
  type ResourceApplyState, type ResourceScanState,
} from './resource-sync';
import { jobText } from '../../core/server-text';
import { t } from '../../i18n';

const COMPARE = spriteGlyph('git-compare');
const AGAIN = spriteGlyph('rotate-cw');
const APPLY_LABEL = t('cleanup:resourceSync.cleanUpDead');
const STATUS_NOTE = 'px-6 py-3';

/* 结果读数两行各自按卡数等分：来源几个都不折出半行。窄了照顶上那排读数折两列、一列。 */
const RESULT_ROW = 'inline-grid w-full grid-flow-col auto-cols-fr gap-4 max-plain-stat-pair:grid-flow-row'
  + ' max-plain-stat-pair:grid-cols-2 max-plain-stat-single:grid-cols-1';

const count = (value: number | undefined) => Number(value || 0).toLocaleString();

/** 一趟扫描的结论：来源一行，每个来源一张读数卡；要清的三样一行。 */
function ScanResult({ scan, partial = false }: { scan: ResourceScanState; partial?: boolean }) {
  const cache = scan.cache ?? { files: 0, bytes: 0 };
  return (
    <>
      <div className={RESULT_ROW}>
        {(scan.sources ?? []).map((source) => {
          const statusKey = source.online ? 'cleanup:resourceSync.online' : 'cleanup:resourceSync.offline';
          return (
            <SnapshotStat key={source.location} label={SOURCE_LABELS[source.location] || t('cleanup:resourceSync.storageFallback')}
              icon={() => <SourceMark mark={MEDIA_SOURCE_ICONS[source.location] ?? 'database'} />}
              figure={source.online ? t('cleanup:resourceSync.missingCount', { count: Number(source.missing || 0) }) : '—'}
              meta={source.online ? sourceMeta(source) : t('cleanup:resourceSync.skipped', { summary: sourceMeta(source) })}>
              <div className="absolute end-4 top-4">
                <ConnectionStatus online={source.online}>
                  <span data-copy-key={statusKey.replace(':', '.')}>{t(statusKey)}</span>
                </ConnectionStatus>
              </div>
              {source.online && source.unreadable > 0 && <div data-snapshot-status="">
                <StatusLabel tone="warning">{count(source.unreadable)} {t('cleanup:resourceSync.unreadableDirs')}</StatusLabel>
              </div>}
            </SnapshotStat>
          );
        })}
      </div>
      {!partial && <div className={RESULT_ROW}>
        <SnapshotStat icon={RiDeleteBinLine} accent={0} label={t('cleanup:resourceSync.toPurge')} figure={t('cleanup:resourceSync.purgeCount', { count: Number(purgeCount(scan) || 0) })} meta={t('cleanup:resourceSync.purgeHint')} />
        <SnapshotStat icon={RiEyeOffLine} accent={1} label={t('cleanup:resourceSync.toVanish')} figure={t('cleanup:resourceSync.vanishCount', { count: Number(scan.vanish || 0) })} meta={t('cleanup:resourceSync.vanishHint')} />
        <SnapshotStat icon={RiFolderLine} accent={2} label={t('cleanup:resourceSync.emptyDirs')} figure={t('cleanup:resourceSync.emptyDirCount', { count: Number(scan.empty || 0) })} meta={t('cleanup:resourceSync.emptyDirsHint')} />
        <SnapshotStat icon={RiDatabase2Line} accent={3} label={t('cleanup:resourceSync.cache')} figure={t('cleanup:resourceSync.cacheCount', { count: Number(cache.files || 0) })}
            meta={cache.files ? fmtSize(cache.bytes) : ''} />
      </div>}
    </>
  );
}

export function ResourceSyncCard(
  { toast, writeAccess }: { toast(message: string, options?: { warning?: boolean }): void; writeAccess?: WriterAccess },
) {
  const apply = useBackgroundJob<ResourceApplyState, string>({
    queryKey: RESOURCE_APPLY_KEY,
    queryFn: ({ signal }) => fetchResourceApply(signal),
    start: startResourceApply,
    onFinish: (out) => {
      /* 回收站里的失效记录也一并删了：顶上那张回收站读数跟着重取。检查那一份带上了 `applied`。 */
      void queryClient.invalidateQueries({ queryKey: TRASH_KEY, exact: true });
      void queryClient.invalidateQueries({ queryKey: RESOURCE_SCAN_KEY, exact: true });
      if (out.status !== 'complete') return;
      /* 没删的几样是这一轮留下的，能删的已经删了：报警告档、写完成与没处理的数目，不说失败。 */
      const { done, left } = applyLeftovers(out);
      if (left) toast(t('cleanup:resourceSync.applyLeftovers', { done: count(done), count: Number(left || 0) }), { warning: true });
      else toast(t('cleanup:resourceSync.cleaned'));
    },
  });
  const scan = useBackgroundJob<ResourceScanState>({
    queryKey: RESOURCE_SCAN_KEY,
    queryFn: ({ signal }) => fetchResourceScan(signal),
    start: startResourceScan,
    /* 又扫了一趟：上一趟清理的回执说的是旧清单。 */
    onStarted: () => apply.dismiss(),
  });

  const state = scan.start.isPending ? undefined : scan.job;
  const scanning = scan.running || scan.start.isPending;
  const cleaning = apply.running || apply.start.isPending;
  const actionsReady = !!scan.job && !!apply.job;
  const canApply = actionsReady && writeAccess?.readOnly === false;
  const scanned = state?.status === 'complete' || state?.status === 'failed';
  const label = scanning ? t('cleanup:resourceSync.scanning') : scanned ? t('cleanup:resourceSync.scanAgain') : t('cleanup:resourceSync.checkFiles');

  /* 执行那一步只认这次检查的候选，逐条复核后再删；删了就没有撤销。 */
  const runApply = (payload: ResourceScanState) => void confirmModal({
    holdToConfirm: true,
    title: APPLY_LABEL,
    body: applyConfirmText(payload),
    confirmLabel: APPLY_LABEL,
    danger: true,
    onConfirm: () => apply.start.mutateAsync(payload.scan_id || ''),
  });

  const done = scan.start.isPending || scan.start.isError ? null : apply.outcome;
  const receipt = (out: ResourceApplyState) => {
    const partial = applyLeftovers(out).left > 0;
    return (
      <Note tone={partial ? 'warning' : 'success'} title={partial ? t('cleanup:shared.partiallyCompleted') : t('cleanup:resourceSync.cleanupResult')}>
        {applyText(out, fmtSize)}
      </Note>
    );
  };
  let progress = null;
  let result = null;
  if (done?.status === 'failed') {
    result = <Note tone="error" title={t('cleanup:resourceSync.cleanupIncomplete')} action={
      <ButtonLink href="/tasks" size="small" variant="secondary">
        <span data-copy-key="shell.routeTitle.tasks">{t('shell:routeTitle.tasks')}</span>
      </ButtonLink>
    }>{jobText(done, 'error') || t('cleanup:shared.checkTaskLogFiles')}</Note>;
  } else if (done) {
    result = receipt(done);
  } else if (apply.running) {
    progress = <TaskProgress embedded kind={activityKind('resource-apply')} label={jobText(apply.job) || t('cleanup:resourceSync.applying')} />;
  } else if (scan.start.isError) {
    result = <Note tone="error" title={t('cleanup:resourceSync.scanFailed')}>{errorMessage(scan.start.error)}</Note>;
  } else if (scan.query.isError && state) {
    result = <QueryErrorNote titleKey="cleanup:resourceSync.scanStatusUnavailable" query={scan.query} className={STATUS_NOTE} />;
  } else if (state?.status === 'running') {
    const line = scanLine(state);
    progress = (
      <TaskProgress embedded kind={activityKind('resource-scan')} label={line}
        labelContent={state.total_sources ? <AnimatedNumber value={line} /> : line}
        value={state.completed_sources} total={state.total_sources} />
    );
    if (state.sources?.length) result = <ScanResult scan={state} partial />;
  } else if (state?.status === 'failed') {
    result = <>
      {state.sources?.length ? <ScanResult scan={state} partial /> : null}
      <Note tone="error" title={t('cleanup:resourceSync.scanFailed')}>{jobText(state, 'error') || t('cleanup:resourceSync.backgroundScanFailed')}</Note>
    </>;
  } else if (state?.status === 'complete' && state.applied) {
    result = apply.job?.status === 'complete'
      ? receipt(apply.job)
      : <Note tone="neutral" title={t('cleanup:resourceSync.cleanupResult')}>{t('cleanup:resourceSync.alreadyCleaned')}</Note>;
  } else if (state?.status === 'complete') {
    const changes = hasChanges(state);
    result = (
      <>
        <ScanResult scan={state} />
        {changes
          ? <Note tone="neutral" title={t('cleanup:resourceSync.toClean')} action={
              <Button variant="secondary" disabled={!canApply} {...busyProps(cleaning)} onClick={() => { if (canApply) runApply(state) }}>
                {cleaning ? t('cleanup:resourceSync.applyingButton') : APPLY_LABEL}
              </Button>
            }>{applyPlanText(state)}</Note>
          : <p className="mr-auto text-body-regular text-notification-success-foreground">
              {t('cleanup:resourceSync.nothingToClean')}
            </p>}
      </>
    );
  }
  if (apply.start.isError && !done) {
    result = <>{result}<Note tone="error" title={t('cleanup:resourceSync.cleanupFailed')}>{errorMessage(apply.start.error)}</Note></>;
  }

  return (
    <section id="resource-sync" aria-labelledby="resource-sync-title" className="flex scroll-mt-20 flex-col gap-4">
      {writeAccess?.readOnly ? <Note tone="warning" action={writeAccess.writerUrl
        ? <ButtonLink variant="secondary" size="small" href={writeAccess.writerUrl}><span data-copy-key="cleanup.resourceSync.goToPrimary">{t('cleanup:resourceSync.goToPrimary')}</span></ButtonLink>
        : undefined}>{writeAccess.readOnlyMessage}</Note> : null}
      <Fieldset layout="split" labelledBy="resource-sync-title" footer={
        <Button data-resource-scan leadingIcon={scanned && !scanning ? AGAIN : COMPARE} disabled={!actionsReady} {...busyProps(scanning)}
          onClick={() => { if (actionsReady && !scanning) scan.start.mutate() }}>{label}</Button>
      }>
        <FieldsetTitle id="resource-sync-title" gap="small">{t('cleanup:tools.resourceSync')}</FieldsetTitle>
        <p className="max-w-190 text-body-2-regular leading-5 text-text-secondary">
          {RESOURCE_SYNC_TEXT}
        </p>
        <div aria-live="polite" className="mt-4 flex flex-col gap-2 empty:hidden">
          {scan.query.isPending || apply.query.isPending ? <div role="status" aria-label={t('cleanup:resourceSync.statusLoading')} data-skeleton="" className="skeleton-sheen h-6 rounded-md" /> : null}
          {progress}
        </div>
      </Fieldset>
      <div aria-live="polite" className="flex flex-col gap-4 empty:hidden">
        {!scan.job && scan.query.isError ? <QueryErrorNote titleKey="cleanup:resourceSync.scanStatusUnavailable" query={scan.query} className={STATUS_NOTE} /> : null}
        {apply.query.isError ? <QueryErrorNote titleKey="cleanup:resourceSync.applyStatusUnavailable" query={apply.query} className={STATUS_NOTE} /> : null}
        {result}
      </div>
    </section>
  );
}
