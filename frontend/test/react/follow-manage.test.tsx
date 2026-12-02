/* 关注管理页的行为：按创作者归组、排序作用在全集上、翻页只切最后一步、勾选跨页也跨视图，
 * 以及「检查更新」那一趟后台任务什么时候算数。
 *
 * 外观（表格的分隔线、徽章档位）是设计决定，由 `frontend/e2e/design-*.test.ts` 读
 * `getComputedStyle` 断言；这里只看结构、文字与请求。 */
import { act } from 'react';
import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import * as legacyUi from '@peach/legacy/ui';

import { JOB_RUNNING_POLL_MS } from '../../src/react/background-job';
import { queryClient } from '../../src/react/query';
import { rememberPageSize } from '../../src/react/components/page-size-preferences';
import {
  authorAvatar, authorGroups, authorInitial, authorName, checkReceipt, checkSummary, errorHeadline, feedIntervalText, FEEDS_CHECK_URL, FEED_SOURCE_URL,
  FEEDS_LOOKUP_URL, FEEDS_URL, FOLLOW_CHECK_URL, FOLLOW_MANAGE_KEY,
  FOLLOW_CREDENTIAL_URL, FOLLOW_CREDENTIALS_URL, FOLLOW_RESOLVE_URL, FOLLOW_SOURCE_URL,
  FOLLOW_STATUS_URL, FOLLOW_SUGGEST_URL, FOLLOW_URL, MARK_BATCH, markAllPending, pageWindow, prefetchFollowManage,
  sortLabel, SUGGEST_DEBOUNCE_MS, tableRows,
  type CheckJob, type CredentialData, type CredentialRow, type FeedLookup, type FeedsData, type FollowData,
  type FollowSource, type ResolveJob, type SuggestData,
} from '../../src/react/follow-manage/follow-manage';
import { FollowManagePage } from '../../src/react/follow-manage/follow-manage-page';
import { AuthorAvatar } from '../../src/react/follow-manage/source-view';
import { Credentials } from '../../src/react/follow-manage/credentials';

import { actionOrder, buttonNamed, choose, click, linkNamed, mountRoot, pending, settle, type } from './render';

// 客户端是模块级的单例（所有 React 根共用一个），用例之间不清就互相喂数据。
afterEach(() => queryClient.clear());
beforeEach(() => rememberPageSize('jav-feeds', 20));

/* Query 派发更新用的是它自己抓住的那个真 `setTimeout(0)`，假时钟推不动它：推完时钟
   断言到的还是上一帧的 DOM。用例里改成当场派发。 */
notifyManager.setScheduler((notify) => notify());

/* 铺满一整页的用例时限：表格不按行记忆化，每点一下整页 20 行连同勾选框、开关一起重画，单跑就要
   0.5–0.8 秒；全量测试十六片并行时整机慢六到七倍，会越过默认的 5 秒。15 秒仍能抓住真正卡死的用例。 */
const FULL_PAGE = { timeout: 15_000 };

const source = (over: Partial<FollowSource> & { id: number }): FollowSource => ({
  provider: 'kemono',
  provider_label: 'Kemono',
  ref: `fanbox/${over.id}`,
  label: `来源 ${over.id}`,
  url: `https://example.com/${over.id}`,
  enabled: true,
  last_status: 'ok',
  last_checked_at: '2026-09-01T00:00:00Z',
  created_at: '2026-08-01T00:00:00Z',
  author_key: `name:作者${over.id}`,
  author_name: `作者${over.id}`,
  ...over,
} as FollowSource);

/** 三位创作者，其中一位在两个站上各有一条来源。 */
const CAST: FollowSource[] = [
  source({ id: 1, author_key: 'name:甲', author_name: '甲', label: '甲 · Kemono' }),
  source({
    id: 2, author_key: 'name:甲', author_name: '甲', label: '甲 · Pawchive',
    provider: 'pawchive', provider_label: 'Pawchive', last_checked_at: '2026-09-03T00:00:00Z',
  }),
  source({
    id: 3, author_key: 'name:乙', author_name: '乙', label: '乙 · Kemono',
    last_checked_at: '2026-09-02T00:00:00Z', last_status: 'error',
  }),
  source({ id: 4, author_key: 'name:丙', author_name: '丙', label: '丙 · Kemono' }),
];

const follow = (over: Partial<FollowData> = {}): FollowData => ({
  sources: CAST,
  counts: { new: 0, seen: 0, saved: 0, ignored: 0 },
  author_aliases: [],
  suggestions: [],
  ...over,
} as FollowData);

const credentials = (): CredentialData => ({ root: 'C:\\peach\\creds', providers: [] } as CredentialData);

const IDLE: CheckJob = { status: 'idle' } as CheckJob;

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

const refuse = (error: string) => ({ ok: false, status: 400, json: async () => ({ error }) });

interface Plan {
  data?: FollowData | Promise<FollowData>;
  creds?: CredentialData;
  /** 检查任务的快照：给一串就按顺序一份一份回（最后一份之后一直回它），给函数就每次现问。
   *  函数回一个还没兑现的 Promise，就是这一问还在路上。 */
  check?: CheckJob[] | (() => CheckJob | Promise<CheckJob>);
  /** 查找任务此刻的快照，每次现问：用例在点「查找」之前把它推到想要的那一步。 */
  resolve?: () => ResolveJob | Promise<ResolveJob>;
  resolveStart?: () => ReturnType<typeof ok> | ReturnType<typeof refuse>;
  /** 敲字建议。回一个不落地的 Promise 就能停在「正在查找建议」那一刻。 */
  suggest?: (q: string) => SuggestData | Promise<SuggestData>;
  /** 登记一条来源。回 `refuse(...)` 就是这一条被服务端挡回来。 */
  add?: (body: { url: string; label: string }) => unknown;
  /** 订阅源清单。 */
  feeds?: FeedsData | Promise<FeedsData>;
  /** 订阅源的开关、移除与按名字登记。回 `refuse(...)` 就是这一次被服务端挡回来。 */
  feedWrite?: (body: { action: string; id?: number; name?: string; ids?: string[] }) => unknown;
  /** 按女优名到 JavDB 搜演员卡的结果。回 `refuse(...)` 就是这一趟被服务端挡回来。 */
  lookup?: (q: string) => FeedLookup | ReturnType<typeof refuse> | Promise<FeedLookup>;
  performerSuggest?: (q: string) => { groups: { items: { value: string; entity_id: number; has_image?: boolean }[] }[] };
}

/** 按端点分流的假 fetch。写操作各回一个最小成功体。 */
function serve(plan: Plan = {}) {
  const checks = typeof plan.check === 'function' ? plan.check : [...(plan.check ?? [IDLE])];
  const fetcher = vi.fn(async (input: string, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    if (url === FEEDS_URL) return ok(await (plan.feeds ?? { sources: [], unread: 0 }));
    if (url === FEED_SOURCE_URL && plan.feedWrite) return plan.feedWrite(body);
    if (url === FEED_SOURCE_URL || url === FEEDS_CHECK_URL) return ok({ ok: true });
    if (url.startsWith(`${FEEDS_LOOKUP_URL}?`)) {
      const q = new URL(url, 'http://peach.test').searchParams.get('q') || '';
      const found = plan.lookup ? await plan.lookup(q) : { q, url: '', candidates: [], suggested: [], known: null };
      return 'candidates' in found ? ok(found) : found;
    }
    if (url.startsWith('/api/suggest?')) {
      const q = new URL(url, 'http://peach.test').searchParams.get('q') || '';
      return ok(plan.performerSuggest?.(q) ?? { groups: [] });
    }
    if (url === FOLLOW_CREDENTIALS_URL) return ok(plan.creds ?? credentials());
    if (url === FOLLOW_CREDENTIAL_URL) return ok({});
    if (url === FOLLOW_CHECK_URL) {
      if (init?.method) return ok({ status: 'running', checked: 0, total: 1 });
      if (typeof checks === 'function') return ok(await checks());
      return ok(checks.length > 1 ? checks.shift()! : checks[0]!);
    }
    if (url === FOLLOW_SOURCE_URL) {
      if (body?.action === 'add' && plan.add) return plan.add(body);
      return ok({ ok: true, source: 9 });
    }
    if (url === FOLLOW_RESOLVE_URL) {
      if (init?.method) return plan.resolveStart ? plan.resolveStart() : ok({ status: 'running' });
      return ok(plan.resolve ? await plan.resolve() : IDLE);
    }
    if (url.startsWith(`${FOLLOW_SUGGEST_URL}?`)) {
      const q = new URL(url, 'http://peach.test').searchParams.get('q') || '';
      return ok(await (plan.suggest ? plan.suggest(q) : { q, groups: [] }));
    }
    if (url.startsWith('/api/tag-management')) return ok({ items: [], total:0, categories:{}, duplicate_groups: [] });
    if (url.startsWith(FOLLOW_URL)) return ok(await (plan.data ?? follow()));
    throw new Error(`没有安排这个端点：${url}`);
  });
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}

it('只检查已启用的失败来源，并随清单隐藏入口', async () => {
  const data = follow({ sources: [source({ id: 1 }), source({ id: 2, last_status: 'error' }),
    source({ id: 3, last_status: 'unauthorized' }), source({ id: 4, enabled: false, last_status: 'error' })] });
  const { host, fetcher } = await open({ data });
  expect(actionOrder(host.querySelector('[data-follow-toolbar-actions]')).slice(0, 2)).toEqual(['检查失败项', '检查全部']);
  await click(buttonNamed('检查失败项', host)!);
  const request = fetcher.mock.calls.find(([url, init]) => url === FOLLOW_CHECK_URL && init?.method);
  expect(JSON.parse(String(request?.[1]?.body)).sources).toEqual([2, 3]);
  await act(async () => { queryClient.setQueryData(FOLLOW_MANAGE_KEY, { ...data, sources: [source({ id: 1 }),
    source({ id: 4, enabled: false, last_status: 'error' })] }) });
  expect(buttonNamed('检查失败项', host)).toBeNull();
});

type Props = Parameters<typeof FollowManagePage>[0];

const shellProps = (over: Partial<Props> = {}): Props => ({
  tab: 'list', page: 1, sort: '', dir: '',
  route: vi.fn(),
  pageSize: 20, layout: 'default',
  savePreference: vi.fn(),
  toast: vi.fn(),
  openFollow: vi.fn(),
  readOnly: false, readOnlyMessage: '', writerUrl: '',
  ...over,
});

/** 走完真实的首屏路径：先 prefetch 落进缓存，再挂载。 */
async function open(plan: Plan = {}, over: Partial<Props> = {}) {
  const fetcher = serve(plan);
  const props = shellProps(over);
  await prefetchFollowManage(new AbortController().signal, props.tab);
  const mounted = await mountRoot(
    <QueryClientProvider client={queryClient}>{over.tab === 'source'
      ? <Credentials data={plan.creds || credentials()} readOnly={props.readOnly} toast={props.toast} />
      : <FollowManagePage {...props} />}</QueryClientProvider>);
  await settle();
  return { fetcher, props, ...mounted };
}

const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) });

it('页首先等关注列表取得结果再接管', async () => {
  const delayed = pending<FollowData>();
  serve({ data: delayed.answer });
  const ready = vi.fn();
  const initial = prefetchFollowManage(new AbortController().signal).then(ready);
  await settle();
  expect(ready).not.toHaveBeenCalled();
  await delayed.release(follow());
  await initial;
  expect(ready).toHaveBeenCalledOnce();
});

it('订阅源未取得时保留首屏骨架，取得后按最终顺序显示两块列表', async () => {
  const delayed = pending<FeedsData>();
  serve({ feeds: delayed.answer });
  const ready = vi.fn();
  const initial = prefetchFollowManage(new AbortController().signal).then(ready);
  await settle();
  expect(queryClient.getQueryData(FOLLOW_MANAGE_KEY)).toBeDefined();
  expect(ready).not.toHaveBeenCalled();
  await delayed.release(FEEDS);
  await initial;
  const { host } = await mountRoot(<QueryClientProvider client={queryClient}>
    <FollowManagePage {...shellProps()} />
  </QueryClientProvider>);
  await settle();
  const panel = host.querySelector('#follow-panel-list')!;
  expect(panel.querySelector('[data-skeleton]')).toBeNull();
  expect(panel.querySelector('section[aria-label*="JAV"]')?.compareDocumentPosition(
    panel.querySelector('[data-follow-toolbar-heading]')!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

const cards = (root: ParentNode) => [...root.querySelectorAll('section[aria-label$="的关注来源"]')];

const checkboxNamed = (root: ParentNode, name: string) =>
  root.querySelector<HTMLInputElement>(`input[type="checkbox"][aria-label="${name}"]`);

const buttonLabelled = (root: ParentNode, name: string) =>
  root.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`);

const sentBody = (fetcher: ReturnType<typeof serve>, url: string) =>
  fetcher.mock.calls.filter(([input, init]) => String(input) === url && !!(init as RequestInit | undefined)?.method)
    .map(([, init]) => JSON.parse(String((init as RequestInit).body)));

// ── 纯函数：归组、排序与分页 ──────────────────────────────────────────────

it('同一位创作者在几个站上的来源归成一组', () => {
  const groups = authorGroups(CAST, 'checked', 'desc');
  expect(groups.map((group) => group.length)).toEqual([2, 1, 1]);
  expect(groups[0]!.map((row) => row.id).sort()).toEqual([1, 2]);
});

it('排序换的是全集的次序，不是某一页里面的', () => {
  const many = Array.from({ length: 25 }, (_, at) => source({
    id: at + 1, author_key: `name:人${at}`, author_name: `人${at}`,
    last_checked_at: `2026-09-${String(at + 1).padStart(2, '0')}T00:00:00Z`,
  }));
  const newest = authorGroups(many, 'checked', 'desc');
  const oldest = authorGroups(many, 'checked', 'asc');
  // 翻个方向之后，第一页第一条应当是原来最后一页的最后一条——只排当前页做不到这一点。
  expect(newest[0]![0]!.id).toBe(25);
  expect(oldest[0]![0]!.id).toBe(1);
  const win = pageWindow(newest.length, 10, 3);
  expect(win).toMatchObject({ page: 3, pages: 3, total: 25, start: 20, end: 25 });
});

it('添加时间看创作者最近登记的那条，名字默认正序不被方向翻过去', () => {
  const rows = [
    source({ id: 1, author_key: 'name:b', author_name: 'b', created_at: '2026-08-01T00:00:00Z' }),
    source({ id: 2, author_key: 'name:a', author_name: 'a', created_at: '2026-08-03T00:00:00Z' }),
    source({ id: 3, author_key: 'name:b', author_name: 'b', created_at: '2026-08-05T00:00:00Z' }),
  ];
  const authors = (groups: FollowSource[][]) => groups.map((group) => group[0]!.author_name);
  expect(authors(authorGroups(rows, 'added', 'desc'))).toEqual(['b', 'a']);
  expect(authors(authorGroups(rows, 'added', 'asc'))).toEqual(['a', 'b']);
  expect(authors(authorGroups(rows, 'name', 'asc'))).toEqual(['a', 'b']);
});

it('方向键读出的是点下去会得到的那一头', () => {
  expect(sortLabel('checked', 'desc')).toBe('按检查时间从远到近排序');
  expect(sortLabel('name', 'asc')).toBe('按创作者名称倒序排序');
});

it('越界的页码落到末页，不画一页空的', () => {
  expect(pageWindow(4, 10, 7)).toMatchObject({ page: 1, start: 0, end: 4 });
  expect(pageWindow(25, 10, 99)).toMatchObject({ page: 3, start: 20, end: 25 });
});

it('表格视图把创作者组拉平，一行一条来源', () => {
  const groups = authorGroups(CAST, 'source', 'asc');
  const rows = tableRows(groups, 'source', 'asc');
  expect(rows).toHaveLength(CAST.length);
  // 按来源名排的那几档把整张表拉平重排，这时不再按创作者聚在一起（丙 < 甲 < 乙）。
  expect(rows.map((row) => row.source.label))
    .toEqual(['丙 · Kemono', '甲 · Kemono', '甲 · Pawchive', '乙 · Kemono']);
  expect(rows[0]!.author).toBe('丙');
  // 每一行都带着自己那位创作者，表格里「创作者」这一列每行都写得出来。
  expect(rows.map((row) => row.author)).toEqual(['丙', '甲', '甲', '乙']);
});

it('检查完的那句话把数字说出来', () => {
  const job = {
    status: 'done',
    results: [
      { ok: true, added: 2 }, { ok: true, added: 0, updated: 0 },
      { ok: true, exhausted: true }, { ok: false, error: '连不上' },
    ],
  } as CheckJob;
  const said = checkSummary(job);
  expect(said).toContain('新增 2 条');
  expect(said).toContain('2 个来源没有更新');
  expect(said).toContain('1 个没有更多内容');
  expect(said).toContain('1 个失败');
});

it('检查回执保留新增、更新与失败，详细统计由完整结果承载', () => {
  const job = { status: 'done', results: [
    { ok: true, added: 3, updated: 2933, skipped: 301, skipped_compilations: 20,
      history_skipped: 862, probed: 241 },
    { ok: false },
  ] } as CheckJob;
  expect(checkReceipt(job)).toBe('已检查 2 个来源：新增 3 条 · 更新 2,933 条 · 1 个失败');
  expect(checkSummary(job)).toContain('跳过 281 条无资源');
  expect(checkSummary(job)).toContain('回查 241 条');
  expect(checkReceipt({ results: [{ ok: true }] })).toBe('已检查 1 个来源：没有更新');
  expect(checkReceipt({ results: [{ ok: false }] })).toBe('已检查 1 个来源：1 个失败');
});

// ── 页面：视图、勾选与地址栏 ──────────────────────────────────────────────

it('默认视图一位创作者一张卡', async () => {
  const { host } = await open();
  expect(cards(host).map((card) => card.getAttribute('aria-label')))
    .toEqual(['甲 的关注来源', '乙 的关注来源', '丙 的关注来源']);
});

it('卡片里每条来源两枚图标键，勾中的那条自己标出来', async () => {
  const { host } = await open();
  const card = cards(host)[0]!;
  expect(buttonLabelled(card, '检查 甲 的全部来源')).not.toBeNull();
  const rows = () => [...card.querySelectorAll('[data-source-divider] > *')];
  expect(rows()).toHaveLength(2);
  for (const row of rows()) {
    const icons = [...row.querySelectorAll('button')].filter((button) => !button.textContent?.trim());
    expect(icons.map((button) => button.getAttribute('aria-label'))).toHaveLength(2);
  }

  await click(checkboxNamed(host, '选择 甲 · Kemono'));
  expect(rows().filter((row) => row.hasAttribute('data-selected'))).toHaveLength(1);
});

it('勾选跨页也跨视图，批量发出去的是整个 ID 集合', async () => {
  const many = Array.from({ length: 12 }, (_, at) => source({
    id: at + 1, author_key: `name:人${at}`, author_name: `人${at}`,
  }));
  const { asked } = stubConfirm(true);
  const { host, fetcher } = await open({ data: follow({ sources: many }) }, { pageSize: 10 });

  await click(checkboxNamed(host, '全选本页来源'));
  expect(host.textContent).toContain('已选 10 个来源');
  expect(host.querySelector('[data-selection-dock]')).not.toBeNull();

  // 翻到第二页再勾一条：上一页那十条还在选中集合里。
  await click([...host.querySelectorAll('button')].find((b) => b.textContent === '下一页'));
  expect(host.textContent).toContain('已选 10 个来源');
  await click(checkboxNamed(host, '选择 来源 11'));
  expect(host.textContent).toContain('已选 11 个来源');

  await click([...host.querySelectorAll('button')].find((b) => b.textContent === '暂停'));
  await settle();
  expect(asked[0]).toMatchObject({ title: '暂停所选来源', body: expect.stringContaining('将暂停选中的 11 个关注来源') });
  const writes = sentBody(fetcher, FOLLOW_SOURCE_URL);
  expect(writes).toHaveLength(11);
  expect(writes.map((body) => body.id).sort((a, b) => a - b))
    .toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  expect(writes.every((body) => body.action === 'enabled' && body.enabled === false)).toBe(true);
});

it('换成表格视图时勾选还是那一批', async () => {
  const { host, props } = await open();
  await click(checkboxNamed(host, '选择 甲 · Kemono'));
  expect(host.textContent).toContain('已选 1 个来源');

  await click(buttonLabelled(host, '表格视图'));
  expect(props.savePreference).toHaveBeenCalledWith({ layout: 'table' });
  // 版式是这台浏览器的偏好，不写进地址栏。
  for (const [params] of (props.route as ReturnType<typeof vi.fn>).mock.calls) {
    expect(params).not.toHaveProperty('layout');
  }
});

it('表格视图把每条来源摊成一行，勾的还是来源 ID', async () => {
  stubConfirm(true);
  const { host, fetcher } = await open({}, { layout: 'table' });

  expect([...host.querySelectorAll('[role="columnheader"]:not([data-table-space])')].map((cell) => cell.textContent?.trim()))
    .toEqual(['', '创作者', '来源', '站点', '状态', '上次检查', '操作']);
  // 卡片视图是三张卡（甲有两条来源），表格摊平之后是四行。
  expect(host.querySelectorAll('[role="row"][data-key]')).toHaveLength(4);

  await click(checkboxNamed(host, '选择 甲 · Pawchive'));
  expect(host.textContent).toContain('已选 1 个来源');
  expect(checkboxNamed(host, '选择 甲 · Pawchive')?.closest('[role="row"]')
    ?.hasAttribute('data-follow-selected')).toBe(true);

  await click([...host.querySelectorAll('button')].find((b) => b.textContent === '暂停'));
  await settle();
  expect(sentBody(fetcher, FOLLOW_SOURCE_URL)).toEqual([{ action: 'enabled', id: 2, enabled: false }]);
});

it('关注表格分页和排序保留来源选择，批量操作覆盖跨页集合', FULL_PAGE, async () => {
  const many = Array.from({ length: 12 }, (_, at) => source({
    id: at + 1, label: `来源 ${String(at + 1).padStart(2, '0')}`,
  }));
  stubConfirm(true);
  const { host, fetcher } = await open({ data: follow({ sources: many }) }, {
    layout: 'table', pageSize: 10, sort: 'source', dir: 'asc',
  });
  const rowIds = () => [...host.querySelectorAll('[role="row"][data-key]')]
    .map((row) => Number(row.getAttribute('data-key')));
  expect(rowIds()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  await click(checkboxNamed(host, '选择 来源 01'));
  await click(buttonNamed('下一页', host));
  expect(rowIds()).toEqual([11, 12]);
  await click(checkboxNamed(host, '选择 来源 12'));

  await click(buttonLabelled(host, sortLabel('source', 'asc')));
  expect(rowIds()).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
  expect(checkboxNamed(host, '选择 来源 12')?.checked).toBe(true);
  await click(checkboxNamed(host, '选择 来源 12'));
  expect(host.textContent).toContain('已选 1 个来源');
  await click(buttonNamed('下一页', host));
  expect(rowIds()).toEqual([2, 1]);
  expect(checkboxNamed(host, '选择 来源 01')?.checked).toBe(true);
  await click(checkboxNamed(host, '选择 来源 02'));

  await click(buttonLabelled(host, '默认视图'));
  expect(host.textContent).toContain('已选 2 个来源');
  await click(buttonNamed('暂停', host));
  await settle();
  expect(sentBody(fetcher, FOLLOW_SOURCE_URL).map((body) => body.id).sort((a, b) => a - b))
    .toEqual([1, 2]);
});

it('表格视图的行尾有启用开关，拨一下只写这一条，勾选和 toast 都不动', async () => {
  const { host, fetcher } = await open({}, { layout: 'table' });
  await click(checkboxNamed(host, '选择 甲 · Pawchive'));
  const toggle = () => host.querySelector<HTMLInputElement>('[aria-label="启用 甲 · Pawchive"]');
  expect(toggle()?.checked).toBe(true);
  await click(toggle());
  await settle();
  expect(sentBody(fetcher, FOLLOW_SOURCE_URL)).toEqual([{ action: 'enabled', id: 2, enabled: false }]);
  expect(toggle()?.checked).toBe(false);
  expect(host.textContent).toContain('已选 1 个来源');
  expect(host.textContent).not.toContain('已暂停 1 个关注来源');
});

it('卡片视图的行尾有启用开关，拨一下只写这一条', async () => {
  const { host, fetcher } = await open({}, { layout: 'default' });
  const toggle = () => host.querySelector<HTMLInputElement>('[aria-label="启用 甲 · Pawchive"]');
  expect(toggle()?.checked).toBe(true);
  await click(toggle());
  await settle();
  expect(sentBody(fetcher, FOLLOW_SOURCE_URL)).toEqual([{ action: 'enabled', id: 2, enabled: false }]);
  expect(toggle()?.checked).toBe(false);
});

it('表格里点一行的空白处就是选这一行，再点取消；点行里的链接不算选', async () => {
  const { host } = await open({}, { layout: 'table' });
  const row = () => checkboxNamed(host, '选择 甲 · Pawchive')!.closest('[role="row"]')!;
  const blank = () => [...row().querySelectorAll('[role="rowheader"],[role="gridcell"]')]
    .find((cell) => cell.textContent?.trim() === 'Pawchive')!;

  await click(blank());
  expect(row().hasAttribute('data-follow-selected')).toBe(true);
  expect(host.textContent).toContain('已选 1 个来源');

  await click(blank());
  expect(row().hasAttribute('data-follow-selected')).toBe(false);

  const link = row().querySelector('a')!;
  link.addEventListener('click', (event) => event.preventDefault());
  await click(link);
  expect(row().hasAttribute('data-follow-selected')).toBe(false);
});

it('卡片里点来源那一行的空白处同样选中整行，点勾选框仍是勾选框自己在管', async () => {
  const { host } = await open();
  const row = () => checkboxNamed(host, '选择 甲 · Pawchive')!.closest('[data-source-divider] > div')!;

  await click(row().querySelector('[data-follow-source-site]'));
  expect(row().hasAttribute('data-selected')).toBe(true);
  expect(host.textContent).toContain('已选 1 个来源');

  await click(checkboxNamed(host, '选择 甲 · Pawchive'));
  expect(row().hasAttribute('data-selected')).toBe(false);
});

it('来源表头全选可再次点击取消本页选择', async () => {
  const { host } = await open();
  await click(buttonLabelled(host, '表格视图'));
  await click(checkboxNamed(host, '全选本页来源'));
  expect(CAST.every(item => checkboxNamed(host, `选择 ${item.label}`)?.checked)).toBe(true);
  expect(checkboxNamed(host, '全选本页来源')?.checked).toBe(true);
  await click(checkboxNamed(host, '全选本页来源'));
  expect(CAST.every(item => !checkboxNamed(host, `选择 ${item.label}`)?.checked)).toBe(true);
});

it('表格的可排序列显示并更新排序三角', async () => {
  const { host, props } = await open({}, { layout: 'table' });
  const author = [...host.querySelectorAll<HTMLElement>('[role="columnheader"]')]
    .find((cell) => cell.textContent?.includes('创作者'));
  expect(author?.querySelector('svg')).not.toBeNull();

  await click(author);
  expect(props.route).toHaveBeenCalledWith({ tab: 'list', page: 1, sort: 'name', dir: '' });
});

it('排序和页码一起写进地址栏，默认值不写', async () => {
  const { host, props } = await open();
  const route = props.route as ReturnType<typeof vi.fn>;

  await choose(host.querySelector('button[aria-label="关注列表排序"]'), '创作者名称');
  expect(route).toHaveBeenCalledWith({ tab: 'list', page: 1, sort: 'name', dir: '' });

  // 换回默认那一档时，`sort` 写成空串：哪一项算默认只有数据层知道。
  await choose(host.querySelector('button[aria-label="关注列表排序"]'), '检查时间');
  expect(route).toHaveBeenLastCalledWith({ tab: 'list', page: 1, sort: '', dir: '' });
});

// ── 检查更新：这一趟什么时候算数 ──────────────────────────────────────────

it('起了检查就两秒一问，停了就不再问', async () => {
  vi.useFakeTimers();
  const running = { status: 'running', checked: 1, total: 4 } as CheckJob;
  const done = { status: 'done', results: [{ ok: true, added: 3 }] } as CheckJob;
  // 服务端那一份状态由用例推进，不按问的次数数：问几次正是这里要测的东西。
  let state: CheckJob = IDLE;
  const { host, fetcher, props } = await open({ check: () => state });

  const polls = () => fetcher.mock.calls.filter(
    ([input, init]) => String(input) === FOLLOW_CHECK_URL && !(init as RequestInit | undefined)?.method).length;

  // happy-dom 里量不到工具行的宽度，按最窄那一档画：带字的按钮只剩图标，得按 aria-label 找。
  state = running;
  await click(buttonLabelled(host, '检查全部'));
  await settle();
  const started = polls();

  await tick(JOB_RUNNING_POLL_MS);
  await settle();
  expect(polls()).toBeGreaterThan(started);
  // 进度条是 SVG，进度写在 `aria-label` 上而不是文字节点里。
  expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-label'))
    .toBe('检查更新：已完成 1/4 个来源');

  state = done;
  await tick(JOB_RUNNING_POLL_MS);
  await settle();
  expect(props.toast).toHaveBeenCalledWith(expect.stringContaining('新增 3 条'));
  expect(host.textContent).toContain('检查结果');
  expect(host.textContent).toContain('检查了 1 个来源：新增 3 条');

  // 终态之后不再问：轮询关掉了。
  const settledAt = polls();
  await tick(JOB_RUNNING_POLL_MS * 3);
  expect(polls()).toBe(settledAt);
});

it('首屏读到的旧终态不冒充这一次的结果', async () => {
  const stale = {
    status: 'done', results: [{ ok: false, error: '上一趟的失败' }],
  } as CheckJob;
  const { host, props } = await open({ check: [stale] });
  await settle();
  // 没点过检查，所以这一份不算数：既不报回执，也不铺失败明细。
  expect(props.toast).not.toHaveBeenCalled();
  expect(host.textContent).not.toContain('上一趟的失败');
});

it('检查失败逐条说出是哪个站上的谁，缺哪样就往下一样取', async () => {
  let state: CheckJob = IDLE;
  const { host, fetcher } = await open({ check: () => state });
  state = { status: 'running', checked: 0, total: 3 } as CheckJob;
  await click(buttonLabelled(host, '检查全部'));
  await settle();
  // 「检查全部」不点名来源，由服务端取全部启用的那几条。
  expect(sentBody(fetcher, FOLLOW_CHECK_URL)).toEqual([{ background: true }]);
  state = {
    status: 'done',
    results: [
      { ok: false, provider_label: 'Kemono', author: '乙', label: '乙 · Kemono', error: '连不上' },
      { ok: false, provider: 'pawchive', label: '甲 · Pawchive' },
      { ok: false, provider_label: 'F95zone', ref: 'threads/42', error: '要登录' },
      { ok: true, added: 1, evidence_error: '磁盘已满' },
    ],
  } as CheckJob;
  await act(async () => { await queryClient.refetchQueries({ queryKey: ['follow-manage', 'check'] }) });
  await settle();
  expect(host.textContent).toContain('3 个来源检查失败');
  expect([...host.querySelectorAll('[aria-live] li')].map((row) => row.textContent)).toEqual([
    'Kemono 乙：连不上', 'pawchive 甲 · Pawchive：未说明原因', 'F95zone threads/42：要登录',
  ]);
  // 成功的那条也可能没留下原始响应：候选照样入库，但这件事得说出来。
  expect(host.textContent).toContain('条目已保存，但这次未保存来源的原始响应：磁盘已满');
});

it('创作者卡上那一枚只检查这位创作者还开着的来源', async () => {
  const sources = CAST.map((row) => (row.id === 2 ? { ...row, enabled: false } : row));
  const { host, fetcher } = await open({ data: follow({ sources }) });
  await click(buttonLabelled(host, '检查 甲 的全部来源'));
  await settle();
  expect(sentBody(fetcher, FOLLOW_CHECK_URL)).toEqual([{ sources: [1], background: true }]);
});

// ── 创作者身份：名字、首字母与头像 ──────────────────────────────────────────

it('组名取官方来源上的写法，归档标题的 Collection 后缀不算名字', () => {
  const mirror = source({ id: 1, author_name: '', label: 'Lazy Procrastinator Collection' });
  const official = source({ id: 2, author_name: 'lazyprocrastinator', official_avatar_url: '/a.png' });
  expect(authorName([mirror, official])).toBe('lazyprocrastinator');
  expect(authorName([mirror])).toBe('Lazy Procrastinator');
});

it('首字母取创作者名里的第一个拉丁字母或数字，没有才取第一个字', () => {
  expect(authorInitial('lazy')).toBe('L');
  expect(authorInitial('初音 miku')).toBe('M');
  expect(authorInitial('初音')).toBe('初');
});

it('没有实体图时头像先用官方的，取不下来退到镜像的，再取不下来画首字母', async () => {
  const official = source({ id: 1, official_avatar_url: '/official.png' });
  const mirror = source({ id: 2, avatar_url: '/mirror.png' });
  expect(authorAvatar([mirror, official])).toEqual({ src: '/official.png', fallback: '/mirror.png' });
  expect(authorAvatar([mirror])).toEqual({ src: '/mirror.png', fallback: '' });
  expect(authorAvatar([{ ...mirror, cached_avatar_url: '/mirror.png' }, official]))
    .toEqual({ src: '/mirror.png', fallback: '/official.png' });

  const kou = { author_key: 'name:kou', author_name: 'kou' };
  const { host } = await open({ data: follow({ sources: [
    source({ ...official, ...kou }), source({ ...mirror, ...kou }),
  ] }) });
  const avatar = () => cards(host)[0]!.querySelector('[data-follow-author-header]')!.firstElementChild!;
  expect(avatar().getAttribute('src')).toBe('/official.png');
  await act(async () => { avatar().dispatchEvent(new Event('error')) });
  expect(avatar().getAttribute('src')).toBe('/mirror.png');
  await act(async () => { avatar().dispatchEvent(new Event('error')) });
  expect(avatar().tagName).toBe('SPAN');
  expect(avatar().textContent).toBe('K');
});

it('创作者圆标复用已安装实体头像的版本与取景', async () => {
  const { host } = await mountRoot(<AuthorAvatar name="Author" small group={[source({
    id: 1, official_avatar_url: '/official.png', author_entity: {
      id: 77, name: 'Author', has_image: true, image_version: 'saved-photo',
      avatar_focus: { axis: 'y', pct: 20 },
    },
  })]} />);
  expect(host.querySelector('img')?.getAttribute('src')).toBe('/entity-image?kind=creator&id=77&thumb=1&v=saved-photo');
  expect(host.querySelector('img')?.getAttribute('style')).toContain('20%');
  expect(host.querySelector('img[src="/official.png"]')).toBeNull();
});

it('按状态正序先列要处理的：失败、暂停、未检查、正常', () => {
  const rows = [
    source({ id: 1, label: '正常', last_status: 'ok' }),
    source({ id: 2, label: '未检查', last_status: '' }),
    source({ id: 3, label: '暂停', enabled: false, last_status: 'ok' }),
    source({ id: 4, label: '失败', last_status: 'unauthorized' }),
  ];
  expect(authorGroups(rows, 'status', 'asc').map((group) => group[0]!.label))
    .toEqual(['失败', '暂停', '未检查', '正常']);
});

// ── 关注列表：写回、计数与空态 ───────────────────────────────────────────────

const listReads = (fetcher: ReturnType<typeof serve>) => fetcher.mock.calls.filter(([input, init]) =>
  String(input).startsWith(`${FOLLOW_URL}?`) && !(init as RequestInit | undefined)?.method).length;

it('暂停只改那一条的状态，不把整张清单重取一遍', async () => {
  stubConfirm(true);
  const { host, fetcher } = await open();
  const before = listReads(fetcher);
  await click(checkboxNamed(host, '选择 甲 · Kemono'));
  await click(buttonNamed('暂停', host));
  await settle();
  expect(listReads(fetcher)).toBe(before);
  const card = cards(host)[0]!;
  expect([...card.querySelectorAll('[data-source-divider] > *')].map((row) => row.textContent))
    .toEqual([expect.stringContaining('已暂停'), expect.stringContaining('正常')]);
});

it('卡片标题行只摆站标，站名留给读屏', async () => {
  const { host } = await open();
  const head = cards(host)[0]!.querySelector('[data-follow-author-header]')!;
  expect(head.textContent).toContain('来源：Kemono、Pawchive');
  expect(head.querySelector('[title="Kemono、Pawchive"]')).not.toBeNull();
});

it('还有未看时卡底给出计数和三颗动作键，没有未看就整条不出现', async () => {
  const counts = { new: 3, seen: 1, saved: 0, ignored: 2 };
  const busy = await open({ data: follow({ counts }) });
  expect(busy.host.textContent).toContain('4 个来源 · 3 条未看');
  expect(busy.host.textContent).toContain('未看 3 · 已看 1 · 已保存 0 · 已忽略 2');
  expect(buttonNamed('全部标记已看', busy.host)).not.toBeNull();
  expect(buttonNamed('全部忽略', busy.host)).not.toBeNull();
  await click(buttonNamed('去看更新', busy.host));
  expect(busy.props.openFollow).toHaveBeenCalledTimes(1);
  await busy.unmount();
  queryClient.clear();

  const quiet = await open();
  expect(quiet.host.textContent).not.toContain('未看 0 · 已看');
  expect(buttonNamed('全部忽略', quiet.host)).toBeNull();
});

it('读数、列表头与卡底的计数都带千分位，六位数起读数小一号字、七位数起再小一号', async () => {
  const counts = { new: 1284000, seen: 22000, saved: 0, ignored: 0 };
  const { host } = await open({ data: follow({ counts }) });
  const readings = [...host.querySelectorAll('[data-follow-reading]')];
  const big = readings.find((node) => node.textContent === '1,284,000 条')!;
  expect(big.className).toContain('text-headline-medium');
  expect(big.querySelector('small')?.className).toContain('whitespace-nowrap');
  expect(readings.find((node) => node.textContent?.startsWith('0'))?.className).toContain('text-title-1-medium');
  expect(host.textContent).toContain('4 个来源 · 1,284,000 条未看');
  expect(host.textContent).toContain('未看 1,284,000 · 已看 22,000');
});

it('报错只露一行：traceback 取最后那行的异常，「查看详情」原地展开全文', async () => {
  const trace = 'Traceback (most recent call last):\n  File "kemono.py", line 412, in fetch_page\n'
    + 'peach.follow_providers.ProviderError: HTTP 403';
  const { host } = await open({ data: follow({ sources: [source({ id: 9, last_status: 'error', last_error: trace })] }) });
  const line = host.querySelector('[data-error-line]')!;
  expect(line.textContent).toBe('peach.follow_providers.ProviderError: HTTP 403');
  const toggle = host.querySelector('[data-error-line-toggle]')!;
  expect(toggle.textContent).toBe('查看详情');
  await click(toggle);
  expect(host.querySelector('[data-error-line]')?.textContent).toBe(trace);
  expect(host.querySelector('[data-error-line-toggle]')?.textContent).toBe('收起详情');
});

it('报错的那一行：traceback 取异常行，别的取第一行非空', () => {
  expect(errorHeadline('Traceback (most recent call last):\n  File "a.py"\nValueError: 坏了\n')).toBe('ValueError: 坏了');
  expect(errorHeadline('\n  HTTP 429 Too Many Requests\nRetry-After: 60')).toBe('HTTP 429 Too Many Requests');
  expect(errorHeadline('')).toBe('');
});

it('订阅源频率：一小时以内按分钟，两天以内按小时，再长按天', () => {
  expect(feedIntervalText(30)).toBe('每 30 分钟');
  expect(feedIntervalText(720)).toBe('每 12 小时');
  expect(feedIntervalText(2879)).toBe('每 48 小时');
  expect(feedIntervalText(2880)).toBe('每 2 天');
  expect(feedIntervalText(525600)).toBe('每 365 天');
});

it('没有关注来源时提示可添加的来源类型', async () => {
  const { host } = await open({ data: follow({ sources: [] }) });
  expect(host.querySelectorAll('[data-empty-state]')).toHaveLength(1);
  expect(host.textContent).toContain('还没有关注来源');
  expect(host.textContent).toContain('添加创作者来源或订阅 JAV 新作。');
});

it('关注列表空状态直接切换添加页签并保留页面宿主', async () => {
  const { host, props } = await open({ data: follow({ sources: [] }) });
  const empty = [...host.querySelectorAll('[data-empty-state]')].find(node => node.textContent?.includes('还没有关注来源'))!;
  const overview = host.querySelector('[aria-label="关注概览"]');
  const button = buttonNamed('添加关注', empty);
  expect(button).not.toBeNull();
  // 这一屏的主动作就是它：工具条和「检查全部」只在有来源时才画。
  expect(buttonNamed('检查全部', host)).toBeNull();
  await click(button);
  await settle();
  expect(host.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('添加关注');
  expect(host.querySelector('[aria-label="关注概览"]')).toBe(overview);
  expect(props.route).toHaveBeenLastCalledWith(expect.objectContaining({ tab: 'add' }));
});

// ── 页签与只读 ──────────────────────────────────────────────────────────────

it('各栏按做事的先后排，缺凭据的数挂在最后一栏上', async () => {
  const { host } = await open({ creds: { root: 'C:\\creds', providers: [credential({ provider: 'fanbox' })] } });
  expect([...host.querySelectorAll('[role="tab"]')].map((tab) => tab.textContent))
    .toEqual(['关注列表', '添加关注']);
  expect(linkNamed('来源与订阅设置（1）', host)?.getAttribute('href')).toBe('/settings/subscriptions');
});

const FEEDS: FeedsData = {
  unread: 3,
  sources: [
    { id: 4, kind: 'performer', kind_label: 'JAV 订阅', name: '甲 的新作', url: 'https://feeds.test/a',
      entity_id: 41, entity_name: '甲', has_image: true, enabled: true, interval_minutes: 720,
      last_fetched_at: null, last_error: null, last_new_count: 0, seen: 2 },
    { id: 5, kind: 'performer', kind_label: 'JAV 订阅', name: '乙 的新作', url: 'https://feeds.test/b',
      entity_id: 42, entity_name: '乙', has_image: false, enabled: false, interval_minutes: 30,
      last_fetched_at: null, last_error: '站点 503', last_new_count: 0, seen: 0 },
  ],
};

/** 一格里读得到的字：名字前那个退首字母的圆框标了 aria-hidden，不算进去。 */
const shown = (cell: Element) => {
  const copy = cell.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden]').forEach((node) => node.remove());
  return copy.textContent?.trim();
};

const feedReads = (fetcher: ReturnType<typeof serve>) =>
  fetcher.mock.calls.filter(([input, init]) => String(input) === FEEDS_URL && !(init as RequestInit | undefined)?.method).length;

type Confirmation = Parameters<typeof legacyUi.confirmModal>[0];

/** 确认弹层记下写了什么；`accept` 为真就替人点主按钮。`outcomes` 是每次写入的结局：
 *  成功为 null，失败是弹层会摆在正文下面的那句原因。 */
function stubConfirm(accept: boolean) {
  const asked: Confirmation[] = [];
  const outcomes: Promise<string | null>[] = [];
  vi.spyOn(legacyUi, 'confirmModal').mockImplementation((async (options: Confirmation) => {
    asked.push(options);
    if (!accept) return { confirmed: false };
    const outcome = Promise.resolve(options.onConfirm?.())
      .then(() => null, (cause: Error) => cause.message);
    outcomes.push(outcome);
    return { confirmed: (await outcome) === null };
  }) as typeof legacyUi.confirmModal);
  return { asked, outcomes };
}

it('关注列表首屏带着订阅源清单，开关、移除与立即拉取都落到订阅源的接口上', async () => {
  stubConfirm(true);
  const { host, fetcher } = await open({ feeds: FEEDS }, { tab: 'list' });
  expect(host.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('关注列表');
  expect([...host.querySelectorAll('[role="columnheader"]:not([data-table-space])')].map((cell) => cell.textContent?.trim()))
    .toEqual(['', '名称', '类型', '来源', '状态', '频率', '上次拉取', '上次新增', '操作']);
  const first = checkboxNamed(host, '选择 甲 的新作')!.closest('[role="row"]')!;
  expect([...first.querySelectorAll('[role="rowheader"]:not([data-table-space]),[role="gridcell"]:not([data-table-space])')].map(shown))
    .toEqual(['', '甲 的新作', 'JAV 订阅', 'feeds.test', '未检查', '每 12 小时', '还没拉过', '0 条', '']);
  expect(first.querySelector('a')?.getAttribute('href')).toBe('https://feeds.test/a');
  // 名字前的圆框由 `card-art` 的回落链拼：身份引用带着有没有图，图有了才叠上去。
  expect(first.querySelector('[role="rowheader"] img')?.getAttribute('src'))
    .toBe('/entity-image?kind=performer&id=41&thumb=1');
  const second = checkboxNamed(host, '选择 乙 的新作')!.closest('[role="row"]')!;
  expect(second.querySelector('[role="rowheader"] img')).toBeNull();
  expect(second.querySelector('[role="rowheader"] [aria-hidden]')?.textContent).toBe('乙');
  expect(host.textContent).toContain('1 条订阅源拉取失败');
  expect(host.textContent).toContain('乙 的新作：站点 503');
  expect(host.textContent).toContain('2 个订阅源 · 3 条未看');
  expect(host.textContent).not.toContain('正在读订阅源');
  expect(feedReads(fetcher)).toBe(1);
  await click(host.querySelector('[aria-label="启用 乙 的新作"]'));
  await settle();
  await click(buttonLabelled(host, '拉取 乙 的新作'));
  await settle();
  await click(buttonLabelled(host, '移除 甲 的新作'));
  await settle();
  await click(buttonNamed('立即拉取', host));
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([
    { action: 'enabled', id: 5, enabled: true }, { action: 'remove', id: 4 },
  ]);
  // 行尾的拉取键只点名这一条，停着的也拉；「立即拉取」才是全部启用的源。
  // 都在后台发起：服务端不占着线程等这一轮跑完。
  expect(sentBody(fetcher, FEEDS_CHECK_URL)).toEqual([{ sources: [5], background: true }, { all: true, background: true }]);
  expect(feedReads(fetcher)).toBeGreaterThan(1);
});

it('同一个人的两页各一行，旧艺名那页在名字旁写出站上的名字；顶上按人数计订阅', async () => {
  const page = (id: number, pageName: string, name = '森日向子', entity = 8112) => ({
    id, kind: 'javdb-actor', kind_label: 'JAV 订阅', name, page_name: pageName,
    url: `https://javdb.com/actors/${id}`, entity_id: entity, entity_name: name, has_image: true,
    enabled: true, interval_minutes: 360, last_fetched_at: null, last_error: null, last_new_count: 0, seen: 0,
  });
  const { host } = await open({ feeds: { unread: 81, sources: [
    page(3, '白石アイリ'), page(4, '森日向子'), page(2, '涼森玲夢, 涼森れむ', '凉森玲梦', 7746),
  ] } }, { tab: 'list' });
  const names = [...host.querySelectorAll('[role="rowheader"]')].map(shown);
  // 只有一行的人不写页名：站上标题栏那串写法摆出来只是噪音。
  expect(names).toEqual(['森日向子白石アイリ', '森日向子', '凉森玲梦']);
  const readings = [...host.querySelector('[aria-label="关注概览"]')!.children].map((card) => card.textContent);
  expect(readings.slice(-2)).toEqual(['JAV 订阅2 位', '未看新作81 条']);
});

it('订阅源表里点一行的空白处就是选这一行，选中了底部浮出批量操作，暂停先确认、只写状态要变的源', async () => {
  const { asked } = stubConfirm(true);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  const row = () => checkboxNamed(host, '选择 乙 的新作')!.closest('[role="row"]')!;
  const blank = () => [...row().querySelectorAll('[role="rowheader"],[role="gridcell"]')]
    .find((cell) => cell.textContent?.trim() === '每 30 分钟')!;
  expect(host.querySelector('[data-selection-dock]')).toBeNull();

  await click(blank());
  expect(row().hasAttribute('data-follow-selected')).toBe(true);
  expect(host.textContent).toContain('已选 1 条订阅源');
  await click(blank());
  expect(row().hasAttribute('data-follow-selected')).toBe(false);
  expect(host.querySelector('[data-selection-dock]')).toBeNull();

  await click(checkboxNamed(host, '选择 甲 的新作'));
  await click(checkboxNamed(host, '选择 乙 的新作'));
  expect(host.textContent).toContain('已选 2 条订阅源');
  await click([...host.querySelectorAll('[data-selection-dock] button')].find((b) => b.textContent === '暂停'));
  await settle();
  expect(asked[0]).toMatchObject({ title: '暂停所选订阅源', body: expect.stringContaining('将暂停选中的 2 条订阅源') });
  // 乙 本来就停着，只写真的要变的那条；撤销也只改回这一条。
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'enabled', id: 4, enabled: false }]);
  expect(props.toast).toHaveBeenCalledWith('已暂停 2 条订阅源', { undo: expect.any(Function) });
  expect(host.querySelector('[data-selection-dock]')).toBeNull();
});

it('批量移除先弹确认并说清条数，确认后逐条移除、Toast 报条数', async () => {
  const { asked, outcomes } = stubConfirm(true);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  await click(checkboxNamed(host, '选择 甲 的新作'));
  await click(checkboxNamed(host, '选择 乙 的新作'));
  await click([...host.querySelectorAll('[data-selection-dock] button')].find((b) => b.textContent === '移除'));
  expect(asked[0]).toMatchObject({ title: '移除 2 条订阅源', confirmLabel: '移除所选订阅源', danger: true });
  expect(await outcomes[0]).toBeNull();
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'remove', id: 4 }, { action: 'remove', id: 5 }]);
  expect(props.toast).toHaveBeenCalledWith('已移除 2 条订阅源');
});

it('点移除先弹确认：标题与主按钮同一个动词，正文点名这条源，取消就什么都不发', async () => {
  const { asked } = stubConfirm(false);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  await click(buttonLabelled(host, '移除 甲 的新作'));
  await settle();
  expect(asked).toHaveLength(1);
  const [modal] = asked;
  expect(modal).toMatchObject({ title: '移除订阅源', confirmLabel: '移除订阅源', danger: true });
  expect(modal!.cancelLabel ?? '取消').toBe('取消');
  expect(modal!.body).toBe('将移除订阅源「甲 的新作」，之后不再拉取它的新作；已经拉到的新作保留。');
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([]);
  expect(props.toast).not.toHaveBeenCalled();
});

it('确认移除后才写入，Toast 与主按钮同一个动词并点名这条源，清单随后重取', async () => {
  const { outcomes } = stubConfirm(true);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  const before = feedReads(fetcher);
  await click(buttonLabelled(host, '移除 甲 的新作'));
  expect(await outcomes[0]).toBeNull();
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'remove', id: 4 }]);
  expect(props.toast).toHaveBeenCalledWith('已移除订阅源「甲 的新作」');
  expect(feedReads(fetcher)).toBeGreaterThan(before);
});

it('移除被服务端挡回时把原因交给弹层，不发 Toast、不重取清单', async () => {
  const { outcomes } = stubConfirm(true);
  const { host, fetcher, props } = await open(
    { feeds: FEEDS, feedWrite: () => refuse('订阅源正在拉取') }, { tab: 'list' });
  const before = feedReads(fetcher);
  await click(buttonLabelled(host, '移除 甲 的新作'));
  expect(await outcomes[0]).toBe('订阅源正在拉取');
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'remove', id: 4 }]);
  expect(props.toast).not.toHaveBeenCalled();
  expect(feedReads(fetcher)).toBe(before);
});

it('只读订阅管理的查找、开关、移除与拉取都停用', async () => {
  const { host, unmount } = await open({ feeds: FEEDS }, { tab: 'list', readOnly: true });
  expect(host.querySelector('input[type="url"]')).toBeNull();
  expect(buttonNamed('立即拉取', host)?.disabled).toBe(true);
  expect(buttonLabelled(host, '移除 甲 的新作')?.disabled).toBe(true);
  expect(host.querySelector<HTMLInputElement>('input[aria-label="启用 甲 的新作"]')?.disabled).toBe(true);
  await unmount();
  queryClient.clear();
  const add = await open({}, { tab: 'add', readOnly: true });
  expect(nameField(add.host).disabled).toBe(true);
});

/** 刚好铺满两页的订阅源：每页 20 条起，第二页只剩一条。 */
const twoPagesOfFeeds = (unread = 0) => ({ unread, sources: Array.from({ length: 21 }, (_, i) => ({
  ...FEEDS.sources[0], id: i + 1, name: `来源 ${i + 1}`, entity_name: `来源 ${i + 1}`,
})) });

it('JAV 订阅分页保留跨页选择', FULL_PAGE, async () => {
  const { host } = await open({ feeds: twoPagesOfFeeds() }, { tab: 'list' });
  const rows = () => host.querySelectorAll('[role="row"][data-key]');
  expect(rows()).toHaveLength(20);
  expect(host.textContent).toContain('1–20 / 21 个订阅源');
  await click(checkboxNamed(host, '选择 来源 1'));
  await click(buttonNamed('下一页', host));
  expect(rows()).toHaveLength(1);
  expect(host.textContent).toContain('21–21 / 21 个订阅源');
  expect(host.textContent).toContain('已选 1 条订阅源');
  await click(checkboxNamed(host, '选择 来源 21'));
  await click(buttonNamed('上一页', host));
  expect(checkboxNamed(host, '选择 来源 1')?.checked).toBe(true);
  expect(host.textContent).toContain('已选 2 条订阅源');
});

it('JAV 订阅频率按分钟数对全集排序并回到首页', FULL_PAGE, async () => {
  const feeds = twoPagesOfFeeds();
  feeds.sources = feeds.sources.map((source, index) => ({ ...source, interval_minutes: (21 - index) * 15 }));
  const { host } = await open({ feeds }, { tab: 'list' });
  await click(checkboxNamed(host, '选择 来源 1'));
  await click(buttonNamed('下一页', host));
  await click(host.querySelector('th[data-key="interval"]'));
  const table = host.querySelector('[aria-label="JAV 订阅源"]')!;
  const rows = table.querySelectorAll('tbody tr');
  expect(rows).toHaveLength(20);
  expect(rows[0]!.textContent).toContain('来源 21');
  expect(rows[19]!.textContent).toContain('来源 2');
  expect(host.textContent).toContain('1–20 / 21 个订阅源');
  expect(host.textContent).toContain('已选 1 条订阅源');
});

it('JAV 订阅换页容量回到首页，状态栏照全集计数', FULL_PAGE, async () => {
  const { host } = await open({ feeds: twoPagesOfFeeds(81) }, { tab: 'list' });
  await click(buttonNamed('下一页', host));
  await choose(host.querySelector('button[aria-label="每页显示数量"]'), '每页 10 条');
  expect(host.querySelectorAll('[role="row"][data-key]')).toHaveLength(10);
  expect(host.textContent).toContain('1–10 / 21 个订阅源');
  expect(host.querySelector('footer')?.textContent).toContain('未看 81 · 已启用 21 / 21');
});

it('移除末页的最后一个订阅源会显示有效页', FULL_PAGE, async () => {
  stubConfirm(true);
  const feeds = twoPagesOfFeeds();
  const plan: Plan = { feeds, feedWrite: ({ id }) => {
    plan.feeds = { ...feeds, sources: feeds.sources.filter(source => source.id !== id) };
    return ok({ ok: true });
  } };
  const { host } = await open(plan, { tab: 'list' });
  await click(buttonNamed('下一页', host));
  await click(buttonLabelled(host, '移除 来源 21'));
  await settle();
  expect(host.querySelectorAll('[role="row"][data-key]')).toHaveLength(20);
  expect(host.textContent).toContain('1–20 / 20 个订阅源');
});

it('有创作者关注时直接显示列表，无需占一张空的 JAV 订阅卡', async () => {
  const { host } = await open({}, { tab: 'list' });
  expect(host.querySelector('section[aria-label="JAV 订阅列表"]')).toBeNull();
  expect(host.querySelectorAll('[data-empty-state]')).toHaveLength(0);
  expect(buttonLabelled(host, '检查全部')).not.toBeNull();
});

// ── 添加 JAV 订阅：按名字搜演员卡、勾选、登记 ─────────────────────────────

/** 女优名输入框。BoardUI 的 `Input` 把无障碍名称落在外层字段上，输入框在它里面。 */
function nameField(root: ParentNode): HTMLInputElement {
  const named = root.querySelector('[aria-label="女优名"]');
  const field = named instanceof HTMLInputElement ? named : named?.querySelector('input');
  if (!field) throw new Error('女优名输入框没有画出来');
  return field;
}

const actorPanel = (root: ParentNode) => root.querySelector('section[aria-label="添加 JAV 订阅"]')!;

const card = (id: string, names: string[], record = '', held_by: { id: number; name: string } | null = null) =>
  ({ id, names, record, url: `https://javdb.com/actors/${id}`, held_by, matched: [], subscription: 'missing' as const });

const LOOKUP: FeedLookup = {
  q: '瀬戸環奈', url: 'https://javdb.com/search?f=actor&q=x', known: null, suggested: ['Kn01', 'Kn02'],
  candidates: [card('Kn01', ['瀬戸環奈', '瀨戶環奈']), card('Kn02', ['瀬戸環奈'], '無碼'), card('Zz99', ['別人さん'])],
};

it('JAV 联想显示头像，按回车查找时在输入框内显示 Spinner，完成后展示结果表', async () => {
  vi.useFakeTimers();
  let finish!: (result: FeedLookup) => void;
  const lookup = vi.fn(() => new Promise<FeedLookup>(resolve => { finish = resolve }));
  const { host } = await open({ lookup, performerSuggest: () => ({
    groups: [{ items: [{ value: '瀬戸環奈', entity_id: 9, has_image: true }] }],
  }) }, { tab: 'add' });
  const input = nameField(host);
  await focus(input);
  await type(input, '瀬戸');
  await tick(SUGGEST_DEBOUNCE_MS);
  await settle();
  const menu = document.querySelector('[aria-label="艺人查找建议"]')!;
  expect(menu.querySelector('img')?.getAttribute('src')).toContain('id=9');
  await press(input, 'ArrowDown');
  await press(input, 'Enter');
  expect(lookup).toHaveBeenCalledWith('瀬戸環奈');
  expect(input.closest('form')?.getAttribute('aria-busy')).toBe('true');
  expect(input.closest('form')?.querySelector('[data-action-spinner]')).not.toBeNull();
  expect(actorPanel(host).textContent).toContain('正在搜索 JavDB 和 DMM');
  expect(actorPanel(host).querySelector('[data-task-progress]')).toBeNull();
  await act(async () => { finish(LOOKUP) });
  await settle();
  expect(input.closest('form')?.hasAttribute('aria-busy')).toBe(false);
  expect(actorPanel(host).querySelector('a[href="https://javdb.com/actors/Kn01"]')).not.toBeNull();
});

it('关注列表展示已有 JAV 订阅并沿用订阅源开关', async () => {
  const { host, fetcher } = await open({ feeds: FEEDS });
  expect(host.querySelector('section[aria-label="JAV 订阅列表"]')).not.toBeNull();
  expect(host.textContent).toContain('甲 的新作');
  expect(host.textContent).not.toContain('添加 JAV 订阅');
  await click(host.querySelector('[aria-label="启用 甲 的新作"]'));
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'enabled', id: 4, enabled: false }]);
});

it('关注列表的创作者与 JAV 订阅只保留当前表格的选择', async () => {
  const { host } = await open({ feeds: FEEDS });
  const creator = () => checkboxNamed(host, '选择 甲 · Kemono')!;
  const feed = () => checkboxNamed(host, '选择 甲 的新作')!;
  await click(creator());
  expect(creator().checked).toBe(true);
  await click(feed());
  expect(creator().checked).toBe(false);
  expect(feed().checked).toBe(true);
  expect(host.querySelectorAll('[data-selection-dock]')).toHaveLength(1);
  await click(creator());
  expect(feed().checked).toBe(false);
  expect(creator().checked).toBe(true);
  expect(host.querySelectorAll('[data-selection-dock]')).toHaveLength(1);
});

it('添加关注可以查女优并订阅，成功后进入含新订阅的关注列表', async () => {
  const lookup = vi.fn(() => LOOKUP);
  const plan: Plan = { feeds: { sources: [], unread: 0 }, lookup };
  plan.feedWrite = () => {
    plan.feeds = FEEDS;
    return ok({ ok: true, entity_id: 9, entity_name: '瀬戸環奈', created: false, sources: [4] });
  };
  const { host, fetcher, props } = await open(plan, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await act(async () => {
    nameField(host).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  });
  await settle();
  expect(lookup).toHaveBeenCalledWith('瀬戸環奈');
  await click(buttonNamed('添加订阅（2）', host));
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([
    { action: 'follow-pages', name: '瀬戸環奈', ids: ['Kn01', 'Kn02'], dmm_ids: [] },
  ]);
  expect(props.route).toHaveBeenCalledWith(expect.objectContaining({ tab: 'list' }));
  expect(host.querySelector('section[aria-label="JAV 订阅列表"]')).not.toBeNull();
});

const boxNamed = (root: ParentNode, text: string) =>
  [...root.querySelectorAll('[role="row"]')].find((row) => row.textContent?.includes(text))
    ?.querySelector<HTMLInputElement>('input[type="checkbox"]');

it('按名字查找列出每张演员卡，同一个人的两张先勾上；说清会新建，添加后送 id、Toast 点名并重取清单', async () => {
  const lookup = vi.fn(() => LOOKUP);
  const feedWrite = vi.fn(() => ok({ ok: true, entity_id: 9, entity_name: '瀬戸環奈', created: true, sources: [7, 8] }));
  const { host, fetcher, props } = await open({ feeds: FEEDS, lookup, feedWrite }, { tab: 'add' });
  const before = feedReads(fetcher);
  expect(buttonNamed('查找', actorPanel(host))).toBeNull();
  await type(nameField(host), ' 瀬戸環奈 ');
  await press(nameField(host), 'Enter');
  await settle();
  expect(lookup).toHaveBeenCalledWith('瀬戸環奈');
  expect(boxNamed(host, '瀨戶環奈')?.checked).toBe(true);
  expect(boxNamed(host, '無碼')?.checked).toBe(true);
  expect(boxNamed(host, '別人さん')?.checked).toBe(false);
  expect(host.textContent).toContain('数据库里还没有「瀬戸環奈」，会新建一位');
  expect([...host.querySelectorAll('a')].find((a) => a.textContent?.includes('Kn01'))?.getAttribute('href'))
    .toBe('https://javdb.com/actors/Kn01');

  await click(boxNamed(host, '無碼'));
  expect(buttonNamed('添加订阅（1）', host)).not.toBeNull();
  expect(actionOrder(buttonNamed('添加订阅（1）', host)!.parentElement)).toEqual(['关闭', '添加订阅（1）']);
  await click(buttonNamed('添加订阅（1）', host));
  await settle();
  expect(feedWrite).toHaveBeenCalledWith({ action: 'follow-pages', name: '瀬戸環奈', ids: ['Kn01'], dmm_ids: [] });
  expect(props.toast).toHaveBeenCalledWith('已新建「瀬戸環奈」并订阅她的新作');
  expect(feedReads(fetcher)).toBeGreaterThan(before);
  // 订阅成功回到关注列表。
  expect(boxNamed(host, '無碼')).toBeUndefined();
  expect(host.querySelector('input[aria-label="女优名"]')).toBeNull();
  expect(host.querySelector('section[aria-label="JAV 订阅列表"]')).not.toBeNull();
});

it('回车也是查找；勾的卡已在数据库里谁名下就说会挂给谁，分属两个人时添加键停用', async () => {
  const held = { ...LOOKUP, suggested: [], candidates: [
    card('Kn01', ['瀬戸環奈'], '', { id: 3, name: '甲' }), card('Kn02', ['瀬戸環奈'], '無碼', { id: 4, name: '乙' }),
  ] };
  const { host, fetcher } = await open({ feeds: FEEDS, lookup: () => held }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await act(async () => {
    nameField(host).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  });
  await settle();
  expect(host.querySelector('a[href="https://javdb.com/actors/Kn01"]')?.closest('[role="row"]')?.textContent).toContain('甲');
  expect(host.textContent).toContain('勾选要订阅的来源页。');
  await click(boxNamed(host, '無碼'));
  expect(host.textContent).toContain('会登记到「乙」名下');
  expect(buttonNamed('添加订阅（1）', host)?.disabled).toBe(false);
  await click(boxNamed(host, '甲'));
  expect(host.textContent).toContain('所选页面分属不同的人：甲、乙');
  expect(buttonNamed('添加订阅（2）', host)?.disabled).toBe(true);
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([]);
});

it('JavDB 有结果时仍列出已关联的 DMM 页，源站名和订阅状态随各自行显示', async () => {
  const urls = ['https://video.dmm.co.jp/av/list/?actress=123', 'https://video.dmm.co.jp/av/list/?actress=124'];
  const lookup = (): FeedLookup => ({ ...LOOKUP, suggested: ['Kn01', 'Kn02'], candidates: [
    { ...card('Kn01', ['源站名字'], '', { id: 5, name: '瀬戸環奈' }), subscription: 'enabled' },
    card('Kn02', ['另一个演员']),
  ], known: { id: 5, name: '瀬戸環奈', subscribable: true, following: true, sources: [
    { id: 'Kn01', provider: 'javdb', url: LOOKUP.candidates[0]!.url, names: ['源站名字'], subscription: 'enabled' },
    { id: '123', provider: 'dmm', url: urls[0]!, names: ['旧艺名'], subscription: 'paused' },
    { id: '124', provider: 'dmm', url: urls[1]!, names: ['现艺名'], subscription: 'missing' },
  ] } });
  const { host } = await open({ feeds: FEEDS, lookup }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await press(nameField(host), 'Enter');
  await settle();
  const rows = (url: string) => actorPanel(host).querySelector(`a[href="${url}"]`)?.closest('[role="row"]');
  expect(rows(LOOKUP.candidates[0]!.url)?.textContent).toContain('已订阅');
  expect(rows(LOOKUP.candidates[0]!.url)?.querySelector('input')?.disabled).toBe(true);
  expect(rows(LOOKUP.candidates[0]!.url)?.querySelector('input')?.checked).toBe(true);
  expect(rows(LOOKUP.candidates[1]!.url)?.querySelector('input')?.checked).toBe(false);
  expect(actorPanel(host).querySelectorAll(`a[href="${LOOKUP.candidates[0]!.url}"]`)).toHaveLength(1);
  expect(rows(urls[0]!)?.textContent).toContain('已暂停');
  expect(rows(urls[0]!)?.textContent).toContain('旧艺名');
  expect(rows(urls[1]!)?.textContent).toContain('未订阅');
  expect(rows(urls[1]!)?.textContent).toContain('现艺名');
  await click(rows(urls[0]!)?.querySelector('input'));
  await click(rows(urls[1]!)?.querySelector('input'));
  expect(buttonNamed('添加订阅（2）', host)?.disabled).toBe(false);
});

it('JavDB 搜不成时，库里已有编号的她可以直接订，原因照样说明', async () => {
  const lookup = vi.fn(() => ({ ...LOOKUP, suggested: [], candidates: [], unavailable: 'JavDB 没有搜成：来源正在冷却',
    known: { id: 5, name: '瀬戸環奈', subscribable: true, following: false,
      sources: [{ id: '123', provider: 'dmm' as const, url: 'https://video.dmm.co.jp/av/list/?actress=123',
        names: [], subscription: 'missing' as const }] } }));
  const feedWrite = vi.fn(() => ok({ ok: true, entity_id: 5, entity_name: '瀬戸環奈', created: false, sources: [7] }));
  const { host, props } = await open({ feeds: FEEDS, lookup, feedWrite }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await press(nameField(host), 'Enter');
  await settle();
  expect(host.textContent).toContain('JavDB 没有搜成：来源正在冷却');
  expect(host.textContent).toContain('未订阅');
  expect(host.textContent).not.toContain('JavDB 和 DMM 均未找到匹配的艺人。');
  expect(host.querySelector('a[href="https://video.dmm.co.jp/av/list/?actress=123"]')).not.toBeNull();
  await click(boxNamed(host, '未订阅'));
  await click(buttonNamed('添加订阅（1）', host));
  await settle();
  expect(feedWrite).toHaveBeenCalledWith({ action: 'follow-pages', name: '瀬戸環奈', ids: [], dmm_ids: ['123'] });
  expect(props.toast).toHaveBeenCalledWith('已订阅「瀬戸環奈」的新作');
});

it('馆藏没有这位艺人时可勾选网上找到的 DMM 页面', async () => {
  const url = 'https://video.dmm.co.jp/av/list/?actress=1099472';
  const lookup = (): FeedLookup => ({
    ...LOOKUP, known: null, candidates: [], suggested: [], dmm_selection: 'lookup-selection',
    dmm_candidates: [{ id: '1099472', names: ['瀬戸環奈'], url, subscription: 'missing', held_by: null }],
  });
  const feedWrite = vi.fn(() => ok({ ok: true, entity_id: 9, entity_name: '瀬戸環奈', created: true, sources: [7] }));
  const { host } = await open({ feeds: FEEDS, lookup, feedWrite }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await press(nameField(host), 'Enter');
  await settle();
  const row = actorPanel(host).querySelector(`a[href="${url}"]`)?.closest('[role="row"]');
  expect(row?.textContent).toContain('未订阅');
  expect(row?.querySelector('input')?.checked).toBe(false);
  await click(row?.querySelector('input'));
  await click(buttonNamed('添加订阅（1）', host));
  await settle();
  expect(feedWrite).toHaveBeenCalledWith({
    action: 'follow-pages', name: '瀬戸環奈', ids: [], dmm_ids: ['1099472'], dmm_selection: 'lookup-selection',
  });
});

it('查找被服务端挡回时原因摆在卡里，没有候选时直说', async () => {
  const first = await open({ feeds: FEEDS, lookup: () => refuse('JavDB 回的是登入页') }, { tab: 'add' });
  await type(nameField(first.host), '甲');
  await press(nameField(first.host), 'Enter');
  await settle();
  expect(first.host.textContent).toContain('JavDB 回的是登入页');
  await first.unmount();
  queryClient.clear();

  const none = await open({ feeds: FEEDS }, { tab: 'add' });
  await type(nameField(none.host), '乙');
  await press(nameField(none.host), 'Enter');
  await settle();
  expect(none.host.textContent).toContain('JavDB 和 DMM 均未找到匹配的艺人。');
  expect(buttonNamed('关闭', none.host)).not.toBeNull();
});

it('只读的这台说清楚、指向写入端，写操作一律停用', async () => {
  const writer = 'https://writer.example/follow-manage';
  const list = await open({}, { readOnly: true, readOnlyMessage: '本机是只读副本', writerUrl: writer });
  expect(list.host.textContent).toContain('本机只能浏览');
  expect(list.host.textContent).toContain('本机是只读副本');
  expect([...list.host.querySelectorAll('a')].find((a) => a.textContent?.includes('前往写入端管理关注'))
    ?.getAttribute('href')).toBe(writer);
  expect(buttonLabelled(list.host, '检查全部')?.disabled).toBe(true);
  expect(buttonLabelled(list.host, '移除 甲 · Kemono')?.disabled).toBe(true);
  await list.unmount();
  queryClient.clear();

  const add = await open({}, { tab: 'add', readOnly: true });
  expect(lookupField(add.host).disabled).toBe(true);
});

// ── 添加关注：查找、候选与登记 ───────────────────────────────────────────────

function lookupField(root: ParentNode): HTMLInputElement {
  const field = root.querySelector<HTMLInputElement>('input[role="combobox"][aria-label="来源链接、名字或 id"]');
  if (!field) throw new Error('查找框没有画出来');
  return field;
}

const press = (el: Element, key: string) => act(async () => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
});

const focus = (el: HTMLElement) => act(async () => { el.focus() });

/** 一条候选的勾选框，按它那一行的文字找。 */
const candidateBox = (root: ParentNode, text: string) =>
  [...root.querySelectorAll('[role="row"]')].find((row) => row.textContent?.includes(text))
    ?.querySelector<HTMLInputElement>('input[type="checkbox"]') ?? null;

const lookups = (fetcher: ReturnType<typeof serve>) => sentBody(fetcher, FOLLOW_RESOLVE_URL);

const CANDIDATES = {
  line: 'kou',
  candidates: [
    { provider: 'kemono', provider_label: 'Kemono', url: 'https://kemono.test/kou', label: 'kou · Kemono',
      author: 'kou', aliases: ['kou_art'], evidence: '站内同名' },
    { provider: 'pawchive', provider_label: 'Pawchive', url: 'https://pawchive.test/kou', label: 'kou · Pawchive',
      author: 'kou', evidence: '站内同名' },
    { provider: 'fanbox', provider_label: 'Fanbox', url: 'https://fanbox.test/kou', label: 'kou · Fanbox',
      author: 'kou', known: true, evidence: '站内同名' },
  ],
};

/** 服务端那一趟查找。首屏读到的是空闲，用例在点「查找」之前把它推到想要的那一步。 */
function lookupJob() {
  let state: ResolveJob | Promise<ResolveJob> = IDLE as ResolveJob;
  return {
    resolve: () => state,
    set: (next: ResolveJob | Promise<ResolveJob>) => { state = next },
    finish: (results: ResolveJob['results']) => { state = { status: 'complete', results } as ResolveJob },
  };
}

const RUNNING = { status: 'running' } as ResolveJob;

async function lookUp(host: HTMLElement, text: string) {
  await type(lookupField(host), text);
  await press(lookupField(host), 'Enter');
  await settle();
}

it('回车和「查找」键走同一趟查找，查找框是一行字不是一叠地址', async () => {
  const { host, fetcher } = await open({}, { tab: 'add' });
  expect(host.querySelector('textarea')).toBeNull();

  await lookUp(host, '  kou  ');
  await type(lookupField(host), 'https://kemono.test/kou');
  await click(buttonNamed('查找', host));
  await settle();
  expect(lookups(fetcher)).toEqual([
    { lines: ['kou'], background: true },
    { lines: ['https://kemono.test/kou'], background: true },
  ]);
});

it('一趟查找没跑完时不起第二趟，按钮进忙态', async () => {
  const job = lookupJob();
  const { host, fetcher } = await open({ resolve: job.resolve }, { tab: 'add' });
  job.set(RUNNING);
  await lookUp(host, 'kou');
  expect(buttonNamed('查找', host)?.getAttribute('aria-busy')).toBe('true');
  await lookUp(host, 'kou again');
  expect(lookups(fetcher)).toHaveLength(1);
});

it('查找启动失败保留输入，回车可直接重试', async () => {
  const { host, fetcher } = await open({ resolveStart: () => refuse('来源暂时不可用') }, { tab: 'add' });
  await lookUp(host, 'kou');
  expect(host.textContent).toContain('来源暂时不可用');
  expect(lookupField(host).value).toBe('kou');
  await press(lookupField(host), 'Enter');
  await settle();
  expect(lookups(fetcher)).toHaveLength(2);
});

it('后台查找失败保留输入和原因，回车可直接重试', async () => {
  vi.useFakeTimers();
  const job = lookupJob();
  const { host, fetcher } = await open({ resolve: job.resolve }, { tab: 'add' });
  job.set(RUNNING);
  await lookUp(host, 'kou');
  job.set({ status: 'failed', error: '来源连接中断' } as ResolveJob);
  await tick(JOB_RUNNING_POLL_MS);
  await settle();
  expect(host.textContent).toContain('来源连接中断');
  expect(lookupField(host).value).toBe('kou');
  await press(lookupField(host), 'Enter');
  await settle();
  expect(lookups(fetcher)).toHaveLength(2);
});

it('等待时说的话跟着这一趟查的是名字还是链接走', async () => {
  const hint = async (text: string) => {
    const job = lookupJob();
    const { host, unmount } = await open({ resolve: job.resolve }, { tab: 'add' });
    job.set(RUNNING);
    await lookUp(host, text);
    const said = host.querySelector('[aria-live] [role="status"]')?.textContent;
    await unmount();
    queryClient.clear();
    return said;
  };
  // 按名字查的第一趟要下载创作者索引，几十秒没有动静得先说一声；贴链接不走索引。
  expect(await hint('kou')).toContain('首次按名字查要先下载索引');
  expect(await hint('https://kemono.test/kou')).toBe('识别中');
});

it('说得出进度的查找画进度条', async () => {
  const job = lookupJob();
  const { host } = await open({ resolve: job.resolve }, { tab: 'add' });
  job.set({ status: 'running', checked: 2, total: 5 } as ResolveJob);
  await lookUp(host, 'kou');
  expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-label')).toBe('查找中：2/5');
});

it('查完先列候选、默认勾上，已经关注的列出来但勾不动，点了「添加选中」才登记', async () => {
  const job = lookupJob();
  const { host, fetcher } = await open({ resolve: job.resolve }, { tab: 'add' });
  job.finish([CANDIDATES]);
  await lookUp(host, 'kou');

  // 查询词作为表格标题，结果和提交入口都在同一张「添加关注」卡里。
  const panel = [...host.querySelectorAll('h3')].find((h) => h.textContent === '添加创作者关注')!.parentElement!;
  expect(panel.textContent).toContain('查找结果');
  expect([...panel.querySelectorAll('h3')].map(heading => heading.textContent)).toEqual(['添加创作者关注', 'kou']);

  expect(candidateBox(panel, 'kou · Kemono')?.checked).toBe(true);
  expect(candidateBox(panel, 'kou · Fanbox')?.disabled).toBe(true);
  expect(candidateBox(panel, 'kou · Fanbox')?.checked).toBe(false);
  expect(candidateBox(panel, 'kou · Fanbox')?.closest('[role="row"]')?.textContent).toContain('已经关注');
  expect(panel.querySelector('a[href="https://kemono.test/kou"]')).not.toBeNull();
  expect(sentBody(fetcher, FOLLOW_SOURCE_URL)).toEqual([]);

  const frame = panel.querySelector<HTMLElement>('[data-board-data-table]')!;
  const rows = [...frame.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 120));
  rows.forEach((row, index) => {
    vi.spyOn(row, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, index * 40, 300, 40));
  });
  frame.setPointerCapture = vi.fn();
  const drag = (row: HTMLTableRowElement, start: number, end: number) => act(async () => {
    const cell = row.cells[1]!;
    cell.setPointerCapture = vi.fn();
    const pointer = (type: string, clientX: number, clientY: number, buttons: number) =>
      new PointerEvent(type, { pointerId: 1, pointerType: 'mouse', bubbles: true, buttons, clientX, clientY });
    cell.dispatchEvent(pointer('pointerdown', 60, start, 1));
    frame.dispatchEvent(pointer('pointermove', 90, end, 1));
    frame.dispatchEvent(pointer('pointerup', 90, end, 0));
  });
  await drag(rows[2]!, 100, 55);
  expect(candidateBox(panel, 'kou · Pawchive')?.checked).toBe(true);
  expect(candidateBox(panel, 'kou · Kemono')?.checked).toBe(false);
  expect(candidateBox(panel, 'kou · Fanbox')?.checked).toBe(false);
  await drag(rows[0]!, 10, 30);
  await click(buttonNamed('添加选中（1）', host));
  await settle();
  // 当初是按谁查的一起写回去：同一个人在几个站上的来源靠它归成一组。
  expect(sentBody(fetcher, FOLLOW_SOURCE_URL)).toEqual([{
    action: 'add', url: 'https://kemono.test/kou', label: 'kou · Kemono',
    author: 'kou', aliases: ['kou_art'], defer_check: true,
  }]);
  // 登记时跳过了检查，登记完一次性起一趟。
  expect(sentBody(fetcher, FOLLOW_CHECK_URL)).toEqual([{ sources: [9], background: true }]);
});

it('登记失败的那几条原因留在页面上，清单重取也冲不掉', async () => {
  const job = lookupJob();
  const { host, fetcher, props } = await open({
    resolve: job.resolve,
    add: (body) => (body.label === 'kou · Pawchive' ? refuse('站点拒绝') : ok({ source: 9 })),
  }, { tab: 'add' });
  job.finish([CANDIDATES]);
  await lookUp(host, 'kou');
  const before = listReads(fetcher);

  await click(buttonNamed('添加选中（2）', host));
  await settle();
  expect(listReads(fetcher)).toBeGreaterThan(before);
  expect(host.textContent).toContain('这一次没有完成');
  expect(host.textContent).toContain('kou · Pawchive：站点拒绝');
  expect(sentBody(fetcher, FOLLOW_CHECK_URL)).toEqual([{ sources: [9], background: true }]);
  expect(props.toast).not.toHaveBeenCalled();
});

it('F95zone 拒绝访问时只报一次原因，并给出外部搜索链接', async () => {
  const job = lookupJob();
  const { host } = await open({ resolve: job.resolve }, { tab: 'add' });
  job.finish([{
    line: 'kou',
    candidates: [],
    failures: { f95zone: 'f95zone 拒绝访问（HTTP 403）' },
    external_searches: [{
      provider: 'f95zone', provider_label: 'F95zone',
      label: 'Google', query: 'site:f95zone.to kou', url: 'https://www.google.com/search?q=kou',
      evidence: 'F95zone 站内索引未命中',
    }],
  }]);
  await lookUp(host, 'kou');
  expect(host.textContent).not.toContain('站内索引未命中');
  expect(host.textContent).not.toContain('站内没有查到来源');
  expect(host.textContent?.match(/HTTP 403/g)).toHaveLength(1);
  const link = [...host.querySelectorAll('a')].find((a) => a.textContent?.includes('Google：site:f95zone.to kou'))!;
  expect(link.getAttribute('href')).toBe('https://www.google.com/search?q=kou');
  const why = [...host.querySelectorAll('p')].find((node) => node.textContent === 'f95zone 拒绝访问（HTTP 403）')!;
  expect(why.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it('来源筛选按钮写着筛到哪几个站，筛掉的站既不显示也不登记', async () => {
  const creds = {
    root: 'C:\\creds',
    providers: [
      credential({ provider: 'kemono', provider_label: 'Kemono', requirement: 'none', missing: [] }),
      credential({ provider: 'pawchive', provider_label: 'Pawchive', requirement: 'none', missing: [] }),
    ],
  };
  const job = lookupJob();
  const { host } = await open({ creds, resolve: job.resolve }, { tab: 'add' });
  job.finish([CANDIDATES]);
  await lookUp(host, 'kou');

  await click(buttonLabelled(host, '全部来源'));
  await click(buttonNamed('全不选'));
  expect(buttonLabelled(host, '0/2 个来源')).not.toBeNull();
  expect(candidateBox(host, 'kou · Kemono')).toBeNull();
  expect(buttonNamed('添加选中（0）', host)?.disabled).toBe(true);

  await click(buttonNamed('全选'));
  expect(buttonLabelled(host, '全部来源')).not.toBeNull();
  expect(buttonNamed('添加选中（2）', host)).not.toBeNull();
  expect(actionOrder(buttonNamed('添加选中（2）', host)!.parentElement)).toEqual(['关闭', '添加选中（2）']);
});

it('来源筛选顶部统一提供凭据设置链接', async () => {
  const creds = { root: 'C:\\creds', providers: [credential({ provider: 'fanbox', provider_label: 'Fanbox' })] };
  const { host } = await open({ creds }, { tab: 'add' });
  await click(buttonLabelled(host, '全部来源'));
  const dialog = document.querySelector('[role="dialog"][aria-label="来源筛选"]')!;
  expect(actionOrder(buttonNamed('全选', dialog)!.parentElement)).toEqual(['全选', '全不选', '凭据设置']);
  expect(linkNamed('凭据设置', dialog)?.getAttribute('href')).toBe('/settings/subscriptions');
  expect(dialog.querySelectorAll('a')).toHaveLength(1);
});

it('「猜你喜欢」点一下就拿那个名字去查', async () => {
  const data = follow({ suggestions: [{ name: 'lewdgazer', visits: 12, origin: 'Chrome' }] });
  const { host, fetcher } = await open({ data }, { tab: 'add' });
  const guess = buttonNamed('lewdgazer', host)!;
  expect(guess.getAttribute('title')).toBe('浏览历史里出现 12 次 · Chrome');
  await click(guess);
  await settle();
  expect(lookups(fetcher)).toEqual([{ lines: ['lewdgazer'], background: true }]);
});

// ── 添加关注：敲字建议 ───────────────────────────────────────────────────────

const SUGGESTED: SuggestData = {
  q: 'strau',
  groups: [
    { kind: 'followed', label: '已关注', items: [{ value: 'strauzek', n: 0, matched: '' }] },
    { kind: 'archive', label: '归档站的创作者', items: [{ value: 'Mr_Strauz', n: 0, matched: 'kemono' }] },
    {
      kind: 'tag', label: 'Rule34.xxx 标签', items: [
        { value: 'strauss', n: 1234, matched: '角色' },
        { value: 'strausberg', n: 56, matched: '标签' },
      ],
    },
  ],
};

const suggestCalls = (fetcher: ReturnType<typeof serve>) => fetcher.mock.calls
  .map(([input]) => String(input)).filter((url) => url.startsWith(`${FOLLOW_SUGGEST_URL}?`));

/** 建议下拉挂在浮层容器里，不在页面那棵根下面，从整个文档找。 */
const suggestMenu = () => document.querySelector<HTMLElement>('[role="listbox"][aria-label="来源建议"]');

async function typeAndWait(host: HTMLElement, text: string) {
  await focus(lookupField(host));
  await type(lookupField(host), text);
  await tick(SUGGEST_DEBOUNCE_MS);
  await settle();
}

it('连着敲只在停手之后问一次，地址不进建议这一路', async () => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({ suggest: () => SUGGESTED }, { tab: 'add' });
  await focus(lookupField(host));
  await type(lookupField(host), 'st');
  await tick(SUGGEST_DEBOUNCE_MS / 2);
  await typeAndWait(host, 'strau');
  expect(suggestCalls(fetcher)).toEqual([`${FOLLOW_SUGGEST_URL}?q=strau`]);

  await typeAndWait(host, 'https://kemono.test/strau');
  await tick(SUGGEST_DEBOUNCE_MS);
  expect(suggestCalls(fetcher)).toHaveLength(1);
});

it('建议按服务端给的分组和次序列出，上下键选中再回车就查那个名字', async () => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({ suggest: () => SUGGESTED }, { tab: 'add' });
  await typeAndWait(host, 'strau');
  const input = lookupField(host);
  const list = suggestMenu()!;
  expect(input.getAttribute('aria-expanded')).toBe('true');
  expect(input.getAttribute('aria-controls')).toBe(list.id);
  // 行首是名字本身，见到它的站和站方分类只作旁注；组名每组只出现一次。
  // 只数下拉的直接子行：react-aria 还在末尾垫了一枚给读屏器的隐藏 Dismiss 键。
  expect([...list.querySelectorAll('[role="option"]')].map(row => [...row.children]
    .filter(child => !child.hasAttribute('data-column-filter-avatar')).map(child => child.textContent).join('')))
    .toEqual(['strauzek', 'Mr_Strauzkemono', 'strauss角色1,234', 'strausberg标签56']);
  expect([...list.querySelectorAll('[role="group"]')].map(group => (
    document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent
  )))
    .toEqual(['已关注', '归档站的创作者', 'Rule34.xxx 标签']);

  await press(input, 'ArrowDown');
  await press(input, 'ArrowDown');
  const active = document.getElementById(input.getAttribute('aria-activedescendant')!);
  expect(active).toBe(list.querySelectorAll('[role="option"]')[1]);
  expect(active?.getAttribute('aria-selected')).toBe('true');
  expect(document.activeElement).toBe(input);
  await press(input, 'Enter');
  await settle();
  expect(lookups(fetcher)).toEqual([{ lines: ['Mr_Strauz'], background: true }]);
});

it('鼠标点建议时查找框不失焦，点中的那个名字直接去查', async () => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({ suggest: () => SUGGESTED }, { tab: 'add' });
  await typeAndWait(host, 'strau');
  const row = suggestMenu()!.querySelector('[role="option"]')!;
  const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
  await act(async () => { row.dispatchEvent(down) });
  expect(down.defaultPrevented).toBe(true);
  await click(row);
  await settle();
  expect(lookups(fetcher)).toEqual([{ lines: ['strauzek'], background: true }]);
});

it('输入法选字时的回车归输入法，不拿半截拼音去查', async () => {
  const { host, fetcher } = await open({}, { tab: 'add' });
  await type(lookupField(host), 'chu');
  await act(async () => {
    lookupField(host).dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter', isComposing: true, bubbles: true, cancelable: true,
    }));
  });
  await settle();
  expect(lookups(fetcher)).toEqual([]);
});

it('中文和日文合成期间不请求建议或查找，定字后只请求完整词', async () => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({}, { tab: 'add' });
  const input = lookupField(host);
  await focus(input);
  for (const [draft, word] of [['chuangzuozhe', '创作者'], ['さくら', '桜']]) {
    await act(async () => { input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })) });
    await type(input, draft!);
    await tick(SUGGEST_DEBOUNCE_MS);
    await act(async () => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true }));
    });
    expect(lookups(fetcher)).toEqual([]);
    expect(suggestCalls(fetcher).some(url => new URL(url, 'http://peach.test').searchParams.get('q') === draft)).toBe(false);
    await type(input, word!);
    await act(async () => { input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: word })) });
    await tick(SUGGEST_DEBOUNCE_MS);
    await settle();
  }
  expect(suggestCalls(fetcher).map(url => new URL(url, 'http://peach.test').searchParams.get('q'))).toEqual(['创作者', '桜']);
});

it('站点还没回话时下拉里是一行等待，回车查的是框里敲的字', async () => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({ suggest: () => new Promise<SuggestData>(() => {}) }, { tab: 'add' });
  await typeAndWait(host, 'strau');
  expect(document.querySelector('[data-copy-key="follow.addCreatorSource.findingSuggestions"]')?.textContent)
    .toContain('正在查找建议');
  expect(suggestMenu()?.getAttribute('aria-busy')).toBe('true');
  expect(suggestMenu()?.querySelector('[role="option"]')).toBeNull();
  await press(lookupField(host), 'ArrowDown');
  await press(lookupField(host), 'Enter');
  await settle();
  expect(lookups(fetcher)).toEqual([{ lines: ['strau'], background: true }]);
});

it('停手前清掉旧建议，回车使用当前输入', async () => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({ suggest: () => SUGGESTED }, { tab: 'add' });
  await typeAndWait(host, 'strau');
  const input = lookupField(host);
  await press(input, 'ArrowDown');
  expect(input.hasAttribute('aria-activedescendant')).toBe(true);

  await type(input, 'strauz');
  expect(suggestCalls(fetcher)).toEqual([`${FOLLOW_SUGGEST_URL}?q=strau`]);
  expect(suggestMenu()?.querySelector('[role="option"]')).toBeNull();
  expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  await press(input, 'Enter');
  await settle();
  expect(lookups(fetcher)).toEqual([{ lines: ['strauz'], background: true }]);
});

it.each([
  { suggest: () => ({ q: 'strau', groups: [] }), message: '没有匹配的建议' },
  { suggest: () => { throw new Error('unavailable') }, message: '无法获取建议，仍可直接查找' },
])('建议请求结束后提示「$message」，仍可直接查找', async ({ suggest, message }) => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({ suggest }, { tab: 'add' });
  await typeAndWait(host, 'strau');
  expect(suggestMenu()?.previousElementSibling?.textContent).toBe(message);
  expect(suggestMenu()?.querySelector('[role="option"]')).toBeNull();
  await press(lookupField(host), 'Enter');
  await settle();
  expect(lookups(fetcher)).toEqual([{ lines: ['strau'], background: true }]);
});

it('Escape 收起下拉并放掉选中，回车查框里的字；再敲一个字下拉又开', async () => {
  vi.useFakeTimers();
  const { host, fetcher } = await open({ suggest: () => SUGGESTED }, { tab: 'add' });
  await typeAndWait(host, 'strau');
  await press(lookupField(host), 'ArrowDown');
  await press(lookupField(host), 'Escape');
  expect(suggestMenu()).toBeNull();
  // 焦点一直在输入框里，上下键把它叫回来，但不顺手选中一行。
  await press(lookupField(host), 'ArrowDown');
  expect(suggestMenu()?.querySelector('[aria-selected="true"]')).toBeNull();
  await press(lookupField(host), 'Escape');
  await typeAndWait(host, 'strauz');
  expect(suggestMenu()).not.toBeNull();
  await press(lookupField(host), 'Escape');
  await press(lookupField(host), 'Enter');
  await settle();
  expect(lookups(fetcher)).toEqual([{ lines: ['strauz'], background: true }]);
});

// ── 来源和凭证 ──────────────────────────────────────────────────────────────

function credential(over: Partial<CredentialRow> & { provider: string }): CredentialRow {
  return {
    provider_label: over.provider, followable: true, requirement: 'required',
    needs: ['cookie'], fields: [], missing: ['cookie'], present: false, ...over,
  } as CredentialRow;
}

const CREDENTIAL_CAST: CredentialData = {
  root: 'C:\\peach\\creds',
  providers: [
    credential({
      provider: 'fanbox', provider_label: 'Fanbox', needs: ['FANBOXSESSID', 'cf_clearance'],
      missing: ['FANBOXSESSID', 'cf_clearance'], why: '会员内容要登录后才看得到。',
      where: 'https://www.fanbox.cc/', howto: '从浏览器开发者工具里复制。', path: 'C:\\peach\\creds\\fanbox.json',
    }),
    credential({
      provider: 'patreon', provider_label: 'Patreon', requirement: 'optional', present: true,
      fields: ['cookie'], missing: [], world_readable: true,
    }),
    credential({
      provider: 'onlyfans', provider_label: 'OnlyFans', requirement: 'blocked', needs: [], missing: [],
      why: '站点要求设备指纹，接不进来。',
    }),
    credential({ provider: 'kemono', provider_label: 'Kemono', requirement: 'none', needs: [], missing: [] }),
  ],
};

/** 一个站那一行，从站名找到它自己的外框。 */
const credentialRow = (root: ParentNode, label: string) =>
  [...root.querySelectorAll('b')].find((b) => b.textContent === label)!.closest('div')!;

const chipText = (row: Element) => [...row.querySelectorAll('span')]
  .map((span) => span.textContent).filter((text) => ['需要', '已配置', '暂时无法连接', '不需要', '可选'].includes(text!));

it('每个站说清自己的处境：需要、已配置、接不进来、不需要', async () => {
  const { host } = await open({ creds: CREDENTIAL_CAST }, { tab: 'source' });
  expect(['Fanbox', 'Patreon', 'OnlyFans', 'Kemono'].map((label) => chipText(credentialRow(host, label))))
    .toEqual([['需要'], ['已配置'], ['暂时无法连接'], ['不需要']]);
  expect(host.textContent).toContain('1 个待配置');
  const groupNames = ['可配置凭据', '不需要凭据', '暂不支持'];
  expect(groupNames.map(name => [...host.querySelectorAll(`section[aria-label="${name}"] b`)]
    .map(node => node.textContent))).toEqual([['Fanbox', 'Patreon'], ['Kemono'], ['OnlyFans']]);
  expect(host.querySelector('section[aria-label="不需要凭据"] input')).toBeNull();
});

it('缺什么、为什么要、去哪儿取都写在那一行上，非配不可的一进来就展开', async () => {
  const { host } = await open({ creds: CREDENTIAL_CAST }, { tab: 'source' });
  const fanbox = credentialRow(host, 'Fanbox');
  expect(fanbox.textContent).toContain('缺 FANBOXSESSID缺 cf_clearance');
  expect(fanbox.textContent).toContain('会员内容要登录后才看得到。');
  expect(fanbox.textContent).toContain('从浏览器开发者工具里复制。');
  expect([...fanbox.querySelectorAll('a')].find((a) => a.textContent?.includes('获取凭据'))?.getAttribute('href'))
    .toBe('https://www.fanbox.cc/');
  expect(buttonNamed('填写凭据', fanbox)?.getAttribute('aria-expanded')).toBe('true');

  const patreon = credentialRow(host, 'Patreon');
  expect(buttonNamed('修改凭据', patreon)?.getAttribute('aria-expanded')).toBe('false');
  // 接不进来的站没有表单可填，只说为什么。
  const blocked = credentialRow(host, 'OnlyFans');
  expect(blocked.querySelector('button[aria-expanded], form, input')).toBeNull();
  expect(blocked.textContent).toContain('站点要求设备指纹，接不进来。');
});

it('凭据填在页面上，保存后输入框清空，空着点保存会被拦下', async () => {
  const { host, fetcher, props } = await open({ creds: CREDENTIAL_CAST }, { tab: 'source' });
  const fanbox = credentialRow(host, 'Fanbox');
  const fields = [...fanbox.querySelectorAll<HTMLInputElement>('input[type="password"]')];
  expect(fields).toHaveLength(2);

  await click(buttonNamed('保存配置', fanbox));
  expect(fanbox.textContent).toContain('没有填写内容');
  expect(sentBody(fetcher, FOLLOW_CREDENTIAL_URL)).toEqual([]);

  await type(fields[0], '  secret  ');
  await click(buttonNamed('保存配置', fanbox));
  await settle();
  expect(sentBody(fetcher, FOLLOW_CREDENTIAL_URL))
    .toEqual([{ provider: 'fanbox', values: { FANBOXSESSID: 'secret' } }]);
  expect(fields[0]!.value).toBe('');
  expect(props.toast).toHaveBeenCalledWith('已保存来源凭据');
  // 已经配好的那一行才给「清除」。
  expect(buttonNamed('清除', fanbox)).toBeNull();
  expect(buttonNamed('清除', credentialRow(host, 'Patreon'))).not.toBeNull();
  expect(actionOrder(buttonNamed('清除', credentialRow(host, 'Patreon'))!.parentElement)).toEqual(['清除', '保存配置']);
});

it('凭据文件路径可展开，权限过宽警告在凭据收起时可见', async () => {
  const { host } = await open({ creds: CREDENTIAL_CAST }, { tab: 'source' });
  const patreon = credentialRow(host, 'Patreon');
  expect(buttonNamed('修改凭据', patreon)?.getAttribute('aria-expanded')).toBe('false');
  const warning = patreon.querySelector('[role="alert"]')!;
  expect(warning.textContent).toContain('凭据文件权限过宽');
  expect(warning.closest('[hidden], [aria-hidden="true"]')).toBeNull();
  const file = buttonNamed('凭据文件', credentialRow(host, 'Fanbox'))!;
  expect(file.getAttribute('aria-expanded')).toBe('false');
  await click(file);
  expect(file.getAttribute('aria-expanded')).toBe('true');
  expect(document.getElementById(file.getAttribute('aria-controls')!)?.textContent).toContain('fanbox.json');
});

it('全部标为已看：一页待处理之外的也标完，每批不超过批量接口的 1000 条', async () => {
  // 1500 条未看，每组一条主条目；服务端一页最多给 1000 组，标过的离开 status=new。
  const unseen = new Set(Array.from({ length: 1500 }, (_, index) => index + 1));
  const batches: number[][] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const path = new URL(url, location.origin).pathname;
    if (path === FOLLOW_STATUS_URL) {
      const body = JSON.parse(String(init?.body)) as { items: number[]; to: string };
      expect(body.to).toBe('seen');
      batches.push(body.items);
      for (const id of body.items) unseen.delete(id);
      return { ok: true, status: 200, json: async () => ({ ok: true, items: body.items }) } as Response;
    }
    expect(path).toBe(FOLLOW_URL);
    const page = [...unseen].slice(0, MARK_BATCH);
    return { ok: true, status: 200, json: async () => ({
      groups: page.map((id) => ({ primary: { id, status: 'new' }, variants: [], duplicates: [] })),
      has_more: unseen.size > MARK_BATCH }) } as Response;
  }));
  const result = await markAllPending('seen');
  expect(result).toEqual({ total: 1500, failed: 0, error: undefined, marked: [...Array(1500).keys()].map((index) => index + 1) });
  expect(unseen.size).toBe(0);
  expect(batches.map((items) => items.length)).toEqual([1000, 500]);
});

it('全部标为已看：写失败的那批记进失败数，不反复重取同一批', async () => {
  const fetcher = vi.fn(async (url: string) => {
    const path = new URL(url, location.origin).pathname;
    if (path === FOLLOW_STATUS_URL) return { ok: false, status: 500, json: async () => ({ error: '数据库忙' }) } as Response;
    return { ok: true, status: 200, json: async () => ({
      groups: [{ primary: { id: 1, status: 'new' }, variants: [{ id: 2, status: 'seen' }], duplicates: [{ id: 3, status: 'new' }] }],
      has_more: true }) } as Response;
  });
  vi.stubGlobal('fetch', fetcher);
  const result = await markAllPending('ignored');
  expect([result.total, result.failed]).toEqual([2, 2]);
  expect(String((result.error as Error).message)).toContain('数据库忙');
  expect(fetcher.mock.calls.filter(([url]) => new URL(url, location.origin).pathname === FOLLOW_URL)).toHaveLength(2);
});
