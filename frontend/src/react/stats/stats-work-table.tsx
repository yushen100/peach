import { useState } from 'react';
import { RiFileCopyLine } from '@remixicon/react';
import { OpenDetailsIcon } from '../components/action-icons';
import { Button } from '@/components/base/buttons/button';
import { entityPath } from '@peach/legacy/core';
import { peachHistory } from '@peach/history';
import { javDisplayName, javTitleHtml } from '../../core/jav-title';
import { appSettingsStore } from '../../appearance/settings';
import { t } from '../../i18n';
import { ListIdentity, ListPeople, useCatalogArtworkWindow } from '../catalog-grid/catalog-list-page';
import type { MediaItem } from '../catalog-grid/types';
import { DataTable, type DataTableProps } from '../components/data-table';
import { ListCredits } from '../components/list-credits';
import { busyProps, useAction } from '../settings/use-action';
import { showToast } from '../toaster';

interface WorkRow {
  id: number; kind?: string; name?: string | null; code?: string | null; creator?: string | null;
  catalog_title?: string | null; author_key?: string; author_name?: string; author_avatar_url?: string;
}
const workKey = (row: WorkRow) => `${row.kind ?? 'library'}:${row.id}`;
const workUrl = (row: WorkRow) => `/${row.kind === 'online' ? 'posts' : 'assets'}/${row.id}`;
const asMedia = (row: WorkRow): MediaItem => ({
  ...row, name: row.name || '', creator: row.creator || '', code: row.code || '',
});
const helpers = { displayName: javDisplayName, titleHtml: javTitleHtml };
const openEntity = (kind: string, name: string) => peachHistory.push(entityPath(kind, name));
const openUnowned = () => peachHistory.push('/?owner=none');

function WorkPeople({ row }: { row: WorkRow }) {
  const media = asMedia(row);
  if (row.kind !== 'online' || media.creator_entity) {
    return <ListPeople item={row.kind === 'online' && media.creator_entity ? { ...media, creator: media.creator_entity.name || media.creator || '' } : media} selectMode={false} openEntity={openEntity} openUnowned={openUnowned} />;
  }
  const name = row.author_name || row.creator;
  const href = row.author_key ? '/follow?' + new URLSearchParams({ author: row.author_key }) : '';
  return <ListCredits avatar={row.author_avatar_url
    ? <span data-media-avatar=""><img src={row.author_avatar_url} alt="" loading="lazy" /></span> : null} cast={null}>
    {href ? <a href={href} data-media-who="">{name || row.author_key}</a> : name || '—'}
  </ListCredits>;
}

/** 两种作品明细共用首页封面与署名。关注记录保留帖子地址和独立的选择键。 */
export function StatsWorkTable<T extends WorkRow>({ columns, selectionScope = '', ...props }: Pick<DataTableProps<T>,
  'items' | 'label' | 'title' | 'preferenceId' | 'columns' | 'remotePage' | 'busy' | 'searchText' | 'toolbarSearch' | 'emptyState' | 'unavailable'>
  & { selectionScope?: string }) {
  const [selection, setSelection] = useState({ scope: selectionScope, ids: [] as string[] });
  if (selection.scope !== selectionScope) setSelection({ scope: selectionScope, ids: [] });
  const request = useAction();
  const observe = useCatalogArtworkWindow();
  const nameOf = (row: T) => javDisplayName(asMedia(row), row.catalog_title || row.name || '') || t('catalog:catalogList.untitled');
  const copy = (rows: T[]) => void request.run('copy', () =>
    navigator.clipboard.writeText(rows.map(row => new URL(workUrl(row), location.origin).href).join('\n')),
    () => showToast('stats-copy', { html: t('shell:shared.copied'), timeout: 3000, alert: false, action: null }));
  return <>
    <DataTable<T> {...props} panel={false} mediaRows unit={t('catalog:catalogList.footerUnit')}
      columns={[{ id: 'title', label: t('manage:shared.video'), min: 230, width: 400, value: nameOf,
        render: row => <ListIdentity item={{ ...asMedia(row), name: row.catalog_title || row.name || '' }} helpers={helpers}
          href={workUrl(row)} javImage={appSettingsStore().value.javImage}
          watchArtwork={props.items.length >= 50 && typeof IntersectionObserver !== 'undefined' ? observe : undefined} /> },
        { id: 'people', label: t('catalog:shared.performers'), width: 210, min: 140, render: row => <WorkPeople row={row} /> },
        ...columns]}
      rowId={workKey} rowLabel={nameOf} selected={selection.ids}
      onSelected={ids => setSelection({ scope: selectionScope, ids })}
      contextOperations={row => [
        { id: 'open', label: t('catalog:mediaActions.open'), icon: OpenDetailsIcon, run: () => peachHistory.push(workUrl(row)) },
        { id: 'copy', label: t('cleanup:links.copyLink'), icon: RiFileCopyLine, run: () => copy([row]) },
      ]}
      controls={chosen => <Button size="small" variant="secondary" {...busyProps(request.busy === 'copy')}
        onClick={() => copy(chosen)}>{t('cleanup:links.copyLink')}</Button>} />
    {request.error ? <p role="alert" className="text-body-2-regular text-text-error-primary">{request.error}</p> : null}
  </>;
}
