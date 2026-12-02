import { act } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import { queryClient } from '../../src/react/query';
import { JavPage } from '../../src/react/jav/jav-page';
import { JavHeader, JavPageHeader } from '../../src/react/jav/jav-header';
import { catalogView, setCatalogView } from '../../src/react/catalog-grid/catalog-view';
import { discoveryKey, prefetchJav } from '../../src/react/jav/jav';
import { WANTS_KEY } from '../../src/react/wants/wants';
import { actionOrder, buttonNamed, choose, chooseFilter, click, mount, settle, type } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => queryClient.clear());

/** 发现分区的查找在筛选浮层里（`FilterSearch`）：停手 300 毫秒才交出文字。 */
async function search(host: ParentNode, text: string) {
  await type(host.querySelector('[data-filter-search] input'), text);
  await act(() => new Promise(resolve => { setTimeout(resolve, 320) }));
}

it('发现已有结果即时呈现，陈旧推荐在后台更新', async () => {
  const cached = { items: [{ id: 1, code: 'ABC-001' }], candidate_total: 1, limited: false };
  queryClient.setQueryData(discoveryKey('external'), cached, { updatedAt: Date.now() - 60_000 });
  let finish!: (response: Response) => void;
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => { finish = resolve })));
  const loaded = prefetchJav('discover', new AbortController().signal);
  const result = await Promise.race([loaded.then(() => 'ready'), new Promise(resolve => setTimeout(() => resolve('waiting'), 40))]);
  expect(result).toBe('ready');
  expect(queryClient.getQueryData(discoveryKey('external'))).toEqual(cached);
  finish({ ok: true, status: 200, json: async () => cached } as Response);
  await loaded;
});

it('发现深链按实际范围、排序和方向预取首屏', async () => {
  const address = location.href;
  history.replaceState(null, '', '/jav?tab=discover&scope=library&sort=duration&dir=asc');
  try {
    const data = { items: [], candidate_total: 0, limited: false };
    const fetcher = vi.fn(async () => ({ ok: true, status: 200, json: async () => data }));
    vi.stubGlobal('fetch', fetcher);
    await prefetchJav('discover', new AbortController().signal);
    expect(fetcher).toHaveBeenCalledWith('/api/jav/discoveries?scope=library&limit=100&sort=duration&direction=asc', expect.anything());
    expect(queryClient.getQueryData(discoveryKey('library', 'duration', 'asc'))).toEqual(data);
    expect(queryClient.getQueryData(discoveryKey('external'))).toBeUndefined();
  } finally {
    history.replaceState(null, '', address);
  }
});

it('想要已有清单立即返回，陈旧数据在后台更新', async () => {
  const cached = { items: [], counts: {}, scraping: false, searching: false };
  queryClient.setQueryData(WANTS_KEY, cached, { updatedAt: Date.now() - 60_000 });
  let finish!: (response: Response) => void;
  const request = new Promise<Response>(resolve => { finish = resolve });
  const fetcher = vi.fn(() => request);
  vi.stubGlobal('fetch', fetcher);
  await prefetchJav('wants', new AbortController().signal);
  expect(queryClient.getQueryData(WANTS_KEY)).toEqual(cached);
  expect(fetcher).toHaveBeenCalledOnce();
  finish({ ok: true, status: 200, json: async () => cached } as Response);
  await settle();
  await prefetchJav('wants', new AbortController().signal);
  expect(fetcher).toHaveBeenCalledOnce();
});

it.each(['discover', 'releases'] as const)('%s 自动读资料失败后显示原因并允许重试', async tab => {
  const before = location.pathname + location.search;
  history.replaceState(null, '', `/jav?tab=${tab}`);
  let starts = 0;
  const job = { status: 'running', job_id: 'job-1', completed: 0, total: 1 };
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const path = new URL(url, location.origin).pathname;
    if ((path === '/api/jav/discoveries/metadata' || path === '/api/jav/releases/metadata') && init?.method === 'POST') {
      if (++starts === 1) return Response.json({ detail: '资料任务入口暂不可用' }, { status: 503 });
      return Response.json({ metadata_job: job, poll_after_ms: 3000 });
    }
    if (path === '/api/jav/releases' || path === '/api/jav/discoveries') {
      return Response.json({ items: [{ id: 1, code: 'ABC-001', title: '测试作品', performers: '', metadata_state: 'pending' }],
        metadata_job: starts >= 2 ? job : null, metadata_unread: 1, page: 1, size: 24, total: 1,
        facets: { performers: [], studios: [], tags: [] }, candidate_total: 1 });
    }
    return Response.json({ metadata_job: starts >= 2 ? job : null, items: [] });
  }));
  try {
    const host = await mount(<QueryClientProvider client={queryClient}>
      <JavPage tab={tab} readOnly={false} navigate={vi.fn()} receipt={vi.fn()} />
    </QueryClientProvider>);
    await settle();
    const alert = host.querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain('资料任务入口暂不可用');
    await click(buttonNamed('立即重试', alert));
    await settle();
    expect(starts).toBe(2);
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.querySelector('[data-jav-metadata]')).not.toBeNull();
  } finally { history.replaceState(null, '', before) }
});

it('JAV 分区导航依次显示馆藏、想要、新作、发现、在线目录，馆藏使用目录搜索', async () => {
  const navigate = vi.fn(), find = vi.fn();
  const host = await mount(<JavHeader tab="library" navigate={navigate} find={find} />);
  const tabs = [...host.querySelectorAll('[role="tab"]')];
  expect(tabs.map(tab => tab.textContent?.trim())).toEqual(['馆藏', '想要', '新作', '发现', '在线目录']);
  expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
  expect(host.querySelector('input')).toBeNull();
  await click(tabs[1]);
  expect(navigate).toHaveBeenLastCalledWith('/jav?tab=wants');
  await click(tabs[2]);
  expect(navigate).toHaveBeenLastCalledWith('/jav?tab=releases');
  await click(tabs[3]);
  expect(navigate).toHaveBeenLastCalledWith('/jav?tab=discover');
  await click(buttonNamed('查找资源', host));
  expect(find).toHaveBeenCalledOnce();
});

it('从想要分区返回馆藏时打开 JAV 目录', async () => {
  const navigate = vi.fn();
  const host = await mount(<JavHeader tab="wants" navigate={navigate} find={vi.fn()} />);
  expect(host.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim()).toBe('想要');
  await click(host.querySelector('[role="tab"]'));
  expect(navigate).toHaveBeenCalledWith('/?jav=1');
});

it('发现按范围读取，清除文字和标签恢复列表，卡片打开对应详情', async () => {
  const navigate = vi.fn();
  const common = { title: '示例作品', performers: '女优', studio: '厂牌', has_cover: false,
    release_date: '2010-01-01', wanted: false, reasons: ['常看的厂牌：厂牌'] };
  const fetcher = vi.fn(async (url: string) => ({ ok: true, status: 200, json: async () => ({
    items: url.includes('scope=library') ? [{ ...common, id: 22, asset_id: 22, code: 'ABC-022', tags: ['恋足'] }]
      : [{ ...common, id: 1, code: 'ABC-001', score: 1, tags: ['恋足'], link: 'https://example.test/work' },
        { ...common, id: 2, code: 'ABC-002', score: 2, tags: ['剧情'] }],
  }) }));
  vi.stubGlobal('fetch', fetcher);
  // 查找在正文的筛选浮层里，词写进地址里的 `q`；常驻页头一起挂，地址停在发现分区。
  const before = location.pathname + location.search;
  history.replaceState(null, '', '/jav?tab=discover');
  const host = await mount(<QueryClientProvider client={queryClient}>
    <JavPageHeader navigate={navigate} receipt={vi.fn()} />
    <JavPage tab="discover" readOnly navigate={navigate} receipt={vi.fn()} />
  </QueryClientProvider>);
  await settle();
  expect(host.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim()).toBe('发现');
  expect(host.querySelectorAll('h2[data-page-title]')).toHaveLength(1);
  expect(host.querySelectorAll('[data-jav-card]')).toHaveLength(2);
  expect(actionOrder(host.querySelector('[data-jav-card] [data-jav-actions]'))).toEqual(['作品来源', '想要', '查找资源']);
  expect(host.querySelector('[data-jav-card] h3')?.textContent).toContain('ABC-001');
  await click(host.querySelector('[data-jav-card] [data-media-tag]'));
  expect(host.querySelectorAll('[data-jav-card]')).toHaveLength(1);
  await click(buttonNamed('清除筛选', host));
  expect(host.querySelectorAll('[data-jav-card]')).toHaveLength(2);
  await search(host, 'ABC-001');
  expect(host.querySelectorAll('[data-jav-card]')).toHaveLength(1);
  await search(host, '');
  expect(host.querySelectorAll('[data-jav-card]')).toHaveLength(2);
  await click(host.querySelector('[data-jav-card] h3'));
  expect(navigate).toHaveBeenLastCalledWith('/works/ABC-001');
  await click(buttonNamed('馆藏探索', host));
  await settle();
  expect(fetcher.mock.calls.some(([url]) => url.includes('scope=library'))).toBe(true);
  await click(host.querySelector('[data-jav-card] h3'));
  expect(navigate).toHaveBeenLastCalledWith('/assets/22');
  expect(buttonNamed('已入库', host)?.disabled).toBe(true);
  history.replaceState(null, '', before);
});

it('新作分区的女优、厂牌、标签只列接口给的订阅新作筛选项，点了在本分区里筛并回到第 1 页', async () => {
  const before = location.pathname + location.search;
  history.replaceState(null, '', '/jav?tab=releases&page=2');
  const facets = { performers: [{ name: '女优甲', count: 2, id: 7, has_image: false }],
    studios: [{ name: '厂牌甲', count: 1, has_logo: false }], tags: [{ name: '中出内射', count: 1 }] };
  const fetcher = vi.fn(async (url: string) => ({ ok: true, status: 200, json: async () => ({
    items: [{ id: 1, code: 'ABC-001', title: '示例作品', performers: '女优甲', studio: '厂牌甲', has_cover: false,
      release_date: '2026-11-10', wanted: false, tags: ['中出内射'] }],
    total: 30, candidate_total: 30, page: Number(new URL(url, location.origin).searchParams.get('page')), size: 24, facets }) }));
  vi.stubGlobal('fetch', fetcher);
  const navigate = vi.fn();
  const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="releases" readOnly navigate={navigate} receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  const asked = () => new URL(String(fetcher.mock.calls.at(-1)?.[0]), location.origin).searchParams;
  expect(asked().get('page')).toBe('2');
  expect([...host.querySelectorAll('[data-tier-performer]')].map(node => node.textContent)).toEqual(['女女优甲']);
  expect([...host.querySelectorAll('[data-tier-studio]')].map(node => node.textContent)).toEqual(['厂牌厂牌甲1']);
  expect([...host.querySelectorAll('[data-filter-tag]')].map(node => node.textContent)).toEqual(['中出内射1']);
  expect(host.querySelector('nav[aria-label="新作分页"] [aria-current="page"]')?.textContent).toBe('2');
  await click(host.querySelector('[data-tier-performer]'));
  await settle();
  expect(JSON.parse(asked().get('column_filters')!)).toEqual({ people: ['performer:女优甲'] });
  expect(asked().get('page')).toBe('1');
  expect(JSON.parse(new URLSearchParams(location.search).get('column_filters')!)).toEqual({ people: ['performer:女优甲'] });
  expect(host.querySelector('[data-tier-performer]')?.getAttribute('aria-pressed')).toBe('true');
  await click(host.querySelector('[data-jav-card] h3'));
  expect(navigate).toHaveBeenLastCalledWith('/works/ABC-001');
  history.replaceState(null, '', before);
});

it('新作分页按地址每页数量取数，切换数量回到首屏并保留筛选', async () => {
  const before = location.pathname + location.search;
  history.replaceState(null, '', '/jav?tab=releases&page=2&size=10&tag=剧情');
  const items = Array.from({ length: 55 }, (_, index) => ({ id: index + 1, code: `ABC-${index + 1}`,
    title: '示例作品', performers: '', studio: '', has_cover: false, release_date: '2026-11-10', wanted: false }));
  const fetcher = vi.fn(async (url: string) => {
    const params = new URL(url, location.origin).searchParams;
    const page = Number(params.get('page')), size = Number(params.get('size'));
    return { ok: true, status: 200, json: async () => ({ items: items.slice((page - 1) * size, page * size),
      total: items.length, candidate_total: items.length, page, size,
      facets: { performers: [], studios: [], tags: [] } }) };
  });
  vi.stubGlobal('fetch', fetcher);
  try {
    const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="releases" readOnly navigate={vi.fn()} receipt={vi.fn()} /></QueryClientProvider>);
    host.querySelector<HTMLElement>('section[aria-label="订阅新作"]')!.scrollIntoView = vi.fn();
    await settle();
    expect(host.querySelectorAll('[data-jav-card]')).toHaveLength(10);
    expect(host.querySelector('[data-table-pagination]')?.textContent).toContain('11–20 / 55 部作品');
    await choose(host.querySelector('button[aria-label="每页显示数量"]'), '每页 50 部');
    await settle();
    expect(host.querySelectorAll('[data-jav-card]')).toHaveLength(50);
    const asked = new URL(String(fetcher.mock.calls.at(-1)?.[0]), location.origin).searchParams;
    expect([asked.get('page'), asked.get('size'), asked.get('tag')]).toEqual(['1', '50', '剧情']);
    expect(new URLSearchParams(location.search).get('size')).toBe('50');
    expect(new URLSearchParams(location.search).has('page')).toBe(false);
  } finally { history.replaceState(null, '', before) }
});

it('空新作列表保留每页数量控件，越界页自动返回首页', async () => {
  const before = location.pathname + location.search;
  history.replaceState(null, '', '/jav?tab=releases&page=99');
  const fetcher = vi.fn(async (_url: string) => ({ ok: true, status: 200, json: async () => ({
    items: [], total: 0, candidate_total: 0, page: 1, size: 24, facets: { performers: [], studios: [], tags: [] },
  }) }));
  vi.stubGlobal('fetch', fetcher);
  try {
    const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="releases" readOnly navigate={vi.fn()} receipt={vi.fn()} /></QueryClientProvider>);
    host.querySelector<HTMLElement>('section[aria-label="订阅新作"]')!.scrollIntoView = vi.fn();
    await settle();
    expect(host.textContent).toContain('暂无未入库的新作');
    expect(host.querySelector('[data-table-pagination]')?.textContent).toContain('0–0 / 0 部作品');
    expect(new URLSearchParams(location.search).has('page')).toBe(false);
    await choose(host.querySelector('button[aria-label="每页显示数量"]'), '每页 20 部');
    await settle();
    const asked = new URL(String(fetcher.mock.calls.at(-1)?.[0]), location.origin).searchParams;
    expect([asked.get('page'), asked.get('size')]).toEqual(['1', '20']);
  } finally { history.replaceState(null, '', before) }
});

it('新作分区切到列表：作品、艺人、厂牌各占一列，表头点时长按时长排序', async () => {
  const before = location.pathname + location.search;
  history.replaceState(null, '', '/jav?tab=releases');
  const view = catalogView();
  setCatalogView('list');
  const fetcher = vi.fn(async (_url: string) => ({ ok: true, status: 200, json: async () => ({
    items: [{ id: 1, code: 'ABC-001', title: '示例作品', performers: '女优甲', studio: '厂牌甲', has_cover: false, release_date: '2026-11-10',
      wanted: false, tags: ['中出内射'], duration: 7200, source_score: 4.5, performer_refs: [{ id: 7, name: '女优甲', has_image: false }] }],
    total: 1, candidate_total: 1, page: 1, size: 24,
    facets: { performers: [], studios: [{ name: '厂牌甲', count: 1, has_logo: false }], tags: [] } }) }));
  vi.stubGlobal('fetch', fetcher);
  try {
    const navigate = vi.fn();
    const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="releases" readOnly navigate={navigate} receipt={vi.fn()} /></QueryClientProvider>);
    await settle();
    expect(host.querySelector('[data-jav-card]')).toBeNull();
    const row = host.querySelector('[data-release-row]')!;
    expect(row.querySelector('[data-list-identity] [data-media-avatar]')).toBeNull();
    expect(row.querySelector('[data-list-people] [data-media-avatar]')).not.toBeNull();
    expect(row.querySelector('[data-list-people]')?.textContent).toContain('女优甲');
    expect(row.querySelector('[data-list-library]')?.textContent).toBe('厂厂牌甲');
    await click(host.querySelector('[role="columnheader"][data-key="dur"]'));
    await settle();
    const asked = new URL(String(fetcher.mock.calls.at(-1)?.[0]), location.origin).searchParams;
    expect(asked.get('sort')).toBe('duration');
    // 排序结果回来前表体换成骨架行，回来后重新挂载，要点的是新排出来的那一行。
    await click(host.querySelector('[data-release-row] [data-list-name]'));
    expect(navigate).toHaveBeenLastCalledWith('/works/ABC-001');
  } finally {
    setCatalogView(view);
    history.replaceState(null, '', before);
    vi.unstubAllGlobals();
  }
});

it('新作分区默认按发行时间倒序，可选排序方向，换一批按新种子重排且不按下排序键', async () => {
  const before = location.pathname + location.search;
  history.replaceState(null, '', '/jav?tab=releases');
  const fetcher = vi.fn(async (_url: string) => ({ ok: true, status: 200, json: async () => ({ items: [], total: 0, candidate_total: 0, page: 1, size: 24,
    facets: { performers: [], studios: [], tags: [] } }) }));
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="releases" readOnly navigate={vi.fn()} receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  const asked = () => new URL(String(fetcher.mock.calls.at(-1)?.[0]), location.origin).searchParams;
  expect([...host.querySelectorAll('[data-entity-sort]')].map(node => node.textContent)).toEqual(['发行时间', '来源评分', '时长', '番号', '口味']);
  expect([asked().get('sort'), asked().get('direction')]).toEqual(['release_date', 'desc']);
  await chooseFilter(host.querySelector('[data-entity-sort="source_score"]'), 'desc');
  await settle();
  expect([asked().get('sort'), asked().get('direction')]).toEqual(['source_score', 'desc']);
  await chooseFilter(host.querySelector('[data-entity-sort="source_score"]'), 'asc');
  await settle();
  expect([asked().get('sort'), asked().get('direction')]).toEqual(['source_score', 'asc']);
  await click(host.querySelector('[data-entity-batch]'));
  await settle();
  expect(asked().get('sort')).toBe('random');
  expect(asked().get('seed')).toBeTruthy();
  expect(host.querySelector('[data-entity-sort][data-sort-current="true"]')).toBeNull();
  history.replaceState(null, '', before);
});

it('馆藏范围没有推荐时空态的查看口味在左，主入口在右', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ items: [] }) })));
  const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="discover" readOnly navigate={vi.fn()} receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  await click(host.querySelector('[data-catalog-view="library"]'));
  await settle();
  expect(actionOrder(host.querySelector('[data-empty-state]'))).toEqual(['查看口味', '浏览馆藏']);
  const main = [...host.querySelectorAll('[data-empty-state] a')].find((link) => link.textContent === '浏览馆藏');
  expect(main?.className).toContain('bg-button-primary');
});

it('新作列表只读：从没读过资料的由 POST 起读一次，进度单独轮询，读完才重取列表', async () => {
  const before = location.pathname + location.search;
  history.replaceState(null, '', '/jav?tab=releases&performer=女优甲');
  const job = (status: string, completed: number) => ({ metadata_job: { job_id: 'm', status, completed, total: 2,
    failed: 0, requests: 0, bytes: 0 }, poll_after_ms: 1000 });
  let polls = 0;
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    const path = new URL(url, location.origin).pathname;
    const body = path === '/api/jav/releases/metadata' ? job('running', 0)
      : path === '/api/jav/discoveries/metadata' ? (polls += 1, polls > 1 ? job('complete', 2) : job('running', 1))
        : { items: [], total: 0, candidate_total: 0, page: 1, size: 24, metadata_unread: 2,
          facets: { performers: [], studios: [], tags: [] } };
    void init;
    return { ok: true, status: 200, json: async () => body } as Response;
  });
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="releases" readOnly navigate={vi.fn()} receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  const calls = (path: string) => fetcher.mock.calls.filter(([url]) => new URL(url, location.origin).pathname === path);
  const started = calls('/api/jav/releases/metadata');
  expect(started).toHaveLength(1);
  expect(JSON.parse(String(started[0]?.[1]?.body))).toMatchObject({ action: 'start', performer: '女优甲', sort: 'release_date' });
  expect(host.querySelector('[data-jav-metadata] [role="progressbar"]')).not.toBeNull();
  await act(() => new Promise(resolve => { setTimeout(resolve, 2300) }));
  await settle();
  expect(calls('/api/jav/discoveries/metadata').length).toBeGreaterThanOrEqual(2);
  const listed = calls('/api/jav/releases');
  expect(listed).toHaveLength(2);
  expect(listed.every(([url]) => !String(url).includes('metadata_job_id'))).toBe(true);
  expect(calls('/api/jav/releases/metadata')).toHaveLength(1);
  history.replaceState(null, '', before);
}, 10_000);

it('发现页读取作品资料的进度单独成框', async () => {
  history.replaceState(null, '', '/jav?tab=discover');
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ items: [], candidate_total: 0, limited: false,
    metadata_job: { job_id: 'm', status: 'running', completed: 37, total: 100, failed: 0, requests: 0, bytes: 0 } }) })));
  const host = await mount(<QueryClientProvider client={queryClient}><JavPage tab="discover" readOnly navigate={vi.fn()} receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  const progress = host.querySelector('[data-task-progress]');
  expect(progress?.getAttribute('data-task-progress')).toBe('framed');
  expect(progress?.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('37');
});
