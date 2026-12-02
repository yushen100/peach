import { resolveFollowSort, SORT_OPTIONS, type SortDir, type SortKey } from './follow-sort';
import { islandButton, islandSearchInput, islandSelect } from './island-skeleton';
import { configurationSkeleton } from './configuration-skeleton';
import { javPageSkeleton } from './jav-skeleton';
import { javTab } from './react/jav/jav-navigation';
import { duplicatesSkeleton, qualityGoalsSkeleton, repairCenterSkeleton, statsSkeleton, tasteSkeleton } from './management-skeletons';
import { CONFIGURATION_SECTIONS, isSettingsSectionPath } from './history/settings-route';
import { FOLLOW_MANAGE_NAV as FOLLOW_TABS } from './react/follow-manage/manage-route';
import { t } from './i18n';
import { orderTableColumns, tableLayoutSnapshot } from './table-column-order';
import { cardClass } from './react/components/card';
import { rememberedPageSize } from './react/components/page-size-preferences';
import { FEED_SOURCE_CARD, FEED_SOURCE_COLUMNS, FEED_SOURCE_FOOTER, FEED_SOURCE_TABLE, rememberedFeedSourceCount } from './react/follow-manage/feed-source-layout';

/** 等待态复用页面容器，只有异步内容使用占位。 */
const line = (width = '60%') => `<span class="skeleton" style="width:${width}"></span>`;
const lines = () => `${line('80%')}${line('48%')}`;
const repeat = (html: string, count: number) => html.repeat(count);
/* 关注管理整页归 React，骨架整块画在 `.peach-react` 里，容器与按键都取 React 那侧渲染出的同一串
   类名（`react/follow-manage/`、`react/components/` 与 `island-skeleton.ts`）：页面那一列、读数带、
   分段控件、关注列表那张填充卡、创作者卡、来源行和表格外框。只有等数据的读数画占位条。
   骨架整块 `inert`，焦点和点击都进不来；要等数据才能执行的键（检查、移除、全选、收起）
   另标原生 `disabled` 与 `data-skeleton-action`，外观是全站骨架共用的那副禁用面，
   视图切换、排序这类偏好控件本地就有答案，保持接管后的长相。 */
const WAITING = 'disabled data-skeleton-action';
const text = (width: string) => `<span class="skeleton skeleton-text" style="width:${width}"></span>`;
const block = (width: number, height: number, round = false) =>
  `<span class="skeleton" style="width:${width}px;height:${height}px;flex:none${round ? ';border-radius:50%' : ''}"></span>`;
const STAT = 'min-w-0 bg-background-secondary-default rounded-2xl shadow-card flex flex-col gap-3 px-6 py-5 max-sm:gap-2 max-sm:p-4';
const followReadings = () => `<div class="inline-grid w-full grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">${[t('follow:followOverview.creators'), t('follow:followOverview.enabledSources'), t('follow:followCheck.checkFailed'), t('follow:followOverview.unwatchedUpdates'), t('follow:feedSources.footerLabel'), t('follow:followOverview.unwatchedReleases')].map(term => `<div class="${STAT}"><span class="text-body-medium text-text-secondary">${term}</span><b class="text-title-1-medium tabular-nums text-text-primary">${text('3em')}</b></div>`).join('')}</div>`;
/** 页签来自关注管理的统一清单，选中项取地址栏。 */
const followTabKey = (tab = '') => (FOLLOW_TABS.some(([key]) => key === tab) ? tab : 'list');
const followTabs = (tab: string) => `<div data-section-nav data-section-items class="flex max-w-full flex-nowrap overflow-x-auto">${FOLLOW_TABS.map(([key, name]) => `<span class="whitespace-nowrap" aria-selected="${key === tab}">${name}</span>`).join('')}</div>`;
/** Board UI `Checkbox` 的未勾静止态；给了字就是「全选本页」那种带标签的一枚。 */
export const followCheck = (label = '') => `<span class="group inline-flex items-center select-none gap-2"><span class="flex shrink-0 items-center justify-center rounded-sm size-4 border bg-background-primary-default shadow-xs border-border-checkbox-default"></span>${label ? `<span class="text-body-medium text-text-primary">${label}</span>` : ''}</span>`;

/* 工具行：检查全部是主按钮，视图切换是一组两颗 ghost 纯图标键、选中那颗由 `aria-pressed` 标出，
   排序框写着地址栏那一档的名字，方向键朝着同一头。工具行窄于 740px 时 React 把带字的键收成
   纯图标，骨架由 `09-skeleton.css` 的容器查询按同一条线收。 */
interface FollowToolbar { table: boolean; sort: SortKey; dir: SortDir }
const followToolbar = ({ table, sort, dir }: FollowToolbar) => {
  const name = SORT_OPTIONS.find(([key]) => key === sort)![1];
  return `<div data-responsive-toolbar class="ui-follow-skeleton-toolbar"><span data-follow-toolbar-heading data-toolbar-heading><h3 class="text-title-2-medium text-text-primary">${t('follow:followManageNav.list')}</h3><span class="text-body-2-regular text-text-secondary">${text('132px')}</span></span><div data-follow-toolbar-actions data-toolbar-actions>${islandButton({ glyph: 'refresh-cw', label: t('follow:sourceList.checkAll'), compact: true, attrs: WAITING })}<span data-follow-toolbar-controls class="contents"><span data-button-group role="group">${islandButton({ variant: 'ghost', glyph: 'layout-grid', attrs: `aria-pressed="${!table}"` })}${islandButton({ variant: 'ghost', glyph: 'table', attrs: `aria-pressed="${table}"` })}</span><span class="flex flex-none items-center gap-2">${islandSelect(name, { prefix: t('shell:shared.sort') })}${islandButton({ variant: 'secondary', glyph: dir === 'asc' ? 'arrow-up' : 'arrow-down' })}</span>${table ? '' : islandButton({ variant: 'secondary', glyph: 'chevron-up', label: t('follow:shared.collapseAll'), compact: true, attrs: WAITING })}</span></div></div>`;
};
/** 行尾那对动作键：检查这一条的更新、移除这一条，与 React `SourceRow` 同为小号次级纯图标键。 */
const followRowActions = () => `<span class="flex shrink-0 items-center gap-1">${islandButton({ variant: 'secondary', size: 'small', glyph: 'refresh-cw', attrs: WAITING })}${islandButton({ variant: 'secondary', size: 'small', glyph: 'trash', attrs: WAITING })}</span>`;
/** 一条来源：勾选、名字、站点图标、状态徽章、上次检查、动作，与 React `SourceRow` 同一串类名。 */
const followRow = () => `<div class="flex min-h-16 flex-wrap items-center gap-3 px-2 py-3 max-sm:gap-x-2 follow-skeleton-source">${followCheck()}<span class="flex min-w-0 grow basis-0 flex-col gap-0.5"><span class="text-body-medium">${text('8em')}</span></span><span class="flex shrink-0 items-center gap-1.5">${block(14, 14)}</span>${block(48, 24)}<span data-follow-source-controls class="flex w-max max-w-full flex-none flex-wrap items-center gap-1.5 max-sm:w-full"><span class="shrink-0 text-body-2-regular whitespace-nowrap text-text-secondary max-sm:mr-auto max-sm:text-caption-1-regular">${text('113px')}</span>${followRowActions()}</span></div>`;
/** 一位创作者一张 raised 卡：头行是头像、名字、检查、站点图标、全选、收起，底下是来源行。 */
const followAuthor = (rows: number) => `<section class="min-w-0 bg-background-primary-default rounded-2xl shadow-card flex flex-col overflow-hidden p-2 follow-skeleton-author"><div class="flex flex-wrap items-center gap-3 px-2 py-2.5" data-follow-author-header data-open>${block(32, 32, true)}<b class="min-w-0 grow text-body-medium wrap-anywhere text-text-primary max-sm:basis-0">${text('92px')}</b><span data-follow-author-controls class="flex w-max max-w-full flex-none flex-wrap items-center gap-2 max-sm:w-full">${islandButton({ variant: 'secondary', size: 'small', glyph: 'refresh-cw', attrs: WAITING })}<span class="flex shrink-0 items-center gap-1 max-sm:mr-auto">${block(14, 14)}${block(14, 14)}</span><span class="flex flex-none items-center gap-2">${islandButton({ variant: 'secondary', size: 'small', glyph: 'check-check', label: t('follow:shared.selectAll'), attrs: WAITING })}${islandButton({ variant: 'secondary', size: 'small', glyph: 'chevron-up', label: t('shell:shared.collapse'), attrs: WAITING })}</span></span></div><div data-source-divider>${repeat(followRow(), rows)}</div></section>`;
/** 表格骨架画多少行由每页条数决定，写死一个数会在别的页大小上多留或少留一屏。
 *  偏好存在旧层那份 `peach.settings.v1` 里，直接读它：骨架跑在 island 挂载之前，
 *  这时候页面自己的状态还不存在。 */
const followPageSize = (): number => {
  try {
    return Number(JSON.parse(localStorage.getItem('peach.settings.v1')||'{}').followPageSize)||20;
  } catch { return 20 }
};
/* 表格的列、列名与排序指示照 React 那张 Board UI `Table`：选择列由勾选框提供名称，
   当前排序落在哪一列，那一列的指示就朝哪头。 */
const TABLE_COLUMNS = ([['select', ''], ['author', t('shell:shared.creators')], ['source', t('shell:followTable.source')], ['provider', t('shell:followTable.site')], ['status', t('shell:followTable.status')], ['checked', t('shell:followTable.lastChecked')], ['actions', t('follow:shared.actions')]] as const)
  .map(([id, name]) => ({ id, name }));
const COLUMN_OF: Partial<Record<SortKey, string>> = { name: 'author', source: 'source', provider: 'provider', status: 'status', checked: 'checked' };
export const SORT_MARK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12.7071 15.2929C12.3166 15.6834 11.6834 15.6834 11.2929 15.2929L7.70711 11.7071C7.07714 11.0771 7.52331 10 8.41421 10H15.5858C16.4767 10 16.9229 11.0771 16.2929 11.7071L12.7071 15.2929Z" fill="currentColor"/></svg>';
const followTable = (rows: number, { sort, dir }: { sort: SortKey; dir: SortDir }) => {
  const { order, visibility = {} } = tableLayoutSnapshot('follow-sources');
  const columns = orderTableColumns(TABLE_COLUMNS, order)
    .filter(({ id }) => id === 'select' || id === 'source' || visibility[id] !== false);
  const head = columns.map(({ id, name }) => {
    if (!name) return '<th></th>';
    if (id === 'actions') return `<th>${name}</th>`;
    const direction = COLUMN_OF[sort] === id ? ` data-direction="${dir === 'asc' ? 'ascending' : 'descending'}"` : '';
    return `<th><span class="flex items-center gap-0.5">${name}<span data-sort-indicator${direction}>${SORT_MARK}</span></span></th>`;
  }).join('');
  const cells = {
    select: followCheck(), author: `<span class="flex min-w-0 items-center gap-2">${block(32, 32, true)}${text('5em')}</span>`,
    source: text('10em'), provider: `<span class="flex items-center gap-1.5">${block(14, 14)}${text('4em')}</span>`,
    status: block(48, 24), checked: text('113px'), actions: followRowActions(),
  };
  const row = `<tr>${columns.map(({ id }) => `<td>${cells[id]}</td>`).join('')}</tr>`;
  return `<div data-board-data-table data-follow-table class="follow-skeleton-table"><div class="w-full overflow-x-auto"><table class="bui-table"><thead><tr>${head}</tr></thead><tbody>${repeat(row, rows)}</tbody></table></div></div>`;
};
/** 分页行：条数与页码要等数据，每页几条是这台浏览器的偏好，照最终的字样写出来。 */
const followPager = (unit: string, size: number) => `<div data-table-pagination class="flex flex-wrap items-center justify-between gap-3"><span class="mr-auto text-body-2-regular text-text-secondary">${text('111px')}</span><div data-toolbar-actions>${islandSelect(t('shell:tablePagination.perPage', { count: size, unit }), { size: 'sm' })}</div><span class="skeleton-sheen h-8 w-full rounded-lg"></span></div>`;

/** 用最近一次成功读取的总数预留订阅表，占位行数随本机分页偏好。 */
export function feedSourcesSkeleton(): string {
  const count = rememberedFeedSourceCount() ?? 4;
  if (count === 0) return '';
  const size = rememberedPageSize(FEED_SOURCE_TABLE);
  const { order, visibility = {}, widths = {} } = tableLayoutSnapshot(FEED_SOURCE_TABLE);
  const columns = orderTableColumns(FEED_SOURCE_COLUMNS, order)
    .filter(({ id, required }) => required || visibility[id] !== false);
  const head = columns.map(({ id, label, min, width }) =>
    `<th style="min-width:${min}px;width:${widths[id] ?? width}px">${id === 'select' ? followCheck() : label}</th>`).join('');
  const cells: Record<string, string> = {
    select: followCheck(), name: text('10em'), status: block(48, 24), actions: followRowActions(),
  };
  const row = `<tr>${columns.map(({ id }) => `<td>${cells[id] ?? text('5em')}</td>`).join('')}</tr>`;
  return `<section data-feed-sources-skeleton data-table-surface class="${cardClass({ padding: 'none', className: FEED_SOURCE_CARD })}">
    <div data-responsive-toolbar><div data-toolbar-heading><h3 class="text-title-2-medium text-text-primary">${t('follow:feedSources.title')}</h3><span class="text-body-2-regular text-text-secondary">${text('132px')}</span></div>
    <div data-toolbar-actions><div data-index-search class="ml-auto min-w-0 max-w-80 flex-1">${islandSearchInput(t('follow:feedSources.search'))}</div>${islandButton({ label: t('follow:feedSources.fetchNow'), attrs: WAITING })}${block(36, 36)}${block(36, 36)}</div></div>
    <div data-board-data-table data-follow-table><div class="w-full overflow-x-clip"><table class="bui-table"><thead><tr>${head}</tr></thead><tbody>${repeat(row, Math.min(count, size))}</tbody></table></div></div>
    ${followPager(t('shell:tablePagination.pageUnit'), size)}
    <footer class="${FEED_SOURCE_FOOTER}"><span class="mr-auto text-body-2-regular text-text-secondary">${text('12em')}</span></footer>
  </section>`;
}
/** 关注列表以外的页签：内容各不相同、要等数据才知道长什么样，只画那张填充卡和几行占位。 */
const followPanel = () => `<div class="min-w-0 bg-background-secondary-default rounded-2xl shadow-card flex flex-col gap-4 px-6 py-5 max-sm:px-4 ui-follow-skeleton-surface"><h3 class="text-title-2-medium text-text-primary">${text('120px')}</h3>${['72%', '56%', '64%', '40%'].map((width) => `<span class="text-body-medium">${text(width)}</span>`).join('')}</div>`;
type FollowSkeletonOptions = { followLayout?: string; followPageSize?: number; followSort?: string; followDir?: string; followTab?: string };
const followList = (options: FollowSkeletonOptions) => {
  const tab = followTabKey(options.followTab);
  if (tab !== 'list') return `<div class="peach-react"><div class="mx-auto flex w-full max-w-board flex-col gap-8">${followReadings()}<div class="flex flex-col gap-6">${followTabs(tab)}<div class="flex flex-col gap-4">${followPanel()}</div></div></div></div>`;
  return `<div class="peach-react"><div class="mx-auto flex w-full max-w-board flex-col gap-8">${followReadings()}<div class="flex flex-col gap-6">${followTabs(tab)}<div class="flex flex-col gap-4">${feedSourcesSkeleton()}${followListSurfaceSkeleton(options)}</div></div></div></div>`;
};

/** 关注列表取数时保留卡面与已有版式偏好。 */
export function followListSurfaceSkeleton(options: FollowSkeletonOptions = {}): string {
  const table = options.followLayout === 'table';
  const order = resolveFollowSort(options.followSort, options.followDir);
  const size = options.followPageSize || followPageSize();
  const content = table
    ? followTable(size, order)
    : `${followCheck(t('follow:sourceList.selectPageShort'))}<div class="flex flex-col gap-3">${followAuthor(3)}${followAuthor(4)}${followAuthor(3)}</div>`;
  return `<div class="min-w-0 bg-background-secondary-default rounded-2xl shadow-card flex flex-col gap-4 px-6 py-5 max-sm:px-4 ui-follow-skeleton-surface" ${table ? 'data-table-surface' : ''} data-layout="${table ? 'table' : 'default'}">${followToolbar({ table, ...order })}${content}${followPager(table ? t('follow:followOverview.itemUnit') : t('follow:followOverview.creatorUnit'), size)}</div>`;
}

/** 详情骨架外层 `[data-skeleton="detail"]` 里面那一格：舞台岛自己画外层，里面照这一份写。格子与详情栏
 *  的几何是舞台的（`react/stage/stage.css`），骨架的底色与行距是壳的 `skeleton` 一族。 */
export function detailSkeletonBody(): string {
  return `<div data-stage-grid="" aria-hidden="true"><div data-stage-media="" class="ui-skeleton-detail-media skeleton"></div><aside data-stage-side=""><div data-stage-side-content="" class="ui-skeleton-lines">${line('85%')}${line('65%')}${repeat(lines(), 4)}</div></aside></div>`;
}

/** 首次读取任务列表时预留主区位置。需要处理、已跳过和云下载按各自的结果出现。 */
export const taskRunSectionsSkeleton = () =>
  [t('manage:taskCenter.inProgress'), t('manage:taskCenter.recentlyCompleted')].map(title => `<section class="activitysection flex min-w-0 flex-col gap-3"><h3 class="text-title-2-medium text-text-primary">${title}</h3><div class="min-w-0 rounded-2xl shadow-card bg-background-secondary-default"><div class="flex flex-col gap-1.5 px-5 pt-5 pb-4"><span class="text-title-1-medium">${text('8em')}</span><span class="text-caption-1-regular">${text('14em')}</span>${text('60%')}${text('40%')}</div><div class="border-t border-separator-border px-5 py-2.5">${text('6em')}</div></div></section>`).join('');

export function boardPageSkeleton(
  path: string, options: FollowSkeletonOptions = {},
): string {
  let body = '';
  if (path === '/stats') {
    body = statsSkeleton();
  } else if (path === '/ai') {
    body = `<div data-ai-search-workspace="" class="peach-react @container"><div data-ai-search-layout="">
      <div data-ai-search-pane="">
        <div class="flex min-h-14 items-center justify-between px-4 py-2.5 text-headline-medium text-text-primary sm:px-5">${t('catalog:libraryAssistant.title')}<span class="skeleton size-8 rounded-full @min-[52rem]:hidden"></span></div>
        <div data-ai-search-scroll=""><div data-ai-search-content="" class="flex min-h-full flex-col items-center justify-center gap-4 py-4">
          <span class="skeleton size-12 rounded-2xl"></span>
          <div class="flex max-w-full flex-col items-center gap-2">${text('12em')}${text('17em')}</div>
          <div class="flex w-full max-w-2xl flex-wrap justify-center gap-2">${[246,214,188,250,148,170,155,145,197].map(width =>
            `<span class="skeleton h-9 max-w-full rounded-full" style="width:${width}px"></span>`).join('')}</div>
        </div></div>
        <div data-ai-search-content="" data-ai-search-compose="" class="flex flex-col gap-1.5"><div class="flex h-12 items-center gap-2 rounded-full bg-background-primary-default px-1.5 shadow-xs"><span class="skeleton size-9 shrink-0 rounded-full"></span>${text('8em')}<span class="skeleton ml-auto w-12"></span><span class="skeleton size-9 shrink-0 rounded-full"></span></div><div class="flex h-7 items-center justify-between px-2">${text('4em')}${text('3em')}</div></div>
      </div>
      <div data-ai-search-rail=""><div class="flex flex-col gap-3">${text('8em')}${text('4em')}</div></div>
    </div></div>`;
  } else if (path === '/jav') {
    const tab = javTab(new URLSearchParams(location.search).get('tab'));
    body = javPageSkeleton(tab === 'library' ? 'discover' : tab);
  } else if (path === '/taste') {
    body = tasteSkeleton();
  } else if (path === '/subscriptions') {
    body = followList(options);
  } else if (isSettingsSectionPath(path) && path.split('/')[2]! in CONFIGURATION_SECTIONS) {
    body = configurationSkeleton(CONFIGURATION_SECTIONS[path.split('/')[2] as keyof typeof CONFIGURATION_SECTIONS]);
  } else if (path === '/tasks') {
    body = `<div class="peach-react"><div class="mx-auto flex w-full max-w-board flex-col gap-8">${taskRunSectionsSkeleton()}</div></div>`;
  } else if (path === '/settings/maintenance/repairs') {
    body = repairCenterSkeleton();
  } else if (path === '/duplicates') {
    body = duplicatesSkeleton();
  } else if (path === '/quality-goals') {
    body = qualityGoalsSkeleton();
  } else if (path === '/playlists') {
    body = `<div class="peach-react"><section class="w-full pt-1 pb-10.5"><header class="mb-4 flex items-start justify-between gap-4.5 max-board-narrow:flex-col max-board-narrow:items-stretch"><div><h2 class="mb-1 text-display-4-medium! text-text-primary">${t('catalog:shared.playlists')}</h2><p class="text-body-2-regular text-text-secondary">${t('catalog:playlistsPage.description')}</p></div><div class="flex flex-wrap items-end gap-2"><div class="min-w-50 max-w-80 flex-1 basis-50 max-board-narrow:min-w-0 max-board-narrow:max-w-none"><span class="text-body-medium">${t('catalog:playlistsPage.newPlaylistLabel')}</span><span class="skeleton ui-configuration-skeleton-input mt-1.5"></span></div>${islandButton({ label: t('catalog:playlistsPage.createButton'), attrs: WAITING })}</div></header><div class="mx-auto w-full max-w-board"><div class="mb-4 flex"><div data-index-search class="ml-auto min-w-0 max-w-80 flex-1">${islandSearchInput('', '', t('catalog:playlistsPage.search'))}</div></div><div class="ui-playlistcards card-grid-cover gap-4.5">${repeat(`<article class="playlistcard skeletoncard"><i></i><b></b><em></em></article>`, 6)}</div></div></section></div>`;
  } else return '';
  return `<div class="board-page-skeleton" data-skeleton="board${path}" role="status" aria-label="${t('manage:manageSkeleton.loadingPage')}"><div aria-hidden="true" inert>${body}</div></div>`;
}
