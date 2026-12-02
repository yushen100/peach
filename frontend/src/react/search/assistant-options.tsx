import { useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { Dialog, Label, Popover, Radio, RadioGroup, Slider, SliderThumb, SliderTrack, Tab, TabList, TabPanel, Tabs } from 'react-aria-components';
import { RiAddLine, RiArrowRightLine, RiAttachment2, RiBuilding4Line, RiCalendarLine, RiCloseLine, RiEyeLine, RiPriceTag3Line, RiRestartLine, RiSearchLine, RiSortDesc, RiTranslate2, RiUser3Line } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { Button } from '@/components/base/buttons/button';
import { LinkButton } from '@/components/base/buttons/link-button';
import { AgentThinking } from '@/components/application/agent-thinking/agent-thinking';
import { MENU_POPOVER_SURFACE } from '@/components/base/dropdown/menu-styles';
import { SearchField } from '@/components/base/search-field/search-field';
import { RadioDot } from '@/components/base/radio/radio';
import { Select, SelectItem } from '@/components/base/select/select';
import { cx } from '@/utils/cx';
import { errorMessage } from '../../api';
import { appSettingsStore } from '../../appearance/settings';
import { t } from '../../i18n';
import { AIProviderLogo } from '../components/ai-provider-logo';
import { EffortFlow } from '../components/effort-flow';
import { MenuChevron } from '../components/menu-chevron';
import { MenuDialog } from '../components/menu-dialog';
import { TableDateBound } from '../components/table-date-bound';
import { outsideTableDateBound } from '../components/table-column-range';
import type { AIConnection, TaskProfile } from '../settings/ai-library-settings';
import { modelIsVisible, readAIModelVisibility, useAIModelVisibility, visibleAIModels } from '../settings/ai-model-visibility';
import { aiMethodLabel, aiProviderId, groupAIProviders } from '../settings/ai-provider-picker';
import { Help } from '../settings/section';
import { Note } from '../components/note';
import { aiConnectionModelOptions, aiModelLabel, aiSearchModelsKey, isAIConnectionUnconfigured, matchesAIModel, useAIConnectionModels, type AIEffort, type AIModel } from '../settings/use-ai-models';
import { assistantCopy as copy } from './assistant-workspace';
import { AssistantSuggestInput } from './assistant-suggest';

export const SEARCH_SCOPES = ['library', 'external', 'both'] as const;
const LIBRARY_FILTERS = ['q', 'performer', 'studio', 'tag', 'period', 'state', 'sort', 'translation_missing'] as const;
export const SEARCH_FIELDS = ['q', 'performer', 'studio', 'tag', 'year', 'state', 'sort', 'translation_missing', 'releaseFrom', 'releaseTo', 'outside'] as const;
const FILTER_ICONS = {
  q: RiPriceTag3Line, outside: RiPriceTag3Line, performer: RiUser3Line, studio: RiBuilding4Line, tag: RiPriceTag3Line,
  period: RiCalendarLine, state: RiEyeLine, sort: RiSortDesc, translation_missing: RiTranslate2,
};
const years = Array.from({ length: new Date().getFullYear() - 1898 }, (_, index) => new Date().getFullYear() + 1 - index);
const FIELD_OPTIONS = {
  state: ['fresh', 'played', 'flagged', 'later'],
  sort: ['new', 'release', 'rating', 'dur'],
  translation_missing: ['zh-TW', 'zh-CN', 'en'],
} as const;
export type SearchScope = typeof SEARCH_SCOPES[number];
export type SearchField = typeof SEARCH_FIELDS[number];
export type SearchFilters = Partial<Record<SearchField, string>>;
export const filterValues = (value = '') => [...new Set(value.split(/[,，]/).map(part => part.trim()).filter(Boolean))];
const MENU_RADIO = 'flex w-full min-w-0 cursor-pointer items-center gap-2 px-2 text-text-primary outline-none transition-colors';

function ComposerPopover({ label, title, mark, count, side, disabled, children, expanded, onExpanded }: {
  label: string; title: string; count?: number; side: 'start' | 'end'; disabled: boolean;
  mark?: ReactNode; children: ReactNode; expanded?: boolean; onExpanded?(open: boolean): void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [local, setLocal] = useState(false);
  const open = expanded ?? local;
  const setOpen = onExpanded ?? setLocal;
  const start = side === 'start';
  return <>
    <Button ref={trigger} type="button" size="small" variant="ghost"
      leadingIcon={start ? RiAddLine : undefined} trailingIcon={start ? undefined : MenuChevron}
      iconOnly={start} data-ai-composer-trigger={side} data-has-filters={start && Boolean(count) || undefined}
      className="shrink-0"
      aria-label={label} title={title} disabled={disabled}
      aria-haspopup="dialog" aria-expanded={open && !disabled} onClick={() => setOpen(!open)}>
      <span className="flex min-w-0 items-center gap-1.5">{mark}<span className="truncate">{title}</span></span>
    </Button>
    <Popover triggerRef={trigger} isOpen={open && !disabled} onOpenChange={setOpen} placement={start ? 'top start' : 'top end'}
      shouldCloseOnInteractOutside={start ? outsideTableDateBound : undefined}
      offset={8} data-ai-composer-menu={side} className={cx(MENU_POPOVER_SURFACE, 'overscroll-contain')}>
      <MenuDialog aria-label={label} data-copy-choice-host="" className="flex min-w-0 flex-col outline-none">{children}</MenuDialog>
    </Popover>
  </>;
}

function SearchFieldInput({ field, value, onChange }: {
  field: SearchField; value: string; onChange(value: string): void;
}) {
  const [query, setQuery] = useState('');
  const label = copy('fields.' + field);
  if (field === 'sort') {
    return <div className="flex min-w-0 flex-col gap-1.5">
      <Select aria-label={label} selectedKey={value || 'any'} triggerClassName="w-full"
        onSelectionChange={key => onChange(key && key !== 'any' ? String(key) : '')}>
        <SelectItem id="any">{copy('any')}</SelectItem>
        {FIELD_OPTIONS.sort.map(key => <SelectItem key={key} id={key}>
          {filterValueLabel(field, key)}
        </SelectItem>)}
      </Select>
    </div>;
  }
  const selected = filterValues(value);
  const choices = field === 'state' || field === 'translation_missing' ? FIELD_OPTIONS[field] : undefined;
  const options = choices?.map(key => ({ value: key, label: filterValueLabel(field, key) }));
  const invalid = (term: string) => Boolean(options && !options.some(option => option.value === term));
  const add = (input: string) => {
    const terms = filterValues(input).map(term => options?.find(option => option.label === term)?.value ?? term);
    const accepted = terms.filter(term => !invalid(term));
    if (accepted.length) onChange([...new Set([...selected, ...accepted])].join(','));
    return terms.filter(invalid).join(',');
  };
  return <div className="flex min-w-0 flex-col gap-2">
    {selected.length ? <div role="group" aria-label={label} className="flex min-w-0 flex-wrap gap-1.5">
      {selected.map(term => <Chip key={term} variant="caption" color="gray" className="max-w-full">
        <span className="truncate" title={filterValueLabel(field, term)}>{filterValueLabel(field, term)}</span>
        <Button type="button" size="xs" variant="ghost" iconOnly leadingIcon={RiCloseLine}
          className="size-5 shrink-0" aria-label={t('catalog:columnFilter.removeApplied', { filter: filterValueLabel(field, term) })}
          onClick={() => onChange(selected.filter(item => item !== term).join(','))} />
      </Chip>)}
    </div> : null}
    <AssistantSuggestInput label={label} placeholder={label} value={query} autoFocus selected={selected} choices={options}
      suggestions={field !== 'outside'} kind={field === 'q' ? 'work' : field === 'performer' || field === 'studio' || field === 'tag' ? field : undefined}
      onChange={input => {
        const parts = input.split(/[,，]/);
        if (parts.length > 1) {
          const pending = parts.pop() ?? '';
          setQuery([add(parts.join(',')), pending].filter(Boolean).join(','));
        } else setQuery(input);
      }} onCommit={input => setQuery(add(input))} />
  </div>;
}

function filterValueLabel(field: SearchField, value: string) {
  if (field === 'translation_missing') return t('catalog:aiLibrary.' + value);
  if (field === 'state' || field === 'sort') return copy('options.' + value);
  return value;
}

function AttachmentOption({ choose }: { choose(): void }) {
  return <Button type="button" size="small" variant="ghost" leadingIcon={RiAttachment2}
    className="w-full justify-start text-left" data-ai-search-menu-row="" data-copy-interact=""
    onClick={event => { if (!event.altKey) choose(); }}>
    <span data-copy-key="catalog.libraryAssistant.attachment.add">{copy('attachment.add')}</span>
  </Button>;
}

export function AttachmentPicker({ disabled, choose }: { disabled: boolean; choose(): void }) {
  const [open, setOpen] = useState(false);
  const label = copy('attachment.options');
  return <ComposerPopover label={label} title={label} side="start" disabled={disabled} expanded={open} onExpanded={setOpen}>
    <AttachmentOption choose={() => { setOpen(false); choose(); }} />
  </ComposerPopover>;
}

export function SearchConditionPicker({ scope, filters, disabled, onScope, onChange, clear, open, setOpen, actions, chooseAttachment }: {
  scope: SearchScope; filters: SearchFilters; disabled: boolean; onScope(scope: SearchScope): void;
  onChange(field: SearchField, value: string): void; clear(): void;
  open: boolean; setOpen(open: boolean): void; actions: ReactNode; chooseAttachment?(): void;
}) {
  const count = Object.entries(filters).filter(([key, value]) => value?.trim()
    && (scope === 'external' ? key === 'outside' : scope === 'library' ? key !== 'outside' : true)).length;
  const label = copy('conditions');
  return <ComposerPopover label={label} title={copy('scopes.' + scope) + (count ? ' · ' + count : '')}
    count={count} side="start" disabled={disabled} expanded={open} onExpanded={setOpen}>
    {chooseAttachment ? <div className="mb-1.5 border-b border-separator-border pb-1.5">
      <AttachmentOption choose={() => { setOpen(false); chooseAttachment(); }} />
    </div> : null}
    <MenuHeading copyKey="catalog.libraryAssistant.scope">{copy('scope')}</MenuHeading>
    <RadioGroup className="flex flex-col gap-0.5" aria-label={copy('scope')} value={scope} onChange={key => onScope(key as SearchScope)}>
      {SEARCH_SCOPES.map(key => <ComposerRadio key={key} id={key} label={copy('scopes.' + key)} />)}
    </RadioGroup>
      <div className="mt-2 border-t border-separator-border pt-1">
        <div className="flex items-center justify-between gap-2">
          <MenuHeading copyKey="catalog.libraryAssistant.conditions">{label}</MenuHeading>
          {count ? <Button type="button" size="small" variant="ghost" className="shrink-0" onClick={clear}>
            <span data-copy-key="catalog.libraryAssistant.clearConditions">{copy('clearConditions')}</span>
          </Button> : null}
        </div>
        <ConditionRows scope={scope} filters={filters} onChange={onChange} />
      </div>
      <div className="mt-2 flex flex-col gap-2 border-t border-separator-border px-2 pt-2">{actions}</div>
  </ComposerPopover>;
}

function MenuHeading({ copyKey, children }: { copyKey: string; children: ReactNode }) {
  return <p data-ai-search-menu-heading="" className="min-w-0 text-body-2-medium text-text-secondary">
    <span data-copy-key={copyKey}>{children}</span>
  </p>;
}

function ConditionRows({ scope, filters, onChange }: { scope: SearchScope; filters: SearchFilters; onChange(field: SearchField, value: string): void }) {
  const [expanded, setExpanded] = useState<(typeof LIBRARY_FILTERS)[number] | 'outside'>();
  const fields = scope === 'external' ? ['outside'] as const : scope === 'library' ? LIBRARY_FILTERS : ['outside', ...LIBRARY_FILTERS] as const;
  return <div className="flex flex-col gap-0.5">
    {fields.map(field => {
      const Icon = FILTER_ICONS[field];
      const open = expanded === field;
      const hasRange = filters.releaseFrom || filters.releaseTo;
      const value = field === 'period'
        ? [filterValues(filters.year).join(' · '), hasRange && [filters.releaseFrom, filters.releaseTo].filter(Boolean).join(' – ')].filter(Boolean).join(' · ')
        : filterValues(filters[field]).map(term => filterValueLabel(field, term)).join(' · ');
      return <div key={field}>
        <Button type="button" variant="ghost" size="small" leadingIcon={Icon} trailingIcon={MenuChevron}
          data-ai-search-menu-row="" data-ai-search-filter-row="" className="w-full justify-start text-left"
          data-copy-interact="" aria-expanded={open} onClick={event => { if (!event.altKey) setExpanded(open ? undefined : field); }}>
          <span data-copy-key={'catalog.libraryAssistant.fields.' + field}>{copy('fields.' + field)}</span>
          {!open && value ? <span className="ml-2 truncate text-caption-1-regular text-text-secondary" title={value}>{value}</span> : null}
        </Button>
        {open ? <div className="px-2 py-2">
          {field === 'period' ? <div className="flex flex-col gap-2">
            {filters.year ? <Chip variant="caption" color="gray" className="w-fit max-w-full">
              <span className="truncate">{filterValues(filters.year).join(' · ')}</span>
              <Button type="button" size="xs" variant="ghost" iconOnly leadingIcon={RiCloseLine}
                className="size-5 shrink-0" aria-label={t('catalog:columnFilter.removeApplied', { filter: copy('fields.year') })}
                onClick={() => onChange('year', '')} />
            </Chip> : null}
            <div data-ai-date-bounds="" className="w-full gap-2">
              {(['releaseFrom', 'releaseTo'] as const).map(bound => <TableDateBound key={bound} label={copy('fields.' + bound)}
                value={filters[bound] || ''} years={years} latest="" loading={false} onChange={next => onChange(bound, next)} />)}
            </div>
          </div> : <SearchFieldInput field={field} value={filters[field] || ''} onChange={next => onChange(field, next)} />}
        </div> : null}
      </div>;
    })}
  </div>;
}

const effortLabel = (effort: AIEffort) => t('settings:aiLibrary.effortOptions.' + effort);

export function SearchModelPicker({ providers, fallback, value, onChange, disabled, canConfigure }: {
  providers: AIConnection[]; fallback?: TaskProfile; value: TaskProfile | null;
  onChange(value: TaskProfile | null): void; disabled: boolean; canConfigure: boolean;
}) {
  const current = value ?? fallback;
  const client = useQueryClient();
  const catalog = current && client.getQueryData<{ models: AIModel[] }>(aiSearchModelsKey(current.provider));
  const label = current && aiModelLabel(current.model, catalog?.models.find(model => model.id === current.model)?.label);
  const connections = providers.filter(row => row.configured);
  const unconfigured = groupAIProviders(providers).filter(group => !group.connections.some(row => row.configured));
  const setup = unconfigured.length || canConfigure ? <div data-ai-provider-setup=""
      className="mt-1 flex min-h-8 items-center justify-between gap-2 border-t border-separator-border px-2 py-1.5">
      {unconfigured.length ? <div className="flex min-w-0 items-center gap-2 text-text-secondary">
        <span role="img" aria-label={unconfigured.map(row => row.label).join(' · ')} className="flex min-w-0 flex-wrap items-center gap-1">
          {unconfigured.map(row => <span key={row.id} title={row.label} className="flex">
            <AIProviderLogo provider={row.id} className="size-3.5" />
          </span>)}
        </span>
        <span className="truncate text-caption-1-regular" data-copy-key="settings.aiLibrary.keyMissing">
          {t('settings:aiLibrary.keyMissing')}
        </span>
      </div> : null}
      {canConfigure ? <LinkButton href="/settings/ai" size="xs" trailingIcon={RiArrowRightLine}
        className="ml-auto shrink-0" data-copy-interact="">
        <span data-copy-key="catalog.aiLibrary.configure">{t('catalog:aiLibrary.configure')}</span>
      </LinkButton> : null}
    </div> : null;
  return <ComposerPopover label={copy('modelPicker')} title={label || copy('modelPicker')}
    mark={current ? <AIProviderLogo provider={aiProviderId(current.provider)} /> : undefined}
    side="end" disabled={disabled}>
    {connections.length ? <SearchModelChoices connections={connections} fallback={fallback} value={value}
      onChange={onChange} setup={setup} />
      : <>
        <MenuHeading copyKey="catalog.libraryAssistant.modelPicker">{copy('modelPicker')}</MenuHeading>
        <div className="px-2 py-1.5">
          <ModelConnectionHint />
        </div>
        {setup}
      </>}
  </ComposerPopover>;
}

function ModelConnectionHint() {
  return <Help><span data-copy-key="settings.aiLibrary.taskConnectFirst">{t('settings:aiLibrary.taskConnectFirst')}</span></Help>;
}

function SearchModelChoices({ connections, fallback, value, onChange, setup }: {
  connections: AIConnection[]; fallback?: TaskProfile; value: TaskProfile | null; onChange(value: TaskProfile | null): void;
  setup: ReactNode;
}) {
  const [browsing, setBrowsing] = useState<string>();
  const [modelQuery, setModelQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const connection = connections.find(row => row.id === (browsing ?? value?.provider ?? fallback?.provider)) ?? connections[0];
  const groups = groupAIProviders(connections);
  const group = groups.find(row => row.id === aiProviderId(connection.id))!;
  const current = value ?? fallback;
  const browse = (id: string | undefined) => { setBrowsing(id); setModelQuery(''); setSearching(false); };
  const closeSearch = () => {
    setSearching(false);
    setModelQuery('');
    requestAnimationFrame(() => searchTrigger.current?.focus());
  };
  return <><Tabs data-ai-model-choices="" data-searching={searching || undefined} orientation="vertical" selectedKey={group.id}
    onSelectionChange={id => {
        const methods = groups.find(row => row.id === id)?.connections ?? [];
        browse((methods.find(row => row.id === current?.provider) ?? methods[0])?.id);
    }} className="flex min-w-0 items-stretch gap-2">
    <TabList aria-label={t('catalog:aiLibrary.provider')} data-ai-model-rail=""
      className="flex max-h-72 w-11 shrink-0 flex-col items-center gap-1 overflow-y-auto rounded-2xl bg-composer-panel-rail-background p-1">
      {groups.map(row => <Tab key={row.id} id={row.id} data-ai-model-provider="" aria-label={row.label}
        className="flex h-8 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-icon-secondary outline-none transition-colors duration-150">
        <span title={row.label} className="flex size-full items-center justify-center">
          <AIProviderLogo provider={row.id} className="size-5" />
        </span>
      </Tab>)}
    </TabList>
    <TabPanel id={group.id} className="flex min-w-0 flex-1 flex-col gap-1.5 py-1 pe-1 outline-none">
      <header data-ai-model-header="" className="flex min-h-8 min-w-0 items-center justify-between gap-1.5 px-1">
        {searching ? <div data-ai-quick-model-field="" className="flex min-w-0 flex-1 items-center gap-1" onKeyDownCapture={event => {
          if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeSearch(); }
        }}>
          <SearchField clearLabel={t('catalog:shared.clearSearch')} aria-label={copy('filterModels')} placeholder={copy('filterModels')} size="small" data-input-appearance="plain"
            autoFocus className="min-w-0 flex-1"
            value={modelQuery} onChange={setModelQuery} />
          <Button type="button" size="xs" variant="ghost" iconOnly leadingIcon={RiSearchLine}
            className="shrink-0"
            aria-label={copy('closeModelSearch')} title={copy('closeModelSearch')} onClick={closeSearch} />
        </div> : <>
          <span data-copy-key="catalog.libraryAssistant.modelListTitle" className="truncate text-body-medium text-text-secondary">
            {copy('modelListTitle')}
          </span>
          <div className="flex min-w-0 items-center gap-1">
            {fallback && value ? <Button type="button" iconOnly leadingIcon={RiRestartLine} size="xs" variant="ghost"
              aria-label={copy('useConfiguredModel')} title={copy('useConfiguredModel')}
              onClick={() => { onChange(null); browse(undefined); }} /> : null}
            <Button ref={searchTrigger} type="button" size="xs" variant="ghost" trailingIcon={RiSearchLine} data-ai-quick-model-search=""
              className="shrink-0" aria-expanded={false}
              onClick={event => { if (!event.altKey) setSearching(true); }}>
              <span data-copy-key="catalog.libraryAssistant.quickModelSearch" className="text-body-medium">{copy('quickModelSearch')}</span>
            </Button>
          </div>
        </>}
      </header>
      {!searching && group.connections.length > 1 ? <RadioGroup aria-label={t('settings:aiLibrary.connectionMethod')} value={connection.id}
        onChange={browse} orientation="horizontal" className="flex flex-wrap gap-1 px-1">
        {group.connections.map(row => <Radio key={row.id} value={row.id} data-ai-model-method=""
          className="cursor-pointer rounded-full px-2 py-1 text-caption-1-medium text-text-secondary outline-none">
          {aiMethodLabel(row.id)}
        </Radio>)}
      </RadioGroup> : null}
      {searching ? <QuickModelResults connections={connections} query={modelQuery}
        preferred={current?.provider ?? connection.id} current={current} onSelect={(candidate, model) => {
          onChange(modelChoice(candidate, model));
          setBrowsing(candidate.id);
          closeSearch();
        }} /> : <SearchModelList connection={connection} current={current} onChange={onChange} />}
    </TabPanel>
  </Tabs>{!searching && setup}</>;
}

const modelChoice = (connection: AIConnection, model: AIModel): TaskProfile => ({
  provider: connection.id, model: model.id, effort: model.default_efforts?.search ?? 'default',
});

function connectionModels(connection: AIConnection, remoteModels: AIModel[] = []) {
  const saved: AIModel = { id: connection.model, label: connection.model, efforts: connection.efforts,
    default_efforts: connection.default_efforts, effort_reported: connection.effort_reported };
  return saved.id && !remoteModels.some(row => row.id === saved.id) ? [saved, ...remoteModels] : remoteModels;
}

function SearchModelList({ connection, current, onChange }: {
  connection: AIConnection; current?: TaskProfile; onChange(value: TaskProfile): void;
}) {
  const catalog = useAIConnectionModels(connection.id);
  const visibility = useAIModelVisibility(connection);
  if (isAIConnectionUnconfigured(catalog.error)) return <div className="px-2 py-1.5"><ModelConnectionHint /></div>;
  const models = connectionModels(connection, catalog.data?.models);
  const visible = visibleAIModels(models, visibility);
  const currentModel = current?.provider === connection.id ? models.find(model => model.id === current.model) : undefined;
  const efforts = currentModel?.efforts ?? [];
  const activeEffort = current && efforts.includes(current.effort) ? current.effort : currentModel?.default_efforts?.search ?? 'default';
  return <>
    <RadioGroup aria-label={copy('modelPicker')} value={current?.provider === connection.id ? current.model : ''}
      className="flex max-h-60 flex-col gap-1 overflow-y-auto"
      onChange={id => {
        const model = models.find(option => option.id === id);
        if (model) onChange(modelChoice(connection, model));
      }}>
      {visible.map(model => {
        const label = aiModelLabel(model.id, model.label);
        const canTune = model.id === currentModel?.id && efforts.length > 1;
        return <div key={model.id} className="relative">
          <ComposerRadio id={model.id} label={label} mark={<AIProviderLogo provider={aiProviderId(connection.id)} />}
            reserveEnd={canTune} />
          {canTune && current ? <ModelEffortPicker efforts={efforts} value={activeEffort}
            onChange={effort => onChange({ ...current, effort })} /> : null}
        </div>;
      })}
    </RadioGroup>
    {!catalog.isPending && !catalog.error && !visible.length ? <Help>
      {copy(models.length ? 'noVisibleModels' : 'noModelsFound')}
    </Help> : null}
    {currentModel && !modelIsVisible(visibility, currentModel.id) ? <Help>{copy('currentModelHidden')}</Help> : null}
    {catalog.isPending ? <div className="px-2 py-1.5">
      <AgentThinking variant="spin" showTimer={false} label={t('settings:aiLibrary.modelsLoading')} />
    </div> : null}
    {catalog.error ? <Note tone="error" action={
      <Button type="button" size="small" variant="secondary" disabled={catalog.isFetching} onClick={() => void catalog.refetch()}>
        {copy('retryModels')}
      </Button>
    }>{errorMessage(catalog.error)}</Note> : null}
    {currentModel?.effort_reported === false ? <Help>{t('settings:aiLibrary.effortUnreported')}</Help> : null}
  </>;
}

function QuickModelResults({ connections, current, preferred, query, onSelect }: {
  connections: AIConnection[]; current?: TaskProfile; preferred: string; query: string;
  onSelect(connection: AIConnection, model: AIModel): void;
}) {
  const catalogs = useQueries({ queries: connections.map(row => aiConnectionModelOptions(row.id)) });
  const store = appSettingsStore();
  useSyncExternalStore(store.subscribe, store.version);
  const choices = new Map<string, { connection: AIConnection; model: AIModel; vendor: string }>();
  connections.forEach((connection, index) => {
    if (isAIConnectionUnconfigured(catalogs[index].error)) return;
    const id = aiProviderId(connection.id);
    const vendor = id === 'openai' ? 'OpenAI' : connection.label;
    const models = connectionModels(connection, catalogs[index].data?.models);
    const visibility = readAIModelVisibility(connection, store.value.aiModelVisibility);
    for (const model of visibleAIModels(models, visibility)) {
      if (!matchesAIModel(model, query)) continue;
      const key = JSON.stringify([id, model.id]);
      if (!choices.has(key) || connection.id === preferred) choices.set(key, { connection, model, vendor });
    }
  });
  const pending = catalogs.some(catalog => catalog.isPending);
  const unconfigured = catalogs.some(catalog => isAIConnectionUnconfigured(catalog.error));
  const failed = catalogs.filter(catalog => catalog.isError && !isAIConnectionUnconfigured(catalog.error));
  return <>
    <RadioGroup aria-label={copy('modelListTitle')}
      value={current ? JSON.stringify([aiProviderId(current.provider), current.model]) : ''}
      data-ai-quick-model-results="" className="flex max-h-60 flex-col gap-1 overflow-y-auto"
      onChange={key => {
        const row = choices.get(key);
        if (row) onSelect(row.connection, row.model);
      }}>
      {[...choices].map(([key, { connection, model, vendor }]) => <ComposerRadio key={key} id={key}
        label={aiModelLabel(model.id, model.label)} detail={vendor} mark={<AIProviderLogo provider={aiProviderId(connection.id)} />} />)}
    </RadioGroup>
    {pending ? <div className="px-2 py-1"><AgentThinking variant="spin" showTimer={false}
      label={t('settings:aiLibrary.modelsLoading')} /></div> : null}
    {!pending && !failed.length && !choices.size ? unconfigured ? <ModelConnectionHint /> : <Help>{copy('noModelsFound')}</Help> : null}
    {failed.length ? <div className="flex items-center justify-between gap-2 px-2">
      <Help>{copy('someModelListsUnavailable')}</Help>
      <Button type="button" size="xs" variant="secondary" onClick={() => failed.forEach(catalog => void catalog.refetch())}>
        {copy('retryModels')}
      </Button>
    </div> : null}
  </>;
}

function ComposerRadio({ id, label, mark, reserveEnd, detail }: {
  id: string; label: string; mark?: ReactNode; reserveEnd?: boolean; detail?: string;
}) {
  return <Radio value={id} aria-label={detail ? label + ' · ' + detail : label} data-ai-search-menu-row=""
    data-ai-model-row={mark ? '' : undefined} className={cx(MENU_RADIO, mark && 'min-h-9')}>
    {({ isSelected }) => <>
      {mark ? <span className="flex shrink-0 text-foreground-icon-secondary">{mark}</span> : null}
      <span className={cx('flex min-w-0 flex-1 items-center gap-1.5 text-body-medium', reserveEnd && 'me-22')}>
        <span className={mark ? 'truncate' : 'wrap-anywhere'} title={mark ? label : undefined}>{label}</span>
        {detail ? <span className="max-w-1/3 shrink-0 truncate text-body-regular text-text-tertiary">{detail}</span> : null}
      </span>
      <RadioDot selected={isSelected} />
    </>}
  </Radio>;
}

function ModelEffortPicker({ efforts, value, onChange }: {
  efforts: AIEffort[]; value: AIEffort; onChange(effort: AIEffort): void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const title = t('settings:aiLibrary.effort');
  return <>
    <Button ref={trigger} type="button" size="xs" variant="ghost" trailingIcon={MenuChevron} data-ai-model-effort-trigger=""
      className="absolute top-1/2 end-7 max-w-22 -translate-y-1/2"
      aria-haspopup="dialog" aria-expanded={open} aria-label={title} title={title} onClick={() => setOpen(!open)}>
      <span className="truncate">{effortLabel(value)}</span>
    </Button>
    <Popover triggerRef={trigger} isOpen={open} onOpenChange={setOpen} placement="bottom start" offset={8}
      data-ai-model-effort-menu="" className={MENU_POPOVER_SURFACE}>
      <div onKeyDownCapture={event => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
      }}>
        <Dialog aria-label={title} className="outline-none">
          <SearchEffort efforts={efforts} value={value} onChange={onChange} />
        </Dialog>
      </div>
    </Popover>
  </>;
}

function SearchEffort({ efforts, value, onChange }: { efforts: AIEffort[]; value: AIEffort; onChange(effort: AIEffort): void }) {
  const title = t('settings:aiLibrary.effort');
  const index = Math.max(0, efforts.indexOf(value));
  const highest = index === efforts.length - 1;
  const stopPosition = (stop: number) => `${stop / (efforts.length - 1) * 100}%`;
  return <Slider data-ai-search-effort="" value={index} minValue={0} maxValue={efforts.length - 1}
    onChange={next => onChange(efforts[next])}>
    <Label className="text-body-medium text-text-primary">
      <span data-copy-key="settings.aiLibrary.effort" className="text-text-secondary">{title}</span>{' '}{effortLabel(value)}
    </Label>
    <div className="flex justify-between text-caption-1-regular text-text-secondary" aria-hidden="true">
      <span data-copy-key="catalog.libraryAssistant.effortFaster">{copy('effortFaster')}</span>
      <span data-copy-key="catalog.libraryAssistant.effortDeeper">{copy('effortDeeper')}</span>
    </div>
    <div data-ai-search-effort-surface="">
      {highest ? <EffortFlow variant="model" /> : null}
      <SliderTrack data-ai-search-effort-track="">
        {!highest ? <>
          <span data-ai-search-effort-fill=""
            style={{ '--effort-fill-position': stopPosition(index) } as CSSProperties} aria-hidden />
          <span data-ai-search-effort-stops="" aria-hidden>{efforts.map((stop, position) =>
            <i key={stop} data-filled={position < index || undefined} style={{ '--effort-stop-position': stopPosition(position) } as CSSProperties} />)}</span>
        </> : null}
        <SliderThumb aria-label={title} data-ai-search-effort-thumb="" />
      </SliderTrack>
    </div>
  </Slider>;
}
