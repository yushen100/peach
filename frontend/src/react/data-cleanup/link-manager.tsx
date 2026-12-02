/* 数据管理页上的「链接管理」。
 *
 * 三份真相三个键（见 `links.ts`）：库里链接的现状、那趟联网检查、那趟删除。检查与删除
 * 各是一趟后台任务，都走 `useBackgroundJob`。检查的结论是页面进来就要看的东西（上一趟判出
 * 的失效链接还等着删），所以画的是当前快照；删除只报本次跟完的那一趟。
 *
 * 结果分两张表不是为了好看：`linktr.ee` 回 403 是挡爬虫、`x.com` 回 500 是临时错误，
 * 链接本身好好的。混成一张会让人顺手把好链接一起删掉，所以「地址已失效」和「本次未
 * 访问成功」各占一张，只有前一张接得上删除。 */
import { writeClipboardText } from '../../ui-kit/clipboard';
import { useEffect, useState, type ReactNode } from 'react';
import { RiCheckboxCircleLine, RiExternalLinkLine, RiFileCopyLine, RiLink, RiRefreshLine } from '@remixicon/react';
import { DeleteIcon } from '../components/action-icons';
import { useQuery } from '@tanstack/react-query';
import { entityPath, esc, firstGrapheme } from '@peach/legacy/core';
import { entityFaceImg } from '@peach/card-art';

import { Button, ButtonLink } from '@/components/base/buttons/button';
import { Chip } from '@/components/base/badges/chip';
import { StatusLabel } from '../components/status-label';
import { QueryErrorNote } from '../components/query-error-note';

import { errorMessage } from '../../api';
import { ErrorExcerpt } from '../activity/error-excerpt';
import { useBackgroundJob } from '../background-job';
import { runBulkAction, type BulkAction } from '../components/bulk-action';
import { DataTable, type DataColumn } from '../components/data-table';
import type { DockAction } from '../components/selection-dock';
import { BoardTabs, TabCount } from '../components/board-tabs';
import { SnapshotStat } from '../components/snapshot-stat';
import { EmptyState } from '../components/empty-state';
import { cardClass } from '../components/card';
import { LINK_OVERVIEW_LAYOUT, LINK_SUMMARY_WIDTH } from '../../cleanup-tool-skeletons';
import { Note } from '../components/note';
import { SiteMark } from '../components/site-mark';
import { ColumnFilterAvatar } from '../components/column-filter-avatar';
import { TaskProgress } from '../components/task-progress';
import { AnimatedNumber } from '../components/animated-number';
import { activityKind } from '../../activity-kinds';
import { spriteGlyph } from '../components/sprite-glyph';
import { LEGACY_AVATAR_IMG } from '../components/legacy-avatar';
import { LinkCheckIcon } from './link-check-icon';
import { queryClient } from '../query';
import { busyProps } from '../settings/use-action';
import {
  checkLine, fetchLinkCheck, fetchLinkPrune, fetchLinkStats, LINK_CHECK_KEY, LINK_KINDS,
  LINK_PRUNE_KEY, LINKS_KEY, pruneText, startLinkCheck, startLinkPrune,
  type LinkCheckState, type LinkPruneState, type LinkRow,
} from './links';
import { jobText, serverLabel } from '../../core/server-text';
import { t } from '../../i18n';
import { linkLabel } from '../../core/stored-values';

const RETRY = spriteGlyph('rotate-cw');

const GONE_HINT = t('cleanup:links.goneHint');
/* 这一组大多是站点拒绝程序访问或一次抖动，换个时间再问一次就通了。 */
const UNCLEAR_HINT = t('cleanup:links.unclearHint');
const PRUNE_HINT = t('cleanup:links.pruneHint');

const count = (value: number | undefined) => Number(value || 0).toLocaleString();

function LinkTable(
  { title, items, hint, picked, onPick, actions, controls, retry, retrying, footer, confirmed = false }:
  {
    title: string; items: LinkRow[]; hint: string;
    picked: readonly number[]; onPick(next: number[]): void; footer?: ReactNode; confirmed?: boolean;
    actions?(chosen: LinkRow[]): readonly DockAction[]; controls?: ReactNode;
    retry?(id: number): void; retrying?: boolean;
  },
) {
  if (!items.length) return null;
  const columns: DataColumn<LinkRow>[] = [
    { id: 'entity', label: t('cleanup:links.columnEntry'), width: 180, min: 128, value: (item) => item.entity,
      filter: { values: item => item.entity, option: (name, item) => ({
        leading: item && <ColumnFilterAvatar person={{ ...item.face, id: item.entity_id, name }}
          kind={item.entity_kind} markId={item.entity_kind === 'studio' || item.entity_kind === 'agency' ? item.id : null} /> }) },
      render: (item) => <a className="flex min-w-24 items-center gap-2 text-text-secondary hover:text-text-primary"
        data-inline-action={item.entity_id && item.entity_kind ? '' : undefined}
        href={item.entity_id && item.entity_kind ? entityPath(item.entity_kind, item.entity, item.entity_id) : undefined} data-link-identity="">
        <span data-link-avatar="" className={`relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium text-text-primary ${LEGACY_AVATAR_IMG}`}
          aria-hidden dangerouslySetInnerHTML={{ __html: `<span>${esc(firstGrapheme(item.entity))}</span>` + entityFaceImg({
            kind: item.entity_kind, id: item.entity_id, hasImage: item.face?.has_image,
            version: item.face?.image_version, focus: item.face?.avatar_focus, thumb: true,
            mark: item.entity_kind === 'studio' || item.entity_kind === 'agency' ? item.id : null,
          }) }} />
        <span className="min-w-0 wrap-anywhere">{item.entity}</span>
      </a> },
    { id: 'kind', label: t('cleanup:shared.type'), width: 128, value: (item) => LINK_KINDS[item.link_kind] || item.link_kind,
      filter: { values: item => item.link_kind, option: kind => ({ label: LINK_KINDS[kind] || kind }) },
      render: (item) => LINK_KINDS[item.link_kind] || item.link_kind },
    { id: 'label', label: t('cleanup:links.columnName'), min: 128, value: (item) => linkLabel(item.label),
      filter: { values: item => linkLabel(item.label) || new URL(item.url).hostname,
        option: (_, item) => ({ leading: item && <SiteMark linkId={item.id} /> }) },
      render: (item) => <span className="flex min-w-24 items-center gap-2" data-link-name="">
        <span className="min-w-0 wrap-anywhere">{linkLabel(item.label) || new URL(item.url).hostname}</span></span> },
    { id: 'note', label: t('cleanup:links.columnResult'), width: 320, min: 192, value: (item) => item.note,
      filter: { values: item => serverLabel(item.note_code ?? '', item.note, item.note_params) },
      render: (item) => <div className="min-w-0 w-full" data-link-result={confirmed ? 'gone' : 'unclear'}>
        {/^(?:HTTP\s+)?[1-5]\d{2}$/.test(item.note.trim())
          ? <StatusLabel tone={confirmed || /^(?:HTTP\s+)?5\d{2}$/.test(item.note.trim()) ? 'error' : 'warning'} data-link-code="">{item.note.trim()}</StatusLabel>
          : <div className="flex flex-col items-start gap-1"><StatusLabel tone={confirmed ? 'error' : 'warning'}>{confirmed ? t('cleanup:links.dead') : t('cleanup:links.inconclusive')}</StatusLabel>
              <ErrorExcerpt text={serverLabel(item.note_code ?? '', item.note, item.note_params)} className="tabular-nums text-text-secondary" /></div>}
        {!confirmed && item.temporary && item.attempts
          ? <span data-link-rechecked="" className="mt-1 block text-body-2-regular text-text-secondary">{t('cleanup:links.rechecked', { count: item.attempts })}</span>
          : null}
      </div> },
    { id: 'url', label: t('cleanup:links.columnUrl'), width: 360, min: 180, value: (item) => item.url,
      filter: { values: item => new URL(item.url).hostname,
        option: (_, item) => ({ leading: item && <SiteMark linkId={item.id} /> }) },
      render: (item) => <a href={item.url} target="_blank" rel="noopener noreferrer" title={item.url} data-link-address=""
        className="flex min-w-0 items-center gap-1 text-text-secondary hover:text-text-primary">
        <SiteMark linkId={item.id} />
        <span data-middle-truncate data-external-link-label="" className="min-w-0 truncate">{item.url}</span>
        <RiExternalLinkLine aria-hidden className="size-(--icon-inline) shrink-0" />
      </a> },
  ];
  return (
    <div className="min-w-0" data-link-results={confirmed ? 'gone' : 'unclear'}>
      <DataTable preferenceId={confirmed ? 'links-dead' : 'links-unreached'} label={title} items={items} columns={columns} rowId={(item) => String(item.id)}
        searchText={item => [item.entity, linkLabel(item.label), item.url].join(' ')}
        description={hint} unit={t('cleanup:links.unit')} footerActions={footer}
        rowLabel={(item) => t('cleanup:links.rowLabel', { entity: item.entity, link: linkLabel(item.label) || item.url })}
        selected={picked.map(String)} onSelected={(ids) => onPick(ids.map(Number))}
        contextOperations={(item) => [
          { id: 'copy', label: t('cleanup:links.copyLink'), icon: RiFileCopyLine, run: () => writeClipboardText(item.url) },
          ...(retry ? [{ id: 'retry', label: t('manage:shared.retryNow'), icon: RiRefreshLine,
            disabled: retrying, run: () => retry(item.id) }] : []),
        ]}
        actions={(chosen) => actions?.(chosen) ?? []} controls={() => controls} />
    </div>
  );
}

export function LinkManager() {
  const stats = useQuery({ queryKey: LINKS_KEY, queryFn: ({ signal }) => fetchLinkStats(signal) });
  const [group, setGroup] = useState<'gone' | 'unclear' | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [gonePicked, setGonePicked] = useState<number[]>([]);
  const prune = useBackgroundJob<LinkPruneState, { checkId: string; ids?: number[] }>({
    queryKey: LINK_PRUNE_KEY,
    queryFn: ({ signal }) => fetchLinkPrune(signal),
    start: startLinkPrune,
    /* 删完之后库里的链接少了，那两块读数跟着重取。 */
    onFinish: () => {
      void queryClient.invalidateQueries({ queryKey: LINKS_KEY, exact: true });
      void queryClient.invalidateQueries({ queryKey: LINK_CHECK_KEY, exact: true });
    },
  });
  const check = useBackgroundJob<LinkCheckState, { retry?: readonly number[]; checkId?: string }>({
    queryKey: LINK_CHECK_KEY,
    queryFn: ({ signal }) => fetchLinkCheck(signal),
    start: startLinkCheck,
    /* 又起了一趟检查：上一趟删除的回执说的是旧清单，勾选的行号也不再指向任何东西。 */
    onStarted: () => { prune.dismiss(); setPicked([]); setGonePicked([]) },
  });

  const state = check.job;
  const checkId = state?.check_id ?? '';
  useEffect(() => { setPicked([]); setGonePicked([]); setGroup(null) }, [checkId]);

  const running = check.running || check.start.isPending;
  const removing = prune.running || prune.start.isPending;
  const pruneJob = prune.running ? prune.job : undefined;
  const actionsReady = !!check.job && !!prune.job;
  const done = state?.status === 'complete';
  const gone = state?.gone ?? [];
  const unclear = state?.unclear ?? [];
  const active = group ?? (gone.length ? 'gone' : 'unclear');
  const retryable = done ? unclear : [];
  const selectedRetryable = retryable.filter((item) => picked.includes(item.id)).map((item) => item.id);
  const info = stats.data;
  const hosts = (info?.top_hosts ?? []).slice(0, 3);

  const run = (retry?: readonly number[]) => {
    if (!actionsReady || running || removing || (retry && !retry.length)) return;
    check.start.mutate(retry ? { retry, checkId } : {});
  };
  /* 删除是一趟后台任务，结论由任务那块回执说；删了撤不回，弹窗写明。`all` 时不带 id，删整份清单。 */
  const removeGone = (label: string, all = false): BulkAction<LinkRow> => ({
    key: all ? 'prune-all' : 'prune', label, reversal: 'irreversible', danger: true, holdToConfirm: true,
    confirm: (rows) => ({ title: t('cleanup:links.deleteDead'), danger: true,
      body: t('cleanup:links.deleteDeadBody', { count: rows.length }) }),
    run: async (rows) => { await prune.start.mutateAsync({ checkId, ids: all ? undefined : rows.map((row) => row.id) }) },
    receipt: () => '',
  });
  const host = { receipt: () => {} };
  const removeAll = () => {
    if (!actionsReady || running || removing || !gone.length) return;
    void runBulkAction(removeGone(t('cleanup:links.deleteDead'), true), gone, host);
  };

  /* 删除那一趟跑完，结论就是那一句回执：旧清单里的行已经删掉或者确认保留了。 */
  const pruned = removing || prune.start.isError ? null : prune.outcome;
  const startError = check.start.error ?? prune.start.error;
  let progress: ReactNode = null;
  let result: ReactNode = null;
  if (pruned?.status === 'failed') {
    result = <Note tone="error" title={t('cleanup:links.pruneIncomplete')} action={
      <ButtonLink href="/tasks" size="small" variant="secondary">
        <span data-copy-key="shell.routeTitle.tasks">{t('shell:routeTitle.tasks')}</span>
      </ButtonLink>
    }>{jobText(pruned, 'error') || t('cleanup:links.checkTaskLog')}</Note>;
  } else if (pruned && !gone.length && !unclear.length) {
    result = <Note tone="success" title={t('cleanup:links.pruneDone')}>{pruneText(pruned)}</Note>;
  } else if (startError) {
    result = <Note tone="error" title={t('cleanup:links.checkFailed')}>{errorMessage(startError)}</Note>;
  } else if (check.query.isError) {
    result = <QueryErrorNote titleKey="cleanup:links.checkStatusFailed" query={check.query} />;
  } else if (state?.status === 'failed') {
    result = <Note tone="error" title={t('cleanup:links.checkFailed')} action={
      <ButtonLink href="/tasks" size="small" variant="secondary">
        <span data-copy-key="shell.routeTitle.tasks">{t('shell:routeTitle.tasks')}</span>
      </ButtonLink>
    }>{jobText(state, 'error') || t('cleanup:links.checkTaskLog')}</Note>;
  } else if (state && state.status !== 'idle') {
    const reading = checkLine(state);
    progress = <>
      {state.status === 'running'
        ? <TaskProgress embedded kind={activityKind('link-check')} label={reading}
            labelContent={state.total ? <AnimatedNumber value={reading} /> : reading}
            value={Math.min(state.checked || 0, state.total || 0)} total={state.total} />
        : null}
      {removing
        ? <TaskProgress embedded kind={activityKind('link-prune')} label={jobText(pruneJob) || t('cleanup:links.pruning')}
            value={pruneJob?.checked} total={pruneJob?.total} />
        : null}
    </>;
    const pickedLabel = t('cleanup:links.retrySelected', { count: selectedRetryable.length });
    result = done || gone.length || unclear.length ? (
      <div className="flex min-w-0 flex-col gap-3">
        {pruned?.status === 'complete' ? <Note tone="success" title={t('cleanup:links.pruneDone')}>{pruneText(pruned)}</Note> : null}
        {gone.length || unclear.length ? <>
          <BoardTabs<'gone' | 'unclear'> label={t('cleanup:links.columnResult')} panelPrefix="link-results"
            className="self-start max-w-full" value={active} onChange={setGroup}
            tabs={[
              { value: 'gone', label: t('cleanup:links.dead'), badge: <TabCount value={gone.length} /> },
              { value: 'unclear', label: t('cleanup:links.unreached'), badge: <TabCount value={unclear.length} /> },
            ]} />
          <div role="tabpanel" id="link-results-panel-gone" aria-labelledby="link-results-tab-gone" hidden={active !== 'gone'}>
            {active === 'gone' && (gone.length ? (
              <LinkTable title={t('cleanup:links.dead')} items={gone} hint={GONE_HINT}
                picked={gonePicked} onPick={setGonePicked} confirmed
                footer={done && <>
                  <p className="mr-auto min-w-0 text-caption-1-regular text-text-secondary">{PRUNE_HINT}</p>
                  <Button variant="secondary" disabled={!actionsReady || running} {...busyProps(removing)} onClick={removeAll}>
                    {t('cleanup:links.deleteDeadCount', { count: gone.length })}
                  </Button>
                </>}
                actions={(chosen) => [{ action: removeGone(t('cleanup:links.deleteSelected', { count: chosen.length })),
                  items: chosen, host, disabled: !actionsReady || !done || running || removing,
                  rowAction: { label: t('cleanup:links.deleteDead'), icon: DeleteIcon } }]} />
            ) : <EmptyState size="compact" icon={RiCheckboxCircleLine} title={t('cleanup:links.noDead')}>{null}</EmptyState>)}
          </div>
          <div role="tabpanel" id="link-results-panel-unclear" aria-labelledby="link-results-tab-unclear" hidden={active !== 'unclear'}>
            {active === 'unclear' && (unclear.length ? (
              <LinkTable title={t('cleanup:links.unreached')} items={unclear} hint={UNCLEAR_HINT} picked={picked} onPick={setPicked}
                retry={done ? id => run([id]) : undefined} retrying={!actionsReady || running || removing}
                footer={retryable.length > 0 && (
                  <Button variant="primary" leadingIcon={RETRY} disabled={!actionsReady || removing} {...busyProps(running)}
                    onClick={() => run(retryable.map((item) => item.id))}>{t('cleanup:links.retryAll', { count: retryable.length })}</Button>
                )}
                controls={retryable.length > 0 && (
                  <Button variant="secondary" leadingIcon={RETRY} disabled={!actionsReady || removing || !selectedRetryable.length}
                    {...busyProps(running)} onClick={() => run(selectedRetryable)}>{pickedLabel}</Button>
                )} />
            ) : <EmptyState size="compact" icon={RiCheckboxCircleLine} title={t('cleanup:links.noRetry')}>{null}</EmptyState>)}
          </div>
        </> : done && !pruned ? <EmptyState size="compact" icon={state.total ? RiCheckboxCircleLine : RiLink}
          title={state.total ? t('cleanup:links.checkClear') : t('cleanup:links.nothingChecked')}>
          {state.total ? checkLine(state) : null}
        </EmptyState> : null}
      </div>
    ) : null;
  }

  if (!result && state?.status === 'idle' && info) {
    result = <EmptyState size="compact" icon={RiLink}
      title={info.total ? t('cleanup:links.notChecked') : t('cleanup:links.noLinks')}>
      {info.total ? t('cleanup:links.notCheckedHint') : null}
    </EmptyState>;
  }

  return (
    <section id="link-manager" aria-labelledby="link-manager-title" className="flex min-w-0 scroll-mt-20 flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="link-manager-title" data-copy-key="cleanup.tools.links" data-link-page-heading="">{t('cleanup:tools.links')}</h2>
        <Button data-link-check="" leadingIcon={LinkCheckIcon} disabled={!actionsReady || removing || info?.total === 0}
          {...busyProps(running)} onClick={() => run()}>
          {running ? t('cleanup:links.checking') : done ? t('cleanup:links.checkAgain') : t('cleanup:links.checkLinks')}
        </Button>
      </header>
      {prune.query.isError && <QueryErrorNote titleKey="cleanup:links.pruneStatusFailed" query={prune.query} />}
      {stats.isError ? <QueryErrorNote titleKey="cleanup:links.statsLoadFailed" query={stats} /> : info && (
        <div className={LINK_OVERVIEW_LAYOUT}>
          <div className={LINK_SUMMARY_WIDTH}><SnapshotStat icon={RiLink} label={t('cleanup:links.totalLinks')} figure={count(info.total)}
            meta={t('cleanup:links.entitySpread', { count: info.entities })} /></div>
          {(Object.keys(info.by_kind).length > 0 || hosts.length > 0) && <div className={cardClass({ className: 'flex min-w-0 flex-1 flex-col justify-center gap-3' })}>
            {Object.keys(info.by_kind).length > 0 && <section>
              <h3 data-copy-key="cleanup.links.types" className="mb-2 text-body-2-medium text-text-secondary">{t('cleanup:links.types')}</h3>
              <ul aria-label={t('cleanup:links.types')} className="flex flex-wrap gap-x-5 gap-y-2">
                {Object.entries(info.by_kind).map(([kind, value]) => <li key={kind} className="inline-flex items-center gap-1.5 text-body-2-medium">
                  {LINK_KINDS[kind] || kind}<Chip variant="caption" color="neutral">{count(value)}</Chip>
                </li>)}
              </ul>
            </section>}
            {hosts.length > 0 && <section>
              <h3 data-copy-key="cleanup.links.topSites" className="mb-2 text-body-2-medium text-text-secondary">{t('cleanup:links.topSites')}</h3>
              <ul className="flex min-w-0 flex-wrap gap-x-5 gap-y-2">
                {hosts.map(([host, n]) => <li key={host} data-top-host="" className="inline-flex min-w-0 max-w-full items-center gap-1.5">
                  <a href={`https://${host}`} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-primary">
                    <SiteMark linkId={info.top_host_link_ids?.[host]} /><span className="min-w-0 wrap-anywhere">{host}</span>
                    <RiExternalLinkLine aria-hidden className="size-(--icon-inline) shrink-0" />
                  </a>
                  <Chip variant="caption" color="neutral"><span className="tabular-nums">{count(n)}</span></Chip>
                </li>)}
              </ul>
            </section>}
          </div>}
        </div>
      )}
      <div aria-live="polite" className="flex flex-col gap-3 empty:hidden">{progress}</div>
      <div className="min-w-0 empty:hidden">{result}</div>
    </section>
  );
}
