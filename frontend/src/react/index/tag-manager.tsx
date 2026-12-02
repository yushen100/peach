/* 标签管理：预览影响范围，确认后提交；来源证据与隐藏决定由服务端保存。 */
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { Button } from '@/components/base/buttons/button';
import { apiGet } from '../../api';
import { tagSkeletonHtml, TAG_PAGE_SIZES } from '../../tag-skeleton';
import { DataTableFooter } from '../components/table-controls';
import { useTagPageBounds, useTagPagination } from './tag-pagination';
import { FilterActionButton } from '../components/filter-glass';
import { IndexTablePanel } from './index-list';
import { IndexSearch } from './index-search';
import { Note } from '../components/note';
import { enterPageSelection, exitPageSelection, usePageSelection } from '../components/page-selection';
import { SelectionDock } from '../components/selection-dock';
import { useAction } from '../settings/use-action';
import { ONLINE_TAG_CATEGORIES, TAG_CATEGORIES, indexOrder, tagGroups, type TagView } from './index-data';
import { TAG_SUGGEST, TagAlphabet, TagCloud, TagFilters, TagList } from './index-tags';
import { TagEditor, useTagStatusCounts, confirmTagOperation, managedTagId, previewTagOperation, toastHost, tagBlockScopeLabel, tagOperation, type Command, type EditorOperation, type ManagedTag, type TagId, type TagScope } from './tag-operations';
import { contentTrashAction } from './roster-actions';
import { CatalogAssignment, type MembershipTarget } from './catalog-membership';
import { t } from '../../i18n';

export type { ManagedTag } from './tag-operations';
interface TagInventory { items: ManagedTag[]; duplicate_groups: number[][]; total: number; categories: Record<string, number> }

export function TagManager({ search, onSearch, category = 'all', view = 'cloud', onCategory, onView, onJump, scope = 'local', state = 'active' }:
  { search?: string; onSearch?(q: string): void; category?: string; view?: TagView; scope?: TagScope; onCategory?(category: string): void; onView?(view: TagView): void; onJump?(at: number): void;
    /** 从标签页平时那排状态药丸点进来时，直接落在「已隐藏」或「已屏蔽内容」。 */
    state?: 'active' | 'hidden' | 'blocked' }) {
  const online = scope === 'online';
  const root = useRef<HTMLElement>(null);
  const [localSearch, setLocalSearch] = useState('');
  const [localCategory, setLocalCategory] = useState(category);
  const [localView, setLocalView] = useState(view);
  const activeCategory = onCategory ? category : localCategory;
  const activeView = onView ? view : localView;
  const [listSort, setListSort] = useState<SortingState>([]);
  const sort = activeView === 'list' ? indexOrder(listSort) : undefined;
  const query = search ?? localSearch;
  const [hidden, setHidden] = useState(state === 'hidden');
  const [blocked, setBlocked] = useState(state === 'blocked');
  const counts = useTagStatusCounts(scope);
  const inventoryOrder = activeView === 'alphabet' ? 'alphabet' : 'cloud';
  const filter = JSON.stringify([scope, query, activeCategory, inventoryOrder, hidden, blocked]);
  const { pagination, onChange: changePage } = useTagPagination(JSON.stringify([filter, sort]));
  const params = new URLSearchParams({ limit:String(pagination.pageSize), offset:String(pagination.pageIndex * pagination.pageSize),
    q:query, category:activeCategory, view:inventoryOrder, state:blocked ? 'blocked' : hidden ? 'hidden' : 'active', scope });
  if (sort) params.set('sort', sort);
  const inventory = useQuery({ queryKey:['tag-management', scope, 'page', params.toString()],
    queryFn:({ signal }) => apiGet<TagInventory>(`/api/tag-management?${params}`, signal) });
  useTagPageBounds(inventory.data?.total, pagination, changePage);
  const [selection, setPicked] = useState<ReadonlyMap<string, ManagedTag>>(new Map());
  useEffect(() => { setPicked(new Map()) }, [filter]);
  /* 管理模式的勾选接右上角多选开关：勾了就进入多选，点开关退出时清空。 */
  const selecting = usePageSelection(() => setPicked(new Map()), { topbar: true });
  useEffect(() => { if (selection.size) enterPageSelection() }, [selection]);
  const picked = new Set(selection.keys());
  const [editing, setEditing] = useState<EditorOperation | null>(null);
  const [assignment, setAssignment] = useState<MembershipTarget[] | null>(null);
  const action = useAction();
  const rows = inventory.data?.items || [];
  const visible = rows;
  const categories = (online ? ONLINE_TAG_CATEGORIES : TAG_CATEGORIES).filter(([key]) => key === 'all' || key === activeCategory || inventory.isPending || Number(inventory.data?.categories[key]) > 0);
  const tags = visible.map(row => ({ ...row, label: blocked ? `${row.k} · ${tagBlockScopeLabel(row)}` : row.k }));
  const groups = activeView === 'alphabet' ? tagGroups(tags, key => key) : [];
  const selected = [...selection.values()];
  const run = (command: Command) => { void action.run(command.operation, async signal => {
    const scoped = online ? { ...command, scope } : command;
    const plan = await previewTagOperation(scoped, signal);
    return confirmTagOperation(scoped, plan, signal);
  }, changed => { if (changed) setPicked(new Map()) }) };
  const ids = selected.map(managedTagId);
  const actions = { online, favorites: online, picked, selecting, editProfile: !online,
    ...(online ? { edit: (key: string) => {
      const row = rows.find(row => row.k === key);
      if (row) { setPicked(new Map([[key, row]])); setEditing('rename') }
    } } : {}),
    rectangle: (keys: string[], add: boolean) => setPicked(current => {
      const hits = new Set(keys);
      return new Map([...(add ? current : []), ...visible.filter(row => hits.has(row.k)).map(row => [row.k, row] as const)]);
    }),
    press: (key: string) => setPicked(current => {
      const next = new Map(current); const row = rows.find(row => row.k === key); if (!next.delete(key) && row) next.set(key, row); return next;
    }) };

  return <section ref={root} aria-label={t('catalog:tagManager.label')} data-tag-manager="" className="flex min-w-0 flex-col">
    <TagFilters categories={categories} category={activeCategory} online={online} readout={inventory.data ? t('catalog:peopleIndex.tagCount', { count: inventory.data.total }) : inventory.isError ? '' : undefined}
      letters={groups.map(([letter]) => letter)} view={activeView} onCategory={next => { setLocalCategory(next); onCategory?.(next) }}
      onView={next => { setLocalView(next); onView?.(next) }} onJump={at => onJump ? onJump(at) : root.current?.querySelector(`[data-alpha-group="${at}"]`)?.scrollIntoView({ block:'start', behavior:'smooth' })} status={{ hidden, blocked, ...counts,
        onChange: value => { setHidden(value); setBlocked(false) },
        ...(online ? { onBlocked: () => { setBlocked(true); setHidden(false) } } : {}) }}
      {...(activeView !== 'list' && { search: { value: query, onQuery: onSearch ?? setLocalSearch } })}
      actions={<>
        {online ? <FilterActionButton data-copy-interact="" onPress={() => setEditing('rule')}>
          <span data-copy-key="catalog.tagManager.addRule">{t('catalog:tagManager.addRule')}</span>
        </FilterActionButton> : null}
        {inventory.data?.duplicate_groups.length ? <FilterActionButton busy={action.busy === 'repair'} onPress={() => run({ operation: 'repair', ids: [] })}>{t('catalog:tagManager.mergeDuplicates')}</FilterActionButton> : null}
        {/* 标签还没到时也摆着（按不动），取到以后这一排不再长出一颗键把旁边的挤开。 */}
        {inventory.isPending || visible.length ? <FilterActionButton busy={!visible.length} onPress={() => setPicked(current => new Map([...current, ...visible.map(row => [row.k, row] as const)]))}>{t('catalog:tagManager.selectPage')}</FilterActionButton> : null}
        {picked.size ? <FilterActionButton onPress={exitPageSelection}>{t('catalog:tagManager.clearSelection')}</FilterActionButton> : null}
      </>} />
    <IndexTablePanel list={activeView === 'list'} label={t('catalog:tagManager.label')}
      search={<IndexSearch fullWidth label={t('catalog:tagManager.filterTags')} value={query}
        onQuery={onSearch ?? setLocalSearch} suggest={TAG_SUGGEST} />}>
    {inventory.isPending ? <div dangerouslySetInnerHTML={{ __html:tagSkeletonHtml({ mode:activeView, pageSize:pagination.pageSize, selecting }) }} />
      : inventory.isError ? <Note tone="error" action={<Button variant="secondary" onClick={() => void inventory.refetch()}>{t('catalog:shared.retryNow')}</Button>}>{t('catalog:tagManager.loadFailed')}</Note>
        : visible.length ? (activeView === 'alphabet' ? <TagAlphabet groups={groups} actions={actions} />
          : activeView === 'list' ? <TagList tags={tags} actions={actions} managed sorting={{ value: listSort, onChange: setListSort }} />
            : <TagCloud tags={tags} actions={actions} />)
          : <Note tone="neutral">{t('catalog:tagManager.noMatches')}</Note>}
    {inventory.data ? <div className="mt-5"><DataTableFooter label={t('catalog:tagManager.label')} total={inventory.data.total} pagination={pagination}
      onChange={changePage} unit={t('catalog:peopleIndex.footerUnit')} pageUnit={t('catalog:peopleIndex.footerPageUnit')} pageSizes={TAG_PAGE_SIZES} /></div> : null}
    </IndexTablePanel>
    {action.error ? <Note tone="error">{action.error}</Note> : null}
    <SelectionDock label={t('catalog:tagManager.actions')} count={t('catalog:tagFilters.selectedCount', { count: picked.size })} visible={picked.size > 0}
      actions={[
        ...(!online || hidden ? [{
          action: tagOperation({ operation: hidden ? 'restore' : 'hide', ...(online ? { scope } : {}) },
            hidden ? t('catalog:tagManager.unhide') : t('catalog:tagManager.hide')), items: ids, host: toastHost, done: () => setPicked(new Map()),
        }] : []),
        ...(online && blocked && selected.some(row => row.hidden) ? [{
          action: tagOperation({ operation: 'restore', scope }, t('catalog:tagOperations.unhideTags')),
          items: selected.filter(row => row.hidden).map(managedTagId), host: toastHost, done: () => setPicked(new Map()),
        }] : []),
        ...(online && blocked && selected.some(row => !row.hidden) ? [{
          action: tagOperation({ operation: 'hide', scope }, t('catalog:tagOperations.hideTags')),
          items: selected.filter(row => !row.hidden).map(managedTagId), host: toastHost, done: () => setPicked(new Map()),
        }] : []),
        ...(online && blocked ? [{ action: tagOperation({ operation: 'unblock', scope }, t('catalog:tagManager.unblockContent')),
          items: ids, host: toastHost, done: () => setPicked(new Map()) }] : []),
        /* 本地标签的两种删除分开：删标签本身（关联去掉、作品留着，撤不回），删标签下的作品（进回收站，能撤销）。 */
        ...(online ? [] : [
          { action: contentTrashAction<TagId>(t('catalog:tagManager.deleteContent'), Number,
            (count, assets) => t('catalog:rosterActions.tagTrashConfirm', { count, assets })), items: ids, host: toastHost, done: () => setPicked(new Map()) },
          { action: { ...tagOperation({ operation: 'delete' }), danger: true }, items: ids, host: toastHost, done: () => setPicked(new Map()) },
        ]),
      ]} leading={<>
      {!online && !hidden && selected.length ? <Button variant="secondary" size="small" onClick={() => setAssignment(
        selected.flatMap(row => row.entity_id ? [{ id: row.entity_id, name: row.k }] : []),
      )}>
        <span data-copy-key="catalog.membership.addVideos">{t('catalog:membership.addVideos')}</span>
      </Button> : null}
      {online ? <Button variant="secondary" size="small" disabled={!selected.length || (blocked && selected.length !== 1)}
        onClick={() => setEditing(blocked ? 'editBlock' : 'rule')}>
        <span data-copy-key={blocked ? 'catalog.tagManager.editBlockScopes' : 'catalog.tagManager.setRule'}>
          {t(blocked ? 'catalog:tagManager.editBlockScopes' : 'catalog:tagManager.setRule')}</span>
      </Button> : null}
      <Button variant="secondary" size="small" disabled={selected.length !== 1} onClick={() => setEditing('rename')}>{t('catalog:shared.rename')}</Button>
      <Button variant="secondary" size="small" disabled={selected.length < 2 || (online && new Set(selected.map(row => row.cat)).size > 1)} onClick={() => setEditing('merge')}>{t('catalog:shared.merge')}</Button>
    </>}>
      <Button variant="ghost" size="small" onClick={exitPageSelection}>{t('catalog:tagManager.clearSelection')}</Button>
    </SelectionDock>
    {editing ? <TagEditor key={editing} operation={editing} selected={selected} scope={scope}
      close={() => setEditing(null)} done={() => setPicked(new Map())} /> : null}
    {assignment?.length ? <CatalogAssignment kind="tag" targets={assignment}
      close={() => setAssignment(null)} onAdded={() => setPicked(new Map())} /> : null}
  </section>;
}
