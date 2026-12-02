import { UploadProgress } from '../components/upload-progress';
import type { UploadReading } from '../../api';
import { useId, useState, useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RiAddLine, RiArrowGoBackLine, RiArrowRightLine, RiCloseLine, RiEyeLine, RiEyeOffLine, RiHistoryLine } from '@remixicon/react';
import { DeleteIcon } from '../components/action-icons';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { cx } from '@/utils/cx';
import { toast } from 'sonner';
import { ApiError, apiGet, apiSend, errorMessage } from '../../api';
import { validRange, writeColumnFilters } from '../../column-filters';
import { appSettingsStore } from '../../appearance/settings';
import { t } from '../../i18n';
import { onLibraries, publishedLibraries } from '../../library-catalog';
import { CATALOG_ANY_FIELDS } from '../catalog-grid/catalog-state';
import { AI_CONNECTIONS_KEY, AI_CONNECTIONS_URL, type AIConnections, type TaskProfile } from '../settings/ai-library-settings';
import { CUSTOM_TASKS_URL, useCustomTasks } from '../settings/ai-custom-tasks';
import { cardClass } from '../components/card';
import { Note } from '../components/note';
import { Disclosure, ErrorText, Help } from '../settings/section';
import { useAction } from '../settings/use-action';
import { preferredAIConnection } from '../settings/use-ai-models';
import { ASSISTANT_CHAT_BUBBLE, AssistantFooter, AssistantWorkspace, SearchComposer, SearchWelcome, assistantCopy as copy } from './assistant-workspace';
import { HelpGuideLink, HelpQuestions, HelpReply, type HelpResult, type HelpTopic } from './assistant-help';
import { acceptsVideoInput, AttachmentDisplay, attachmentPayload, attachmentPreview, useAssistantAttachment, type AttachmentPreview } from './assistant-attachment';
import { AssistantSettings } from './assistant-settings';
import { AssistantResponse } from './assistant-identity';
import { assistantLanguage, readAssistantProfile, type AssistantProfile } from './assistant-profile';
import { ConversationUsagePopover, DemoReplayButton, DemoStatus, EMPTY_USAGE, SearchLibraryPicker, type ConversationUsage, type TokenUsage } from './assistant-footer';
import { SearchDemo, SearchDemoCases, SearchTrace, useSearchDemo, type SearchDemoId, type SearchStep } from './assistant-progress';
import { SearchWorks, snapshotSearchResult, type SearchResult, type SearchSource } from './assistant-results';
import { RecordedTaskDemo, useRecordedTaskDemo } from './assistant-recorded-demo';
import { AssistantWorkTask, WorkTaskButtons, WorkTaskMenu, WorkTaskWorkspace, type WorkTask, type WorkTaskPlan } from './assistant-work-tasks';
import { SEARCH_FIELDS as FIELDS, SEARCH_SCOPES as SCOPES, AttachmentPicker, SearchConditionPicker, SearchModelPicker, filterValues,
  type SearchField as Field, type SearchFilters as Filters, type SearchScope as Scope } from './assistant-options';
const DEMOS_HIDDEN_KEY = 'peach.ai-assistant.demos-hidden';
const PRESET_KEY = 'peach.ai-search.presets.v1';
const RECENT_KEY = 'peach.ai-search.recent.v1';
const CHAT_STORAGE_LIMIT = 1_500_000;
const DEMO_USAGE: ConversationUsage = { requests: 1, measured: 1, input_tokens: 672, output_tokens: 94 };
interface Preset { name: string; scope: Scope; filters: Filters }
type Results = Partial<Record<SearchSource, SearchResult>>;
type Turn = { id: string; text: string; scope: Scope; library?: string; automatic?: boolean; fixedTask?: string; hasAttachment?: boolean; help?: true };
type SavedTurn = { turn: Turn; filters: Filters | null; results: Results; work?: WorkTaskPlan; stopped?: boolean; answer?: string;
  helpResult?: HelpResult; helpError?: string };
type Recent = Preset & { id: string; messages?: SavedTurn[]; usage?: ConversationUsage };
type SearchPlan = { filters: Filters; work?: WorkTaskPlan; answer?: string; help?: HelpResult };
function readSearches(): Preset[];
function readSearches(recent: true): Recent[];
function readSearches(recent = false): Preset[] {
  try {
    const rows = JSON.parse(localStorage.getItem(recent ? RECENT_KEY : PRESET_KEY) || '[]');
    const oldFilterTitles = ['zh-CN', 'en'].map(lng => t('catalog:libraryAssistant.conditions', { lng }));
    return Array.isArray(rows) ? rows.filter(row => typeof row?.name === 'string'
      && SCOPES.includes(row.scope) && row.filters && typeof row.filters === 'object'
      && (!recent || (typeof row.id === 'string'
        && (!oldFilterTitles.includes(row.name) || Array.isArray(row.messages))))).slice(0, recent ? 50 : 12) : [];
  } catch { return []; }
}

const currentLibrary = () => sessionStorage.getItem('peach.library') || '';
const newTurn = (text: string, scope: Scope, library: string): Turn => ({
  id: globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2), text, scope, library,
});

function searchTargets(scope: Scope, filters: Filters, library: string) {
  const params = new URLSearchParams();
  if (scope !== 'external') {
    for (const key of FIELDS) {
      const value = filters[key];
      if (key === 'outside' || key === 'releaseFrom' || key === 'releaseTo' || typeof value !== 'string' || !value.trim()) continue;
      const multiple = CATALOG_ANY_FIELDS.some(field => field === key) && filterValues(value).length > 1;
      params.set(multiple ? key + '_any' : key, value.trim());
    }
    const range = { min: filters.releaseFrom || undefined, max: filters.releaseTo || undefined };
    if (validRange('date', range)) params.set('column_filters', writeColumnFilters({}, 'release', { range }));
    if (params.size) params.set('library', library);
  }
  const outside = scope !== 'library' && typeof filters.outside === 'string' ? filters.outside.trim() : '';
  return { params, outside };
}

function searchRequests(turn: Turn, filters: Filters) {
  const { params, outside } = searchTargets(turn.scope, filters, turn.library ?? '');
  const requests: { key: SearchSource; urls: string[] }[] = [];
  if (params.size) {
    params.set('limit', '20');
    params.set('count', '0');
    requests.push({ key: 'library', urls: ['/api/items?' + params] });
  }
  if (outside) requests.push({ key: 'external', urls: filterValues(outside).map(q => '/api/ai-library/external-search?' + new URLSearchParams({ q })) });
  return requests;
}

async function fetchSearchResults(urls: string[], signal: AbortSignal): Promise<SearchResult> {
  if (urls.length === 1) return apiGet<SearchResult>(urls[0], signal);
  const matches = new Map<string, SearchResult['items'][number]>();
  for (const url of urls) {
    const { items } = await apiGet<SearchResult>(url, signal);
    for (const item of items) {
      const key = item.code?.trim().toUpperCase() || `${item.id ?? item.title ?? item.name}`;
      if (!matches.has(key)) matches.set(key, item);
    }
  }
  return { items: [...matches.values()] };
}

function searchSteps(turn: Turn | null, filters: Filters | null, results: Results, state: 'busy' | 'stopped' | 'error' | 'settled') {
  if (!turn) return [];
  const steps: SearchStep[] = [];
  if (turn.automatic) {
    steps.push({ key: turn.fixedTask ? 'fixedTask' : 'interpret', state: filters ? 'done' : state === 'busy' ? 'running'
      : state === 'stopped' ? 'stopped' : state === 'error' ? 'failed' : 'waiting' });
  }
  if (!filters) return steps;
  const { params, outside } = searchTargets(turn.scope, filters, turn.library ?? '');
  for (const source of (['library', 'external'] as const)) {
    const result = results[source];
    if (!result && !(source === 'library' ? params.size : outside)) continue;
    steps.push({ key: source, state: result ? result.error ? 'failed' : 'done'
      : state === 'busy' ? 'running' : state === 'stopped' ? 'stopped' : 'waiting' });
  }
  return steps;
}

export function LibraryAssistant() {
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get('ask')?.slice(0, 500) || '');
  const [scope, setScope] = useState<Scope>('library');
  const [exampleCategory, setExampleCategory] = useState('library');
  const examplesId = useId();
  const [showOverview, setShowOverview] = useState(false);
  const [libraryChoice, setLibraryChoice] = useState(currentLibrary);
  const libraries = useSyncExternalStore(onLibraries, publishedLibraries);
  const library = libraries && !libraries.some(row => row.id === libraryChoice) ? '' : libraryChoice;
  const [conditions, setConditions] = useState<Filters>({});
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SavedTurn[]>([]);
  const [usage, setUsage] = useState(EMPTY_USAGE);
  const [modelChoice, setModelChoice] = useState<TaskProfile | null>(null);
  const [demoId, setDemoId] = useState<SearchDemoId | null>(null);
  const [showDemos, setShowDemos] = useState(() => {
    try { return localStorage.getItem(DEMOS_HIDDEN_KEY) !== '1'; }
    catch { return true; }
  });
  const [fixedId, setFixedId] = useState('');
  const fixedTasks = useCustomTasks();
  const fixed = fixedTasks.data?.tasks.find(row => row.id === fixedId);
  const [workTask, setWorkTask] = useState<WorkTask | null>(null);
  const [workTaskDemo, setWorkTaskDemo] = useState(true);
  const taskPlayback = useRecordedTaskDemo(workTask !== null && workTaskDemo);
  const demo = demoId !== null;
  const simulation = useSearchDemo(demoId);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [filters, setFilters] = useState<Filters | null>(null);
  const [results, setResults] = useState<Results>({});
  const [plannedWork, setPlannedWork] = useState<WorkTaskPlan>();
  const [stopped, setStopped] = useState(false);
  const [presets, setPresets] = useState(() => readSearches());
  const [recent, setRecent] = useState(() => readSearches(true));
  const settings = appSettingsStore();
  useSyncExternalStore(settings.subscribe, settings.version);
  const profile = readAssistantProfile(settings.value.assistantProfile);
  const updateProfile = (change: Partial<AssistantProfile>) => {
    settings.value.assistantProfile = { ...readAssistantProfile(settings.value.assistantProfile), ...change };
    if (!settings.save()) toast.error(copy('profile.saveFailed'), { toasterId: 'receipts' });
  };
  const historyLimit = settings.value.searchHistoryLimit;
  const action = useAction();
  const busy = Boolean(action.busy);
  const [transfer, setTransfer] = useState<UploadReading | null>(null);
  async function sendAttachment<T>(path: string, payload: unknown, signal: AbortSignal, attached: boolean) {
    if (!attached) return apiSend<T>(path, payload, 'POST', signal);
    const clear = () => setTransfer(null);
    signal.addEventListener('abort', clear, { once: true });
    setTransfer({ loaded: 0, sent: false });
    try {
      return await apiSend<T>(path, payload, 'POST', signal, next => {
        if (!signal.aborted) setTransfer(next.sent ? null : next);
      });
    } finally {
      signal.removeEventListener('abort', clear);
      if (!signal.aborted) clear();
    }
  }
  const attachment = useAssistantAttachment(busy || demo);
  const [submittedFiles, setSubmittedFiles] = useState<Record<string, AttachmentPreview>>({});
  const setup = useQuery({
    queryKey: AI_CONNECTIONS_KEY, queryFn: ({ signal }) => apiGet<AIConnections>(AI_CONNECTIONS_URL, signal),
  });
  const setupError = setup.error;
  const available = setupError ? undefined : setup.data;
  const canConfigure = available?.settings_editable !== false;
  const searchProfile = available?.task_profiles?.search;
  const providers = available?.providers ?? [];
  const connections = providers.filter(row => row.configured);
  const provider = searchProfile?.provider ? connections.find(row => row.id === searchProfile.provider)
    : preferredAIConnection(connections);
  const fallback = provider && { provider: provider.id, model: searchProfile?.model || provider.model,
    effort: searchProfile?.effort ?? provider.default_efforts?.search ?? 'default' };
  const selection = modelChoice && connections.some(row => row.id === modelChoice.provider) ? modelChoice : null;
  const accessDenied = setupError instanceof ApiError && (setupError.status === 403 || setupError.status === 401);
  const setupAction = setupError ? <Note tone={accessDenied ? 'warning' : 'error'} className="w-full max-w-xl text-left"
    action={!accessDenied ? <Button type="button" size="small" variant="secondary"
      disabled={setup.isFetching} onClick={() => void setup.refetch()}>{t('catalog:shared.retryNow')}</Button> : undefined}>
    {errorMessage(setupError)}
  </Note> : !setup.isPending && !connections.length && !canConfigure
    ? <Note tone="info" className="w-full max-w-xl text-left">
      <span data-copy-key="settings.aiLibrary.editOnHost">{t('settings:aiLibrary.editOnHost')}</span>
    </Note>
    : null;
  const hasPlanner = Boolean(selection || fallback);
  const selectedConnection = connections.find(row => row.id === (selection ?? fallback)?.provider);
  const seeds = Object.fromEntries(Object.entries(conditions).filter(([, value]) => value?.trim()));
  const seedTargets = searchTargets(scope, seeds, library);
  const invalidPeriod = (input: Filters) => Boolean(input.releaseFrom && input.releaseTo && input.releaseFrom > input.releaseTo);
  const conditionsOnly = !attachment.file && !query.trim() && Boolean(seedTargets.params.size || seedTargets.outside);
  const fixedConnection = fixed?.provider ? connections.find(row => row.id === fixed.provider) : preferredAIConnection(connections);
  const attachmentVideo = attachment.file?.kind === 'video';
  const videoHint = attachmentVideo && (!acceptsVideoInput(fixed ? fixedConnection : selectedConnection) ? 'videoConnection'
    : !fixed && !query.trim() ? 'videoQuestion' : '');
  const canSubmit = !attachment.reading && !videoHint && (fixed ? Boolean(fixedConnection) : attachment.file ? hasPlanner
    : (scope === 'external' || !invalidPeriod(seeds))
      && (conditionsOnly || (!setup.isPending && Boolean(query.trim()))));
  const planning = busy && Boolean(turn?.automatic) && filters === null;
  const current = messages.find(entry => entry.turn.id === turn?.id);
  const answer = current?.answer;
  const resultKey = Object.keys(results).join(',');
  const visibleMessages = messages.filter(entry => entry.turn.id !== turn?.id);
  const panelFilters = { ...(turn?.scope === scope ? filters : {}), ...conditions };
  const panelTargets = searchTargets(scope, panelFilters, library);
  const panelCanSearch = Boolean(panelTargets.params.size || panelTargets.outside) && (scope === 'external' || !invalidPeriod(panelFilters));

  const updateRecent = (next: Recent[]) => {
    const bounded = [...next];
    let stored = JSON.stringify(bounded);
    while (stored.length > CHAT_STORAGE_LIMIT && bounded.length > 1) {
      bounded.pop();
      stored = JSON.stringify(bounded);
    }
    try { localStorage.setItem(RECENT_KEY, stored); }
    catch { /* 本地存储不可用时本次搜索仍能继续。 */ }
    setRecent(bounded);
  };
  const record = (entry: SavedTurn, measured: ConversationUsage) => {
    if (!entry.turn.text && !entry.turn.hasAttachment) return;
    const id = chatId ?? entry.turn.id;
    const savedResults = Object.fromEntries(Object.entries(entry.results).map(([source, result]) => [source, snapshotSearchResult(result)]));
    const next = [...messages, { ...entry, results: savedResults }].slice(-12);
    setChatId(id);
    setMessages(next);
    if (!historyLimit) return;
    const name = recent.find(entry => entry.id === id)?.name ?? (entry.turn.text || copy('attachment.sent'));
    updateRecent([{ id, name, scope: entry.turn.scope, filters: entry.filters ?? {}, messages: next, usage: measured },
      ...recent.filter(row => row.id !== id)].slice(0, historyLimit));
  };
  const reset = () => {
    setExampleCategory('library');
    setShowOverview(false);
    attachment.clear();
    setSubmittedFiles({});
    setWorkTask(null);
    setFixedId('');
    setDemoId(null); setTurn(null); setQuery(''); setScope('library'); setConditions({}); setModelChoice(null);
    setLibraryChoice(currentLibrary()); setUsage(EMPTY_USAGE);
    setStopped(false); setPlannedWork(undefined);
    setFilters(null); setResults({}); setChatId(null); setMessages([]); setOptionsOpen(false); action.setError('');
  };
  const changeScope = (key: Scope) => {
    if (key === scope) return;
    setScope(key);
  };

  const runSearch = (submitted: Turn, choosePlan: (signal: AbortSignal, report: (tokens?: TokenUsage | ConversationUsage | null) => void) => SearchPlan | Promise<SearchPlan>) => {
    setShowOverview(false);
    setTurn(submitted);
    setFilters(null);
    setResults({});
    setStopped(false);
    setPlannedWork(undefined);
    let measured = usage;
    const updateUsage = (next: ConversationUsage) => {
      measured = next;
      setUsage(next);
      if (chatId && historyLimit) updateRecent(recent.map(entry => entry.id === chatId ? { ...entry, usage: next } : entry));
    };
    void action.run('search', async signal => {
      if (submitted.automatic) updateUsage({ ...usage, requests: usage.requests + 1 });
      const plan = await choosePlan(signal, tokens => {
        if (!tokens || signal.aborted) return;
        if ('requests' in tokens) {
          updateUsage({
            requests: usage.requests + tokens.requests, measured: usage.measured + tokens.measured,
            input_tokens: usage.input_tokens + tokens.input_tokens, output_tokens: usage.output_tokens + tokens.output_tokens,
          });
          return;
        }
        updateUsage({ ...measured, measured: measured.measured + 1,
          input_tokens: measured.input_tokens + tokens.input_tokens, output_tokens: measured.output_tokens + tokens.output_tokens });
      });
      signal.throwIfAborted();
      const { filters: chosen, work, answer, help } = plan;
      if (help) return { turn: { ...submitted, automatic: undefined, help: true as const }, filters: null, results: {}, helpResult: help };
      setFilters(chosen);
      if (answer !== undefined) return { turn: submitted, filters: chosen, results: {}, answer };
      if (work) return { turn: submitted, filters: chosen, results: {}, work };
      const reply = Object.fromEntries(await Promise.all(searchRequests(submitted, chosen).map(async ({ key, urls }) => {
        const reply = await fetchSearchResults(urls, signal).catch(cause => ({ items: [], error: errorMessage(cause) }));
        if (!signal.aborted) setResults(previous => ({ ...previous, [key]: reply }));
        return [key, reply] as const;
      })));
      return { turn: submitted, filters: chosen, results: reply };
    }, (entry: SavedTurn) => {
      setTurn(entry.turn);
      setResults(entry.results);
      setPlannedWork(entry.work);
      record(entry, measured);
      if (profile.notify && submitted.automatic && !Object.values(entry.results).some(result => result.error)) {
        toast.success(copy('profile.replyReady'), { toasterId: 'receipts' });
      }
    }, cause => {
      action.setError(errorMessage(cause));
    });
  };
  const retryResult = (source: SearchSource) => {
    const request = turn && filters && searchRequests(turn, filters).find(row => row.key === source);
    if (!turn || !request || busy) return;
    const put = (result: SearchResult) => {
      setResults(current => ({ ...current, [source]: result }));
      const next = messages.map(entry => entry.turn.id === turn.id
        ? { ...entry, results: { ...entry.results, [source]: snapshotSearchResult(result) } } : entry);
      setMessages(next);
      if (chatId && historyLimit) updateRecent(recent.map(entry => entry.id === chatId ? { ...entry, messages: next } : entry));
    };
    void action.run('result:' + source, signal => fetchSearchResults(request.urls, signal), put,
      cause => put({ items: [], error: errorMessage(cause) }));
  };
  const helpVideoHint = attachmentVideo && (!acceptsVideoInput(selectedConnection) ? 'videoConnection'
    : !query.trim() ? 'videoQuestion' : '');
  const submitHelp = (prompt = query, topic?: HelpTopic, suggested = false) => {
    const text = prompt.trim();
    const file = suggested ? null : attachment.file;
    if (busy || attachment.reading || (!file && !text) || (file && (helpVideoHint || !hasPlanner))) return;
    const submitted: Turn = { ...newTurn(text, scope, library), help: true, hasAttachment: Boolean(file) };
    const entry = { turn: submitted, filters: null, results: {} };
    const previousHelp = [...messages].reverse().find(row => row.turn.help);
    if (file) {
      setSubmittedFiles(previous => Object.fromEntries([...Object.entries(previous), [submitted.id, attachmentPreview(file)]].slice(-12)));
      attachment.clear();
    }
    if (!suggested) setQuery('');
    setShowOverview(false);
    setTurn(submitted);
    setFilters(null);
    setResults({});
    setStopped(false);
    setPlannedWork(undefined);
    void action.run('help', signal => sendAttachment<HelpResult>('/api/ai-library/help-search', {
      query: text, summarize: hasPlanner, topic, public_topic_only: true,
      ...(!topic && (hasPlanner || suggested) && previousHelp?.helpResult?.answer && {
        previous_help: { question: previousHelp.turn.text, ...(hasPlanner && { answer: previousHelp.helpResult.answer }) },
      }),
      prompt_language: assistantLanguage(profile), ...(selection && { connection: selection }), ...attachmentPayload(file),
    }, signal, !!file), result => {
      const tokens = result.usage ?? EMPTY_USAGE;
      const next = {
        requests: usage.requests + tokens.requests, measured: usage.measured + tokens.measured,
        input_tokens: usage.input_tokens + tokens.input_tokens, output_tokens: usage.output_tokens + tokens.output_tokens,
      };
      setUsage(next);
      record({ ...entry, helpResult: result }, next);
      if (profile.notify) toast.success(copy('profile.replyReady'), { toasterId: 'receipts' });
    }, cause => record({ ...entry, helpError: errorMessage(cause) }, usage));
  };
  const submitQuery = () => {
    const text = query.trim();
    if (busy || !canSubmit) return;
    const file = attachment.file;
    const requestScope = scope;
    const submitted = newTurn(text || (!file && fixed ? fixed.name : ''), requestScope, library);
    if (file) {
      submitted.hasAttachment = true;
      setSubmittedFiles(previous => Object.fromEntries([...Object.entries(previous), [submitted.id, attachmentPreview(file)]].slice(-12)));
      attachment.clear();
    }
    if (fixed) {
      setQuery('');
      runSearch({ ...submitted, automatic: true, fixedTask: fixed.name }, async (signal, report) => {
        const result = await sendAttachment<{ answer: string; usage?: TokenUsage | null }>(CUSTOM_TASKS_URL + '/run', {
          id: fixed.id, text, prompt_language: assistantLanguage(profile), ...attachmentPayload(file),
        }, signal, !!file).catch(cause => {
          if (cause instanceof ApiError) report((cause.body as { usage?: TokenUsage } | null)?.usage);
          throw cause;
        });
        report(result.usage);
        return { filters: {}, answer: result.answer };
      });
      return;
    }
    if (conditionsOnly) {
      runSearch(newTurn('', scope, library), () => ({ filters: seeds }));
      return;
    }
    setQuery('');
    if (accessDenied && !hasPlanner && scope === 'library') {
      runSearch(submitted, () => ({ filters: { ...seeds, q: text } }));
      return;
    }
    runSearch({ ...submitted, automatic: hasPlanner }, async (signal, report) => {
      const previous = [...messages].reverse().find(entry => !entry.work && !entry.stopped && entry.filters
        && Object.keys(entry.filters).length && (entry.turn.library ?? '') === library)?.filters;
      const previousHelp = messages.at(-1);
      const result = await sendAttachment<SearchPlan & { usage?: ConversationUsage | null }>('/api/ai-library/search-plan', {
        assistant: true, use_model: hasPlanner,
        prompt_language: assistantLanguage(profile),
        query: text, scope: requestScope, ...(selection && { connection: selection }), ...attachmentPayload(file),
        ...(previous && { previous_filters: previous }),
        ...(previousHelp?.helpResult?.answer && { previous_help: { question: previousHelp.turn.text, answer: previousHelp.helpResult.answer } }),
      }, signal, !!file).catch(cause => {
        if (cause instanceof ApiError) report((cause.body as { usage?: TokenUsage } | null)?.usage);
        throw cause;
      });
      report(result.usage);
      if (result.help || result.answer !== undefined || result.work) return result;
      return { filters: scope === 'external' ? result.filters : { ...result.filters, ...seeds } };
    });
  };
  const search = () => {
    if (busy || !panelCanSearch) return;
    setOptionsOpen(false);
    runSearch(newTurn('', scope, library), () => ({ filters: panelFilters }));
  };
  const stop = () => {
    if (demo) { simulation.stop(); return; }
    if (!turn || !busy) return;
    action.cancel();
    if (action.busy.startsWith('result:')) return;
    setStopped(true);
    record({ turn, filters, results, stopped: true }, usage);
  };
  const restore = (entry: Recent) => {
    attachment.clear();
    if (entry.id !== chatId) setSubmittedFiles({});
    setFixedId('');
    setWorkTask(null);
    setDemoId(null);
    const saved: SavedTurn[] = Array.isArray(entry.messages) ? entry.messages
      : [{ turn: { id: entry.id, text: entry.name, scope: entry.scope }, filters: entry.filters, results: {} }];
    const last = saved.at(-1);
    if (!last) return;
    setChatId(entry.id); setMessages(saved); setTurn(last.turn);
    setShowOverview(false);
    setScope(last.turn.scope); setConditions({}); setFilters(last.filters); setQuery(''); setResults(last.results);
    setLibraryChoice(last.turn.library ?? currentLibrary());
    setPlannedWork(last.work);
    setStopped(Boolean(last.stopped));
    setUsage(entry.usage ?? { ...EMPTY_USAGE, requests: saved.filter(message => message.turn.automatic).length });
    setOptionsOpen(false); action.setError('');
  };
  const updatePresets = (next: Preset[]) => {
    try { localStorage.setItem(PRESET_KEY, JSON.stringify(next)); }
    catch (cause) {
      const detail = cause instanceof DOMException && cause.name === 'QuotaExceededError' ? 'presetStorageFull' : 'presetStorageUnavailable';
      action.setError(copy(detail));
      return;
    }
    setPresets(next);
  };
  const saved = presets.some(row => row.scope === scope && JSON.stringify(row.filters) === JSON.stringify(panelFilters));
  const changeFilter = (field: Field, value: string) => setConditions(before => ({ ...before, [field]: value }));
  const clearFilters = () => setConditions(Object.fromEntries(FIELDS.map(field => [field, ''])));
  const playDemo = (id: SearchDemoId) => {
    simulation.restart();
    setDemoId(id);
  };
  const openWorkTask = (task: WorkTask, playback: boolean) => {
    if (playback) taskPlayback.restart();
    setWorkTaskDemo(playback);
    setWorkTask(task);
  };
  const demosLabel = showDemos ? 'hideDemoCases' : 'showDemoCases';
  const toggleDemos = () => {
    const next = !showDemos;
    setShowDemos(next);
    try { localStorage.setItem(DEMOS_HIDDEN_KEY, next ? '0' : '1'); } catch { /* 当前页面仍可切换。 */ }
  };
  const modelPicker = <SearchModelPicker providers={providers} fallback={fallback} value={selection}
    onChange={setModelChoice} canConfigure={canConfigure}
    disabled={busy || demo || setup.isPending || Boolean(setupError) || (!canConfigure && !connections.length)} />;
  const composingFixed = demo ? undefined : fixed;
  const privacyKey = hasPlanner ? scope === 'library' ? 'share' : 'shareExternal' : 'help.share';
  const compose = <SearchComposer
    fixedTask={composingFixed?.name}
    query={demo ? '' : query} setQuery={setQuery} busy={busy}
    submit={submitQuery} stop={stop} demo={demo}
    loading={demo ? !simulation.stopped && simulation.phase !== 'done' : action.busy === 'help' || action.busy === 'search'}
    canSubmit={canSubmit}
    attachment={demo ? undefined : attachment}
    conditions={<>
    {composingFixed ? <Button type="button" size="xs" variant="secondary" trailingIcon={RiCloseLine}
      data-ai-button="round" className="min-w-0 max-w-2/5 [&>span]:min-w-0"
      aria-label={copy('clearFixedTask')} title={composingFixed.name} disabled={busy} onClick={() => setFixedId('')}>
      <span className="block truncate">{composingFixed.name}</span>
    </Button> : <SearchConditionPicker scope={demo ? 'both' : scope} filters={demo ? {} : panelFilters} disabled={busy || demo}
      chooseAttachment={demo ? undefined : attachment.choose}
      open={optionsOpen} setOpen={setOptionsOpen} onScope={changeScope} onChange={changeFilter}
      clear={clearFilters} actions={<>
        {scope !== 'external' && invalidPeriod(panelFilters) ? <ErrorText>{copy('invalidPeriod')}</ErrorText> : null}
        <div className="flex flex-wrap gap-1">
          <Button size="small" disabled={!panelCanSearch} onClick={search}>{copy('execute')}</Button>
          <Button size="small" variant="ghost" disabled={saved || !panelCanSearch} onClick={() => updatePresets([
            { name: query.trim() || panelFilters.q || panelFilters.outside || copy('scopes.' + scope), scope, filters: panelFilters },
            ...presets,
          ].slice(0, 12))}>{copy(saved ? 'saved' : 'save')}</Button>
          {panelTargets.params.size ? <ButtonLink href={'/?' + new URLSearchParams({
            ...Object.fromEntries(panelTargets.params), loc: '', thumb: '0', exclude_vertical: '0',
          })}
            size="small" variant="ghost">{copy('openLibrary')}</ButtonLink> : null}
        </div>
        {presets.length ? <div className="flex flex-col gap-1">
          <p className="text-caption-1-medium text-text-secondary" data-copy-key="catalog.libraryAssistant.presets">{copy('presets')}</p>
          {presets.map((entry, index) => <div key={index} className="flex min-w-0 items-center gap-1">
            <Button size="small" variant="ghost" className="min-w-0 flex-1 justify-start" onClick={() => {
              setScope(entry.scope); setConditions({ ...Object.fromEntries(FIELDS.map(field => [field, ''])), ...entry.filters });
            }}><span className="truncate">{entry.name}</span></Button>
            <Button size="xs" variant="ghost" iconOnly leadingIcon={DeleteIcon}
              aria-label={copy('removeEntry') + ' ' + entry.name} onClick={() => updatePresets(presets.filter((_, position) => position !== index))} />
          </div>)}
        </div> : null}
      </>} />}
    {composingFixed ? <AttachmentPicker disabled={busy} choose={attachment.choose} /> : null}
    </>}
    model={composingFixed ? null : modelPicker}
    status={demo ? <>
      <DemoStatus />
      <div className="ml-auto flex flex-wrap items-center gap-1">
        {simulation.phase === 'done' || simulation.stopped ? <DemoReplayButton onReplay={simulation.restart} /> : null}
        <Button type="button" size="xs" variant="ghost" leadingIcon={RiArrowGoBackLine}
          data-ai-button="footer" onClick={() => setDemoId(null)}>
          <span data-copy-key="catalog.libraryAssistant.exitDemo">{copy('exitDemo')}</span>
        </Button>
        <ConversationUsagePopover usage={simulation.phase === 'interpret' ? { ...EMPTY_USAGE, requests: 1 } : DEMO_USAGE}
          demo pending={simulation.phase === 'interpret' && !simulation.stopped} />
      </div>
    </> : <>
      {attachment.status}
      {!composingFixed ? <SearchLibraryPicker libraries={libraries} library={library} change={setLibraryChoice}
        disabled={busy || scope === 'external'} /> : null}
      <div className="ml-auto flex flex-wrap items-center gap-1">
        <WorkTaskMenu choose={task => { setFixedId(''); openWorkTask(task, false); }} disabled={busy}
          fixedTasks={fixedTasks.data?.tasks} selected={fixed?.id}
          chooseFixed={id => { setFixedId(id); setOptionsOpen(false); action.setError(''); }} />
        <ConversationUsagePopover usage={usage} pending={action.busy === 'help' || planning}
          provider={composingFixed ? fixedConnection?.id : (selection ?? fallback)?.provider} />
      </div>
      {setupAction ? <div className="basis-full px-1.5">{setupAction}</div> : null}
      {!setupError && fixedTasks.error ? <Note tone="error" className="basis-full"
        title={<span data-copy-key="catalog.libraryAssistant.fixedTasksLoadFailed">{copy('fixedTasksLoadFailed')}</span>}
        action={<Button type="button" size="small" variant="secondary" disabled={fixedTasks.isFetching}
          onClick={() => void fixedTasks.refetch()}>{t('catalog:shared.retryNow')}</Button>}>
        {errorMessage(fixedTasks.error)}
      </Note> : null}
      {attachment.file ? <p className="basis-full px-1.5 text-caption-1-regular text-text-secondary"
        data-copy-key={'catalog.libraryAssistant.attachment.' + (videoHint || ((fixed ? fixedConnection : hasPlanner) ? 'share' : 'needsModel'))}>
        {copy('attachment.' + (videoHint || ((fixed ? fixedConnection : hasPlanner) ? 'share' : 'needsModel')))}
      </p> : fixed && !fixedConnection && !setupError ? <p className="basis-full px-1.5 text-caption-1-regular text-text-secondary">
        {t('settings:aiLibrary.taskConnectionMissing')}
      </p> : !fixed && !setup.isPending ? <p className="basis-full px-1.5 text-caption-1-regular text-text-secondary"
        data-copy-key={'catalog.libraryAssistant.' + privacyKey}>{copy(privacyKey)}</p> : null}
    </>} />;
  const history = (close?: () => void) => <SearchHistory recent={recent.slice(0, historyLimit)} historyEnabled={historyLimit > 0}
    active={chatId ?? undefined} busy={busy}
    create={() => { reset(); close?.(); }}
    openRecent={entry => { restore(entry); close?.(); }}
    removeRecent={entry => {
      updateRecent(recent.filter(row => row.id !== entry.id));
      if (chatId === entry.id) reset();
    }} />;
  const steps = searchSteps(turn, filters, results, stopped ? 'stopped' : action.error ? 'error' : busy ? 'busy' : 'settled');
  const demoResultKey = simulation.phase === 'done' ? (simulation.results.external ? 'external' : 'library') : '';
  const taskFooter = workTaskDemo ? <AssistantFooter>
    <DemoStatus />
    {taskPlayback.phase === 'complete' ? <DemoReplayButton onReplay={taskPlayback.restart} /> : null}
  </AssistantFooter> : null;
  const viewingConversation = Boolean(turn) && !showOverview;
  const back = workTask || demo ? () => { setWorkTask(null); setDemoId(null); }
    : viewingConversation ? () => { setOptionsOpen(false); setShowOverview(true); } : undefined;
  return <AssistantWorkspace active={viewingConversation || Boolean(workTask) || demo} edgeAligned={!workTask}
    focusKey={workTask ? workTask + '-' + taskPlayback.run : demo ? 'demo-' + simulation.run : viewingConversation ? turn?.id ?? '' : ''}
    resultKey={workTask ? '' : demo ? demoResultKey : !viewingConversation || turn?.help || (busy && filters !== null && !turn?.fixedTask) ? '' : answer ? 'fixed-answer' : resultKey}
    compose={workTask ? taskFooter : compose} history={history}
    headerAction={<AssistantSettings profile={profile}
      update={updateProfile} canConfigure={Boolean(available?.settings_editable)} disabled={busy} />}
    onBack={back} backDisabled={busy}>
    {busy && transfer && <UploadProgress reading={transfer} />}
    {workTask ? <WorkTaskWorkspace key={workTask} task={workTask} library={library} profile={profile}>
      {workTaskDemo ? <RecordedTaskDemo task={workTask} phase={taskPlayback.phase} run={taskPlayback.run} profile={profile} /> : null}
    </WorkTaskWorkspace>
      : demoId ? <SearchDemo key={simulation.run} id={demoId} simulation={simulation} profile={profile} />
      : !viewingConversation ? <>
        <SearchWelcome profile={profile} demoCases={<>
          <Button type="button" size="xs" variant="ghost" leadingIcon={showDemos ? RiEyeOffLine : RiEyeLine}
            aria-expanded={showDemos} aria-controls={examplesId} data-ai-button="round" data-copy-interact=""
            onClick={event => { if (!event.altKey) toggleDemos(); }}>
            <span className="text-caption-1-regular" data-copy-key={'catalog.libraryAssistant.' + demosLabel}>{copy(demosLabel)}</span>
          </Button>
          <div id={examplesId} hidden={!showDemos} className="min-w-0">
            {showDemos ? <div className="flex min-w-0 flex-col items-center gap-3">
              <SegmentedControl aria-label={copy('demoCases')} selectedKeys={[exampleCategory]} onSelectionChange={keys => {
                const key = keys.values().next().value;
                if (typeof key === 'string') setExampleCategory(key);
              }}>
                <SegmentedControlItem id="library" data-ai-example-category="library" data-copy-interact="">
                  <span data-copy-key="catalog.libraryAssistant.help.libraryMode">{copy('help.libraryMode')}</span>
                </SegmentedControlItem>
                <SegmentedControlItem id="help" data-ai-example-category="help" data-copy-interact="">
                  <span data-copy-key="catalog.libraryAssistant.help.button">{copy('help.button')}</span>
                </SegmentedControlItem>
              </SegmentedControl>
              {exampleCategory === 'help' ? <HelpQuestions disabled={busy || attachment.reading}
                choose={(topic, prompt) => attachment.file ? setQuery(prompt) : submitHelp(prompt, topic)} />
                : <SearchDemoCases choose={playDemo}>
                  <WorkTaskButtons choose={task => openWorkTask(task, true)} />
                </SearchDemoCases>}
            </div> : null}
          </div>
          {exampleCategory === 'help' ? <HelpGuideLink /> : null}
        </>} />
        {turn ? <Button type="button" size="small" variant="ghost" trailingIcon={RiArrowRightLine}
          className="self-center" data-copy-interact=""
          onClick={event => {
            if (event.altKey) return;
            setOptionsOpen(false);
            setShowOverview(false);
          }}>
          <span data-copy-key="catalog.libraryAssistant.resumeConversation">{copy('resumeConversation')}</span>
        </Button> : null}
      </> : <>
    {visibleMessages.map(entry => <div key={entry.turn.id} className="flex min-w-0 flex-col gap-3">
      <SearchMessage turn={entry.turn} file={submittedFiles[entry.turn.id]} />
      {entry.turn.help ? <HelpReply result={entry.helpResult} error={entry.helpError} stopped={entry.stopped} profile={profile} /> : null}
      <SearchTrace steps={searchSteps(entry.turn, entry.filters, entry.results, entry.stopped ? 'stopped' : 'settled')} />
      {entry.answer ? <FixedTaskAnswer answer={entry.answer} profile={profile} /> : null}
      {entry.work ? <Disclosure summary={<span data-copy-key={'catalog.libraryAssistant.workTask.' + entry.work.kind}>
        {copy('workTask.' + entry.work.kind)}</span>}>
        <AssistantWorkTask plan={entry.work} library={entry.turn.library ?? ''} profile={profile} />
      </Disclosure> : null}
      {Object.keys(entry.results).length ? <AssistantResponse profile={profile}>
        {Object.entries(entry.results).map(([source, result]) =>
          <SearchWorks key={source} source={source as SearchSource} result={result} historical />)}
      </AssistantResponse> : null}
    </div>)}
    {turn ? <div data-ai-search-current="" className="flex min-w-0 flex-col gap-4">
      {turn.text || turn.hasAttachment ? <SearchMessage turn={turn} file={submittedFiles[turn.id]} /> : null}
      {turn.help ? <HelpReply result={current?.helpResult} error={current?.helpError} pending={action.busy === 'help'}
        stopped={stopped} profile={profile} optionsDisabled={busy || attachment.reading}
        chooseSuggestion={label => submitHelp(label, undefined, true)} /> : null}
      <SearchTrace key={turn.id} steps={steps} />
      {answer ? <FixedTaskAnswer answer={answer} profile={profile} /> : null}
      {plannedWork ? <AssistantWorkTask key={turn.id} plan={plannedWork} library={turn.library ?? ''} profile={profile} /> : null}
    </div> : null}
    {action.error ? <div className={cardClass({ variant: 'outlined', padding: 'none', className: 'p-3' })}>
      <ErrorText>{action.error}</ErrorText>
    </div> : null}
    {stopped && !turn?.help ? <Help role="status"><span data-copy-key="catalog.libraryAssistant.stopped">{copy('stopped')}</span></Help> : null}
    {resultKey ? <AssistantResponse profile={profile}>
      <div data-ai-search-results="" className="flex min-w-0 flex-col gap-4">
        {results.library ? <SearchWorks result={results.library} source="library"
          retry={turn && filters ? () => retryResult('library') : undefined} retrying={action.busy === 'result:library'} /> : null}
        {results.external ? <SearchWorks result={results.external} source="external"
          retry={turn && filters ? () => retryResult('external') : undefined} retrying={action.busy === 'result:external'} /> : null}
      </div>
    </AssistantResponse> : null}
    </>}
  </AssistantWorkspace>;
}

function SearchMessage({ turn, file }: { turn: Turn; file?: AttachmentPreview }) {
  const { text, fixedTask, hasAttachment } = turn;
  return <div data-ai-chat-message="" data-ai-chat-question="" className={cx(ASSISTANT_CHAT_BUBBLE, 'ml-auto flex flex-col gap-2')}>
    {fixedTask && fixedTask !== text ? <p className="text-caption-1-medium text-text-secondary">{fixedTask}</p> : null}
    {file ? <AttachmentDisplay file={file} /> : hasAttachment ? <p className="text-caption-1-regular text-text-secondary">
      {copy('attachment.sent')}
    </p> : null}
    {text ? <p>{text}</p> : null}
  </div>;
}

function FixedTaskAnswer({ answer, profile }: { answer: string; profile: AssistantProfile }) {
  return <AssistantResponse profile={profile} text={answer} conversation>
    <div data-ai-fixed-answer="" data-ai-chat-reply="" className={cx(ASSISTANT_CHAT_BUBBLE, 'flex flex-col gap-1')}>
      <span className="text-caption-1-medium text-text-secondary" data-copy-key="catalog.libraryAssistant.help.model">{copy('help.model')}</span>
      <p className="whitespace-pre-wrap">{answer}</p>
    </div>
  </AssistantResponse>;
}

function SearchHistory({ recent, historyEnabled, active, busy, create, openRecent, removeRecent }: {
  recent: Recent[]; historyEnabled: boolean; active?: string; busy: boolean; create(): void;
  openRecent(entry: Recent): void; removeRecent(entry: Recent): void;
}) {
  const row = (name: string, key: string, current: boolean, open: () => void, remove: () => void) =>
    <li key={key} className="group flex min-w-0 items-center gap-1 rounded-lg">
      <Button size="small" variant="ghost" leadingIcon={RiHistoryLine}
        className="min-w-0 flex-1 justify-start" title={name} aria-current={current ? 'true' : undefined}
        disabled={busy} onClick={open}><span className="truncate">{name}</span></Button>
      <Button size="xs" variant="ghost" iconOnly leadingIcon={DeleteIcon} data-ai-search-history-remove=""
        aria-label={copy('removeEntry') + ' ' + name} title={copy('removeEntry')} disabled={busy} onClick={remove} />
    </li>;
  return <div data-ai-search-history="" className="flex min-w-0 flex-col gap-4">
    <Button size="small" variant="ghost" leadingIcon={RiAddLine} className="w-full justify-start"
      disabled={busy} onClick={create}><span data-copy-key="catalog.libraryAssistant.newSearch">{copy('newSearch')}</span></Button>
    {historyEnabled ? <section aria-label={copy('recent')} className="flex min-w-0 flex-col gap-2">
      <h2 className="px-2 text-caption-1-medium! text-text-secondary" data-copy-key="catalog.libraryAssistant.recent">{copy('recent')}</h2>
      {recent.length ? <ul className="flex min-w-0 flex-col gap-1">
        {recent.map(entry => row(entry.name, entry.id, active === entry.id, () => openRecent(entry), () => removeRecent(entry)))}
      </ul> : <p className="px-2 text-caption-1-regular text-text-secondary" data-copy-key="catalog.libraryAssistant.historyEmpty">{copy('historyEmpty')}</p>}
    </section> : null}
  </div>;
}
