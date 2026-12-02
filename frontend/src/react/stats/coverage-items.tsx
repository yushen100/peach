import { useQuery } from '@tanstack/react-query';
import { Breadcrumb, BreadcrumbItem } from '@/components/base/breadcrumb/breadcrumb';
import { shellNavigate, updateManagedRoute } from '@peach/history';
import { LOC } from '@peach/legacy/core';
import { t } from '../../i18n';
import { type DataColumn } from '../components/data-table';
import { StatsWorkTable } from './stats-work-table';
import { ListLibrary } from '../catalog-grid/catalog-list-page';
import { Page } from '../components/page';
import { rememberPageSize } from '../components/page-size-preferences';
import { QueryErrorNote } from '../components/query-error-note';
import { IndexSearch } from '../index/index-search';
import { COVERAGE_LABELS, coverageRoute, statsItemsQuery, statsPath, type StatsItem } from './stats';

const columns: DataColumn<StatsItem>[] = [
  { id: 'code', label: t('manage:shared.code'), min: 108, width: 150, value: item => item.code || '',
    render: item => item.code || '—' },
  { id: 'location', label: t('manage:reviewEvidence.fileLocation'), min: 88, width: 112, value: item => item.location,
    render: item => LOC[item.location] ?? item.location },
  { id: 'library', label: t('catalog:shared.library'), width: 144, render: row => <ListLibrary item={{ library_id: row.library_id }} /> },
  { id: 'name', label: t('manage:shared.fileName'), min: 140, width: 240, value: item => item.name || '',
    render: item => <span className="block truncate" title={item.name || undefined}>{item.name || '—'}</span> },
];

export function CoverageItems({ search, route }: { search: string; route: NonNullable<ReturnType<typeof coverageRoute>> }) {
  const result = useQuery(statsItemsQuery(route));
  const data = result.data;
  const label = t(COVERAGE_LABELS[route.field][route.state === 'missing' ? 1 : 0]);
  const back = statsPath(search, { tab: 'coverage', metric: null, state: null, page: null, limit: null, sort: null, dir: null, q: null });
  const navigate = (changes: Record<string, string | null>) => {
    const next = statsPath(search, changes);
    shellNavigate(next);
    updateManagedRoute(document.getElementById('stats'), { search: new URL(next, location.origin).search });
  };
  const problem = result.error ? <QueryErrorNote titleKey="manage:stats.itemsLoadFailed" query={result} /> : null;
  return <Page><section className="flex min-w-0 flex-col gap-3">
    <Breadcrumb aria-label={t('manage:manageHeader.breadcrumbLabel')}>
      <BreadcrumbItem href={back}><span data-copy-key="manage.stats.coverageSummary">{t('manage:stats.coverageSummary')}</span></BreadcrumbItem>
      <BreadcrumbItem current>{label}</BreadcrumbItem>
    </Breadcrumb>
    {data && problem}
    <StatsWorkTable key={`${route.field}:${route.state}`} selectionScope={route.q} preferenceId="stats-coverage" label={label} items={data?.items ?? []}
      columns={columns} busy={result.isPending} unavailable={data ? null : problem}
      emptyState={route.q ? <span data-copy-key="manage.stats.noMatchingWorks">{t('manage:stats.noMatchingWorks')}</span> : undefined}
      toolbarSearch={<IndexSearch value={route.q} fullWidth label={t('catalog:videoWall.searchPlaceholder')}
          placeholder={t('catalog:videoWall.searchPlaceholder')} onQuery={q => { if (q !== route.q) navigate({ q: q || null, page: null }) }} />}
      remotePage={{ total: data?.total, pagination: { pageIndex: (data?.page ?? route.page) - 1, pageSize: route.limit },
        sorting: route.sort ? [{ id: route.sort, desc: route.desc }] : [],
        onSort: ([sort]) => navigate({ sort: sort?.id ?? null, dir: sort?.desc ? 'desc' : null, page: null }),
        onPage: ({ pageIndex, pageSize }) => {
          if (pageSize !== route.limit) rememberPageSize('stats-coverage', pageSize);
          navigate({ page: pageIndex ? String(pageIndex + 1) : null, limit: String(pageSize) });
        } }} />
  </section></Page>;
}
