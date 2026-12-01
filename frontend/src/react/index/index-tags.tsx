/* 标签页的三块：筛选浮层、正文（字母表或标签云）、所选标签的操作条。
 *
 * 两套词表共用这三块，区别在颜色和去处：本地是 ledger 里的中文标签，按 ledger 的九类着色，
 * 点开回目录按它筛选，选择模式下拼成多标签筛选；在线是关注来源上的 booru 标签，按上游
 * tag_type 着色，点开去「关注 · 这个标签」；选择模式下做隐藏与屏蔽，不拼目录筛选——拿在线标签
 * 去筛目录必然一条不中。 */
import { Radio } from 'react-aria-components';
import type { ReactNode } from 'react';
import { RiPencilLine, RiSearchLine, RiStarLine } from '@remixicon/react';

import { Button } from '@/components/base/buttons/button';
import { Checkbox } from '@/components/base/checkbox/checkbox';

import { AsyncText } from '../components/async-text';
import { TabCount } from '../components/board-tabs';
import { cardClass } from '../components/card';
import { FilterGlassRows, FilterSearch, FilterToolbarControls, useFilterScope } from '../components/filter-glass';
import { GlassSegmentGroup } from '../components/glass-segments';
import { filterAlphabetSkeletonHtml } from '../../filter-controls-skeleton';
import { TAG_VIEWS } from '../../index-skeleton';
import { SUGGEST_KIND_OF, librarySuggest } from '../search/library-suggest';
import { FilterDropdown } from '../components/filter-dropdown';
import { SEGMENTED_GLASS_TRACK, SEGMENT_GLASS } from '../components/segmented';
import { SelectionDock } from '../components/selection-dock';
import { spriteGlyph } from '../components/sprite-glyph';
import { useHorizontalScroller } from '../components/use-horizontal-scroller';
import { EntityActionButton, FavoriteButton } from '../library-shortcuts/shortcut-controls';
import type { Favorite } from '../library-shortcuts/library-shortcuts';
import { tagColorKey, type IndexTag, type TagView } from './index-data';
import { t } from '../../i18n';
import { useWorkContextMenu, type WorkContextOperation } from '../components/work-context-menu';
import { useRectangleSelection, type RectangleCommit } from '../components/rectangle-selection';
import { IndexList, type IndexListSorting } from './index-list';
import { IndexProfileEdit } from './index-profile-edit';

export interface TagEntry extends IndexTag {
  label: string;
}

/** 一枚标签的交互：选择模式下切换选中，否则直接打开。 */
export interface TagActions {
  online: boolean;
  favorites?: boolean;
  edit?(tag: string): void;
  editProfile?: boolean;
  picked: ReadonlySet<string>;
  press(tag: string): void;
  selecting?: boolean;
  rectangle?: RectangleCommit | undefined;
}

const Dot = () => <span aria-hidden data-tag-dot="" className="size-1.75 flex-none rounded-full" />;
const Pencil = spriteGlyph('pencil');
const tagFavorite = (tag: TagEntry, online: boolean): Favorite => ({ kind: 'tag', name: tag.k, favorite: tag.favorite,
  ...(online ? { scope: 'online', tag_id: tag.id || tag.k } : { entity_id: tag.entity_id }) });

function tagEditControl(tag: TagEntry, actions: TagActions) {
  const label = t('catalog:tagFilters.editTag', { name: tag.label });
  if (actions.editProfile && tag.entity_id) return <IndexProfileEdit kind="tag" id={tag.entity_id} name={tag.label} label={label} />;
  return actions.edit ? <EntityActionButton label={label}
    data-rectangle-ignore="" onClick={() => actions.edit?.(tag.k)}><Pencil /></EntityActionButton> : null;
}

function useTagContext() {
  const menu = useWorkContextMenu();
  const context = (anchor: HTMLElement, tag: TagEntry, actions: TagActions) => {
    const operations: WorkContextOperation[] = [
      { id: 'open', label: t('catalog:tagFilters.showResults'), icon: RiSearchLine, run: () => actions.press(tag.k) },
    ];
    const favorite = (anchor.closest('tr') ?? anchor).querySelector<HTMLButtonElement>('[data-favorite]');
    if (favorite?.title) operations.push({ id: 'favorite', label: favorite.title, icon: RiStarLine,
      disabled: favorite.getAttribute('aria-busy') === 'true', run: () => favorite.click() });
    if (actions.edit) operations.push({ id: 'edit', label: t('catalog:tagFilters.editTag', { name: tag.label }),
      icon: RiPencilLine, run: () => actions.edit?.(tag.k) });
    return { key: tag.k, operations };
  };
  return { menu: menu.menu, events: (tag: TagEntry, actions: TagActions) => ({
    onContextMenu: (event: React.MouseEvent<HTMLElement>) => menu.onContextMenu(event, context(event.currentTarget, tag, actions)),
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) menu.onKeyDown(event, context(event.currentTarget, tag, actions));
    },
  }) };
}

/* 一行一枚标签：36px 高、8px 圆角，取的是 Board 排名行那一档身量。nowrap 是省略号的前提，
   少了它长标签改成折行，同一行里的其它标签跟着被拉高，几列各行高度也对不齐。 */
function AlphaTag({ tag, actions }: { tag: TagEntry; actions: TagActions }) {
  const context = useTagContext();
  const pressed = actions.picked.has(tag.k);
  return (
    <div data-rectangle-key={tag.k} className="flex min-w-0 items-center gap-1" {...context.events(tag, actions)}>
    {context.menu}
    <button type="button" data-alpha-tag="" data-rectangle-trigger="" data-k={tag.k} data-tag-cat={tagColorKey(actions.online, tag.cat)}
      aria-pressed={pressed} title={tag.label} onClick={() => actions.press(tag.k)}
      className="flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2.25 rounded-lg px-2.5 text-left text-body-regular text-text-secondary outline-none hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      <Dot />
      <span className="min-w-0 flex-1 truncate">{tag.label}</span>
      <span className="flex-none text-caption-1-regular text-text-secondary">{tag.n.toLocaleString()}</span>
    </button>
    {actions.favorites !== false ? <FavoriteButton item={tagFavorite(tag, actions.online)} /> : null}
    {tagEditControl(tag, actions)}
    </div>
  );
}

/** 字母表：每个首字一张卡，字头是卡的标题，右边挂这一组有几个。`data-alpha-group` 是浮层
 *  下排那排跳转键的落点，卡顶给吸顶的浮层让出位置。 */
export function TagAlphabet({ groups, actions }: { groups: [string, TagEntry[]][]; actions: TagActions }) {
  const rectangle = useRectangleSelection(actions.rectangle, { selecting: Boolean(actions.selecting), start: '[data-alpha-group]' });
  return (
    <div data-alphabet="" className="flex flex-col gap-4" {...rectangle}>
      {groups.map(([letter, tags], at) => (
        <section key={letter} data-alpha-group={at}
          className={cardClass({ radius: 'plain', padding: 'none', className: 'px-5 pt-4 pb-3' })}>
          <h3 className="mb-2 flex items-center text-title-2-medium text-text-primary">
            {letter}<TabCount value={tags.length} />
          </h3>
          <div className="index-tag-list gap-x-4 gap-y-0.5">
            {tags.map((tag) => <AlphaTag key={tag.k} tag={tag} actions={actions} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

const NBSP = String.fromCharCode(0xa0);

/** 标签云：这一页它们是主体，不是附注，所以比卡片上的标签大一档。名字与计数之间隔一个
 *  不断行空格，宽度是名字那一档字号下的一个空格（13px 时约 3.7px）；flex 会吞掉普通空格，
 *  所以用不断行的那一个。 */
export function TagCloud({ tags, actions }: { tags: TagEntry[]; actions: TagActions }) {
  const context = useTagContext();
  const rectangle = useRectangleSelection(actions.rectangle, { selecting: Boolean(actions.selecting) });
  return (
    <div data-tag-cloud="" className="flex flex-wrap gap-1.75" {...rectangle}>
      {context.menu}
      {tags.map((tag) => (
        <span key={tag.k} data-tag-token="" data-rectangle-key={tag.k} data-tag-cat={tagColorKey(actions.online, tag.cat)} {...context.events(tag, actions)}
          className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-lg border p-1">
        <button type="button" data-tag-chip="" data-rectangle-trigger="" data-k={tag.k}
          data-tag-cat={tagColorKey(actions.online, tag.cat)} aria-pressed={actions.picked.has(tag.k)} title={tag.label}
          onClick={() => actions.press(tag.k)}
          className="inline-flex max-w-full min-w-0 cursor-pointer items-center rounded-lg px-2 py-0.5 text-body-2-regular text-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
          <span className="min-w-0 truncate">{tag.label + NBSP}</span>
          <span data-tag-n="" className="text-caption-1-regular opacity-60">{tag.n.toLocaleString()}</span>
        </button>
        {actions.favorites !== false || actions.edit || actions.editProfile ? <span data-tag-actions="" className="inline-flex flex-none items-center gap-1">
          {actions.favorites !== false ? <FavoriteButton item={tagFavorite(tag, actions.online)} /> : null}
          {tagEditControl(tag, actions)}
        </span> : null}
        </span>
      ))}
    </div>
  );
}

export function TagList({ tags, actions, sorting, managed = false }:
  { tags: TagEntry[]; actions: TagActions; sorting?: IndexListSorting | undefined; managed?: boolean }) {
  const context = useTagContext();
  const hasActions = actions.favorites !== false || Boolean(actions.edit || actions.editProfile);
  const selecting = Boolean(actions.selecting);
  return <div data-tag-index-list="">
    {context.menu}
    <IndexList preferenceId={`index-${managed ? 'managed-' : ''}${actions.online ? 'online-' : ''}tags`}
      label={t('catalog:shared.tags')} summary="columnCount" actions={hasActions}
      sorting={sorting} selecting={selecting} onRectangle={actions.rectangle}
      rows={tags.map(tag => ({
        id: tag.k, name: tag.label, count: tag.n, attrs: { 'data-k': tag.k, 'data-rectangle-key': tag.k },
        selected: selecting ? actions.picked.has(tag.k) : undefined, onPress: () => actions.press(tag.k), ...context.events(tag, actions),
        identity: <span className="inline-flex" data-tag-cat={tagColorKey(actions.online, tag.cat)}><Dot /></span>,
        summary: <span className="tabular-nums">{tag.n.toLocaleString()}</span>,
        actions: hasActions ? <div className="flex items-center justify-end gap-1">
          {actions.favorites !== false ? <FavoriteButton item={tagFavorite(tag, actions.online)} /> : null}
          {tagEditControl(tag, actions)}
        </div> : null,
      }))} />
  </div>;
}

/** 状态药丸上的字：不带数量就是名字；数量在取时名字后面跟一小块骨架，取到了换成带数量的那句。 */
function statusLabel(name: string, count: number | null | undefined, counted: (count: number) => string): ReactNode {
  if (count === undefined) return name;
  if (count === null) return <>{name}<span aria-hidden className="skeleton-sheen ml-1.5 inline-block h-3.5 w-4 rounded-md align-middle" /></>;
  return counted(count);
}

const TAG_SUGGEST = { key: 'tags', load: librarySuggest([SUGGEST_KIND_OF.tags!]) };

/** 筛选浮层：上排类型药丸，下排读数、查找、按首字跳转与视图切换。只摆数得到的那几类。 */
export function TagFilters(
  { categories, category, online, readout, letters, view, onCategory, onJump, onView, status, actions, search }: {
    /** 下排的查找：标签名里含这个词的才留下。 */
    search?: { value: string; onQuery(q: string): void };
    categories: readonly (readonly [string, string])[];
    category: string;
    online: boolean;
    /** 还没取到时是 `undefined`，原位摆骨架；取失败是空串。 */
    readout: string | undefined;
    letters: string[];
    view: TagView;
    onCategory(key: string): void;
    onJump(at: number): void;
    onView(view: TagView): void;
    /** 使用中、已隐藏、已屏蔽内容三档；带上数量时药丸上写出来（标签页平时那一排就靠它让人看见挡掉了几个），
     *  `null` 是数量还在取，原位摆骨架。 */
    status?: { hidden: boolean; blocked?: boolean; hiddenCount?: number | null; blockedCount?: number | null;
      onChange(hidden: boolean): void; onBlocked?(): void };
    actions?: ReactNode;
  },
) {
  const alphaScroll = useHorizontalScroller<HTMLElement>();
  const scope = useFilterScope<'active' | 'hidden' | 'blocked'>(status?.blocked ? 'blocked' : status?.hidden ? 'hidden' : 'active');
  const pending = readout === undefined;
  return (
    <FilterGlassRows label={t('catalog:tagFilters.label')} topLabel={t('catalog:tagFilters.tagStatus')} busy={pending}
      panes={scope.pane}
      top={status ? scope.choices(t('catalog:tagFilters.tagStatus'), [
        { key: 'active', label: <span data-copy-key="catalog.tagFilters.inUse">{t('catalog:tagFilters.inUse')}</span>, attrs: { 'data-tag-status': 'active' } },
        { key: 'hidden', label: statusLabel(t('catalog:tagFilters.hidden'), status.hiddenCount,
          count => t('catalog:tagFilters.hiddenCount', { count })), attrs: { 'data-tag-status': 'hidden' } },
        ...(status.onBlocked ? [{ key: 'blocked' as const, label: statusLabel(t('catalog:tagFilters.blockedContent'), status.blockedCount,
          count => t('catalog:tagFilters.blockedCount', { count })), attrs: { 'data-tag-status': 'blocked' } }] : []),
      ], key => key === 'blocked' ? status.onBlocked?.() : status.onChange(key === 'hidden'), false) : null}
      bottom={<>
        <span data-index-readout="" className="flex-none text-caption-1-regular leading-5 whitespace-nowrap text-text-secondary tabular-nums">
          <AsyncText text={readout} busy={readout === undefined}
            placeholder={<span aria-hidden className="skeleton-sheen inline-block h-3.5 w-20 rounded-md" />} />
        </span>
        {search ? <FilterSearch label={t('catalog:tagManager.filterTags')} value={search.value} onQuery={search.onQuery}
          suggest={online ? undefined : TAG_SUGGEST} /> : null}
        {actions}
        {letters.length > 1 ? (
          <nav ref={alphaScroll} aria-label={t('catalog:tagFilters.jumpToLetter')} data-alpha-jump=""
            className="flex min-w-0 gap-0.5 overflow-x-auto overscroll-x-contain">
            {letters.map((letter, at) => (
              <button key={letter} type="button" onClick={() => onJump(at)}
                className="h-8 min-w-8 flex-none cursor-pointer rounded-glass-key px-1.5 text-caption-1-regular leading-5 text-(--glass-text)/60 outline-none hover:bg-(--glass-control-hover) hover:text-(--glass-text) focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                {letter}
              </button>
            ))}
          </nav>
        ) : pending && view === 'alphabet' ? <span className="contents" dangerouslySetInnerHTML={{ __html: filterAlphabetSkeletonHtml() }} /> : null}
        <FilterToolbarControls tools={<GlassSegmentGroup aria-label={t('catalog:tagFilters.tagView')} orientation="horizontal" value={view}
          onChange={(next) => onView(next as TagView)} className={SEGMENTED_GLASS_TRACK}>
          {TAG_VIEWS.map(([value, label, symbol]) => {
            const Glyph = spriteGlyph(symbol);
            return (
              <Radio key={value} value={value} aria-label={label} data-glass-segment="" className={SEGMENT_GLASS}>
                <span title={label} className="contents"><Glyph className="size-4" /></span>
              </Radio>
            );
          })}
        </GlassSegmentGroup>} fields={<FilterDropdown id="index-tag-category" label={t('catalog:tagFilters.tagType')}
          active={category !== 'all'} searchable={false}
          choices={categories.map(([id, label]) => ({ id, label, selected: category === id,
            leading: <span className="flex shrink-0 items-center" data-tag-cat={id === 'all' ? 'all' : tagColorKey(online, id)}><Dot /></span> }))}
          onSelect={onCategory} onClear={category === 'all' ? undefined : () => onCategory('all')} />} sorts={null} />
      </>}
    />
  );
}

/** 所选标签的操作条。三颗键都只动这一屏：「广泛匹配」切的是回目录时按任一还是全部匹配，
 *  「清空」只清本地所选，「显示结果」回目录按所选标签筛选——没有一颗写数据库。 */
export function TagDock(
  { count, match, onMatch, onClear, onApply }:
  { count: number; match: 'any' | 'all'; onMatch(match: 'any' | 'all'): void; onClear(): void; onApply(): void },
) {
  return (
    <SelectionDock visible={count > 0} label={t('catalog:tagFilters.selectionActions')} count={t('catalog:tagFilters.selectedCount', { count: count })} actions={[]}>
      <Checkbox isSelected={match === 'any'} onChange={(on) => onMatch(on ? 'any' : 'all')}>
        <span className="flex flex-col">
          <span className="text-body-medium">{t('catalog:tagFilters.matchAny')}</span>
          <span className="text-caption-1-regular text-text-secondary">{t('catalog:tagFilters.matchAnyHint')}</span>
        </span>
      </Checkbox>
      <Button variant="secondary" size="small" onClick={onClear}>{t('catalog:tagFilters.clearSelection')}</Button>
      <Button variant="primary" size="small" disabled={!count} onClick={onApply}>{t('catalog:tagFilters.showResults')}</Button>
    </SelectionDock>
  );
}
