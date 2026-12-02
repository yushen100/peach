/* 名册网格：艺人、创作者、厂牌、事务所、系列名册和在线来源创作者。
 *
 * 一格人：圆框或竖幅头像、名字、一个读数。四种实体同一副版式、同一条取图链，区别只在
 * 格宽与读数口径。圆框里那段 HTML 由 `card-art` 的 `avatarInner` 拼（有图走图、没图退首字母、
 * 小图按原尺寸摆再糊一圈底），页面不重画一遍；原尺寸取图与补底规则在
 * `web/css/01-base.css` 的 `[data-person-ring]`，量图的是 `installCardArt` 挂在文档上的 `load` 监听。
 * 格底、头像框、首字与读数的配色在同目录的 `index-people.css`。 */
import { useLayoutEffect, useRef, type KeyboardEventHandler, type MouseEventHandler, type ReactNode } from 'react';
import { RiEyeLine, RiEyeOffLine, RiRssLine } from '@remixicon/react';
import { DeleteIcon, OpenDetailsIcon, SelectItemsIcon } from '../components/action-icons';
import { entityDisplayName } from '../../core/entity-names';
import { useEntityNames } from '../use-entity-names';

import { cardClass } from '../components/card';
import { spriteGlyph } from '../components/sprite-glyph';
import type { OnlineAuthor } from '../follow/online-vocab';
import { ENTITY_KINDS, INDEX_TITLES, isCompany, personReadout, type IndexKind, type IndexPerson, type IndexProps, type PeopleLayout } from './index-data';
import { IndexList, type IndexListRow, type IndexListSorting } from './index-list';
import { IndexProfileEdit } from './index-profile-edit';
import type { RosterPicks } from './roster-selection';
import { rosterActions } from './roster-actions';
import { toastHost } from './tag-operations';
import { runBulkAction } from '../components/bulk-action';
import { useWorkContextMenu, type WorkContextOperation } from '../components/work-context-menu';
import { serverLabels } from '../../core/server-text';
import { t } from '../../i18n';

/* 平移挂在圆框上而不是 img 上：竖幅裁到 3:4 时几何居中会切掉脸，而 img 由遗留层拼，
   只能从容器这一侧改。放大反过来只能挂在 img 上，所以脸框由 `avatarInner` 贴到 img 上。
   放大是把 img 撑得比框还宽再负偏移，Preflight 给 img 的 `max-width:100%` 会把它压回框宽，
   脸就被挤到一边，所以这里撤掉那一条；原尺寸摆的小图另由 `[data-native-small]` 收住。 */
function Ring({ html, face, company, layout }: { html: string; face?: string; company: boolean; layout: PeopleLayout }) {
  const ring = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (face) ring.current?.style.setProperty('--face', face);
    else ring.current?.style.removeProperty('--face');
  }, [face]);
  const shape = layout === 'list' ? (company ? 'size-8 rounded-md' : 'size-8 rounded-full')
    : layout === 'compact' ? 'size-17.5 rounded-full'
      : company ? 'aspect-square w-full rounded-2lg' : 'aspect-3/4 w-full rounded-2lg';
  const font = layout === 'list' ? 'text-caption-1-medium' : 'text-title-1-regular';
  return (
    <span ref={ring} data-person-ring="" data-fit-native={company ? 'mark' : 'portrait'}
      className={`relative inline-grid flex-none place-items-center self-center overflow-hidden ${font} ${shape} [&_img]:absolute [&_img]:inset-0 [&_img]:block [&_img]:size-full [&_img]:max-w-none [&_img]:object-cover [&_img]:object-(--face)`}
      dangerouslySetInnerHTML={{ __html: html }} />
  );
}

import { useRectangleSelection, type RectangleCommit } from '../components/rectangle-selection';

const CELL = 'relative flex cursor-pointer flex-col gap-2 p-3 text-inherit';
const Rss = spriteGlyph('rss');
const FollowMark = () => <span data-index-feed="" role="img" aria-label={t('catalog:entityHero.newReleasesOn')}
  className="inline-flex shrink-0 items-center justify-center rounded" title={t('catalog:entityHero.newReleasesOn')}>
  <Rss />
</span>;

type PersonCellProps = {
  name: string; readout: string; children: ReactNode; following?: boolean; selected?: boolean; onPress(): void;
  editor?: ReactNode;
  onContextMenu?: MouseEventHandler<HTMLElement>; onKeyDown?: KeyboardEventHandler<HTMLElement>;
} & Record<`data-${string}`, string | undefined>;

/* 多选模式下 `selected` 有值：点一格切换选中，勾的形状与作品卡同一副（`media-card.css` 的 `[data-media-check]`）。 */
function Cell(
  { name, readout, big, children, following, selected, onPress, editor, ...data }: PersonCellProps & { big: boolean },
) {
  const card = (
    <button type="button" {...data} data-index-cell="" onClick={onPress}
      aria-pressed={selected} data-selected={selected ? '' : undefined}
      className={cardClass({
        radius: 'plain', padding: 'none', interactive: true,
        className: `${CELL} ${big ? 'items-stretch text-left' : 'items-center text-center'}`,
      })}>
      {children}
      {selected === undefined ? null : <span data-media-check="" aria-hidden><svg viewBox="0 0 24 24"><use href="#i-check" /></svg></span>}
      <span data-index-name="" className="flex items-center gap-1.5 text-body-medium wrap-anywhere text-text-primary">
        <span className="min-w-0">{name}</span>{following ? <FollowMark /> : null}
      </span>
      <span data-index-readout="" className="text-caption-1-regular">{readout}</span>
    </button>
  );
  return editor ? <div data-index-profile-cell="" className="relative flex min-w-0 flex-col [&>button]:grow">
    {card}{editor}
  </div> : card;
}

function personRow(id: string, count: number, cell: PersonCellProps): IndexListRow {
  const { name, readout, children, following, selected, onPress, onKeyDown, onContextMenu, editor, ...data } = cell;
  return { id, name, count, selected, onPress, onKeyDown, onContextMenu, attrs: { ...data, 'data-index-cell': '' },
    identity: children, nameBadge: following ? <FollowMark /> : null,
    summary: <span data-index-readout="" className="text-body-2-regular wrap-anywhere">{readout}</span>, actions: editor };
}

/** 本地名册。资料页的名册（事务所旗下艺人、片商旗下厂牌）摆的也是这一格，只借取图与去处两样。 */
export function PeopleGrid(
  { kind, items, layout, props, picks, onRectangle, hiddenView = false, sorting }:
  {
    kind: Exclude<IndexKind, 'tags'>; items: IndexPerson[]; layout: PeopleLayout;
    props: Pick<IndexProps, 'personAvatar' | 'openEntity'>;
    /** 多选模式下才有：点一格切换选中，不进资料页。 */
    picks?: RosterPicks;
    onRectangle?: RectangleCommit | undefined;
    hiddenView?: boolean;
    sorting?: IndexListSorting | undefined;
  },
) {
  const company = isCompany(kind) || kind === 'series';
  const list = layout === 'list';
  const rectangle = useRectangleSelection(list ? undefined : onRectangle, { selecting: Boolean(picks) });
  const menu = useWorkContextMenu();
  useEntityNames();
  const big = layout === 'big';
  const cells = items.map((item) => {
    const entityKind = item.entity_kind || ENTITY_KINDS[kind];
    const id = item.entity_id ?? item.id;
    const open = () => props.openEntity(entityKind, item.k);
    const context = () => {
      const operations: WorkContextOperation[] = [{ id: 'open', label: t('catalog:mediaActions.open'), icon: OpenDetailsIcon, run: open }];
      if (id && picks) operations.push({ id: 'select',
        label: t(picks.picked.has(id) ? 'catalog:mediaActions.deselect' : 'catalog:mediaActions.select'),
        icon: SelectItemsIcon, run: () => picks.toggle(id) });
      if (id) {
        const icons: Record<string, WorkContextOperation['icon']> = {
          follow: RiRssLine, unfollow: RiRssLine, hide: RiEyeOffLine, unhide: RiEyeLine, trash: DeleteIcon, delete: DeleteIcon,
        };
        for (const action of rosterActions(kind, hiddenView)) {
          if ((action.key === 'follow' && item.following) || (action.key === 'unfollow' && !item.following)) continue;
          const label = action.key === 'trash' ? t('catalog:rosterActions.deleteChoice.trash')
            : action.key === 'delete' ? t('catalog:rosterActions.deleteMenu') : action.label;
          operations.push({ id: action.key, label, icon: icons[action.key]!, danger: action.danger,
            run: async () => { await runBulkAction(action, [item], toastHost) } });
        }
      }
      return { key: id ?? item.k, operations };
    };
    const avatar = props.personAvatar(item, entityKind, big);
    /* 读数一行：作品数、身份分类，编辑资料里新建的档案（ADR-0165）再接一个「自建」。 */
    const readout = [
      personReadout(kind, item),
      ...(item.identity_labels?.length ? [serverLabels('identity.category', item.identity_categories, item.identity_labels).join(' / ')] : []),
      ...(item.user_created ? [t('catalog:itemEdit.userCreated')] : []),
    ].join(' · ');
    const key = `${entityKind}:${item.entity_id || item.k}`;
    const cell: PersonCellProps = {
      'data-k': item.k, 'data-kind': entityKind, 'data-rectangle-key': id ? String(id) : undefined,
      'data-user-created': item.user_created ? '' : undefined,
      name: entityDisplayName(entityKind, item.k, item.entity_id), readout, following: item.following,
      selected: picks && id ? picks.picked.has(id) : undefined,
      onPress: () => picks ? picks.toggle(id ?? 0) : open(),
      onContextMenu: event => menu.onContextMenu(event, context()),
      onKeyDown: event => { if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) menu.onKeyDown(event, context()) },
      children: <Ring html={avatar.html} face={avatar.face} company={company} layout={layout} />,
      editor: picks && id ? <IndexProfileEdit kind={entityKind} id={id} name={item.k} portrait={avatar.html} overlay={!list} /> : null,
    };
    return { key, cell, count: kind === 'agencies' ? (item.members ?? 0) : item.n };
  });
  return (
    <div data-index-grid="" data-layout={layout} data-cells={company ? 'company' : 'people'}
      data-select-mode={picks ? '' : undefined} {...rectangle}
      className={list ? undefined : `${company ? 'index-grid-company' : 'index-grid-person'} gap-3`}>
      {menu.menu}
      {list ? <IndexList preferenceId={`index-${kind}`} label={INDEX_TITLES[kind]} summary="columnDetails" actions={Boolean(picks)}
        rows={cells.map(({ key, count, cell }) => personRow(key, count, cell))}
        sorting={sorting} selecting={Boolean(picks)} onRectangle={onRectangle} />
        : cells.map(({ key, cell }) => <Cell key={key} big={big} {...cell} />)}
    </div>
  );
}

/** 在线那一档：关注来源里的创作者。建过档的点开去他的创作者资料页；还没建档的名下那批东西
 *  全在关注页上，点开等于「关注 · 这个人」；数据库里有同名创作者、等用户认的，读数带「待确认」，
 *  点开去那位的资料页，认人的按钮在那里。`data-follow-author` 挂的是关注页那套创作者键。 */
export function OnlineAuthors(
  { items, layout, props: host, sorting }:
  { items: OnlineAuthor[]; layout: PeopleLayout; props: IndexProps; sorting?: IndexListSorting | undefined },
) {
  useEntityNames();
  const big = layout === 'big';
  const list = layout === 'list';
  const cells = items.map((author) => {
    const cell: PersonCellProps = {
      'data-follow-author': author.key, 'data-kind': 'performer',
      name: entityDisplayName('creator', author.k, author.entity_id),
      readout: author.held_by ? t('catalog:peopleIndex.updateCountUnconfirmed', { count: author.n })
        : t('catalog:entityHero.updateCount', { count: author.n }),
      onPress: () => {
        if (author.entity_id) host.openEntity('creator', author.k);
        else if (author.held_by) host.openEntity('creator', author.held_by);
        else host.openFollowAuthor(author.key);
      },
      children: <Ring html={host.authorAvatar(author)} company={false} layout={layout} />,
    };
    return { key: author.key, cell, count: author.n };
  });
  return (
    <div data-index-grid="" data-layout={layout} data-cells="people" className={list ? undefined : 'index-grid-person gap-3'}>
      {list ? <IndexList preferenceId="index-online-authors" label={t('catalog:peopleIndex.nounOnlineCreators')} summary="columnDetails"
        rows={cells.map(({ key, count, cell }) => personRow(key, count, cell))} sorting={sorting} />
        : cells.map(({ key, cell }) => <Cell key={key} big={big} {...cell} />)}
    </div>
  );
}
