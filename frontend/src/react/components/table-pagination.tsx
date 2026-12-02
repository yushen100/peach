import { Pagination as BoardPagination } from '@/components/base/pagination/pagination';
import { TemplateCopyProvider } from '@/components/foundations/template-copy/template-copy';
import { t } from '../../i18n';

function pageLabel(text: string) {
  const page = /^Go to page (\d+)$/.exec(text);
  return page ? t('shell:tablePagination.page', { page: page[1] }) : text;
}

export function Pagination({ page, pages, onPage, label = t('shell:tablePagination.followingDefault') }: {
  page: number; pages: number; onPage(page: number): void; label?: string;
}) {
  if (pages <= 1) return null;
  return <TemplateCopyProvider translate={pageLabel}>
    <BoardPagination page={page} totalPages={pages} onChange={onPage} aria-label={label}
      previousLabel={t('shell:tablePagination.previous')} nextLabel={t('shell:tablePagination.next')} />
  </TemplateCopyProvider>;
}
