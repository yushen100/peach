/* 名册的多选：进了右上角的多选模式才显示勾选与浮条，浮条上先是「全选」，再是写入键。
 *
 * 索引页的名册与资料页的名册视图（事务所旗下艺人、片商旗下厂牌）共用这一份。选择集归页面，
 * 按实体 id 记；多选模式关掉时清空。 */
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { SelectionDock } from '../components/selection-dock';
import { toastHost } from './tag-operations';
import { rosterActions, type RosterKind } from './roster-actions';
import { CatalogAssignment, type MembershipKind, type MembershipTarget } from './catalog-membership';
import type { IndexPerson } from './index-data';
import { t } from '../../i18n';

const personId = (item: IndexPerson) => item.entity_id ?? item.id ?? 0;

/** 名册格要的那一份：此刻选了谁、点一格怎么切换。不在多选模式时是 `undefined`，格子照常打开资料页。 */
export interface RosterPicks {
  picked: ReadonlySet<number>;
  toggle(id: number): void;
}

export function useRosterSelection(selectMode: boolean, items: readonly IndexPerson[]) {
  const [picked, setPicked] = useState<ReadonlySet<number>>(new Set());
  useEffect(() => { if (!selectMode) setPicked(new Set()) }, [selectMode]);
  const picks = useMemo<RosterPicks | undefined>(() => selectMode ? {
    picked,
    toggle: (id) => setPicked((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    }),
  } : undefined, [picked, selectMode]);
  const chosen = useMemo(() => items.filter((item) => picked.has(personId(item))), [items, picked]);
  const rectangle = (keys: string[], add: boolean) => setPicked(current => new Set([...(add ? current : []), ...keys.map(Number)]));
  return { picks, chosen, rectangle, clear: () => setPicked(new Set()), setAll: (on: boolean) => setPicked(new Set(on ? items.map(personId) : [])) };
}

export function RosterDock({ kind, hiddenView, selection, total, visible, exit, membershipKind }: {
  kind: RosterKind; hiddenView: boolean; selection: ReturnType<typeof useRosterSelection>; total: number;
  visible: boolean;
  /** 「退出」键；资料页没有，退出走右上角的多选开关。 */
  exit?(): void;
  membershipKind?: Exclude<MembershipKind, 'tag'>;
}) {
  const { chosen, clear, setAll } = selection;
  const [assignment, setAssignment] = useState<MembershipTarget[] | null>(null);
  const targets = chosen.filter(item => item.entity_kind == null || item.entity_kind === membershipKind)
    .map(item => ({ id: personId(item), name: item.k })).filter(item => item.id);
  const canAssign = targets.length > 0 && targets.length === chosen.length && (membershipKind === 'performer' || targets.length === 1);
  const all = total > 0 && chosen.length === total;
  const actions = useMemo(() => rosterActions(kind, hiddenView), [kind, hiddenView]);
  const dockActions = actions.flatMap(action => {
    const isFollow = action.key === 'follow' || action.key === 'unfollow';
    const items = isFollow ? chosen.filter(item => !!item.following === (action.key === 'unfollow')) : chosen;
    if (isFollow && !items.length) return [];
    const label = isFollow && chosen.length !== items.length
      ? t(action.key === 'follow' ? 'catalog:membership.followRemaining' : 'catalog:membership.unfollowMatching', { count: items.length })
      : action.label;
    return [{ action: { ...action, label }, items, host: toastHost, done: clear }];
  });
  return <>
    <SelectionDock visible={visible} label={t('catalog:rosterActions.dockLabel')}
      count={t('catalog:rosterActions.selectedCount', { count: chosen.length })}
      actions={dockActions}
      leading={<><Button size="small" variant="secondary" disabled={!total} onClick={() => setAll(!all)}>
        {all ? t('catalog:rosterActions.deselectAll') : t('catalog:rosterActions.selectAll')}</Button>
      {membershipKind && !hiddenView ? <Button size="small" variant="secondary" disabled={!canAssign}
        onClick={() => setAssignment(targets)}>
        <span data-copy-key="catalog.membership.addVideos">{t('catalog:membership.addVideos')}</span>
      </Button> : null}
      </>}>
      {exit ? <Button size="small" variant="ghost" onClick={exit}>{t('catalog:rosterActions.exit')}</Button> : null}
    </SelectionDock>
    {assignment && membershipKind ? <CatalogAssignment kind={membershipKind} targets={assignment}
      close={() => setAssignment(null)} onAdded={clear} /> : null}
  </>;
}
