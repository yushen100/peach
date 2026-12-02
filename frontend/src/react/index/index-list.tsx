import { createPortal } from 'react-dom';
import { createContext, useContext, useMemo, useState, type MouseEventHandler, type KeyboardEventHandler, type ReactNode } from 'react';
import {
  columnOrderingFeature, columnVisibilityFeature, createColumnHelper, createSortedRowModel, flexRender,
  rowSelectionFeature, rowSortingFeature, tableFeatures, useTable, type RowSelectionState, type SortingState,
} from '@tanstack/react-table';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/base/table/table';
import { ChevronSortDown } from '@/components/foundations/icons/chevrons';
import { DataTableFrame } from '../components/data-table-frame';
import type { RectangleCommit } from '../components/rectangle-selection';
import { TableColumnControls, TableColumnResizer } from '../components/table-column-controls';
import { useTablePreferences, type TableColumnSpec } from '../components/table-column-preferences';
import { TableSelectionHeader } from '../components/table-selection-header';
import { TableToolbar } from '../components/table-toolbar';
import { t } from '../../i18n';
import { ENTER_SELECTION_EVENT } from '../../selection';

const features = tableFeatures({ rowSortingFeature, rowSelectionFeature, columnVisibilityFeature,
  columnOrderingFeature, sortedRowModel: createSortedRowModel() });

export interface IndexListRow {
  id: string;
  name: string;
  count: number;
  identity?: ReactNode;
  nameBadge?: ReactNode;
  summary: ReactNode;
  actions?: ReactNode;
  selected?: boolean;
  onPress(): void;
  attrs?: Record<`data-${string}`, string | undefined>;
  onContextMenu?: MouseEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
}

export interface IndexListSorting {
  value: SortingState;
  onChange(sort: SortingState): void;
}

const IndexColumnHost = createContext<HTMLDivElement | null>(null);

/** 搜索留在表头，异步加载、无匹配和失败时只替换下方结果。 */
export function IndexTablePanel({ list, label, search, children }: {
  list: boolean; label: string; search: ReactNode; children: ReactNode;
}) {
  const [actions, setActions] = useState<HTMLDivElement | null>(null);
  if (!list) return <>{children}</>;
  return <div data-table-surface="" className="flex min-w-0 flex-col">
    <TableToolbar responsive heading={label} search={search} label={t('shell:dataTable.toolbar', { label })}>
      <div data-toolbar-actions="" ref={setActions} />
    </TableToolbar>
    <IndexColumnHost.Provider value={actions}>{children}</IndexColumnHost.Provider>
  </div>;
}

/** 页内名册复用数据表外框和列设置。索引页在分页前排序，资料页的内嵌名册就地排序。 */
export function IndexList({ preferenceId, label, summary, rows, actions = false, onRectangle, selecting = false, sorting }:
  { preferenceId: string; label: string; summary: 'columnCount' | 'columnDetails'; rows: IndexListRow[];
    actions?: boolean; onRectangle?: RectangleCommit | undefined; selecting?: boolean; sorting?: IndexListSorting | undefined }) {
  const columnHost = useContext(IndexColumnHost);
  const [localSort, setLocalSort] = useState<SortingState>([]);
  const sort = sorting?.value ?? localSort;
  const specs = useMemo<TableColumnSpec[]>(() => [
    { id: 'select', label: t('catalog:catalogList.selectColumn'), width: 48, min: 48, max: 48, required: true },
    { id: 'name', label: t('catalog:catalogList.sortName'), width: 176, min: 128, flex: true, required: true },
    { id: 'count', label: t(`catalog:peopleIndex.${summary}`), width: summary === 'columnCount' ? 116 : 188, min: 96 },
    ...(actions ? [{ id: 'actions', label: t('catalog:peopleIndex.columnActions'), width: 96, min: 76, max: 144 }] : []),
  ], [actions, summary]);
  const preferences = useTablePreferences(preferenceId, specs);
  const rowSelection: RowSelectionState = Object.fromEntries(rows.filter(row => row.selected).map(row => [row.id, true as const]));
  const columns = useMemo(() => {
    const helper = createColumnHelper<typeof features, IndexListRow>();
    return helper.columns([
      helper.display({ id: 'select', header: ({ table }) => <TableSelectionHeader table={table} label={t('catalog:catalogList.selectAllOnPage')} />,
        cell: ({ row }) => <Checkbox data-table-selection="" slot={null}
          aria-label={t('catalog:catalogList.selectRow', { name: row.original.name })}
          isSelected={row.getIsSelected()} isDisabled={!row.getCanSelect()} onChange={on => row.toggleSelected(on)} /> }),
      helper.accessor('name', { id: 'name', enableSorting: true,
        header: () => <span data-copy-key="catalog.catalogList.sortName">{t('catalog:catalogList.sortName')}</span>,
        sortFn: (a, b) => a.original.name.localeCompare(b.original.name, 'zh-CN', { numeric: true }),
        cell: ({ row }) => <IndexListName row={row.original} onClick={row.getCanSelect() ? () => row.toggleSelected() : row.original.onPress} /> }),
      helper.accessor('count', { id: 'count', enableSorting: true, header: () =>
        <span data-copy-key={`catalog.peopleIndex.${summary}`}>{t(`catalog:peopleIndex.${summary}`)}</span>,
        cell: ({ row }) => row.original.summary }),
      ...(actions ? [helper.display({ id: 'actions', header: () =>
        <span data-copy-key="catalog.peopleIndex.columnActions">{t('catalog:peopleIndex.columnActions')}</span>,
        cell: ({ row }) => row.original.actions })] : []),
    ]);
  }, [actions, summary]);
  const table = useTable({
    features, data: rows, columns, getRowId: row => row.id, manualSorting: !!sorting,
    state: { sorting: sort, rowSelection, columnOrder: preferences.columnOrder,
      columnVisibility: { ...preferences.visibility, select: selecting } },
    enableRowSelection: row => selecting && row.original.selected !== undefined,
    onColumnVisibilityChange: preferences.change,
    onSortingChange: updater => {
      const next = typeof updater === 'function' ? updater(sort) : updater;
      if (sorting) sorting.onChange(next); else setLocalSort(next);
    },
    onRowSelectionChange: updater => {
      const next = typeof updater === 'function' ? updater(rowSelection) : updater;
      for (const row of rows) {
        if (row.selected !== undefined && !!next[row.id] !== row.selected) row.onPress();
      }
    },
  });
  const currentSort = sort[0];
  const commitRectangle: RectangleCommit | undefined = onRectangle ? (keys, add) => {
    if (!selecting && keys.length) window.dispatchEvent(new Event(ENTER_SELECTION_EVENT));
    onRectangle(keys, add);
  } : undefined;
  const controls = <TableColumnControls preferences={preferences} label={label} />;
  return <div data-index-data-table="" className="flex min-w-0 flex-col gap-3">
    {columnHost && createPortal(controls, columnHost)}
    <DataTableFrame follow preferences={preferences} rectangleSelecting={selecting} onRectangle={commitRectangle}
      rectangleCommitOnRelease rectangleRowActions
      onRowClick={selecting ? id => table.getRow(id)?.toggleSelected() : undefined}>
      <Table aria-label={label} data-index-list=""
        sortDescriptor={currentSort ? { column: currentSort.id, direction: currentSort.desc ? 'descending' : 'ascending' } : undefined}
        onSortChange={next => table.setSorting([{ id: String(next.column), desc: next.direction === 'descending' }])}>
        <TableHeader>{table.getHeaderGroups()[0]!.headers.map(header =>
          <TableColumn key={header.id} id={header.id} isRowHeader={header.id === 'name'}
            aria-label={header.id === 'select' ? t('catalog:catalogList.selectColumn') : undefined}
            allowsSorting={header.column.getCanSort()} {...preferences.columnProps(header.id)}>
            {({ sortDirection }) => <><span className="flex items-center gap-0.5">
              {flexRender(header.column.columnDef.header, header.getContext())}
              {header.column.getCanSort() ? <span data-sort-indicator="" data-direction={sortDirection || undefined}><ChevronSortDown /></span> : null}
            </span><TableColumnResizer preferences={preferences} id={header.id} /></>}
          </TableColumn>)}
          <TableColumn id="remaining-space" aria-label={t('shell:dataTable.spacerColumn')} data-table-space="" width={preferences.spaceWidth} minWidth={0} />
        </TableHeader>
        <TableBody renderEmptyState={() => t('shell:dataTable.noMatch')}>{table.getRowModel().rows.map(row => <TableRow key={row.id} id={row.id} {...row.original.attrs}
          data-board-selected={row.getIsSelected() || undefined}
          data-rectangle-disabled={onRectangle && !row.original.attrs?.['data-rectangle-key'] || undefined}
          onContextMenu={row.original.onContextMenu}>
          {row.getVisibleCells().map(cell => <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}
          <TableCell data-table-space="" />
        </TableRow>)}</TableBody>
      </Table>
    </DataTableFrame>
  </div>;
}

function IndexListName({ row, onClick }: { row: IndexListRow; onClick(): void }) {
  return <button type="button" data-rectangle-trigger="" aria-pressed={row.selected} onClick={onClick} onKeyDown={row.onKeyDown} title={row.name}
    className="flex min-h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
    {row.identity}
    <span data-index-name="" className="min-w-0 truncate">{row.name}</span>
    {row.nameBadge}
  </button>;
}
