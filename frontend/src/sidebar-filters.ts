export const CATALOG_SIDEBAR_FILTERS = [
  'storage', 'duration', 'region', 'releaseYear', 'orientation', 'creators', 'contentTags', 'videoProperties', 'followingTags',
] as const;
export const FOLLOW_SIDEBAR_FILTERS = ['storage', 'duration', 'contentTags'] as const;
export const SIDEBAR_COLUMN_FILTERS = ['rating', 'resolution', 'size', 'release'] as const;

export const SIDEBAR_FILTER_CHOICES = {
  catalog: [...CATALOG_SIDEBAR_FILTERS, ...SIDEBAR_COLUMN_FILTERS],
  follow: FOLLOW_SIDEBAR_FILTERS,
} as const;
export const SIDEBAR_FILTER_DEFAULTS = { catalog: CATALOG_SIDEBAR_FILTERS, follow: FOLLOW_SIDEBAR_FILTERS };
export const SIDEBAR_FILTER_ORDER_LABELS = {
  catalog: 'settings:sidebarFilters.catalogOrder',
  follow: 'settings:sidebarFilters.followOrder',
} as const;
export type SidebarFilterContext = keyof typeof SIDEBAR_FILTER_CHOICES;
export type SidebarFilterPreferences = Partial<Record<SidebarFilterContext, string[]>>;

export const SIDEBAR_FILTER_LABELS = {
  storage: 'navigation:sidebarFilters.storage',
  duration: 'navigation:sidebarFilters.duration',
  region: 'navigation:sidebarFilters.region',
  releaseYear: 'navigation:sidebarFilters.releaseYear',
  orientation: 'navigation:sidebarFilters.orientation',
  creators: 'navigation:favoritesTabs.creators',
  contentTags: 'navigation:sidebarFilters.contentTags',
  videoProperties: 'navigation:sidebarFilters.videoProperties',
  followingTags: 'navigation:sidebarFilters.followingTags',
  rating: 'catalog:shared.rating',
  resolution: 'catalog:catalogList.resolution',
  size: 'catalog:catalogList.size',
  release: 'catalog:catalogList.releaseDate',
} as const;

export type SidebarFilterKey = keyof typeof SIDEBAR_FILTER_LABELS;

export function normalizeSidebarFilterPreferences(value: unknown): SidebarFilterPreferences {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const saved = value as Record<string, unknown>;
  const normalized: SidebarFilterPreferences = {};
  for (const context of ['catalog', 'follow'] as const) {
    const order = saved[context];
    const allowed: readonly string[] = SIDEBAR_FILTER_CHOICES[context];
    if (Array.isArray(order)) normalized[context] = [...new Set(order.filter(key => allowed.includes(key)))];
  }
  return normalized;
}
