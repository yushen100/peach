import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  createColumnHelper, createPaginatedRowModel, createSortedRowModel, flexRender,
  rowPaginationFeature, rowSelectionFeature, rowSortingFeature, columnOrderingFeature, columnVisibilityFeature, tableFeatures, useTable,
  type RowData, type RowSelectionState, type SortingState, type PaginationState, type Updater,
} from '@tanstack/react-table';
import { Button } from '@/components/base/buttons/button';
import { SearchField } from '@/components/base/search-field/search-field';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/base/table/table';
import { ChevronSortDown } from '@/components/foundations/icons/chevrons';
import { DataTableFrame } from './data-table-frame';
import { DataTableFooter, DataTableSort } from './table-controls';
import { enterPageSelection, exitPageSelection, usePageSelection } from './page-selection';
import { SelectionDock, type DockAction } from './selection-dock';
import { cardClass } from './card';
import { useTableSelection } from './use-table-selection';
import { useTablePreferences } from './table-column-preferences';
import { TableColumnControls, TableColumnResizer } from './table-column-controls';
import { TableSelectionHeader } from './table-selection-header';
import { TableToolbar } from './table-toolbar';
import { useTableFilters, type TableFilter, type RemoteTableFilters } from './use-table-filters';
import { ActivityStatus } from './activity-motion';
import { runBulkAction } from './bulk-action';
import { rowSelectionOperation, useRowWorkContext, type WorkContextOperation } from './work-context-menu';
import { t } from '../../i18n';
import { legacyTableKeys } from '../../table-column-order';
import { useRememberedPagination } from './page-size-preferences';

const features = tableFeatures({
  rowSortingFeature, rowSelectionFeature, rowPaginationFeature, columnVisibilityFeature, columnOrderingFeature,
  sortedRowModel: createSortedRowModel(), paginatedRowModel: createPaginatedRowModel(),
});

export interface DataColumn<T> {
  id: string;
  label: string;
  value?(item: T): string | number;
  render(item: T): ReactNode;
  filter?: TableFilter<T>;
  width?: number;
  min?: number;
  max?: number;
  flex?: boolean;
  required?: boolean;
}

const EMPTY_SELECTION: string[] = [];
const noActions = () => [];

export interface DataTableProps<T> {
  preferenceId: string;
  label: string;
  items: T[];
  columns: DataColumn<T>[];
  rowId(item: T): string;
  rowLabel?(item: T): string;
  selected?: string[];
  onSelected?(ids: string[]): void;
  /** 所选行上会写数据的键：每颗都声明确认文案与撤销方式（`bulk-action.ts`）。 */
  actions?(items: T[], clear: () => void): readonly DockAction[];
  /** 所选行上不写数据的键（复制、重新检查）。 */
  controls?(items: T[], clear: () => void): ReactNode;
  title?: string | false;
  titleId?: string;
  description?: ReactNode;
  footerActions?: ReactNode;
  toolbarActions?: ReactNode;
  toolbarSearch?: ReactNode;
  /** 在本表的完整结果集中搜索，由调用方提供用户能辨认的行文字。 */
  searchText?(item: T): string;
  emptyState?: ReactNode;
  unavailable?: ReactNode;
  panel?: boolean;
  unit?: string;
  filters?: RemoteTableFilters;
  mediaRows?: boolean;
  remotePage?: {
    total: number | undefined; sorting: SortingState; pagination: PaginationState;
    onSort(next: SortingState): void;
    onPage(next: PaginationState): void;
  };
  busy?: boolean;
  contextOperations?(item: T): WorkContextOperation[];
}

/** 数据表共用排序、跨页选择与分页；业务动作只接收仍在清单里的所选行。 */
export function DataTable<T extends RowData>({ preferenceId, label, items, columns, rowId, rowLabel = rowId, selected = EMPTY_SELECTION, onSelected, actions = noActions, controls,
  title = label, titleId, description, footerActions, toolbarActions, toolbarSearch, searchText, panel = true, unit = t('shell:dataTable.recordUnit'), filters, busy,
  contextOperations, remotePage, mediaRows = false, emptyState, unavailable }: DataTableProps<T>) {
  const canSelect = !!onSelected;
  const tableTop = useRef<HTMLDivElement>(null);
  const [localSorting, setLocalSorting] = useState<SortingState>([]);
  const sorting = remotePage?.sorting ?? localSorting;
  const preferenceColumns = useMemo(() => [
    ...(canSelect ? [{ id: 'select', label: t('shell:dataTable.selectColumn'), width: 48, min: 48, max: 48, required: true }] : []),
    ...columns.map((column, index) => ({ ...column, width: column.width ?? (index === 0 ? 320 : 160),
      min: column.min ?? (index === 0 ? 320 : 96), flex: column.flex ?? index === 0, required: column.required ?? index === 0 })),
  ], [canSelect, columns]);
  const preferences = useTablePreferences(preferenceId, preferenceColumns, legacyTableKeys(`data:${label}`));
  const [localPagination, setLocalPagination] = useRememberedPagination(preferenceId);
  const pagination = remotePage?.pagination ?? localPagination;
  const setPagination = (updater: Updater<PaginationState>) => {
    if (remotePage) remotePage.onPage(typeof updater === 'function' ? updater(pagination) : updater);
    else setLocalPagination(updater);
  };
  const changeSort = (updater: Updater<SortingState>) => {
    if (remotePage) remotePage.onSort(typeof updater === 'function' ? updater(sorting) : updater);
    else {
      setLocalSorting(updater);
      setLocalPagination(now => ({ ...now, pageIndex: 0 }));
    }
  };
  const [search, setSearch] = useState('');
  const term = search.trim().normalize('NFKC').toLocaleLowerCase();
  const matches = searchText && term
    ? items.filter(item => searchText(item).normalize('NFKC').toLocaleLowerCase().includes(term)) : items;
  const filtered = useTableFilters(matches, Object.fromEntries(columns.filter(column => column.filter)
    .map(column => [column.id, column.filter!])), () => setPagination(now => ({ ...now, pageIndex: 0 })), filters);
  const [retained, setRetained] = useState<T[]>([]);
  const available = new Map((filters || remotePage ? [...retained, ...items] : items).map(item => [rowId(item), item]));
  const activateSelection = useTableSelection(() => onSelected?.([]), canSelect);
  /* 处理队列页的右上角多选开关与这里的勾选是同一份状态：勾了就进入多选，退出时清空。 */
  const selecting = usePageSelection(() => onSelected?.([]), { enabled: canSelect, topbar: mediaRows });
  useEffect(() => { if (selected.length) enterPageSelection() }, [selected.length]);
  const knownTotal = remotePage ? remotePage.total : filtered.items.length;
  const total = knownTotal ?? 0;
  const pages = Math.max(1, Math.ceil(total / pagination.pageSize));
  const pageIndex = Math.min(pagination.pageIndex, pages - 1);
  const rowSelection: RowSelectionState = Object.fromEntries(selected.map((id) => [id, true]));
  const definitions = useMemo(() => {
    const helper = createColumnHelper<typeof features, T>();
    return helper.columns([
      ...(canSelect ? [helper.display({ id: 'select', header: ({ table }) => (
        <TableSelectionHeader table={table} page={Boolean(remotePage)} label={remotePage ? t('catalog:catalogList.selectAllOnPage') : t('shell:dataTable.selectAll', { label })} disabled={busy} />
      ), cell: ({ row }) => (
        <Checkbox data-table-selection="" slot={null} aria-label={t('shell:dataTable.selectRow', { name: rowLabel(row.original) })} isSelected={row.getIsSelected()}
          onChange={(on) => row.toggleSelected(on)} />
      ) })] : []),
      ...columns.map((column) => helper.accessor((item: T) => column.value?.(item) ?? '', {
        id: column.id, header: column.label, enableSorting: Boolean(column.value),
        sortFn: (a, b) => {
          const first = column.value!(a.original), second = column.value!(b.original);
          return typeof first === 'number' && typeof second === 'number'
            ? first - second : String(first).localeCompare(String(second), 'zh-CN', { numeric: true });
        },
        cell: ({ row }) => column.render(row.original),
      })),
    ]);
  }, [canSelect, columns, label, rowLabel, busy, remotePage]);
  const table = useTable({
    features, data: filtered.items, columns: definitions, getRowId: rowId,
    manualSorting: Boolean(remotePage), manualPagination: Boolean(remotePage), rowCount: total,
    state: { sorting, rowSelection, pagination: { ...pagination, pageIndex },
      columnOrder: preferences.columnOrder, columnVisibility: mediaRows ? { ...preferences.visibility, select: selecting } : preferences.visibility },
    onColumnVisibilityChange: preferences.change,
    onSortingChange: changeSort,
    onPaginationChange: setPagination, enableRowSelection: canSelect,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === 'function' ? updater(rowSelection) : updater;
      if (Object.values(next).some(Boolean)) activateSelection();
      onSelected?.([...available.values()].filter((item) => next[rowId(item)]).map(rowId));
    },
  });
  const context = useRowWorkContext((key) => available.get(key), busy || (!canSelect && !contextOperations) ? undefined : (item) => {
    const id = rowId(item);
    const clearRow = () => table.setRowSelection(({ [id]: _removed, ...rest }) => rest);
    const rowActions = actions([item], clearRow).flatMap(({ rowAction, action, host, items: targets, disabled, done }) =>
      rowAction && targets.length ? [{
        ...rowAction, id: action.key, danger: action.danger, disabled,
        run: async () => { if (await runBulkAction(action, targets, host)) done?.() },
      }] : []);
    return [
      ...(contextOperations?.(item) ?? []),
      ...(canSelect ? [rowSelectionOperation(Boolean(rowSelection[id]), () => table.getRow(id)?.toggleSelected())] : []),
      ...rowActions,
    ];
  });
  const chosen = selected.flatMap(id => { const item = available.get(id); return item ? [item] : [] });
  useEffect(() => {
    if (retained.length !== chosen.length || retained.some((item, index) => item !== chosen[index])) setRetained(chosen);
  }, [chosen, retained]);
  return (
    <div data-table-surface="" data-catalog-table={mediaRows ? '' : undefined} data-data-table-panel={panel || undefined} aria-busy={busy || undefined} className={panel
      ? cardClass({ padding: 'none', className: 'flex flex-col gap-4 px-6 py-5 max-sm:px-4' })
      : 'flex min-w-0 flex-col gap-4'} onKeyDown={event => {
        if (mediaRows && selecting && event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault(); exitPageSelection(); return;
        }
        context.onKeyDown?.(event);
      }}>
      {context.menu}
      <TableToolbar responsive label={t('shell:dataTable.toolbar', { label })}>
        <div data-toolbar-heading="">
        {title !== false ? <h3 id={titleId} className="text-title-2-medium text-text-primary">{title}</h3> : null}
        {knownTotal !== undefined ? <span className="text-body-2-regular tabular-nums text-text-secondary">
          {`${knownTotal.toLocaleString()} ${unit}`}
        </span> : null}
        </div>
        {(toolbarSearch || searchText) && <div data-toolbar-search="">{toolbarSearch ?? <SearchField
          aria-label={t('shell:dataTable.searchIn', { label })} placeholder={t('shell:dataTable.searchIn', { label })}
          clearLabel={t('catalog:shared.clearSearch')} value={search} onChange={value => {
            setSearch(value);
            setPagination(now => ({ ...now, pageIndex: 0 }));
          }} />}</div>}
        <div data-toolbar-actions="">
        {toolbarActions}
        <TableColumnControls preferences={preferences} label={label} />
        <DataTableSort label={label} options={columns.filter((column) => column.value).map((column) => ({ id: column.id, label: column.label }))}
          sorting={sorting} onChange={changeSort} />
        </div>
      </TableToolbar>
      {description ? <p className="text-body-2-regular text-text-secondary">{description}</p> : null}
      {onSelected ? <SelectionDock label={t('shell:dataTable.bulkActions', { label })} visible={chosen.length > 0} count={t('shell:dataTable.selectedCount', { count: chosen.length, unit })}
        actions={actions(chosen, () => onSelected([]))}>
        {controls?.(chosen, () => onSelected([]))}
        <Button variant="ghost" size="small" onClick={() => { onSelected([]); exitPageSelection() }}>{t('shell:dataTable.clearSelection')}</Button>
      </SelectionDock> : null}
      {unavailable ? <div className="px-3">{unavailable}</div> : <DataTableFrame ref={tableTop} follow preferences={preferences} onRowClick={canSelect && (!mediaRows || selecting) ? (id) => table.getRow(id)?.toggleSelected() : undefined}
        rectangleRowActions={mediaRows} rectangleCommitOnRelease={mediaRows} rectangleSelecting={selecting} onRectangle={canSelect && !busy && filtered.items.length ? (keys, add) => table.setRowSelection({
          ...(add ? rowSelection : {}), ...Object.fromEntries(keys.map(key => [key, true])),
        }) : undefined}>
        <Table aria-label={label}
          sortDescriptor={sorting[0] ? { column: sorting[0].id, direction: sorting[0].desc ? 'descending' : 'ascending' } : undefined}
          onSortChange={(sort) => table.getColumn(String(sort.column))?.toggleSorting(sort.direction === 'descending')}>
          <TableHeader>
            {table.getHeaderGroups()[0]!.headers.map((header) => (
              <TableColumn key={header.id} id={header.id} isRowHeader={header.id === columns[0]!.id} allowsSorting={header.column.getCanSort()} {...preferences.columnProps(header.id)}>
                {({ sortDirection }) => <><span className="flex items-center gap-0.5">
                  {filtered.header(header.id, String(header.column.columnDef.header)) ?? flexRender(header.column.columnDef.header, header.getContext())}
                  {header.column.getCanSort() ? <span data-sort-indicator data-direction={sortDirection || undefined}><ChevronSortDown /></span> : null}
                </span><TableColumnResizer preferences={preferences} id={header.id} /></>}
              </TableColumn>
            ))}
            <TableColumn id="remaining-space" aria-label={t('shell:dataTable.spacerColumn')} data-table-space="" width={preferences.spaceWidth} minWidth={0} />
          </TableHeader>
          <TableBody renderEmptyState={() => busy ? null : (term ? t('shell:dataTable.noMatch') : emptyState ?? t('shell:dataTable.empty'))}>
            {(busy ? [] : table.getRowModel().rows).map((row) => (
              <TableRow key={row.id} id={row.id} data-board-selected={row.getIsSelected() || undefined}
                data-work-context-row={row.id}
                onClickCapture={mediaRows && selecting ? event => {
                  if (event.altKey || !(event.target instanceof Element) || !event.target.closest('[data-list-identity],[data-list-people]')) return;
                  event.preventDefault(); event.stopPropagation(); row.toggleSelected();
                } : undefined}
                {...(selecting ? undefined : context.touchProps)}
                onContextMenu={context.onContextMenu ? event => context.onContextMenu?.(event, row.original, row.id) : undefined}>
                {row.getVisibleCells().map((cell) => <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}
                <TableCell data-table-space="" />
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableFrame>}
      {busy ? <ActivityStatus kind="linear-dots" label={t('shell:spinner.loading')} /> : null}
      {knownTotal !== undefined ? <DataTableFooter label={label} total={knownTotal} pagination={{ ...pagination, pageIndex }}
        onChange={setPagination} unit={unit} scrollTarget={tableTop} /> : null}
      {footerActions ? <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-separator-border py-3">{footerActions}</footer> : null}
    </div>
  );
}
