/* 标签页与管理页共用一页正文和分页的占位。 */
import { t } from './i18n';

export const TAG_PAGE_SIZE = 100;
export const TAG_PAGE_SIZES = [50, 100, 200] as const;

export function indexListSkeletonHtml({ count, tags = false, actions = tags, selecting = false }:
  { count: number; tags?: boolean; actions?: boolean; selecting?: boolean }): string {
  const thumb = tags
    ? '<span class="skeleton-sheen block size-1.75 shrink-0 rounded-full"></span>'
    : '<span class="skeleton-sheen block size-8 shrink-0 rounded-md"></span>';
  const check = '<span class="skeleton-sheen block size-3.5 rounded-sm"></span>';
  const row = `<tr data-tag-skeleton-cell>
    ${selecting ? `<td>${check}</td>` : ''}
    <td><span class="flex min-h-9 min-w-0 items-center gap-2">${thumb}<span class="skeleton-sheen h-3.5 w-32 max-w-full rounded-md"></span></span></td>
    <td><span class="skeleton-sheen block h-3.5 w-12 max-w-full rounded-md"></span></td>
    ${actions ? '<td><span class="skeleton-sheen ml-auto block size-8 rounded-md"></span></td>' : ''}<td data-table-space></td></tr>`;
  return `<div data-index-list-skeleton data-table-surface class="peach-react flex min-w-0 flex-col gap-3" data-skeleton-tone="table">
    <div aria-hidden="true" class="flex justify-end gap-2" data-index-skeleton-columns>
      <span class="skeleton-sheen block h-9 w-17 rounded-lg"></span><span class="skeleton-sheen block h-9 w-17 rounded-lg"></span>
    </div>
    <div data-board-data-table data-follow-table="true">
    <div class="w-full overflow-hidden"><table data-index-list class="bui-table">
    <colgroup>${selecting ? '<col style="width:48px">' : ''}<col><col data-index-list-summary style="width:${tags ? 116 : 188}px">
      ${actions ? '<col data-index-list-actions style="width:96px">' : ''}<col style="width:0"></colgroup>
    <thead><tr>
    ${selecting ? `<th data-index-list-select>${check}</th>` : ''}
    <th data-index-skeleton-sort>${t('catalog:catalogList.sortName')}</th>
    <th data-index-skeleton-sort>${t(tags ? 'catalog:peopleIndex.columnCount' : 'catalog:peopleIndex.columnDetails')}</th>
    ${actions ? `<th data-index-list-actions>${t('catalog:peopleIndex.columnActions')}</th>` : ''}
    <th data-table-space></th>
  </tr></thead><tbody>${row.repeat(count)}</tbody></table></div></div></div>`;
}

export function tagSkeletonHtml({ mode = 'cloud', pageSize = TAG_PAGE_SIZE, selecting = false }:
  { mode?: string; pageSize?: number; selecting?: boolean } = {}): string {
  const size = Math.max(1, Math.min(200, Math.floor(pageSize)));
  const chips = Array.from({ length:size }, (_, at) => {
    const seed = Math.imul(at + 1, 2654435761) >>> 0;
    const width = 58 + seed % 153;
    return `<span data-tag-skeleton-cell class="skeleton block rounded-lg" style="height:34px;width:${width}px;max-width:100%"></span>`;
  }).join('');
  const alpha = Array.from({ length:Math.min(2,size) }, (_, group) => {
    const count = Math.floor(size / 2) + (group === 0 ? size % 2 : 0);
    return `<section class="min-w-0 bg-background-secondary-default rounded-2xl px-5 pt-4 pb-3"><span class="skeleton mb-2 block w-20" style="height:24px"></span><div class="index-tag-list gap-x-4 gap-y-0.5">${Array.from({ length:count }, () => '<span data-tag-skeleton-cell class="flex h-9 min-w-0 items-center gap-3 px-2.5"><span class="skeleton w-32 max-w-full rounded-md" style="height:16px"></span><span class="skeleton ml-auto w-8 rounded-md" style="height:12px"></span></span>').join('')}</div></section>`;
  }).join('');
  const view = mode === 'alphabet' || mode === 'list' ? mode : 'cloud';
  const body = view === 'list' ? `<div data-tag-index-list>${indexListSkeletonHtml({ count: size, tags: true, selecting })}</div>`
    : view === 'alphabet' ? `<div class="flex flex-col gap-4">${alpha}</div>`
      : `<div class="flex flex-wrap gap-1.75">${chips}</div>`;
  return `<div data-skeleton="tags/${view}/${size}" role="status" aria-label="${t('catalog:tagSkeleton.loading')}" aria-busy="true"><span class="sr-only">${t('catalog:tagSkeleton.loading')}</span><div aria-hidden="true">${body}<div class="mt-5 flex flex-wrap items-center justify-between gap-3" data-tag-pagination-skeleton><span class="skeleton block w-32" style="height:16px"></span><div class="flex items-center gap-2"><span class="skeleton block w-28 rounded-md" style="height:32px"></span><span class="skeleton block w-40 rounded-md" style="height:32px"></span></div></div></div></div>`;
}
