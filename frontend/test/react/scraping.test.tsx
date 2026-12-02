/* 来源和凭证页的行为：交什么、清什么、结果怎么说、后台那一趟跟到什么时候。
 *
 * 外观（页脚三键的主次、来源外链的 `rel`）是设计决定，由 `frontend/e2e/design-*.test.ts`
 * 读 `getComputedStyle` 断言；这里只看结构、文字与请求。 */
import './upload-fixture';
import { act } from 'react';
import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';

import { queryClient } from '../../src/react/query';
import { linkHost, networkOptions, ScrapingPage } from '../../src/react/scraping/scraping-page';
import { prefetchScraping } from '../../src/react/scraping/scraping';
import type {
  AmaneBridge, Check, CheckAllJob, CoverJob, ReportedCheck, Source,
} from '../../src/react/scraping/scraping';

import {
  buttonNamed, click, mount, mountRoot, pending, section, settle, submit, type,
} from './render';

// 客户端是模块级的单例（所有 React 根共用一个），用例之间不清就互相喂数据。
afterEach(() => queryClient.clear());

/* Query 派发更新用的是它自己抓住的那个真 `setTimeout(0)`，假时钟推不动它：推完时钟
   断言到的还是上一帧的 DOM。用例里改成当场派发。 */
notifyManager.setScheduler((notify) => notify());

const source = (overrides: Partial<Source> = {}): Source => ({
  source: 'javbus',
  label: 'JavBus',
  login: 'https://www.javbus.com/',
  accepts_cookie: true,
  network: 'peach',
  cookie_saved: false,
  browser: false,
  ...overrides,
});

interface Reply {
  ok?: boolean;
  status?: number;
  body: unknown;
}

/** 按「方法 + 路径」应答。用例没造的请求当场失败，而不是静悄悄回一个空对象。
 *  应答回一个还没兑现的 Promise，就是这一问还在路上。 */
function serve(handlers: Record<string, (body: never) => Reply | Promise<Reply>>) {
  const calls: { path: string; method: string; body: unknown }[] = [];
  const fetcher = vi.fn(async (path: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ path, method, body });
    const handler = handlers[`${method} ${path}`];
    if (!handler) throw new Error(`用例没有给 ${method} ${path} 造数据`);
    const reply = await handler(body as never);
    return { ok: reply.ok !== false, status: reply.status ?? 200, json: async () => reply.body };
  });
  vi.stubGlobal('fetch', fetcher);
  return { calls, fetcher };
}

/** 依次回这几份任务快照，最后一份之后一直回它。抓封面与全部检查两种任务共用。 */
function coverStates<T extends CoverJob | CheckAllJob>(...states: T[]) {
  let at = 0;
  return () => {
    const state = states[Math.min(at, states.length - 1)]!;
    at += 1;
    return { body: state };
  };
}

const page = (toast: (message: string) => void) => (
  <QueryClientProvider client={queryClient}><ScrapingPage toast={toast} /></QueryClientProvider>
);

/** 走完真实的首屏路径：先 prefetch 落进缓存，再挂载。 */
async function open(handlers: Record<string, (body: never) => Reply | Promise<Reply>>) {
  const toast = vi.fn();
  const served = serve(handlers);
  await prefetchScraping(new AbortController().signal).catch(() => {});
  return { ...served, toast, host: await mount(page(toast)) };
}

/** amane 桥那张卡的事实：已装好、没有在跑的重建。 */
const BRIDGE: AmaneBridge = {
  repository: 'https://github.com/sqzw-x/amane', license: 'GPL-3.0', bundled: true, problem: '',
  revision: '79ecfa763cc786318e1964a3d7f4e244a7d5c96d', version: '0.16.1', installed: true,
  installed_version: '0.16.1',
  python: 'T:/tools/amane-bridge/.venv/Scripts/python.exe',
  sites: [{ source: 'fc2ppvdb', label: 'FC2PPVDB' }, { source: 'avsox', label: 'AVSOX' }],
  job: { status: 'idle' },
};

/** 一份只有一个来源、后台没有任务、amane 桥已装好的首屏。 */
const quiet = (overrides: Partial<Source> = {}) => ({
  'GET /api/scraping': () => ({ body: { sources: [source(overrides)] } }),
  'GET /api/scraping/cover': () => ({ body: { status: 'idle' } }),
  'GET /api/scraping/check-all': () => ({ body: { status: 'idle' } }),
  'GET /api/scraping/amane-bridge': () => ({ body: BRIDGE }),
  'GET /api/custom-metadata': () => ({ body: { items: [] } }),
});
/** 首屏独立读取的来源与任务数据；各读取仅发一次。 */
const FIRST_SCREEN = ['/api/scraping', '/api/scraping/cover', '/api/scraping/check-all',
  '/api/scraping/amane-bridge', '/api/custom-metadata'];

/** 全部检查里的一项结果：口径与中文名同 `source_preflight.OUTCOMES`。 */
const reported = (outcome: ReportedCheck['outcome'], outcome_label: string, message = ''): ReportedCheck => ({
  label: '来源页面', ok: outcome === 'ok', outcome, outcome_label, ...(message ? { message } : {}),
});

const password = (root: ParentNode) => root.querySelector<HTMLInputElement>('input[type=password]');
const radio = (value: string) => document.querySelector<HTMLInputElement>(`input[type=radio][value="${value}"]`);
/** 轮询是组件里的定时器，推进时钟会引起重画，得在 act 里推。 */
const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) });

it('首屏用 prefetch 缓存画出来源与任务，挂载时不重复请求', async () => {
  const { calls, host } = await open(quiet());
  expect(calls.map((call) => call.path).sort()).toEqual([...FIRST_SCREEN].sort());
  expect(section(host, 'JavBus')).not.toBeNull();
  expect(section(host, '高清封面')).not.toBeNull();
  const bridge = section(host, 'amane');
  expect(bridge).not.toBeNull();
  expect(bridge?.textContent).toContain('已安装版本0.16.1');
  expect(bridge?.textContent).toContain('FC2PPVDB、AVSOX');
  expect(bridge?.textContent).toContain('首次需要时，Peach 会自动准备锁定的 0.16.1 版本');
  expect(bridge?.textContent).toContain('安装包内已有可用环境时直接使用');
  expect(buttonNamed('重新安装', bridge!)).not.toBeNull();
  // 连接方式是 BoardUI 的 Select，画出来的是按钮；原生 select 是 React Aria 藏在后面
  // 供表单取值的那一个，不是这一行的长相。
  expect(host.querySelector('[aria-haspopup=listbox]')?.textContent?.trim()).toBe('Peach 代理');
  expect(host.querySelector<HTMLAnchorElement>('a[href="/settings/network#peachProxy"]')?.textContent)
    .toContain('配置 Peach 代理');
  expect(host.querySelector<HTMLAnchorElement>('a[href="https://www.javbus.com/"]')?.target).toBe('_blank');
});

it('JavDB 的网站外链和浏览器连接并排保留', async () => {
  const { host, calls } = await open({
    ...quiet({ source: 'javdb', label: 'JavDB', login: 'https://javdb.com/' }),
    'GET /api/scraping': () => ({ body: { sources: [source({ source: 'javdb', label: 'JavDB', login: 'https://javdb.com/' })], browser_available: true } }),
    'GET /api/scraping/javdb-browser-login': () => ({ body: { available: true, state: 'idle' } }),
  });
  expect(calls.some(call => call.path === '/api/scraping/javdb-browser-login')).toBe(false);
  await click(host.querySelector('#source-javdb summary'));
  await settle();
  const link = host.querySelector<HTMLAnchorElement>('a[href="https://javdb.com/login"]');
  expect(link?.textContent?.trim()).toBe('在 JavDB 登录');
  expect(link?.target).toBe('_blank');
  expect(buttonNamed('在浏览器登录并连接', host)).not.toBeNull();
});

it('走本机浏览器的来源只说明验证怎么过，不画 Cookie 输入', async () => {
  const { host } = await open(quiet({ source: 'fc2ppvdb', label: 'FC2PPV-DB', browser: true }));
  const card = section(host, 'FC2PPV-DB');
  expect(card?.textContent).toContain('运行 Peach 的电脑上的浏览器会自动完成人机验证');
  expect(card?.textContent).toContain('不需要 Cookie');
  expect(password(host), '浏览器自己带 Cookie，这一格不该出现').toBeNull();
  expect(card?.textContent).not.toContain('任选一种方式提供 Cookie');
  expect(host.querySelector('[aria-haspopup=listbox]'), '连接方式仍由用户选，浏览器按它换出口').not.toBeNull();
});

it('保存后清空秘密输入，列表就地换成服务端回的那一条，撤销随之可操作', async () => {
  const { calls, host, toast } = await open({
    ...quiet(),
    'POST /api/scraping/settings': () => ({ body: { saved: source({ cookie_saved: true }) } }),
  });
  await type(password(host), 'session=fixture');
  await submit(section(host, 'JavBus'));
  await settle();

  expect(calls[FIRST_SCREEN.length]).toEqual({
    path: '/api/scraping/settings',
    method: 'POST',
    body: {
      source: 'javbus', network: 'peach', cookie: 'session=fixture', cookies_text: '', revoke: false,
    },
  });
  expect(password(host)?.value, '保存回来之后页面上不再留着刚交上去的那一份').toBe('');
  expect(host.textContent).toContain('登录有效性待验证');
  expect(buttonNamed('撤销 Cookie', host)).not.toBeNull();
  expect(toast).toHaveBeenCalledWith('来源设置已保存');
  expect(calls.filter((call) => call.path === '/api/scraping' && call.method === 'GET'),
    '保存换的是列表里的一条，不为它把整页重取一遍').toHaveLength(1);
});

it('撤销走同一条写入，回执说的是撤销', async () => {
  const { calls, host, toast } = await open({
    ...quiet({ cookie_saved: true }),
    'POST /api/scraping/settings': () => ({ body: { saved: source({ cookie_saved: false }) } }),
  });
  await click(buttonNamed('撤销 Cookie', host));
  await settle();
  expect(calls[FIRST_SCREEN.length]?.body).toMatchObject({ source: 'javbus', revoke: true });
  expect(toast).toHaveBeenCalledWith('Cookie 已撤销');
  expect(buttonNamed('撤销 Cookie', host), '撤销之后这颗键没有对象可撤了').toBeNull();
});

it('保存失败时原因留在卡内，列表和刚填的内容都不动', async () => {
  const { host, toast } = await open({
    ...quiet(),
    'POST /api/scraping/settings': () => ({ ok: false, status: 400, body: { message: 'Cookie 不是 Netscape 格式' } }),
  });
  await type(password(host), 'session=fixture');
  await submit(section(host, 'JavBus'));
  await settle();

  expect(host.querySelector('[role=alert]')?.textContent).toContain('Cookie 不是 Netscape 格式');
  expect(password(host)?.value, '失败了还清空输入，等于让人重打一遍').toBe('session=fixture');
  expect(buttonNamed('撤销 Cookie', host)).toBeNull();
  expect(toast).not.toHaveBeenCalled();
});

it('连接结果按来源名称与这一跳查的是什么说成一句话', async () => {
  const results: Check[] = [
    { target: 'page', label: '来源页面', ok: true, width: 800, height: 538 },
    { target: 'cdn', label: '图片 CDN', ok: false, status: 403, message: '需要登录' },
  ];
  const { host } = await open({
    ...quiet(),
    'POST /api/scraping/check': () => ({ body: { results } }),
  });
  await click(buttonNamed('检查连接', host));
  await settle();

  expect(host.querySelector('[role=status] [data-connection-tone="success"]')?.textContent).toBe('可访问');
  expect(host.querySelector('[role=status]')?.textContent).toContain('JavBus：可连接 · 800 × 538');
  expect(host.querySelector('[role=alert] [data-connection-tone="error"]')?.textContent).toBe('连接失败');
  expect(host.querySelector('[role=alert]')?.textContent).toContain('JavBus 图片：不能连接。需要登录');
});

it('没有固定图片主机的来源，图片那一跳标未检查，不显示成连接失败', async () => {
  const results: Check[] = [
    { target: 'page', label: '来源页面', ok: true },
    { target: 'cdn', label: '图片 CDN', ok: false, kind: 'unchecked', message: '这个来源没有固定的图片主机，图片这一跳未检查。' },
  ];
  const { host } = await open({
    ...quiet(),
    'POST /api/scraping/check': () => ({ body: { results } }),
  });
  await click(buttonNamed('检查连接', host));
  await settle();

  const unchecked = host.querySelector('[data-connection-tone="neutral"]');
  expect(unchecked?.textContent).toBe('未检查');
  expect(host.querySelector('[data-connection-tone="error"]')).toBeNull();
  expect(host.textContent).toContain('JavBus 图片：未检查');
});

it('Cookie 二选一：切过去的那一种才交，另一种连输入都不留', async () => {
  const { calls, host } = await open({
    ...quiet(),
    'POST /api/scraping/settings': () => ({ body: { saved: source() } }),
  });
  expect(host.querySelector('input[type=file]')).toBeNull();
  await type(password(host), 'private');
  await click(radio('file'));
  expect(password(host), '粘贴框还在页面上就会跟着提交').toBeNull();
  expect(host.querySelector('input[type=file]')).not.toBeNull();
  expect(host.textContent).toContain('将 .txt 文件拖到这里');

  await submit(section(host, 'JavBus'));
  await settle();
  expect(calls[FIRST_SCREEN.length]?.body).toMatchObject({ cookie: '', cookies_text: '' });

  await click(radio('paste'));
  expect(password(host)?.value).toBe('');
});

it('Cookie 文件超过上限时当场拦住，不拿它去占一次请求', async () => {
  const { calls, host } = await open(quiet());
  await click(radio('file'));
  const input = host.querySelector<HTMLInputElement>('input[type=file]')!;
  const oversized = new File(['x'.repeat(256 * 1024 + 1)], 'cookies.txt', { type: 'text/plain' });
  Object.defineProperty(input, 'files', { configurable: true, value: [oversized] });
  await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })) });
  await settle();

  expect(host.querySelector('[role=alert]')?.textContent).toBe('Cookie 文本超过 256 KiB');
  expect(host.textContent).toContain('将 .txt 文件拖到这里');
  expect(calls).toHaveLength(FIRST_SCREEN.length);
});

it('首屏读到的旧结果不冒充新结果：不画、也不发回执', async () => {
  const { host, toast } = await open({
    ...quiet(),
    'GET /api/scraping/cover': () => ({ body: { status: 'complete', result: '上一趟的封面' } }),
  });
  expect(toast).not.toHaveBeenCalled();
  expect(host.textContent).not.toContain('上一趟的封面');
  expect(host.textContent).not.toContain('正在抓取封面');
});

it('抓封面跟到终态：跑的时候两秒一次，跑完发一次回执就不再问', async () => {
  vi.useFakeTimers();
  const toast = vi.fn();
  const restart = pending<Reply>();
  let startingAgain = false;
  const { calls } = serve({
    ...quiet(),
    'GET /api/scraping/cover': coverStates(
      { status: 'idle' }, { status: 'running' }, { status: 'complete', result: '已取得 1600 × 1077 封面' }),
    'POST /api/scraping/cover': () => startingAgain ? restart.answer : { body: { status: 'running' } },
  });
  await prefetchScraping(new AbortController().signal);
  const host = await mount(page(toast));

  await type(host.querySelector<HTMLInputElement>('input[aria-label=馆藏番号]'), 'ABW-232');
  await click(buttonNamed('抓取封面', host));
  await settle();
  expect(calls[FIRST_SCREEN.length]).toMatchObject({ path: '/api/scraping/cover', method: 'POST', body: { code: 'ABW-232' } });
  expect(host.textContent).toContain('正在抓取封面');

  await tick(2000);
  expect(host.textContent).toContain('已取得 1600 × 1077 封面');
  expect(host.textContent).not.toContain('正在抓取封面');
  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith('已取得 1600 × 1077 封面');

  const asked = calls.length;
  await tick(60_000);
  expect(calls.length, '任务已经结束，不必接着敲后台').toBe(asked);
  expect(toast).toHaveBeenCalledTimes(1);

  startingAgain = true;
  await click(buttonNamed('抓取封面', host));
  expect(buttonNamed('抓取封面', host)?.querySelector('[data-action-spinner]')).not.toBeNull();
  expect(host.textContent).not.toContain('已取得 1600 × 1077 封面');
  await restart.release({ ok: false, status: 400, body: { detail: '本次抓取未能启动' } });
  expect(host.textContent).toContain('本次抓取未能启动');
  expect(host.textContent).not.toContain('已取得 1600 × 1077 封面');
});

it('卸载之后不再敲后台：轮询跟着这棵根一起走', async () => {
  vi.useFakeTimers();
  const { calls } = serve({
    ...quiet(),
    'GET /api/scraping/cover': () => ({ body: { status: 'running' } }),
  });
  await prefetchScraping(new AbortController().signal);
  const mounted = await mountRoot(page(vi.fn()));

  await tick(2000);
  const asked = calls.length;
  expect(asked).toBeGreaterThan(FIRST_SCREEN.length);
  await mounted.unmount();
  await tick(60_000);
  expect(calls.length, '卸载之后还在轮询').toBe(asked);
});

it('全部检查按已检查来源数推进，跑完按口径成组列出问题、回执一次并重读来源', async () => {
  vi.useFakeTimers();
  const toast = vi.fn();
  const done: CheckAllJob = {
    status: 'complete', checked: 3, total: 3, failed: 1, elapsed_s: 4.2, completed_at: 1_793_790_000,
    results: [
      { source: 'javbus', label: 'JavBus', results: [reported('ok', '可连接')] },
      { source: 'makers', label: '片商官网', results: [reported('skipped', '未检查', '片商官网按番号选择')] },
      { source: 'javdb', label: 'JavDB', results: [reported('auth', '登录或人机验证', '来源返回人机验证页')] },
    ],
  };
  const { calls } = serve({
    ...quiet(),
    'GET /api/scraping/check-all': coverStates(
      { status: 'idle' },
      { status: 'running', checked: 1, total: 3,
        results: [{ source: 'javbus', label: 'JavBus', results: [reported('ok', '可连接')] }] },
      done),
    'POST /api/scraping/check-all': () => ({ body: { status: 'running', checked: 0, total: 3, results: [] } }),
  });
  await prefetchScraping(new AbortController().signal);
  const host = await mount(page(toast));
  const card = () => section(host, '连接检查')!;

  await click(buttonNamed('全部检查', card()));
  await settle();
  expect(calls[FIRST_SCREEN.length]).toMatchObject({ path: '/api/scraping/check-all', method: 'POST' });
  expect(card().textContent).toContain('已检查 1 / 3 个来源');
  expect(card().querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')).toBe('1');

  await tick(2000);
  expect(card().querySelector('[role=progressbar]')).toBeNull();
  const problems = [...card().querySelectorAll('li')].map((row) => row.textContent);
  expect(problems, '要人去登录的排在不在这里查的片商官网前面').toEqual([
    expect.stringContaining('JavDB'), expect.stringContaining('片商官网'),
  ]);
  expect(problems[0]).toContain('来源返回人机验证页');
  expect(card().textContent).toContain('可连接的 1 项');
  expect(card().textContent).toContain('用时 4.2 秒');
  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith('检查完成，1 项未通过');
  expect(calls.filter((call) => call.path === '/api/scraping' && call.method === 'GET'),
    '冷却会变，跑完重读来源列表').toHaveLength(2);
});

it('离开页面再回来，全部检查的上一次结果仍在，但不发回执', async () => {
  const { host, toast } = await open({
    ...quiet(),
    'GET /api/scraping/check-all': () => ({ body: {
      status: 'complete', checked: 1, total: 1, failed: 1, completed_at: 1_793_790_000,
      results: [{ source: 'javdb', label: 'JavDB', results: [reported('cooldown', '冷却', '来源正在冷却')] }],
    } }),
  });
  const card = section(host, '连接检查')!;
  expect(card.textContent).toContain('冷却');
  expect(card.textContent).toContain('来源正在冷却');
  expect(card.textContent).toContain('上次检查');
  expect(toast).not.toHaveBeenCalled();
});

it('amane 桥：检查上游只填「上游最新版本」那一行，重建跟到终态并发一次回执', async () => {
  vi.useFakeTimers();
  const toast = vi.fn();
  const restart = pending<Reply>();
  let startingAgain = false;
  const bridgeStates = coverStates({ status: 'idle' }, { status: 'running' },
    { status: 'complete', result: 'amane 桥已按 79ecfa763cc7 重建' });
  const { calls } = serve({
    ...quiet(),
    'GET /api/scraping/amane-bridge': () => ({ body: { ...BRIDGE, job: bridgeStates().body } }),
    'POST /api/scraping/amane-bridge/check': () => ({ body: { ok: true, latest: 'v0.17.0' } }),
    'POST /api/scraping/amane-bridge/rebuild': () => startingAgain ? restart.answer : { body: { status: 'running' } },
  });
  await prefetchScraping(new AbortController().signal);
  const host = await mount(page(toast));
  const bridge = section(host, 'amane')!;
  expect(bridge.textContent).toContain('尚未检查');

  await click(buttonNamed('检查上游版本', bridge));
  await settle();
  expect(calls[FIRST_SCREEN.length]).toMatchObject({ path: '/api/scraping/amane-bridge/check', method: 'POST' });
  expect(bridge.textContent).toContain('v0.17.0');
  expect(bridge.textContent, '检查上游不改变已安装版本').toContain('已安装版本0.16.1');

  await click(buttonNamed('重新安装', bridge));
  await settle();
  expect(calls[FIRST_SCREEN.length + 1]).toMatchObject({ path: '/api/scraping/amane-bridge/rebuild', method: 'POST' });
  expect(bridge.textContent).toContain('正在重建运行环境');
  await tick(2000);
  expect(bridge.textContent).toContain('amane 桥已按 79ecfa763cc7 重建');
  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith('amane 桥已按 79ecfa763cc7 重建');

  startingAgain = true;
  await click(buttonNamed('重新安装', bridge));
  expect(buttonNamed('重新安装', bridge)?.querySelector('[data-action-spinner]')).not.toBeNull();
  expect(bridge.textContent).not.toContain('amane 桥已按 79ecfa763cc7 重建');
  await restart.release({ ok: false, status: 400, body: { detail: '本次重建未能启动' } });
  expect(bridge.textContent).toContain('本次重建未能启动');
  expect(bridge.textContent).not.toContain('amane 桥已按 79ecfa763cc7 重建');
});

it('amane 桥：安装包缺桥文件时卡片写出原因，安装键停用', async () => {
  const problem = '安装包里缺少 amane 桥的文件：C:/Peach/_internal/tools/amane-bridge/pyproject.toml；重新安装 Peach 后可用';
  const { host } = await open({
    ...quiet(),
    'GET /api/scraping/amane-bridge': () => ({ body: {
      ...BRIDGE, bundled: false, problem, revision: '', version: '', installed: false, installed_version: '',
    } }),
  });
  const bridge = section(host, 'amane')!;
  expect(bridge.textContent).toContain(problem);
  expect(bridge.textContent).not.toContain('Peach 内置的');
  expect(buttonNamed('安装', bridge)?.disabled).toBe(true);
});

it('登录外链只写主机名；数据库里认不出的连接方式原样列成一项，下拉框不落到空占位', () => {
  expect(linkHost('https://www.javbus.com/login?next=%2F')).toBe('www.javbus.com');
  expect(linkHost('不是地址')).toBe('不是地址');
  expect(networkOptions('peach').map(([key]) => key)).toEqual(['peach', 'direct']);
  expect(networkOptions('socks-legacy')).toEqual([['peach', 'Peach 代理'], ['direct', '直接连接'], ['socks-legacy', 'socks-legacy']]);
});
