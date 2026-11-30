/* 索引五页（艺人、卖家、厂牌、事务所、标签）的进页骨架与地址解析。
 *
 * 页头此刻就能给出最终样子：标题、读数的占位、版式开关、收藏入口、过滤框、页面级 Tabs 与本地艺人的身份分类，
 * 等的只有下面那块内容。
 * React 页取回首屏后整块换掉它，键和文字同页面那一份一致，换的那一下页头不跳。这里的控件不接线：骨架只在
 * 取数那一段露面。两处铺它：壳在冷启动落在索引页时先铺一遍（`renderInitialSurfaceLoading`），路由树的索引元素
 * 每次打开前再铺；屏幕上已经是同一张骨架就不重画。
 *
 * 版式偏好由调用方读好交进来：这个模块壳与 React 包各带一份，设置 store 只能有一份。 */
import { boardTabsHtml, fitSkeleton, iconSwitchHtml, indexSkeletonHtml } from '@peach/legacy/ui';
import { FILTER_WAITING, filterAlphabetSkeletonHtml, filterDropdownSkeletonHtml, filterSearchSkeletonHtml } from './filter-controls-skeleton';
import { identityFilterSkeletonHtml } from './identity-filter';
import { islandButton, islandShortcutsEntry, islandSearchInput } from './island-skeleton';
import { t } from './i18n';

export type IndexPageKind = 'performers' | 'creators' | 'studios' | 'agencies' | 'series' | 'tags';
export type PeopleLayout = 'big' | 'compact' | 'list';
export type TagView = 'alphabet' | 'cloud' | 'list';

export const INDEX_PROFILE_KINDS: Partial<Record<IndexPageKind, 'performer' | 'studio' | 'agency' | 'series' | 'tag'>> = {
  performers: 'performer', studios: 'studio', agencies: 'agency', series: 'series', tags: 'tag',
};

/** 地址栏上的那几项。 */
export interface IndexParams {
  kind: IndexPageKind;
  q: string;
  scope: 'local' | 'online';
  view: TagView;
  category: string;
}

export const INDEX_TITLES: Readonly<Record<IndexPageKind, string>> = {
  performers: t('catalog:shared.performers'), creators: t('catalog:shared.sellers'), studios: t('catalog:shared.studios'), agencies: t('catalog:shared.agencies'), series: t('catalog:shared.series'), tags: t('catalog:shared.tags'),
};

/** 页名放进句子里的写法：英文在句中要小写（Filter performers），中文与标题相同。 */
export const INDEX_NOUNS: Readonly<Record<IndexPageKind, string>> = {
  performers: t('catalog:peopleIndex.nounPerformers'), creators: t('catalog:peopleIndex.nounSellers'), studios: t('catalog:peopleIndex.nounStudios'),
  agencies: t('catalog:peopleIndex.nounAgencies'), series: t('catalog:peopleIndex.nounSeries'), tags: t('catalog:peopleIndex.nounTags'),
};

/* 艺人索引版式，思路同 JAV 大图：列宽不变、只把图从圆框拉成竖幅，一屏里的人数不变而每张脸更大；紧凑就是
   圆头像那一屏。资料页的名册读的是同一个设置值。 */
const PEOPLE_LAYOUTS =[['big', t('catalog:peopleIndex.layoutLargePortrait'), 'maximize'], ['compact', t('catalog:peopleIndex.layoutCompactRound'), 'layout-grid']] as const;
/* 公司那一格摆的是方形标识而不是脸，说法跟着换；档位仍是同一个设置值。 */
const COMPANY_LAYOUTS = [['big', t('catalog:peopleIndex.layoutLargeLogo'), 'maximize'], ['compact', t('catalog:peopleIndex.layoutCompactLogo'), 'layout-grid']] as const;
const SERIES_LAYOUTS = [['big', t('catalog:peopleIndex.layoutLargeSeries'), 'maximize'], ['compact', t('catalog:peopleIndex.layoutCompactSeries'), 'layout-grid']] as const;
const MAKER_INDEX_KINDS = [['studios', t('catalog:shared.studios'), 'clapperboard'], ['series', t('catalog:shared.series'), 'file-stack'], ['agencies', t('catalog:shared.agencies'), 'briefcase']] as const;
const INDEX_SCOPES = [['local', t('catalog:shared.localLabel'), 'hard-drive'], ['online', t('catalog:shared.online'), 'rss']] as const;
const PEOPLE_INDEX_TABS = [['performers', t('catalog:shared.performers'), 'user-round'], ['creators', t('catalog:shared.sellers'), 'user-round'], ['online', t('catalog:shared.online'), 'rss']] as const;
const LIST_LAYOUT = ['list', t('catalog:catalogList.viewList'), 'table'] as const;
export const TAG_VIEWS = [['cloud', t('catalog:peopleIndex.tagCloud'), 'tags'], ['alphabet', t('catalog:peopleIndex.alphabetical'), 'text-aa'], LIST_LAYOUT] as const;

export const peopleLayouts = (kind: IndexPageKind) => [
  ...(kind === 'series' ? SERIES_LAYOUTS : kind === 'studios' || kind === 'agencies' ? COMPANY_LAYOUTS : PEOPLE_LAYOUTS),
  LIST_LAYOUT,
] as const;

/** 存着的版式偏好，认不出的回到大图。 */
export const peopleLayoutOf = (saved: unknown): PeopleLayout => saved === 'compact' || saved === 'list' ? saved : 'big';

/** 地址栏上的版式与类型，未知类型由页面按当前词表回退。 */
export function indexParams(kind: IndexPageKind, search: string): IndexParams {
  const params = new URLSearchParams(search);
  const view = params.get('view');
  return {
    kind, q: params.get('q') || '', scope: params.get('scope') === 'online' ? 'online' : 'local',
    view: view === 'cloud' || view === 'list' ? view : 'alphabet', category: params.get('category') || 'all',
  };
}

type Choices = readonly (readonly [string, string, string])[];
const tabs = (items: Choices, active: string, label: string) => boardTabsHtml(
  items.map(([value, text, symbol]) => ({ value, label: text, symbol })), { active, label, className: 'indextabs' });

/* 标签页的两排筛选条：上排是状态切换，下排是读数、字母跳转、版式和类型下拉。 */
const tagFilterSkeletonHtml = (view: string, online: boolean, q: string) => `<div class="peach-react contents"><div data-filter-glass data-glass-pane class="sticky top-topbar z-10 mb-5.5 flex flex-col">
    <div class="flex h-12 min-w-0 items-center gap-1.75 overflow-x-auto overscroll-x-contain px-3 py-2" data-filter-row="top" aria-label="${t('catalog:tagFilters.tagStatus')}">
      <div data-catalog-views>${(online ? ['inUse', 'hidden', 'blockedContent'] : ['inUse', 'hidden']).map(key =>
        `<button type="button" data-catalog-view="${key}" aria-pressed="${key === 'inUse'}" ${FILTER_WAITING}>${t('catalog:tagFilters.' + key)}${key === 'inUse' ? ''
          : '<span class="skeleton-sheen h-3.5 w-4 rounded-md"></span>'}</button>`).join('')}</div>
    </div>
    <div class="flex min-h-11.5 min-w-0 items-center gap-3 px-3 py-2" aria-busy="true" data-filter-row="bottom"><span data-index-readout><span class="skeleton-sheen inline-block h-3.5 w-20 rounded-md"></span></span>${filterSearchSkeletonHtml(false, q)}
      ${online ? islandButton({ label: t('catalog:tagManager.addRule'), size: 'small', variant: 'secondary', attrs: FILTER_WAITING }) : ''}
      ${view === 'alphabet' ? filterAlphabetSkeletonHtml() : ''}
      <span data-entity-sorts>${iconSwitchHtml('tag-view', t('catalog:tagFilters.tagView'), TAG_VIEWS, view, { className:'tag-skeleton-view' })}
        <span data-entity-sep aria-hidden="true"></span><span data-filter-fields>${filterDropdownSkeletonHtml('index-tag-category', t('catalog:tagFilters.tagType'))}</span>
      </span></div></div></div>`;

export function indexPlaceholderHtml({ kind, q, scope, view, category }: IndexParams, layout: PeopleLayout): string {
  const title = INDEX_TITLES[kind] || t('catalog:shared.tags'), people = kind !== 'tags', company = kind === 'studios' || kind === 'agencies' || kind === 'series';
  const noun = INDEX_NOUNS[kind] || t('catalog:peopleIndex.nounTags');
  const switcher = people
    ? iconSwitchHtml('people-layout', t('catalog:peopleIndex.layout', { title: noun }), peopleLayouts(kind), layout) : '';
  const profile = scope === 'local' ? INDEX_PROFILE_KINDS[kind] : undefined;
  const disabled = 'data-skeleton-action disabled tabindex="-1"';
  const actions = profile ? `<div data-index-actions class="flex flex-none items-center gap-2 max-board-narrow:order-1">
      ${islandButton({ variant: 'secondary', glyph: profile === 'performer' ? 'user-add' : 'file-add', label: t('catalog:membership.create.' + profile), attrs: disabled })}
      ${profile === 'tag' ? '' : islandButton({ variant: 'ghost', glyph: 'pencil', label: t('catalog:membership.manage'), attrs: disabled })}
    </div>` : '';
  return `<div class="ihead peach-react" data-index-head>
      <h2 class="disp indexheading">${title}</h2>
      ${people ? '<span class="mono" id="indexCount"><span class="countskeleton"></span></span>' : ''}${switcher}
      ${islandShortcutsEntry('default')}
      ${kind === 'tags' ? islandButton({variant: 'ghost', glyph: 'pencil', attrs: `data-tag-mode data-skeleton-action disabled tabindex="-1" aria-label="${t('catalog:peopleIndex.manageTags')}"` }) : ''}
      ${actions}
      ${people ? `<div data-index-search class="ml-auto min-w-0 max-w-80 flex-1">${islandSearchInput('', q, t('catalog:peopleIndex.filterTitle', { title: noun }))}</div>` : ''}
    </div>
    ${kind === 'tags' ? tabs(INDEX_SCOPES, scope, t('catalog:peopleIndex.tagScope')) : kind === 'performers' || kind === 'creators'
      ? tabs(PEOPLE_INDEX_TABS, kind === 'performers' && scope === 'online' ? 'online' : kind, t('catalog:peopleIndex.roster'))
      : company ? tabs(MAKER_INDEX_KINDS, kind, t('catalog:peopleIndex.companyType')) : ''}
    ${kind === 'tags' ? tagFilterSkeletonHtml(view, scope === 'online', q) : ''}
    ${kind === 'performers' && scope !== 'online' ? identityFilterSkeletonHtml(category) : ''}
    ${indexSkeletonHtml({ kind, layout, mode: view })}`;
}

const skeletonKeyOf = (html: string) => html.match(/data-skeleton="([^"]*)"/)?.[1] || '';

/** 把这一页的骨架铺进容器。屏幕上已经是同一张骨架就别重画：深链冷启动时首屏骨架先铺过一遍，innerHTML 换
 *  新节点会把 shimmer 从头放一遍。 */
export function paintIndexSkeleton(container: HTMLElement, params: IndexParams, layout: PeopleLayout): void {
  const placeholder = indexPlaceholderHtml(params, layout);
  if (container.querySelector<HTMLElement>('[data-skeleton]')?.dataset.skeleton !== skeletonKeyOf(placeholder)) {
    container.innerHTML = placeholder;
    fitSkeleton(container);
  }
}
