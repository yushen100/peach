import { cleanTagFilter, isCatalogPath, ROUTE_STATES, STATE_ROUTES } from '@peach/legacy/core';
import type { BarsContext, CatalogFilters } from '@peach/shell';

import { lengthParam, orientParam } from '../../core/stored-values';
import { defaultSortDir, preferredDirection, sortFromAddress } from '../../sort-preferences';

export interface CatalogPreferences {
  defaultSort: string;
  defaultSortDirection?: string;
  /** 首页默认只显示有预览图的作品（#196）；地址上的 `thumb` 优先。 */
  homePreviewOnly?: boolean;
}

export interface CatalogAddress { pathname: string; search: string }
export const CATALOG_ANY_FIELDS = ['q', 'performer', 'studio', 'state', 'translation_missing'] as const;
export const CATALOG_ANY_KEYS = CATALOG_ANY_FIELDS.map(field => `${field}_any` as const);

export function catalogConditionAddress(params: URLSearchParams): CatalogFilters {
  return Object.fromEntries([...CATALOG_ANY_KEYS, 'column_filters', 'exclude_vertical'].map(key => [key, params.get(key) || '']));
}

/** 目录请求的完整口径；随机种子留在内存，地址只表达可分享的筛选。 */
export interface CatalogState extends CatalogFilters {
  loc: string; creator: string; performer: string; studio: string; owner: string;
  tag: string; tag_match: string; len: string; dur_min: string; dur_max: string;
  orient: string; region: string; state: string; sort: string; dir: string;
  seed: string; q: string; jav: string; thumb: string;
  browse: string; folder: string; folder_recursive: string; translation_missing: string;
}

const HOME_QUERY_KEYS = [
  'loc', 'creator', 'performer', 'studio', 'owner', 'tag', 'tag_match', 'len', 'dur_min', 'dur_max',
  'orient', 'region', 'year', 'sort', 'dir', 'q', 'jav',
  'browse', 'folder', 'folder_recursive', 'translation_missing', ...CATALOG_ANY_KEYS, 'column_filters', 'exclude_vertical',
] as const;

/** 没有地址参数时 `thumb` 取哪一档：设置里打开了「首页只显示有预览图」就是 `1`。 */
const previewDefault = (preferences: CatalogPreferences) => (preferences.homePreviewOnly ? '1' : '0');

export function resolveSort(rawSort: string | null, rawDir: string | null,
  preferences: CatalogPreferences, fallback = preferences.defaultSort): { sort: string; dir: string } {
  return sortFromAddress(rawSort, rawDir, preferences.defaultSort, preferences.defaultSortDirection, fallback);
}

/** 回收站默认覆盖所有来源，显式来源范围仍以地址为准。 */
export function catalogLocationFromAddress(params: URLSearchParams, state: string, fallback = 'local,115'): string {
  return params.get('loc') ?? (state === 'trash' ? '' : fallback);
}

/** 启动时只在目录地址读目录参数；来源范围同时适用于其它页面。 */
export function initialCatalogFilters(address: CatalogAddress, preferences: CatalogPreferences,
  seed: () => string): CatalogState {
  const pathname = decodeURIComponent(address.pathname);
  const params = new URLSearchParams(address.search);
  const catalog = isCatalogPath(pathname) || pathname === '/trash';
  const read = (key: string) => catalog ? params.get(key) : null;
  const state = pathname === '/trash' ? 'trash' : ROUTE_STATES[pathname] || read('state') || '';
  return {
    ...catalogConditionAddress(catalog ? params : new URLSearchParams()),
    loc: catalogLocationFromAddress(params, state), creator: read('creator') || '', performer: read('performer') || '', studio: read('studio') || '',
    owner: read('owner') === 'none' ? 'none' : '', tag: cleanTagFilter(read('tag')),
    tag_match: read('tag_match') === 'any' ? 'any' : 'all', len: lengthParam(read('len')),
    dur_min: read('dur_min') || '', dur_max: read('dur_max') || '', orient: orientParam(read('orient')),
    region: read('region') || '', year: read('year') || '', state,
    ...resolveSort(read('sort'), read('dir'), preferences), seed: read('seed') || seed(),
    q: read('q') || '', jav: read('jav') || '', thumb: read('thumb') || previewDefault(preferences),
    browse: read('browse') === 'folders' || read('folder') ? 'folders' : '',
    folder: read('folder') || '', folder_recursive: read('folder_recursive') === '0' ? '0' : '',
    translation_missing: read('translation_missing') || '',
  };
}

/** 全部来源离线时保留范围，空范围在 API 中表示整个馆藏。 */
export function onlineDefaultLoc(loc: string, online: Readonly<Record<string, boolean | undefined>>): string {
  return loc.split(',').filter(Boolean).filter(key => online[key] !== false).join(',') || loc;
}

/** 显式来源参数（包括空串）拥有最终决定权。 */
export function defaultCatalogLoc(loc: string, search: string,
  online: Readonly<Record<string, boolean | undefined>>): string {
  return new URLSearchParams(search).has('loc') ? loc : onlineDefaultLoc(loc, online);
}

export function homePath(filters: Readonly<CatalogFilters>): string {
  const path = STATE_ROUTES[filters.state ?? ''] || '/';
  const params = new URLSearchParams();
  for (const key of HOME_QUERY_KEYS) {
    const value = filters[key];
    if (value && !(key === 'tag_match' && value === 'all')
      && !(key === 'dir' && value === defaultSortDir(filters.sort ?? ''))) params.set(key, value);
  }
  if (!STATE_ROUTES[filters.state ?? ''] && filters.state) params.set('state', filters.state);
  return path + (params.size ? `?${params}` : '');
}

/** 回首页保留来源范围，其余口径使用浏览偏好与新种子；「只显示有预览图」按设置重新生效。 */
export function resetCatalogFilters(previous: Readonly<CatalogFilters>, preferences: CatalogPreferences,
  seed: () => string): CatalogState {
  return {
    ...catalogConditionAddress(new URLSearchParams()),
    loc: previous.loc ?? '', creator: '', performer: '', studio: '', owner: '', tag: '', tag_match: 'all',
    len: '', dur_min: '', dur_max: '', orient: '', region: '', year: '', state: '',
    sort: preferences.defaultSort,
    dir: preferredDirection(preferences.defaultSort, preferences.defaultSort, preferences.defaultSortDirection),
    seed: seed(), q: '', jav: '', thumb: previewDefault(preferences),
    browse: '', folder: '', folder_recursive: '', translation_missing: '',
  };
}

/** 一次写入让首页筛选条与请求读取同一个对象。 */
export function homeCatalogState<T extends CatalogFilters>(state: T): {
  state: T; barsContext: BarsContext; detailReturnBarsContext: null;
} {
  return { state, barsContext: { type: 'home', filters: state }, detailReturnBarsContext: null };
}

/** 首页的竖屏放哪儿。`homeDefault` 是首页默认列表（没有搜索、没有显式筛画幅），那里竖屏由独立的竖屏带承接、
 *  主网格排除竖屏；`stripAllowed` 是这一屏能插竖屏带。设置里把竖屏带关掉（`shortsLimit` 为 0）时两样一起撤：
 *  不插带子，竖屏回到主网格里。JAV 模式（`javOnly`）恒不含竖屏，不看这个开关。 */
export function verticalRouting({ homeDefault, javOnly, stripAllowed, shortsLimit }: {
  homeDefault: boolean; javOnly: boolean; stripAllowed: boolean; shortsLimit: number;
}): { excludeVertical: boolean; shorts: boolean; shortsLimit: number } {
  const strip = shortsLimit > 0;
  return { excludeVertical: (homeDefault && strip) || javOnly, shorts: stripAllowed && strip, shortsLimit };
}
