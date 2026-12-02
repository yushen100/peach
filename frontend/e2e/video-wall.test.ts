import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { Browser, Page } from 'playwright-core';
import { wallDepthAnchor } from '../src/react/video-wall/wall-depth.ts';
import { layout, launch, requiredEnv, settle, VIEWPORTS, visit } from './harness.ts';
import { openItemPage } from './item-fixture.ts';

let browser: Browser;
before(async () => { browser = await launch() });
after(async () => { await browser?.close() });
const camera = (page: Page) => page.locator('[data-wall-viewport]').evaluate(node => ({
  x: (node as HTMLElement).dataset.cameraX, y: (node as HTMLElement).dataset.cameraY,
}));
async function enter(page: Page) {
  await page.getByRole('button', { name: '进入播放墙', exact: true }).click();
  await page.waitForURL('**/wall?*');
  await page.locator('[data-wall-tile]').first().waitFor();
}
async function pick(page: Page) {
  const key = await page.locator('[data-wall-hit]').evaluateAll(nodes => {
    const viewport = document.querySelector('[data-wall-viewport]')!.getBoundingClientRect();
    return nodes.find(node => {
      const box = node.getBoundingClientRect();
      return box.left >= viewport.left && box.right <= viewport.right && box.top >= viewport.top && box.bottom <= viewport.bottom;
    })?.closest<HTMLElement>('[data-wall-tile]')?.dataset.wallTile;
  });
  assert.ok(key, '视口内有完整磁贴');
  await page.locator(`[data-wall-tile="${key}"] [data-wall-hit]`).click();
  await page.locator('[data-wall-focus]').waitFor();
}

async function addWallCovers(page: Page) {
  await page.route(url => url.pathname === '/api/items', async route => {
    const response = await route.fetch(), payload = await response.json();
    await route.fulfill({ json:{ ...payload, items:payload.items.map((item: Record<string, unknown>) => ({ ...item, has_cover:true, cover_key:'WALL-CLIP' })) } });
  });
  await page.route(url => url.pathname === '/cover', route => route.fulfill({ contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="gray"/></svg>' }));
}

describe('播放墙的浏览与详情', () => {
  for (const viewport of VIEWPORTS) it(`${viewport.name}：受限范围提示可清除条件并恢复探索，保留返回位置`, async () => {
    const params = new URLSearchParams({ q:'作品', performer:'Alice', tag:'风景', tag_match:'all', state:'fresh',
      jav:'1', loc:'local', returnTo:'/?q=原来的搜索' });
    const opened = await openItemPage(browser, `/wall?${params}`, viewport, { ready:'[data-wall-tile]', catalogIds:[18,21] });
    const { page } = opened;
    const requests: URL[] = [];
    page.on('request', request => { const url = new URL(request.url()); if (url.pathname === '/api/items') requests.push(url) });
    try {
      const notice = page.locator('[data-wall-filter-notice]');
      assert.equal(await notice.isVisible(), true);
      assert.match(await notice.innerText(), /当前仅显示筛选结果/);
      assert.equal(await page.locator('[data-wall-refresh]').count(), 0);
      const geometry = await notice.evaluate(node => {
        const box = node.getBoundingClientRect(), back = document.querySelector('[data-wall-back]')!.getBoundingClientRect();
        const text = node.querySelector('p')!.getBoundingClientRect(), action = node.querySelector('button')!.getBoundingClientRect();
        return { left:box.left, right:box.right, top:box.top, backRight:back.right, backBottom:back.bottom, width:innerWidth,
          overlap:action.left < text.right && action.right > text.left && action.top < text.bottom && action.bottom > text.top };
      });
      // 提示条和左上角圆键同排时排在后面，窄屏放不下时换到下一行，都不压住返回键。
      const clear = geometry.left >= geometry.backRight + 8 || geometry.top >= geometry.backBottom + 8;
      assert(clear && geometry.right <= geometry.width, JSON.stringify(geometry));
      assert.equal(geometry.overlap, false);
      await notice.getByRole('button', { name:'清除筛选', exact:true }).click();
      await notice.waitFor({ state:'detached' });
      await page.getByRole('button', { name:'换一批', exact:true }).waitFor();
      await page.locator('[data-wall-tile]').first().waitFor();
      const current = new URL(page.url());
      assert.equal(current.searchParams.get('jav'), '1');
      assert.equal(current.searchParams.get('loc'), 'local');
      assert.equal(current.searchParams.get('returnTo'), '/?q=原来的搜索');
      for (const key of ['q','performer','tag','tag_match','state']) assert.equal(current.searchParams.has(key), false);
      assert(requests.some(url => !url.searchParams.has('q') && !url.searchParams.has('performer')
        && !url.searchParams.has('tag') && !url.searchParams.has('state')), requests.map(String).join('\n'));
      const look = await layout(page);
      assert(look.scrollWidth <= look.viewportWidth, JSON.stringify(look));
      await page.reload(); await page.locator('[data-wall-tile]').first().waitFor();
      assert.equal(await notice.count(), 0);
      await page.getByRole('button', { name:'退出播放墙', exact:true }).click();
      await page.waitForURL(url => url.pathname === '/' && url.searchParams.get('q') === '原来的搜索');
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });
  it('选中作品显示光盘和灰度背景；队列滚轮只滚列表；换批等待时墙面变糊', async () => {
    const opened = await openItemPage(browser, '/', VIEWPORTS[0]!, { ready:'[data-media-card]' });
    const { page } = opened;
    let release = () => {};
    let hold = false;
    const gate = new Promise<void>(resolve => { release = resolve });
    try {
      await page.route(url => url.pathname === '/api/items', async route => {
        const params = new URL(route.request().url()).searchParams;
        if (params.has('orient')) return route.fulfill({ json:{ items:[],total:0 } });
        const offset = Number(params.get('offset') || 0);
        if (offset && hold) await gate;
        await route.fulfill({ json:{ items:Array.from({ length:60 }, (_, index) => ({
          id:1000 + offset + index,name:`作品 ${offset + index}`,medium:'video',location:'local',has_cover:true,cover_key:'NON-JAV',
        })),total:360,has_more:offset < 300 } });
      });
      await page.goto(new URL('/wall', page.url()).href);
      await page.locator('[data-wall-tile]').first().waitFor(); await pick(page);
      await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-wall-world]')!).filter.includes('grayscale(1)'));
      await page.waitForFunction(() => {
        const disc = document.querySelector('[data-wall-scene] [data-wall-disc]')!.getBoundingClientRect();
        const jacket = document.querySelector('[data-wall-jacket]')!.getBoundingClientRect();
        return disc.right > jacket.right + 24;
      });
      await page.getByRole('button', { name:'切换视频',exact:true }).click();
      const list = page.locator('[data-wall-queue] [data-mix-list]');
      const box = await list.boundingBox(); assert.ok(box);
      const position = await camera(page);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.wheel(0, 480);
      await page.waitForFunction(() => document.querySelector('[data-wall-queue] [data-mix-list]')!.scrollTop > 0);
      assert.deepEqual(await camera(page), position);
      await page.getByRole('button', { name:'收起作品',exact:true }).click();
      await page.waitForFunction(() => document.querySelector('[data-wall-refresh] button')?.getAttribute('aria-busy') !== 'true');
      const before = await camera(page);
      hold = true;
      await page.getByRole('button', { name:'换一批',exact:true }).click();
      await page.locator('[data-video-wall][data-refreshing]').waitFor();
      assert.match(await page.locator('[data-wall-viewport]').evaluate(node => getComputedStyle(node).filter), /blur\(8px\).*grayscale\(1\)/);
      assert.deepEqual(await camera(page), before);
      release(); await page.locator('[data-video-wall][data-refreshing]').waitFor({ state:'hidden' });
      await page.waitForFunction(() => [...document.querySelectorAll<HTMLElement>('[data-wall-id]')].some(node => Number(node.dataset.wallId) >= 1060));
      assert.equal(await page.locator('[data-wall-viewport]').evaluate(node => getComputedStyle(node).filter), 'none');
    } finally { release(); await opened.close() }
  });
  it('右上角播放墙入口和沉浸模式入口在非多选页面同样常驻', async () => {
    const opened = await openItemPage(browser, '/', VIEWPORTS[0]!, { ready:'[data-media-card]' });
    const { page } = opened;
    try {
      await addWallCovers(page);
      for (const path of ['/stats','/trash']) {
        await page.goto(new URL(path, page.url()).href); await settle(page);
        assert.equal(await page.getByRole('button', { name:'进入沉浸模式',exact:true }).isVisible(), true);
        assert.equal(await page.getByRole('button', { name:'进入播放墙',exact:true }).isVisible(), true);
        await enter(page);
        assert.equal(new URL(page.url()).searchParams.get('state'), null);
        await page.getByRole('button', { name:'退出播放墙',exact:true }).click();
        await page.waitForURL(url => url.pathname === path);
      }
    } finally { await opened.close() }
  });
  for (const viewport of VIEWPORTS) it(`${viewport.name}：四向浏览自动续页，磁贴位置稳定且优先展示未出现作品`, async () => {
    const opened = await openItemPage(browser, '/', viewport, { ready:'[data-media-card]' });
    const { page } = opened;
    const offsets: number[] = [];
    try {
      await page.route(url => url.pathname === '/api/items', route => {
        const params = new URL(route.request().url()).searchParams;
        if (params.has('orient')) return route.fulfill({ json:{ items:[],total:0 } });
        const offset = Number(params.get('offset') || 0), limit = Number(params.get('limit') || 60);
        offsets.push(offset);
        return route.fulfill({ json:{ items:Array.from({ length:limit }, (_, index) => ({
          id:1000 + offset + index, name:`作品 ${offset + index}`, medium:'video', location:'local',
          has_cover:offset !== 60, cover_key:'NON-JAV',
        })), total:1800, has_more:offset + limit < 1800 } });
      });
      await page.goto(new URL('/wall', page.url()).href);
      await page.locator('[data-wall-tile]').first().waitFor();
      const seen = new Map<string, string>(), identities = new Map<string, string>();
      const record = async () => {
        await page.waitForFunction(() => document.querySelector('[data-wall-viewport]')?.getAttribute('aria-busy') !== 'true');
        await page.waitForFunction(() => !document.querySelector('[data-wall-skeleton]'));
        for (const [key, id] of await page.locator('[data-wall-tile]').evaluateAll(nodes => nodes.map(node => [
          (node as HTMLElement).dataset.wallTile!, (node as HTMLElement).dataset.wallId!,
        ]))) {
          if (seen.has(key!)) assert.equal(id, seen.get(key!), '已有位置保持作品身份');
          else { assert.equal(identities.has(id!), false, '新位置优先使用未出现作品'); seen.set(key!, id!); identities.set(id!, key!) }
        }
      };
      await record();
      for (const direction of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']) {
        await page.locator('[data-wall-viewport]').focus();
        for (let step = 0; step < 15; step++) { await page.keyboard.press(direction); await record() }
      }
      assert.ok(offsets.includes(120), '无封面页继续续页');
      assert.ok(identities.size > 60, '浏览超过首批作品');
      assert.equal([...identities.keys()].some(id => Number(id) >= 1060 && Number(id) < 1120), false);
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });
  it('自动续页失败后停止请求，重试填入新作品并保留镜头', async () => {
    const opened = await openItemPage(browser, '/', VIEWPORTS[0]!, { ready:'[data-media-card]' });
    const { page } = opened;
    let recover = false, failures = 0;
    try {
      await page.route(url => url.pathname === '/api/items', route => {
        const params = new URL(route.request().url()).searchParams;
        if (params.has('orient')) return route.fulfill({ json:{ items:[],total:0 } });
        const offset = Number(params.get('offset') || 0);
        if (offset && !recover) { failures++; return route.fulfill({ status:503,json:{ error:'续页暂时不可用' } }) }
        return route.fulfill({ json:{ items:Array.from({ length:60 }, (_, index) => ({
          id:1000 + offset + index, name:`作品 ${offset + index}`, medium:'video', location:'local', has_cover:true,cover_key:'NON-JAV',
        })), total:120,has_more:!offset } });
      });
      await page.goto(new URL('/wall', page.url()).href);
      await page.locator('[data-wall-tile]').first().waitFor();
      await page.locator('[data-wall-viewport]').focus();
      for (let step = 0; step < 20; step++) await page.keyboard.press('ArrowRight');
      await page.locator('[data-wall-error]').waitFor();
      const attempts = failures, position = await camera(page);
      await page.waitForTimeout(400);
      assert.equal(failures, attempts, '失败后不连续触发新请求');
      recover = true; await page.getByRole('button', { name:'立即重试',exact:true }).click();
      await page.locator('[data-wall-error]').waitFor({ state:'hidden' });
      await page.waitForFunction(() => [...document.querySelectorAll<HTMLElement>('[data-wall-id]')].some(node => Number(node.dataset.wallId) >= 1060));
      assert.deepEqual(await camera(page), position);
    } finally { await opened.close() }
  });
  for (const viewport of VIEWPORTS) it(`${viewport.name}：刷新直接进入墙面，模块和数据等待均不展示首页骨架`, async () => {
    const context = await browser.newContext({ viewport:{ width:viewport.width,height:viewport.height } });
    const page = await context.newPage();
    let releaseModule = () => {}, releaseItems = () => {};
    const moduleGate = new Promise<void>(resolve => { releaseModule = resolve });
    const itemsGate = new Promise<void>(resolve => { releaseItems = resolve });
    try {
      await context.addInitScript(() => {
        const boot = { home:0, shown:0 }; (window as unknown as { wallBoot:typeof boot }).wallBoot = boot;
        new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
          if (node instanceof Element) boot.home += Number(node.matches('.catalog-skeleton')) + node.querySelectorAll('.catalog-skeleton').length;
        }))).observe(document, { childList:true,subtree:true });
        // 逐帧查首页残留是否露面：首页标题，以及自己写了 `visibility:visible` 的图片等待态微光。
        const frame = () => {
          const heading = document.querySelector<HTMLElement>('#catalogPageHeading');
          if (heading && !heading.hidden && getComputedStyle(heading).visibility === 'visible') boot.shown++;
          boot.shown += [...document.querySelectorAll('.imgwait')].filter(node => getComputedStyle(node, '::after').visibility === 'visible').length;
          if (!document.querySelector('[data-wall-empty]')) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      });
      await page.route('**/dist/peach-app.js', async route => { await moduleGate; await route.continue() });
      await page.route(url => url.pathname === '/api/items', async route => {
        await itemsGate; await route.fulfill({ json:{ items:[],total:0 } });
      });
      await page.goto(`${requiredEnv('PEACH_E2E_ORIGIN')}/wall?jav=1`, { waitUntil:'commit' });
      await page.locator('header.top').waitFor({ state:'attached' });
      assert.equal(await page.locator('header.top').isVisible(), false);
      assert.equal(await page.locator('body').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(7, 7, 7)');
      releaseModule(); await page.locator('[data-wall-skeleton]').first().waitFor();
      assert.equal(await page.locator('header.top').isVisible(), false);
      releaseItems(); await page.locator('[data-wall-empty]').waitFor();
      assert.deepEqual(await page.evaluate(() => (window as unknown as { wallBoot:{ home:number; shown:number } }).wallBoot), { home:0, shown:0 });
      await page.getByRole('button', { name:'退出播放墙' }).click();
      await page.locator('header.top').waitFor({ state:'visible' });
      assert.equal(await page.locator('html').getAttribute('data-wall-entry'), null);
    } finally { releaseModule(); releaseItems(); await context.close() }
  });
  it('无封面作品不入墙，横封和窄格中的整张封面均完整显示', async () => {
    const opened = await openItemPage(browser, '/', VIEWPORTS[0]!, { ready:'[data-media-card]', catalogIds:[11,18,21] });
    const { page } = opened;
    try {
      await page.route(url => url.pathname === '/api/items', route => route.fulfill({ json:{ items:[1,2,3,4,21].map(id => ({
        id, medium:'video', location:'local', is_jav:true, code:`PCH-${id}`, has_cover:true, has_thumb:true,
      })).concat([{ id:11, medium:'video', location:'local', is_jav:false, code:'', has_cover:false, has_thumb:true }]), total:6 } }));
      await page.goto(new URL('/wall?q=作品', page.url()).href); await page.locator('[data-wall-tile]').first().waitFor();
      assert.equal(await page.locator('[data-wall-id="11"]').count(), 0);
      for (const id of [1,21]) {
        const selector = `[data-wall-id="${id}"] img`;
        await page.waitForFunction(sel => document.querySelector<HTMLImageElement>(sel)?.naturalWidth, selector);
        const framing = await page.locator(selector).first().evaluate(node => {
          const style = getComputedStyle(node);
          return { fit:style.objectFit, position:style.objectPosition, clip:style.clipPath,
            fullBox:node.clientWidth === node.parentElement!.clientWidth && node.clientHeight === node.parentElement!.clientHeight };
        });
        assert.deepEqual(framing, { fit:'contain', position:'50% 50%', clip:'none', fullBox:true });
      }
      await page.getByRole('button', { name:'显示视频缩略图', exact:true }).click();
      assert.equal(await page.locator('[data-wall-id="11"]').count(), 0);
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });
  it('在墙内直接切换分卷和版本，使用同一个作品队列缓存', async () => {
    for (const [id, target] of [[21,22],[31,32]]) {
      const opened = await openItemPage(browser, '/wall?q=作品', VIEWPORTS[0]!, { ready:'[data-wall-tile]', catalogIds:[id!] });
      const { page } = opened;
      try {
        await pick(page);
        await page.getByRole('button', { name:'切换分卷或版本', exact:true }).waitFor();
        await page.waitForFunction(() => !document.querySelector('[data-wall-play][aria-busy="true"]'));
        await page.getByRole('button', { name:'切换分卷或版本', exact:true }).click();
        const requested = page.waitForRequest(request => new URL(request.url()).pathname === '/api/item' && new URL(request.url()).searchParams.get('id') === String(target));
        await page.locator(`[data-wall-source="${target}"]`).click();
        await requested;
        await page.locator('[data-wall-player] video.vjs-tech').waitFor();
        assert.equal(new URL(page.url()).pathname, '/wall');
        assert.equal(await page.getByText('请打开详情选择分卷或版本', { exact:true }).count(), 0);
        await page.getByRole('button', { name:'切换分卷或版本', exact:true }).click();
        assert.equal(await page.locator(`[data-wall-source="${target}"]`).getAttribute('aria-current'), 'true');
        const box = await page.locator('[data-wall-queue]').boundingBox(), focus = await page.locator('[data-wall-focus]').boundingBox();
        assert.ok(box && focus && box.x >= focus.x && box.x + box.width <= focus.x + focus.width + 1);
      } finally { await opened.close() }
    }
  });
  it('详情翻页沿用墙面作品顺序，分卷队列独立且翻页不启动播放', async () => {
    const opened = await openItemPage(browser, '/wall?q=作品', VIEWPORTS[0]!, { ready:'[data-wall-tile]', catalogIds:[18,21,41] });
    const { page } = opened;
    try {
      await page.locator('[data-wall-id="21"] [data-wall-hit]').click();
      const focus = page.locator('[data-wall-focus]');
      await focus.waitFor();
      await page.waitForFunction(() => !document.querySelector('[data-wall-play][aria-busy="true"]'));
      const pager = focus.locator('[data-wall-pager]');
      assert.equal(await pager.locator('span').textContent(), '2 / 3');
      const playRequests: string[] = [];
      page.on('request', request => {
        if (new URL(request.url()).pathname === '/api/item') playRequests.push(request.url());
      });
      const next = pager.getByRole('button', { name:'下一个视频' });
      await next.click();
      await page.locator('[data-wall-focus][data-wall-active-id="41"]').waitFor();
      assert.equal(await pager.locator('span').textContent(), '3 / 3');
      assert.equal(await next.isDisabled(), true);
      await page.keyboard.press('ArrowLeft');
      await page.locator('[data-wall-focus][data-wall-active-id="21"]').waitFor();
      assert.equal(await pager.locator('span').textContent(), '2 / 3');
      assert.equal(await focus.locator('[data-wall-player]').isVisible(), false);
      assert.deepEqual(playRequests, []);
      await focus.getByRole('button', { name:'切换分卷或版本' }).click();
      await focus.locator('[data-wall-source="22"]').waitFor();
      assert.equal(await pager.locator('span').textContent(), '2 / 3');
    } finally { await opened.close() }
  });
  it('侧栏打开时可从海报墙选择另一部作品，窄屏回到聚焦详情', async () => {
    const opened = await openItemPage(browser, '/wall?q=作品&wallLayout=side', VIEWPORTS[0]!, { ready:'[data-wall-tile]', catalogIds:[18,21,41] });
    const { page } = opened;
    try {
      await page.locator('[data-wall-id="21"]').press('Enter');
      await page.locator('[data-wall-side] [data-wall-active-id="21"]').waitFor();
      await page.locator('[data-wall-side] [data-wall-jacket]').waitFor({ state:'visible' });
      await page.locator('[data-wall-id="18"]').press('Enter');
      await page.locator('[data-wall-side] [data-wall-active-id="18"]').waitFor();
      const discFits = await page.locator('[data-wall-scene]').evaluate(scene => {
        const disc = scene.querySelector('[data-wall-disc]')!.getBoundingClientRect();
        const jacket = scene.querySelector('[data-wall-jacket]')!.getBoundingClientRect();
        return disc.width > 0 && disc.width <= Math.min(jacket.width, jacket.height);
      });
      assert.equal(discFits, true);
      await page.setViewportSize({ width:390, height:844 });
      await page.locator('[data-focused] [aria-modal="true"][data-wall-active-id="18"]').waitFor();
      assert.equal(await page.locator('[data-wall-layout]').count(), 0);
    } finally { await opened.close() }
  });
  it('切换墙内另一作品时播放器挂到选中磁贴内', async () => {
    const opened = await openItemPage(browser, '/wall?q=作品', VIEWPORTS[0]!, { ready:'[data-wall-tile]', catalogIds:[18,41] });
    const { page } = opened;
    try {
      await pick(page);
      await page.getByRole('button', { name:'切换视频', exact:true }).click();
      const requested = page.waitForRequest(request => new URL(request.url()).pathname === '/api/item' && new URL(request.url()).searchParams.get('id') === '41');
      await page.locator('[data-wall-source="41"]').click();
      await requested;
      await page.locator('[data-wall-focus][data-wall-active-id="41"] [data-wall-player] video.vjs-tech').waitFor();
      assert.equal(await page.locator('[data-wall-player] video.vjs-tech').count(), 1);
      assert.equal(new URL(page.url()).pathname, '/wall');
    } finally { await opened.close() }
  });
  it('鼠标展开封套与右侧详情时保留背景磁贴的实例和几何', async () => {
    const opened = await openItemPage(browser, '/wall?q=作品', VIEWPORTS[0]!, { ready:'[data-wall-tile]', catalogIds:[18,21,31] });
    const { page } = opened;
    try {
      await page.emulateMedia({ reducedMotion:'no-preference' });
      const tile = page.locator('[data-wall-tile]').first();
      const id = await tile.getAttribute('data-wall-id');
      const neighbor = page.locator('[data-wall-tile]').nth(1);
      const readSlot = () => neighbor.evaluate(node => ['--wall-left','--wall-top','--wall-width','--wall-height'].map(name => (node as HTMLElement).style.getPropertyValue(name)));
      const before = await readSlot();
      await tile.evaluate(node => node.setAttribute('data-motion-instance','original'));
      await tile.locator('[data-wall-hit]').click();
      const focus = page.locator('[data-wall-focus]');
      await focus.waitFor();
      assert.equal(await focus.getAttribute('data-wall-active-id'), id);
      assert.equal(await page.locator('[data-wall-world][inert] [data-motion-instance="original"]').count(), 1);
      assert.deepEqual(await readSlot(), before);
      const stage = await page.locator('[data-wall-stage-media]').boundingBox();
      const details = await page.locator('[data-wall-details-panel]').boundingBox();
      assert.ok(stage && details && stage.x + stage.width <= details.x + 1);
      await page.getByRole('button', { name:'收起作品' }).click();
      await focus.waitFor({ state:'detached' });
      assert.deepEqual(await readSlot(), before);
      assert.equal(await page.locator('[data-motion-instance="original"]').count(), 1);
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });
  for (const viewport of VIEWPORTS) {
    it(`${viewport.name}：长番号按字宽缩小并完整显示`, async () => {
      const opened = await openItemPage(browser, '/', viewport, { ready:'[data-media-card]',catalogIds:[18] });
      const { page } = opened;
      try {
        const code = 'FC2-PPV-1694654';
        await page.route(url => url.pathname === '/api/items', route => route.fulfill({ json:{ items:[{
          id:18,medium:'video',location:'local',is_jav:true,code,has_cover:true,name:'一行显示的长作品标题',
        }],total:1 } }));
        await page.reload(); await page.locator('[data-media-card]').first().waitFor();
        await enter(page); await pick(page);
        const read = () => page.locator('[data-wall-code]').evaluate(node => {
          const range = document.createRange(); range.selectNodeContents(node);
          const rect = range.getBoundingClientRect(), box = node.getBoundingClientRect();
          return { text:node.textContent,needed:rect.width,width:box.width,height:rect.height,
            font:parseFloat(getComputedStyle(node).fontSize),wrap:getComputedStyle(node).whiteSpace };
        });
        let text = await read();
        assert.equal(text.text, code); assert.equal(text.wrap, 'nowrap'); assert.ok(text.needed <= text.width + 1);
        assert.ok(text.font >= 12); assert.ok(text.height < 70);
        await page.setViewportSize({ width:390,height:844 });
        await page.waitForFunction(() => {
          const node = document.querySelector('[data-wall-code]')!, range = document.createRange(); range.selectNodeContents(node);
          return range.getBoundingClientRect().width <= node.getBoundingClientRect().width + 1;
        });
        text = await read(); assert.equal(text.text, code); assert.ok(text.needed <= text.width + 1);
      } finally { await opened.close() }
    });
    it(`${viewport.name}：独立页面、拖动、键盘、封面切换与详情返回`, async () => {
      const opened = await openItemPage(browser, '/', viewport, { ready: '[data-media-card]', catalogIds: [11,17,18] });
      const { page } = opened;
      try {
        await enter(page);
        assert.equal(await page.locator('header.top').isVisible(), false);
        const wallBox = await page.locator('[data-video-wall]').boundingBox();
        assert.deepEqual(wallBox, { x:0, y:0, width:viewport.width, height:viewport.height });
        const region = page.locator('[data-wall-viewport]');
        const initial = await camera(page);
        const box = await region.boundingBox(); assert.ok(box);
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 + 85, box.y + box.height / 2 + 70, { steps: 8 });
        await page.mouse.up();
        assert.notDeepEqual(await camera(page), initial);
        assert.equal(await page.locator('[data-wall-focus]').count(), 0, '拖动不展开作品');
        const anchor = { x: box.x + box.width * .6, y: box.y + box.height * .4 };
        const projected = wallDepthAnchor(anchor.x - box.x, anchor.y - box.y, box);
        const under = () => region.evaluate((node, point) => {
          const view = (node as HTMLElement).dataset, scale = Number(view.cameraScale);
          return { scale, x: (point.x - Number(view.cameraX)) / scale, y: (point.y - Number(view.cameraY)) / scale };
        }, projected);
        const before = await under();
        await page.mouse.move(anchor.x, anchor.y); await page.mouse.wheel(0, -300);
        // 缓动走完、世界层摘掉 `will-change` 才算停稳。
        await page.waitForFunction(() => Number(document.querySelector<HTMLElement>('[data-wall-viewport]')!.dataset.cameraScale) > 1
          && !document.querySelector<HTMLElement>('[data-wall-world]')!.style.willChange);
        const zoomed = await under();
        assert.ok(zoomed.scale > before.scale, '向上滚轮放大');
        assert.ok(Math.abs(zoomed.x - before.x) < 1 && Math.abs(zoomed.y - before.y) < 1, '指针下的位置缩放前后不动');
        await region.focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('0');
        assert.equal(await region.evaluate(node => (node as HTMLElement).dataset.cameraScale), '1');
        const toggle = page.getByRole('button', { name: '显示视频缩略图', exact: true });
        await toggle.click(); assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
        await toggle.click(); assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
        await pick(page);
        const visuals = await page.locator('[data-video-wall]').evaluate(root => {
          const media = root.querySelector('[data-wall-stage-media]')!.getBoundingClientRect();
          const panel = root.querySelector('[data-wall-details-panel]')!.getBoundingClientRect();
          const title = root.querySelector('#wall-detail-title')!;
          title.textContent = '测试长标题'.repeat(30);
          return { background:getComputedStyle(root).backgroundColor, aside:panel.left >= media.right - 1,
            below:panel.top >= media.bottom - 1,
            multipleLines:title.getBoundingClientRect().height > parseFloat(getComputedStyle(title).lineHeight) + 1,
            clipped:title.scrollWidth > title.clientWidth };
        });
        assert.equal(visuals.background, 'rgb(7, 7, 7)');
        assert.ok(viewport.mobile ? visuals.below : visuals.aside);
        assert.equal(visuals.multipleLines, true);
        assert.equal(visuals.clipped, false);
        const selectedCamera = await camera(page);
        await page.screenshot({ path: `../build/video-wall-${viewport.mobile ? 'mobile' : 'desktop'}.png` });
        await page.getByRole('button', { name: '详情', exact: true }).click();
        await page.locator('#stage[open] [data-item-side]').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('#stage[open]').waitFor({ state: 'hidden' });
        await page.locator('[data-video-wall]').waitFor({ state: 'visible' });
        assert.deepEqual(await camera(page), selectedCamera);
        await page.getByRole('button', { name: '收起作品', exact: true }).click();
        await page.getByRole('button', { name: '退出播放墙', exact: true }).click();
        assert.equal(new URL(page.url()).pathname, '/');
        const geometry = await layout(page);
        assert.ok(geometry.scrollWidth <= geometry.viewportWidth + 1, JSON.stringify(geometry));
        assert.deepEqual(geometry.offenders, []);
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close() }
    });
  }
  it('搜索使用不重复的有限墙，回收站使用网格并保留全局播放墙入口', async () => {
    const opened = await openItemPage(browser, '/?q=作品', VIEWPORTS[0]!, { ready: '[data-media-card]', catalogIds:[18,21,31] });
    const { page } = opened;
    try {
      await enter(page);
      const ids = await page.locator('[data-wall-id]').evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset.wallId));
      assert.equal(new Set(ids).size, ids.length);
      const wallUrl = page.url();
      await page.getByRole('button', { name:'打开搜索', exact:true }).click();
      await page.getByRole('button', { name:'搜索', exact:true }).click();
      assert.equal(page.url(), wallUrl, '关键词没变时再点放大镜只收起，不重进墙面');
      assert.equal(await page.locator('[data-wall-search][data-open]').count(), 0);
      assert.ok(await page.locator('[data-wall-tile]').count() > 0);
      await page.getByRole('button', { name:'打开搜索', exact:true }).click();
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), '搜索播放墙', '展开后直接可输入');
      const searched = page.waitForRequest(request => {
        const url = new URL(request.url());
        return url.pathname === '/api/items' && url.searchParams.get('q') === '新的关键词';
      });
      await page.getByRole('combobox', { name:'搜索播放墙' }).fill('新的关键词');
      await page.getByRole('combobox', { name:'搜索播放墙' }).press('Enter');
      await searched;
      await page.locator('[data-wall-tile]').first().waitFor();
      const returned = page.waitForRequest(request => {
        const url = new URL(request.url());
        return url.pathname === '/api/items' && url.searchParams.get('q') === '作品';
      });
      await page.getByRole('button', { name:'退出播放墙', exact:true }).click();
      await returned;
      assert.equal(new URL(page.url()).searchParams.get('q'), '作品');
      await page.goto(new URL('/trash', page.url()).href);
      await settle(page);
      assert.equal(await page.getByRole('button', { name: '进入播放墙', exact: true }).isVisible(), true);
    } finally { await opened.close() }
  });
  it('非番号作品也能切换封面与视频缩略图', async () => {
    const opened = await openItemPage(browser, '/', VIEWPORTS[0]!, { ready: '[data-media-card]' });
    const { page } = opened;
    try {
      await page.route(url => url.pathname === '/api/items', route => {
        const params = new URL(route.request().url()).searchParams;
        return route.fulfill({ json: { items: params.has('orient') ? [] : [{ id: 11, name: '演示作品 11', medium: 'video',
          location: 'local', is_jav: false, has_cover: true, cover_key: 'NON-JAV', has_thumb: true }], total: params.has('orient') ? 0 : 1 } });
      });
      await page.reload(); await page.locator('[data-media-card]').first().waitFor(); await enter(page);
      const toggle = page.getByRole('button', { name: '显示视频缩略图', exact: true });
      const source = () => page.locator('[data-wall-tile] img').first().getAttribute('src');
      assert.match((await source())!, /\/cover\?/);
      await toggle.click();
      assert.match((await source())!, /\/poster\?/);
      await toggle.click();
      assert.match((await source())!, /\/cover\?/);
    } finally { await opened.close() }
  });
  it('换到下一批后进出详情仍保留该批次和镜头', async () => {
    const opened = await openItemPage(browser, '/', VIEWPORTS[0]!, {
      ready: '[data-media-card]', settings: { batchSize: 180 },
    });
    const { page } = opened;
    try {
      const first = Array.from({ length: 180 }, (_, index) => ({ id: 1000 + index, name: `作品 ${index}`, medium: 'video', location: 'local', has_cover:true, cover_key:'NON-JAV' }));
      const next = [11,17,18].map(id => ({ id, name: `作品 ${id}`, medium: 'video', location: 'local', has_cover:true, cover_key:'NON-JAV' }));
      const works = [...first, ...next];
      await page.route(url => url.pathname === '/api/items', route => {
        const params = new URL(route.request().url()).searchParams;
        if (params.has('orient')) return route.fulfill({ json: { items: [], total: 0 } });
        const offset = Number(params.get('offset') || 0);
        const end = offset + Number(params.get('limit') || first.length);
        return route.fulfill({ json: { items: works.slice(offset, end), total: works.length, has_more: end < works.length } });
      });
      await page.goto(new URL('/wall?returnTo=%2F', page.url()).href);
      await page.locator('[data-wall-tile]').first().waitFor();
      for (const viewport of VIEWPORTS) {
        await page.setViewportSize({ width:viewport.width, height:viewport.height });
        const controls = await page.locator('[data-video-wall]').evaluate(root => {
          const back = root.querySelector('[data-wall-back]')!, refresh = root.querySelector('[data-wall-refresh] button')!;
          const a = back.getBoundingClientRect(), b = refresh.getBoundingClientRect();
          return { back:[a.width,a.height,a.top], refresh:[b.width,b.height,b.top], gap:b.left - a.right,
            backgrounds:[getComputedStyle(back).backgroundColor,getComputedStyle(refresh).backgroundColor],
            radii:[getComputedStyle(back).borderRadius,getComputedStyle(refresh).borderRadius],
            glyph:refresh.querySelector('use')?.getAttribute('href'), text:refresh.textContent?.trim() };
        });
        assert.deepEqual(controls.back, controls.refresh);
        assert.equal(controls.gap, 8); assert.equal(controls.backgrounds[0], controls.backgrounds[1]);
        assert.deepEqual(controls.radii, ['50%','50%']); assert.equal(controls.glyph, '#i-shuffle'); assert.equal(controls.text, '');
      }
      await page.getByRole('button', { name: '换一批', exact: true }).click();
      await page.waitForFunction(() => !!document.querySelector('[data-wall-id="11"]'));
      await page.locator('[data-video-wall][data-refreshing]').waitFor({ state: 'hidden' });
      const ids = () => page.locator('[data-wall-id]').evaluateAll(nodes => [...new Set(nodes.map(node => (node as HTMLElement).dataset.wallId))].sort());
      assert.ok((await ids()).includes('11'));
      await page.locator('[data-wall-id="11"]').first().dispatchEvent('click');
      await page.locator('[data-wall-focus][data-wall-active-id="11"]').waitFor();
      await page.evaluate(async () => {
        for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
      });
      const position = await camera(page), visibleIds = await ids();
      await page.getByRole('button', { name: '详情', exact: true }).click();
      await page.locator('#stage[open] [data-item-side]').waitFor();
      await page.keyboard.press('Escape'); await page.locator('#stage[open]').waitFor({ state: 'hidden' });
      await page.waitForURL(url => url.pathname === '/wall');
      await page.locator('[data-video-wall]').waitFor({ state: 'visible' });
      await page.locator('[data-wall-tile]').first().waitFor();
      await page.evaluate(async () => {
        for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
      });
      assert.deepEqual(await ids(), visibleIds);
      assert.deepEqual(await camera(page), position);
    } finally { await opened.close() }
  });
  it('真实演示短片在墙内播放，展开后固定镜头，详情认领同一实例', async () => {
    const opened = await visit(browser, '/', VIEWPORTS[0]!);
    const { page } = opened;
    try {
      await page.locator('[data-media-card]').first().waitFor();
      await addWallCovers(page);
      await enter(page); await pick(page);
      await page.getByRole('button', { name: '播放', exact: true }).click();
      await page.waitForFunction(() => {
        const video = document.querySelector<HTMLVideoElement>('[data-wall-player] video');
        return !!video && video.readyState >= 2 && !video.paused && video.currentTime > 0;
      }, undefined, { timeout: 30_000 });
      const playingStyle = await page.locator('[data-wall-focus]').evaluate(root => {
        return { art:getComputedStyle(root.querySelector('[data-wall-scene]')!).visibility,
          controlsInDetails:!!root.querySelector('[data-wall-details-panel] [data-wall-focus-actions]'),
          overlays:[...root.querySelectorAll('[data-player-stats-button],[data-player-net],[data-player-stats]')].map(node => getComputedStyle(node).display) };
      });
      assert.equal(playingStyle.art, 'hidden');
      assert.equal(playingStyle.controlsInDetails, true);
      assert.equal(playingStyle.overlays.length, 3); assert.ok(playingStyle.overlays.every(value => value === 'none'));
      await page.getByRole('button', { name:'暂停', exact:true }).click();
      await page.waitForFunction(() => document.querySelector<HTMLVideoElement>('[data-wall-player] video')?.paused);
      await page.getByRole('button', { name:'播放', exact:true }).click();
      await page.waitForFunction(() => !document.querySelector<HTMLVideoElement>('[data-wall-player] video')?.paused);
      await page.evaluate(() => {
        const video = document.querySelector('[data-wall-player] video')!;
        video.setAttribute('data-wall-instance', 'same');
      });
      const position = await camera(page);
      const viewport = (await page.locator('[data-wall-viewport]').boundingBox())!;
      await page.mouse.move(viewport.x + 8, viewport.y + viewport.height / 2);
      await page.mouse.wheel(0, -300);
      await settle(page);
      assert.deepEqual(await camera(page), position);
      assert.equal(await page.locator('[data-wall-player] video[data-wall-instance="same"]').count(), 1);
      await page.getByRole('button', { name: '详情', exact: true }).click();
      await page.locator('#stage video[data-wall-instance="same"]').waitFor();
      await page.keyboard.press('Escape');
      await page.locator('#stage[open]').waitFor({ state: 'hidden' });
    } finally { await opened.close() }
  });
  it('搜索无结果时保留返回和工具，清空搜索可继续浏览', async () => {
    const opened = await visit(browser, '/wall?q=不会匹配的查询', VIEWPORTS[0]!);
    const { page } = opened;
    try {
      await page.locator('[data-wall-empty]').waitFor();
      await addWallCovers(page);
      assert.equal(await page.locator('[data-wall-tile]').count(), 0);
      assert.equal(await page.getByRole('button', { name:'退出播放墙' }).isVisible(), true);
      assert.equal(await page.getByRole('button', { name:'清除筛选', exact:true }).isVisible(), true);
      await page.getByRole('button', { name:'打开搜索', exact:true }).click();
      await page.getByRole('combobox', { name:'搜索播放墙' }).fill('');
      await page.getByRole('combobox', { name:'搜索播放墙' }).press('Enter');
      await page.locator('[data-wall-tile]').first().waitFor();
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });
  it('读取失败留在墙内并可原地重试', async () => {
    const opened = await visit(browser, '/', VIEWPORTS[0]!);
    const { page } = opened;
    try {
      await page.locator('[data-media-card]').first().waitFor();
      let fail = true;
      await page.route(url => url.pathname === '/api/items', route => fail
        ? route.fulfill({ status:500, json:{ error:'预览读取失败' } }) : route.continue());
      await page.goto(new URL('/wall?q=不会匹配的查询', page.url()).href);
      await page.locator('[data-wall-error]').waitFor();
      assert.equal(await page.getByRole('button', { name:'退出播放墙' }).isVisible(), true);
      fail = false;
      await page.getByRole('button', { name:'立即重试', exact:true }).click();
      await page.locator('[data-wall-empty]').waitFor();
      assert.equal(await page.locator('[data-wall-error]').count(), 0);
    } finally { await opened.close() }
  });
});
