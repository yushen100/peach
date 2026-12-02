import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { Browser } from 'playwright-core';
import { launch, settle, visit, VIEWPORTS, requiredEnv } from './harness.ts';
import { ITEM, openItemPage } from './item-fixture.ts';
import { DETAIL, openFollowFeed } from './follow-fixture.ts';
import { openPanel } from './settings-fixture.ts';
import { JAV_DETAIL, mockJavDetail } from './jav-detail-fixture.ts';

describe('规范路由与设置历史', () => {
  let browser: Browser;
  before(async () => { browser = await launch() });
  after(async () => { await browser.close() });
  it('统计作品框选后跨页保留所选，返回后仍可取消', { timeout: 60000 }, async () => {
    const opened = await visit(browser, '/stats?tab=coverage&metric=creator&state=present&limit=10', VIEWPORTS[0]!, async page => {
      await page.route(url => url.pathname === '/api/stats/items', route => {
        const second = new URL(route.request().url()).searchParams.get('page') === '2';
        if (new URL(route.request().url()).searchParams.get('q')) {
          return route.fulfill({ json: { page: 1, total: 0, items: [] } });
        }
        const items = Array.from({ length: second ? 1 : 10 }, (_, index) => ({
          id: second ? 11 : index + 1, name: second ? '第二页作品' : '作品 ' + (index + 1), location: 'local',
        }));
        return route.fulfill({ json: { page: second ? 2 : 1, total: 11, items } });
      });
    });
    try {
      const { page } = opened;
      const start = page.getByRole('link', { name: '作品 1', exact: true });
      const end = page.getByRole('link', { name: '作品 3', exact: true });
      await start.scrollIntoViewIfNeeded();
      const from = await start.boundingBox(), to = await end.boundingBox();
      assert.ok(from && to);
      await page.mouse.move(from.x + 5, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(to.x + 12, to.y + to.height / 2, { steps: 8 });
      await page.mouse.up();
      const selected = page.locator('tbody tr[data-board-selected]');
      await selected.nth(2).waitFor();
      const keys = () => selected.evaluateAll(rows => rows.map(row => row.getAttribute('data-key')));
      assert.deepEqual(await keys(), ['library:1', 'library:2', 'library:3']);
      await page.getByRole('button', { name: '下一页', exact: true }).click();
      await page.getByRole('link', { name: '第二页作品', exact: true }).waitFor();
      assert.match(await page.locator('[data-selection-dock]:visible').innerText(), /已选 3 部作品/);
      await page.getByRole('button', { name: '上一页', exact: true }).click();
      await selected.nth(2).waitFor();
      assert.deepEqual(await keys(), ['library:1', 'library:2', 'library:3']);
      await start.focus();
      await page.keyboard.press('Escape');
      await selected.first().waitFor({ state: 'hidden' });
      await page.getByRole('button', { name: '下一页', exact: true }).click();
      await page.getByRole('link', { name: '第二页作品', exact: true }).waitFor();
      const search = page.locator('[data-table-surface]').getByRole('toolbar').getByRole('searchbox', { name: '搜索作品' });
      await search.fill('无匹配示例');
      await page.getByText('没有找到匹配的作品', { exact: true }).waitFor();
      assert.equal(new URL(page.url()).searchParams.has('page'), false);
      assert.equal(await search.evaluate(element => element === document.activeElement), true);
      await search.press('Escape');
      await start.waitFor();
    } finally { await opened.close() }
  });

  for (const viewport of VIEWPORTS) {
    it(`${viewport.name} 未抽帧作品清单可刷新，后退恢复统计页签`, { timeout: 60000 }, async () => {
      const id = Number(requiredEnv('PEACH_E2E_ITEM'));
      const opened = await visit(browser, '/stats', viewport, async page => {
        await page.route('**/api/stats', async route => {
          const report = await (await route.fetch()).json();
          await route.fulfill({ json: { ...report, attribution: { ...report.attribution, videos: 1, thumb: 0 } } });
        });
        await page.route(url => url.pathname === '/api/stats/items'
          && url.searchParams.get('field') === 'thumb' && url.searchParams.get('state') === 'missing',
        route => route.fulfill({ json: { page: 1, total: 1, items: [
          { id, name: 'coverage-example.mp4', code: null, catalog_title: null, location: 'local' },
        ] } }));
      });
      const { page } = opened;
      try {
        const tabs = page.getByRole('tablist', { name: '统计视图' });
        const coverage = tabs.getByRole('tab', { name: /内容标签/ });
        await coverage.click();
        const missing = page.getByRole('link', { name: '未抽帧 1', exact: true });
        await missing.click();
        const item = page.getByRole('link', { name: 'coverage-example.mp4', exact: true });
        await item.waitFor();
        await page.reload();
        await item.waitFor();
        assert.equal(await item.getAttribute('href'), `/assets/${id}`);
        await page.goBack();
        await missing.waitFor();
        assert.equal(await coverage.getAttribute('aria-selected'), 'true');
        assert.equal(new URL(page.url()).searchParams.has('metric'), false);
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close() }
    });

    it(`${viewport.name} 关注添加页签与空状态站内链接保留当前文档`, { timeout: 60000 }, async () => {
      const opened = await visit(browser, '/subscriptions', viewport, async page => {
        await page.route('**/api/follow?summary=1', route => route.fulfill({ json: {
          sources: [], counts: {}, author_aliases: [], alias_suggestions: [], suggestions: [],
        } }));
        await page.route('**/api/follow/credentials', route => route.fulfill({ json: { providers: [] } }));
        await page.route('**/api/feeds', route => route.fulfill({ json: { sources: [], unread: 0 } }));
        await page.route('**/api/stats', async route => {
          const report = await (await route.fetch()).json();
          await route.fulfill({ json: { ...report, by_loc: [] } });
        });
      });
      const { page } = opened;
      try {
        const add = page.getByRole('button', { name: '添加关注', exact: true });
        await add.waitFor();
        const timeOrigin = await page.evaluate(() => performance.timeOrigin);
        const documents: string[] = [];
        page.on('request', request => { if (request.isNavigationRequest()) documents.push(request.url()) });
        await page.evaluate(() => Object.assign(window, { followOverview: document.querySelector('[aria-label="关注概览"]') }));
        await add.click();
        await page.getByRole('combobox', { name: '来源链接、名字或 id', exact: true }).waitFor();
        assert.equal(new URL(page.url()).searchParams.get('tab'), 'add');
        assert.equal(await page.evaluate(() => (window as unknown as { followOverview: Element }).followOverview
          === document.querySelector('[aria-label="关注概览"]')), true, '页签切换保留页面宿主');
        await page.getByRole('tab', { name: '关注列表', exact: true }).click();
        await add.waitFor();
        await page.getByRole('link', { name: '统计', exact: true }).click();
        await page.getByRole('link', { name: '添加关注', exact: true }).click();
        await page.getByRole('combobox', { name: '来源链接、名字或 id', exact: true }).waitFor();
        await page.goBack();
        await page.getByRole('link', { name: '添加关注', exact: true }).waitFor();
        assert.equal(new URL(page.url()).pathname, '/stats');
        await page.goForward();
        await page.getByRole('combobox', { name: '来源链接、名字或 id', exact: true }).waitFor();
        assert.equal(await page.evaluate(() => performance.timeOrigin), timeOrigin);
        assert.deepEqual(documents, [], '页签、站内链接与历史切换均不请求新文档');
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close() }
    });

    it(`${viewport.name} SPA 作品导航采用接口规范番号并保留历史上下文`, { timeout: 60000 }, async () => {
      const opened = await visit(browser, '/', viewport);
      const { page } = opened;
      try {
        await mockJavDetail(page);
        let details = 0;
        await page.route(/\/api\/jav\/detail\?/, route => {
          details++;
          return route.fulfill({ json: JAV_DETAIL });
        });
        const depth = await page.evaluate(() => history.length);
        await page.evaluate(async () => {
          const entry = '/dist/peach-app.js';
          (await import(entry)).peachHistory.push('/works/exm001?t=42#sample');
        });
        await page.waitForURL('**/works/EXM-001?t=42#sample');
        await page.locator('[data-jav-info] h1').waitFor();
        await settle(page, '#stage');
        assert.equal(details, 1);
        assert.equal(await page.evaluate(() => history.length), depth + 1);
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close() }
    });
    it(`${viewport.name} 本地标签 ID 深链可展示聚合并刷新`, { timeout: 60000 }, async () => {
      const opened = await visit(browser, '/', viewport);
      const { page } = opened;
      try {
        const seeded = await page.request.post(new URL('/api/item-tag', page.url()).href, { data: {
          id: Number(requiredEnv('PEACH_E2E_ITEM')), operation: 'add', tag: '巨乳',
        } });
        assert.equal(seeded.status(), 200, '临时演示库创建标签身份');
        const response = await page.request.get(new URL('/api/index?kind=tags&q=巨乳&limit=1', page.url()).href);
        const data = await response.json() as { items: { entity_id: number; k: string }[] };
        const tag = data.items[0]!;
        assert.ok(tag?.entity_id > 0);
        await page.goto(new URL(`/tags/${tag.entity_id}`, page.url()).href);
        const title = page.locator('#index [data-entity-title] h2');
        await title.waitFor();
        await settle(page);
        assert.equal(await title.innerText(), tag.k);
        assert.equal(await page.locator('#index [data-profile-edit-open]').count(), 1);
        await page.reload();
        await title.waitFor();
        await settle(page);
        assert.equal(await title.innerText(), tag.k);
        assert.equal(new URL(page.url()).pathname, `/tags/${tag.entity_id}`);
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close() }
    });
    it(`${viewport.name} 保存的来源记录使用关注条目的规范地址`, { timeout: 60000 }, async () => {
      const opened = await openFollowFeed(browser, '/follow', viewport);
      const { page } = opened;
      try {
        await page.route(url => url.pathname === '/api/item', route => route.fulfill({ json: {
          id: 70010, location: 'online', medium: 'video', follow_item_id: DETAIL.media,
        } }));
        const depth = await page.evaluate(() => history.length);
        await page.evaluate(async () => {
          const entry = '/dist/peach-app.js';
          (await import(entry)).peachHistory.push('/assets/70010');
        });
        await page.waitForURL(`**/posts/${DETAIL.media}`);
        await page.locator('#stage [data-follow-detail]').waitFor();
        assert.equal(await page.evaluate(() => history.length), depth + 1);
        await page.goBack();
        await page.waitForURL(url => url.pathname === '/follow');
        await page.locator('[data-follow-list] > [data-follow-item]').first().waitFor();
      } finally { await opened.close() }
    });
    it(`${viewport.name} 设置分区返回同一份列表`, { timeout: 60000 }, async () => {
      const opened = await visit(browser, '/', viewport);
      const { page } = opened;
      try {
        await page.locator('#grid [data-media-card]').first().waitFor();
        await page.evaluate(() => Object.assign(window, { routeGrid: document.querySelector('#grid .peach-react') }));
        await openPanel(page);
        await page.waitForURL('**/settings/appearance');
        const panel = page.locator('#settingsPanel');
        await panel.getByRole('tab', { name: '浏览与播放', exact: true }).click();
        await page.waitForURL('**/settings/playback');
        await panel.getByRole('button', { name: '关闭设置' }).click();
        await page.waitForURL(url => url.pathname === '/');
        await panel.waitFor({ state: 'hidden' });
        assert.ok(await page.evaluate(() => (window as unknown as { routeGrid: Element }).routeGrid === document.querySelector('#grid .peach-react')));
        await page.goForward();
        await page.waitForURL('**/settings/playback');
        await panel.getByRole('heading', { name: '浏览与播放', exact: true }).waitFor();
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close() }
    });
    it(`${viewport.name} 设置覆盖播放详情保留播放器实例`, { timeout: 60000 }, async () => {
      const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, viewport);
      const { page } = opened;
      try {
        await page.locator('#stage video.vjs-tech').waitFor({ state: 'attached' });
        await page.evaluate(() => {
          Object.assign(window, { routeVideo: document.querySelector('#stage video') });
          document.querySelector<HTMLElement>('#settingsBtn')!.click();
        });
        await page.waitForURL('**/settings/appearance');
        await page.locator('#settingsClose').dispatchEvent('click');
        await page.waitForURL(`**/assets/${ITEM.plain}`);
        await page.locator('#settingsPanel').waitFor({ state: 'hidden' });
        await settle(page);
        assert.ok(await page.evaluate(() => (window as unknown as { routeVideo: Element }).routeVideo === document.querySelector('#stage video')));
        assert.ok(await page.locator('#stage').evaluate(node => (node as HTMLDialogElement).open));
      } finally { await opened.close() }
    });
  }
});
