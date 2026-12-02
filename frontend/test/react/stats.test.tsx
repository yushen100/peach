/* 统计页的行为：一屏读的是不是同一份数、四张卡当页签切到哪一层、几个空态去哪、
 * 点内容标签交回给壳的是哪个键、图表的分档怎么折算。
 *
 * 外观（卡片间距、阴影）是设计决定，由 `frontend/e2e/design-*.test.ts` 读
 * `getComputedStyle` 断言；这里只看结构、文字与请求。Recharts 在这里量不到容器尺寸，
 * 画不出图形本身，图的读数从图例、页头与纯函数上验。 */
import { act } from 'react';
import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { MEDIA_SOURCE_ICONS } from '@peach/legacy/ui';

import { queryClient } from '../../src/react/query';
import { shortCount } from '../../src/react/charts/bar-card';
import { categoryAxisWidth, fitLabel, labelWidth } from '../../src/react/charts/chart-card';
import {
  fmtCount, lengthRows, mediumRows, percentOf, percentText, playedFor, prefetchStats, radialArc,
  radialBarSize, radialCeiling, radialSlices, replayRows, STATS_URL, watchNote, type StatsData,
} from '../../src/react/stats/stats';
import { RadialCard } from '../../src/react/stats/radial-card';
import { StatsPage } from '../../src/react/stats/stats-page';

import { actionOrder, buttonNamed, click, mount, mountRoot } from './render';

// 客户端是模块级的单例（所有 React 根共用一个），用例之间不清就互相喂数据。
afterEach(() => queryClient.clear());

/* Query 派发更新用的是它自己抓住的那个真 `setTimeout(0)`，假时钟推不动它：推完时钟
   断言到的还是上一帧的 DOM。用例里改成当场派发。 */
notifyManager.setScheduler((notify) => notify());

const payload = (overrides: Partial<StatsData> = {}): StatsData => ({
  by_loc: [{ k: 'local', n: 3, bytes: 3221225472, videos: 3 },
    { k: '115', n: 1, bytes: 1073741824, videos: 1 }],
  by_medium: [{ k: 'video', n: 4, bytes: 4294967296 }, { k: 'image', n: 6, bytes: 1048576 }],
  by_library: [{ k: 'main', name: '主库', icon: 'film', videos: 4, bytes: 4294967296 }],
  by_length: [{ k: 'quick', n: 1 }, { k: 'short', n: 3 }, { k: 'medium', n: 0 }, { k: 'long', n: 0 }],
  by_quality: [{ k: '4K', n: 0 }, { k: '2K', n: 0 }, { k: '1080P', n: 4 }, { k: '720P', n: 0 }, { k: 'low', n: 0, label_code: 'taste.qualityBand.low' }],
  play_activity: {
    timezone: 'UTC+08:00',
    days: [{ date: '2026-09-20', count: 1 }, { date: '2026-09-22', count: 1 }],
    hours: [{ weekday: 0, hour: 23, count: 1 }, { weekday: 6, hour: 8, count: 1 }],
  },
  replays: [{ k: 1, n: 1 }, { k: 3, n: 1 }],
  attribution: { videos: 4, creator: 3, code: 2, studio: 1, thumb: 4, duration: 4 },
  tag_source: [{ k: 'javdb', n: 12, assets: 3 }],
  tag_cov: 2,
  top_tags: [{ k: 'tag:a', n: 9, cat: 'genre' }, { k: 'tag:b', n: 4, cat: 'genre' }],
  consumption: {
    played: 2, library_played: 1, online_played: 1, play_seconds: 7200,
    o_total: 5, liked: 1, dislike: 1, seen: 2, trash: 0, skimmed: 1,
  },
  recent: [{
    id: 42, name: 'one.mp4', creator: '甲', play_seconds: 600,
    duration: 1200, max_reached: 0.9, o_count: 0, kind: 'library',
  }],
  storage_volumes: [{
    kind: 'media', label: 'R:', root: 'R:\\media', online: true,
    free: 1073741824, used: 3221225472, total: 4294967296,
  }],
  storage_summary: { volumes: 1, online: 1, measured: 1, free: 1073741824, used: 3221225472, total: 4294967296 },
  ...overrides,
});

/** 遗留层交出来的那几个助手，换成可辨认的最小实现。 */
const legacyProps = () => ({
  tagLabel: (key: string) => `标签 ${key}`,
  onTag: vi.fn<(key: string) => void>(),
});

/** 依次回这几份数据，最后一份之后一直回它。`null` 那一份回 500。 */
function serve(...responses: (StatsData | null)[]) {
  let at = 0;
  const fetcher = vi.fn(async (_input: string, _init?: RequestInit) => {
    const body = responses[Math.min(at, responses.length - 1)] ?? null;
    at += 1;
    return body
      ? { ok: true, status: 200, json: async () => body }
      : { ok: false, status: 500, json: async () => ({ message: '数据库当前只能浏览' }) };
  });
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}

/** 走完真实的首屏路径：先 prefetch 落进缓存，再挂载。 */
async function open(data: StatsData | null = payload(), props = legacyProps()) {
  const fetcher = serve(data);
  await prefetchStats(new AbortController().signal).catch(() => {});
  const mounted = await mountRoot(
    <QueryClientProvider client={queryClient}><StatsPage {...props} /></QueryClientProvider>);
  return { fetcher, props, ...mounted };
}

const tabNamed = (root: ParentNode, name: string) =>
  [...root.querySelectorAll<HTMLElement>('[role=tab]')].find((tab) => tab.textContent?.includes(name)) ?? null;

it('整页一个请求：四张卡和下面三个面板读的是同一份快照', async () => {
  const { fetcher, host } = await open();
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls[0]?.[0]).toBe(STATS_URL);
  expect(host.querySelectorAll('[role=tablist]')).toHaveLength(2);
  expect([...host.querySelectorAll('[role=tablist]')[0]!.querySelectorAll('[role=tab]')]
    .map((tab) => tab.querySelector('b')?.textContent))
    .toEqual(['4', '2', '50%', '1 个卷']);
});

it('四张卡就是页签：点「看过」换到看过那一层，其余的收起来', async () => {
  const { host } = await open();
  await click(tabNamed(host, '看过'));
  expect(tabNamed(host, '看过')?.getAttribute('aria-selected')).toBe('true');
  expect(tabNamed(host, '馆藏视频')?.getAttribute('aria-selected')).toBe('false');
  const panel = host.querySelector('[role=tabpanel]')!;
  expect(panel.textContent).toContain('个作品有播放记录');
  expect(panel.textContent).toContain('高潮计数');
  expect(panel.textContent).not.toContain('已抽帧');
});

/** 库存那一层的两张径向图：图形那一块以图的标题为名。 */
const radialCharts = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>('[role=tabpanel] div[role=img]')];

it('库存那一层每个来源一圈，图例用来源的界面名称', async () => {
  const { host } = await open();
  const charts = radialCharts(host);
  expect(charts.map((chart) => chart.getAttribute('aria-label'))).toEqual(['网盘与本地', '媒体库']);
  const tiles = [...charts[0]!.closest('section')!.querySelectorAll('button')];
  expect(tiles.map((tile) => tile.querySelector('span')?.textContent)).toEqual(['本地', '115']);
  expect(tiles.map((tile) => tile.querySelector('b')?.textContent)).toEqual(['3', '1']);
  expect(tiles[1]!.querySelector('svg use')?.getAttribute('href')).toBe(`#i-${MEDIA_SOURCE_ICONS['115']}`);
  expect(charts[1]!.closest('section')!.querySelector('button svg use')?.getAttribute('href')).toBe('#i-film');
});

it('满圈是最长那段的 1.1 倍，圈数越多每圈越细', () => {
  expect(radialCeiling([10, 5])).toBeCloseTo(11);
  expect(radialCeiling([])).toBeCloseTo(1.1);
  expect([2, 12, 40].map(radialBarSize)).toEqual([14, 8, 4]);
});

it('指到垫到最小弧长的那一段，浮层读原始数，不读画图用的弧长', async () => {
  // 拿掉 `ResizeObserver` 让 Recharts 按初始尺寸画；声明减少动态效果，圈直接是终态。
  vi.stubGlobal('ResizeObserver', undefined);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {},
  }));
  // 满圈 3023 × 1.1，最小弧长是它的 2%：66.506，比欧美剧情的 36 大，那一段画的是垫高的弧。
  const rows = [
    { name: '单人剧情', value: 3023 }, { name: '共演剧情', value: 128 },
    { name: '欧美剧情', value: 36 }, { name: '写真', value: 198 },
  ];
  const host = await mount(<RadialCard title="媒体库" rows={rows} empty="" />);
  // 每圈的底色扇区：路径头一段是 `M cx,cy-外径`，第二段弧是内径，取中间那条半径指上去。
  const rings = [...host.querySelectorAll('path.recharts-radial-bar-background-sector')].map((path) => {
    const [outer, inner] = [...(path.getAttribute('d') ?? '').matchAll(/A ([\d.]+),/g)].map(([, r]) => Number(r));
    return { cx: Number(path.getAttribute('cx')), cy: Number(path.getAttribute('cy')), r: (outer! + inner!) / 2 };
  });
  expect(rings).toHaveLength(rows.length);
  const tipFor = async (index: number) => {
    const { cx, cy, r } = rings[index]!;
    await act(async () => {
      host.querySelector('.recharts-wrapper')!.dispatchEvent(new MouseEvent('mousemove',
        { bubbles: true, clientX: cx, clientY: cy - r }));
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    const tip = host.querySelector('.recharts-tooltip-wrapper')!;
    return [...tip.querySelectorAll('span')].map((span) => span.textContent);
  };
  expect(await tipFor(2)).toEqual(['欧美剧情', '36']);
  expect(await tipFor(0)).toEqual(['单人剧情', '3,023']);
});

it('点图例把那一段钉住，读数跟着换；再点一次放开', async () => {
  const { host } = await open();
  const card = radialCharts(host)[0]!.closest('section')!;
  const tile = [...card.querySelectorAll('button')].find((button) => button.textContent?.startsWith('115'))!;
  await click(tile);
  expect(tile.getAttribute('aria-pressed')).toBe('true');
  expect(card.querySelector('h3')?.textContent).toBe('115');
  expect(card.querySelector('h3 svg use')?.getAttribute('href')).toBe(`#i-${MEDIA_SOURCE_ICONS['115']}`);
  expect(card.querySelector('header b')?.textContent).toBe('1');
  await click(tile);
  expect(tile.getAttribute('aria-pressed')).toBe('false');
  expect(card.querySelector('h3')?.textContent).toBe('网盘与本地');
});

it('库存那一层按时长、画质、文件类型各出一张分布图，页头读合计', async () => {
  const { host } = await open();
  const panel = host.querySelector('[role=tabpanel]')!;
  const bars = [...panel.querySelectorAll('section[aria-label]')];
  expect(bars.map((bar) => [bar.getAttribute('aria-label'), bar.querySelector('header b')?.textContent]))
    .toEqual([['时长', '4'], ['画质', '4'], ['文件类型', '10']]);
});

it('分布图的分档：时长换成分钟区间，文件类型多的在前，播放次数长尾并档', () => {
  expect(lengthRows([{ k: 'quick', n: 1 }, { k: 'long', n: 2 }, { k: 'extra', n: 3 }]))
    .toEqual([{ name: '<5 分钟', value: 1 }, { name: '>40 分钟', value: 2 }, { name: 'extra', value: 3 }]);
  expect(mediumRows([{ k: 'video', n: 4, bytes: 0 }, { k: 'account', n: 9, bytes: 0 }, { k: 'x', n: 1, bytes: 0 }]))
    .toEqual([{ name: '账号', value: 9 }, { name: '视频', value: 4 }, { name: 'x', value: 1 }]);
  expect(replayRows([{ k: 1, n: 52 }, { k: 2, n: 13 }, { k: 4, n: 6 }, { k: 7, n: 1 }, { k: 9, n: 1 }, { k: 12, n: 2 }]))
    .toEqual([
      { name: '1', value: 52 }, { name: '2', value: 13 }, { name: '3', value: 0 },
      { name: '4', value: 6 }, { name: '5', value: 0 }, { name: '6–9', value: 2 },
      { name: '≥10', value: 2 },
    ]);
});

it('看过那一层有播放时间的两张热力图，指到一格读数换成那一格', async () => {
  const { host } = await open();
  await click(tabNamed(host, '看过'));
  const panel = host.querySelector('[role=tabpanel]')!;
  const heats = [...panel.querySelectorAll('svg[role=img]')];
  expect(heats.map((heat) => heat.getAttribute('aria-label'))).toEqual(['播放时间', '每日播放']);
  const card = heats[0]!.closest('section')!;
  expect(card.querySelector('header b')?.textContent).toBe('2');
  expect(card.querySelector('footer')?.textContent).toContain('UTC+08:00');
  const cell = card.querySelector<SVGRectElement>('rect[aria-label="周一 23:00，1 个作品"]')!;
  await act(async () => { cell.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); });
  expect(card.querySelector('header small')?.textContent).toBe('周一 23:00');
  expect(card.querySelector('header b')?.textContent).toBe('1');
  await act(async () => { cell.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); });
  expect(card.querySelector('header b')?.textContent).toBe('2');
  expect(panel.querySelector('section[aria-label="播放次数"] header b')?.textContent).toBe('2');
  const liked = [...panel.querySelectorAll('span')].find((term) => term.textContent === '喜欢');
  expect(liked?.nextElementSibling?.textContent).toBe('1');
});

it('一张热力图只占一个 Tab 停靠点，方向键在格子之间挪', async () => {
  const { host } = await open();
  await click(tabNamed(host, '看过'));
  const card = host.querySelector('[role=tabpanel] svg[role=img]')!.closest('section')!;
  const stops = () => [...card.querySelectorAll<SVGRectElement>('rect[tabindex="0"]')];
  expect(card.querySelectorAll('rect').length).toBe(168);
  expect(stops().map((cell) => cell.dataset.cell)).toEqual(['0']);
  const first = stops()[0]!;
  await act(async () => { first.focus(); });
  await act(async () => {
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  });
  expect(document.activeElement?.getAttribute('data-cell')).toBe('24');
  expect(stops().map((cell) => cell.dataset.cell)).toEqual(['24']);
  expect(card.querySelector('header small')?.textContent).toBe(
    document.activeElement?.getAttribute('aria-label')?.split('，')[0]);
  await act(async () => {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  });
  expect(document.activeElement?.getAttribute('data-cell')).toBe('47');
});

it('没有播放时间记录时看过那一层不出热力图，留一张说明卡', async () => {
  const { host } = await open(payload({ play_activity: { timezone: 'UTC+08:00', days: [], hours: [] } }));
  await click(tabNamed(host, '看过'));
  expect(host.querySelector('[role=tabpanel] svg[role=img]')).toBeNull();
  expect(host.querySelector('[role=tabpanel] section[aria-label="播放时间"] p')?.textContent)
    .toBe('播放视频后即可按时段统计。');
});

it('全是 0 的分布图与没有分段的径向图都换成说明卡', async () => {
  const { host } = await open(payload({
    by_library: [],
    by_quality: [{ k: '4K', n: 0 }, { k: '1080P', n: 0 }],
  }));
  const panel = host.querySelector('[role=tabpanel]')!;
  expect(panel.querySelector('section[aria-label="媒体库"] p')?.textContent)
    .toBe('先将媒体目录分配给媒体库。');
  expect(panel.querySelector('section[aria-label="画质"] p')?.textContent).toBe('需先读取视频分辨率。');
});

it('计数取不到时读「未知」，不白屏也不读成 NaN', async () => {
  const { host } = await open(payload({
    tag_cov: null,
    attribution: { videos: 4, creator: null, code: null, studio: null, thumb: null, duration: null },
    consumption: {
      played: null, library_played: null, online_played: null, play_seconds: null,
      o_total: null, liked: null, dislike: null, seen: null, trash: null, skimmed: null,
    },
  }));
  const cards = [...host.querySelectorAll('[role=tablist]')[0]!.querySelectorAll('[role=tab]')];
  expect(cards.map((tab) => tab.querySelector('b')?.textContent)).toEqual(['4', '未知', '未知', '1 个卷']);
  expect(host.textContent).not.toContain('NaN');
  await click(tabNamed(host, '内容标签'));
  const panel = host.querySelector('[role=tabpanel]')!;
  expect(panel.textContent).toContain('已抽帧未知');
  expect(panel.querySelectorAll('[role=meter], a[href*="metric="]')).toHaveLength(0);
});

it('计数加千分位，百分比夹在 0 到 100，有一点就不读 0%', () => {
  expect(fmtCount(1234567)).toBe((1234567).toLocaleString());
  expect(fmtCount(null)).toBe('未知');
  expect([percentOf(150, 100), percentOf(-3, 100), percentOf(5, 0), percentOf(null, 10)]).toEqual([100, 0, 0, 0]);
  expect([percentText(1, 1000), percentText(0, 1000), percentText(1, 2)]).toEqual(['<1%', '0%', '50%']);
});

it('播放时长：不到一小时读分钟，不到 48 小时读小时，再往上读天', () => {
  expect([playedFor(1800), playedFor(7200), playedFor(48 * 3600), playedFor(-5), playedFor(null)])
    .toEqual(['30 分钟', '2.0 小时', '2 天', '0 分钟', '未知']);
});

it('径向图超过六段并掉尾部，体积跟着合计；负数与非有限值不画', () => {
  const rows = Array.from({ length: 8 }, (_, at) => ({ name: `库${at}`, value: 80 - at * 10, bytes: 1 }));
  const slices = radialSlices([...rows, { name: '坏', value: -1 }, { name: '空', value: Number.NaN }]);
  expect(slices.map((row) => row.name)).toEqual(['库0', '库1', '库2', '库3', '库4', '其余 3 项']);
  expect(slices.at(-1)).toEqual({ name: '其余 3 项', value: 30 + 20 + 10, bytes: 3 });
});

it('不为 0 的段至少画满圈的 2%，0 仍是 0', () => {
  expect(radialArc(1, 1000)).toBe(20);
  expect(radialArc(500, 1000)).toBe(500);
  expect(radialArc(0, 1000)).toBe(0);
});

it('柱端读数十万以上换成万、亿', () => {
  expect([shortCount(99999), shortCount(123456), shortCount(1_234_567_890)])
    .toEqual([(99999).toLocaleString(), '12.3万', '12.3亿']);
});

it('类别名放不下就截断加省略号，轴宽跟着最长的名字走并封顶', () => {
  expect(fitLabel('短名', 60)).toBe('短名');
  const long = '一个特别长的类别名字';
  const cut = fitLabel(long, 60);
  expect(cut).toMatch(/^一个.*…$/);
  expect(long.startsWith(cut.slice(0, -1))).toBe(true);
  expect(labelWidth(cut)).toBeLessThanOrEqual(60);
  expect(categoryAxisWidth(['ab'])).toBe(36);
  expect(categoryAxisWidth(['一个特别长的类别名字一个特别长的类别名字'])).toBe(104);
});

it('覆盖率那一层的每条进度用同一对分子分母，不另算一遍', async () => {
  const { host } = await open();
  await click(tabNamed(host, '内容标签'));
  const bars = [...host.querySelectorAll('[role=meter]')];
  expect(bars.map((bar) => bar.getAttribute('aria-label'))).toEqual([
    '已抽帧：4 / 4', '有创作者：3 / 4', '有番号：2 / 4', '有厂牌：1 / 4', '已读取时长：4 / 4',
  ]);
});

it('未抽帧直接打开匹配作品并保留两个统计页签与编辑入口', async () => {
  const source = '?tab=coverage&breakdown=recent&edit=1';
  const props = legacyProps();
  serve(payload({ attribution: { videos: 25, creator: 1, code: 2, studio: 3, thumb: 4, duration: 5 } }));
  await prefetchStats(new AbortController().signal, source);
  const render = (search: string) => <QueryClientProvider client={queryClient}><StatsPage {...props} search={search} /></QueryClientProvider>;
  const { host, rerender } = await mountRoot(render(source));
  const missing = linkNamed(host, '未抽帧 21')!;
  const target = new URL(missing.href);
  expect(target.searchParams.get('metric')).toBe('thumb');
  expect(target.searchParams.get('state')).toBe('missing');
  target.searchParams.set('page', '2');
  target.searchParams.set('sort', 'name');
  target.searchParams.set('dir', 'desc');
  const fetcher = vi.fn(async () => ({ ok: true, json: async () => ({
    total: 21, page: 2, items: [{ id: 42, name: 'example.mp4', catalog_title: 'Example', location: 'local',
      performers: ['示例艺人'], performer_entities: [{ id: 17 }], performer_total: 1 }],
  }) }));
  vi.stubGlobal('fetch', fetcher);
  await prefetchStats(new AbortController().signal, target.search);
  await rerender(render(target.search));
  expect(fetcher).toHaveBeenCalledWith(`${STATS_URL}/items?field=thumb&state=missing&page=2&limit=20&sort=name&dir=desc`, expect.anything());
  expect(host.querySelector('th[aria-sort=descending]')?.textContent).toContain('文件名');
  expect(host.querySelector('[data-table-pagination] [aria-current=page]')?.textContent).toBe('2');
  expect(linkNamed(host, 'Example')?.getAttribute('href')).toBe('/assets/42');
  expect(host.querySelector('[data-list-people] [data-entity-name="示例艺人"]')).not.toBeNull();
  const breadcrumb = host.querySelector('nav[aria-label="当前位置"]')!;
  expect(breadcrumb.querySelector('[aria-current=page]')?.textContent).toBe('未抽帧');
  expect(host.querySelector('[data-table-surface] [role=toolbar] input[type=search]')).not.toBeNull();
  const back = linkNamed(host, '资料覆盖统计')!;
  expect(back.getAttribute('href')).toBe(`/stats${source}`);
  await rerender(render(new URL(back.href).search));
  expect(tabNamed(host, '内容标签')?.getAttribute('aria-selected')).toBe('true');
  expect(tabNamed(host, '最近看过')?.getAttribute('aria-selected')).toBe('true');
});

it('取不到容量的卷不画使用率，只说取不到', async () => {
  const { host } = await open(payload({
    storage_volumes: [{ kind: 'media', label: 'B:', root: null, online: true, free: null, used: null, total: null }],
    storage_summary: { volumes: 1, online: 1, measured: 0, free: 0, used: 0, total: 0 },
  }));
  await click(tabNamed(host, '使用空间'));
  const panel = host.querySelectorAll('[role=tabpanel]')[0]!;
  expect(panel.textContent).toContain('容量未知');
  expect(panel.textContent).toContain('未映射');
  expect(panel.querySelector('[role=meter]')).toBeNull();
});

it('按字节计的卷按真实比例显示已用空间，读屏值仍是字节', async () => {
  const total = 2_031_179_788_288;
  const used = 1_828_061_809_459;
  const { host } = await open(payload({
    storage_volumes: [{ kind: 'system', label: '系统盘', root: 'C:\\', online: true, free: total - used, used, total }],
    storage_summary: { volumes: 1, online: 1, measured: 1, free: total - used, used, total },
  }));
  await click(tabNamed(host, '使用空间'));
  const bar = host.querySelectorAll('[role=tabpanel]')[0]!.querySelector('[role=meter]')!;
  expect(bar.getAttribute('aria-valuemax')).toBe(String(total));
  expect(bar.getAttribute('aria-valuenow')).toBe(String(used));
  const fill = bar.querySelector<HTMLElement>('[style*="translate"]')!;
  expect(100 + parseFloat(fill.style.translate)).toBeCloseTo(90, 1);
  expect(host.querySelectorAll('[role=tabpanel]')[0]!.textContent).toContain('90%');
});

it('排行收起时后两项不可交互，箭头原地展开并能收回', async () => {
  const tags = Array.from({ length: 12 }, (_, index) => ({ k: `tag:${index}`, n: 12 - index, cat: 'genre' }));
  const { host } = await open(payload({ top_tags: tags }));
  const rows = host.querySelectorAll('ol li');
  const expand = host.querySelector<HTMLButtonElement>('button[aria-label="展开更多排名"]');
  expect(rows).toHaveLength(12);
  expect(rows[10]?.hasAttribute('inert')).toBe(true);
  expect(expand?.querySelector('svg')).not.toBeNull();
  expect(expand?.textContent).toBe('');
  await click(expand);
  expect(rows[10]?.hasAttribute('inert')).toBe(false);
  expect(host.querySelector('[data-expandable-ranking]')?.hasAttribute('data-animating')).toBe(true);
  await click(host.querySelector('button[aria-label="收起排名"]'));
  expect(rows[10]?.hasAttribute('inert')).toBe(true);
});

it('点一个内容标签把键交回给壳，页面自己不跳转', async () => {
  const { host, props } = await open();
  await click(host.querySelector('ol li button'));
  expect(props.onTag.mock.calls).toEqual([['tag:a']]);
});

it('快进扫过和正常看完是两回事，一行里分得出来', async () => {
  expect(watchNote({
    id: 1, name: '', creator: null, play_seconds: 100, duration: 1000, max_reached: 0.9, o_count: 0, kind: 'library',
  })).toBe('快进扫过');
  const { host } = await open();
  await click(tabNamed(host, '最近看过'));
  const entry = host.querySelector('[role=tabpanel] [data-board-data-table] tbody tr')!;
  expect(entry.querySelector('a')?.getAttribute('href')).toBe('/assets/42');
  expect(entry.textContent).toContain('真实 50% · 到达 90%');
});

it('空馆藏提供添加媒体入口，链到媒体库设置', async () => {
  const { host } = await open(payload({ by_loc: [], by_library: [], top_tags: [], recent: [], tag_source: [] }));
  expect(host.querySelectorAll('[data-empty-state]')).toHaveLength(1);
  expect(host.querySelector('h3')?.textContent).toBe('还没有视频');
  expect(radialCharts(host)).toEqual([]);
  expect(host.querySelector('[role=tabpanel] section[aria-label]')).toBeNull();
  expect(buttonNamed('添加媒体', host)).toBeNull();
  expect(linkNamed(host, '添加媒体')?.getAttribute('href')).toBe('/settings/library');
});

it('媒体配置与添加关注是两个独立去向，次要的添加关注在左', async () => {
  const props = legacyProps();
  const { host } = await open(payload({ by_loc: [], by_library: [] }), props);
  expect(actionOrder(host.querySelector('[data-empty-state]'))).toEqual(['添加关注', '添加媒体']);
  expect(linkNamed(host, '添加关注')?.getAttribute('href')).toBe('/subscriptions?tab=add');
  expect(looksLikeButton(linkNamed(host, '添加关注'))).toBe(true);
});

/** 空态里的去处画成次级实底按钮（白底、发丝边框），不是一行带下划线的文字链接。 */
const looksLikeButton = (link: Element | null) =>
  !!link && link.className.includes('border-border-button-default') && !link.className.includes('hover:underline');
const linkNamed = (root: ParentNode, name: string) =>
  [...root.querySelectorAll('a')].find((a) => a.textContent === name) ?? null;

it('没有内容标签时空态给一枚「补全资料」按钮，去数据整理页', async () => {
  const { host } = await open(payload({ top_tags: [] }));
  const link = linkNamed(host, '补全资料');
  expect(link?.getAttribute('href')).toBe('/data-cleanup');
  expect(looksLikeButton(link)).toBe(true);
});

it('首屏取数就失败时只剩一条错误，不画空看板', async () => {
  const { host } = await open(null);
  const alert = host.querySelector('[role=alert]');
  // 文案走遗留层的 `requestErrorMessage`：服务端给了中文原因就用它，页面不另说一遍。
  expect(alert?.textContent).toContain('读取失败');
  expect(alert?.textContent).toContain('数据库当前只能浏览');
  expect(host.querySelector('[role=tablist]')).toBeNull();
});

it('重新进这一页会重取：这一页的刷新就是重新进来一次，不吃缓存', async () => {
  const first = await open();
  expect(first.fetcher).toHaveBeenCalledTimes(1);
  await first.unmount();

  // 壳再次打开这一页：`openManagedRoute` 先 prefetch 再画。
  await prefetchStats(new AbortController().signal);
  expect(first.fetcher).toHaveBeenCalledTimes(2);
  const host = await mount(
    <QueryClientProvider client={queryClient}><StatsPage {...legacyProps()} /></QueryClientProvider>);
  expect(first.fetcher).toHaveBeenCalledTimes(2);
  expect(host.querySelector('[role=tablist]')).not.toBeNull();
});

it('卸载之后不再敲库：这一页没有轮询，也不该留下别的定时器', async () => {
  vi.useFakeTimers();
  const { fetcher, unmount } = await open();
  expect(fetcher).toHaveBeenCalledTimes(1);
  await unmount();
  await vi.advanceTimersByTimeAsync(60_000);
  expect(fetcher, '卸载之后还在取数').toHaveBeenCalledTimes(1);
});
