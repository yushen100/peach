import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Browser } from 'playwright-core';
import { installDesignBrowser } from './design-fixture.ts';
import { layout, settle, visit, VIEWPORTS } from './harness.ts';
import { verifyColumnContentWidth } from './table-preferences-fixture.ts';

describe('配置中的系统诊断', () => {
  let browser: Browser;
  installDesignBrowser(next => { browser = next; });
  it('通知按正封比例取景，悬停后点卡片空白可打开作品', async () => {
    const opened = await visit(browser, '/jav?tab=discover', VIEWPORTS[0]!, async page => {
      await page.route('**/api/player/recent', route => route.fulfill({ json: { items: [{
        id: 55001, key: 'item:55001', kind: 'item', code: 'EXM-001', name: '续播样本',
        is_jav: true, has_cover: true, duration: 1000, position: { seconds: 120, updated_at: 1 }, tags: ['演示标签'],
        poster_box: { x0: 776, y0: 0, x1: 1480, y1: 1000, px: [1480, 1000], method: 'fold' },
      }] } }));
      await page.route('**/cover?*', route => route.fulfill({ contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="1480" height="1000"><rect width="1480" height="1000" fill="navy"/><rect x="776" width="704" height="1000" fill="teal"/></svg>' }));
    });
    try {
      const { page } = opened;
      await page.emulateMedia({ colorScheme: 'light' });
      await page.locator('#notificationCenter').click();
      await page.locator('[data-notification-categories] button').filter({ hasText: '观看' }).click();
      const card = page.locator('[data-notification-presentation="resume"]');
      const cover = card.locator('img.panel');
      await cover.waitFor();
      const share = await cover.evaluate((img: HTMLImageElement) => {
        const frame = img.closest('[data-media-pic]')!.getBoundingClientRect();
        const picture = img.getBoundingClientRect();
        const [, right, , left] = img.style.getPropertyValue('--panel-clip').trim().split(/\s+/).map(parseFloat);
        const painted = Math.min(picture.right - picture.width * right! / 100, frame.right)
          - Math.max(picture.left + picture.width * left! / 100, frame.left);
        return painted / frame.width;
      });
      assert.ok(share > 0.9, `正封实际覆盖宽度为 ${share}`);
      const title = card.locator('[data-notification-title]');
      const tag = card.locator('[data-notification-tags] a');
      const chip = tag.locator(':scope > span');
      const resting = await chip.evaluate(node => getComputedStyle(node).backgroundColor);
      const restingText = await chip.evaluate(node => getComputedStyle(node).color);
      const restingCard = await card.evaluate(node => getComputedStyle(node).backgroundColor);
      for (const link of [title, tag]) {
        await link.hover();
        assert.equal(await link.evaluate(node => getComputedStyle(node).textDecorationLine), 'none');
      }
      assert.notEqual(await chip.evaluate(node => getComputedStyle(node).backgroundColor), resting);
      assert.notEqual(await chip.evaluate(node => getComputedStyle(node).color), restingText);
      await card.evaluate(node => Promise.allSettled(node.getAnimations().map(animation => animation.finished)));
      assert.equal(await card.evaluate(node => getComputedStyle(node).backgroundColor), restingCard);
      await page.mouse.move(0, 0);
      await card.evaluate(node => Promise.allSettled(node.getAnimations().map(animation => animation.finished)));
      const background = await card.evaluate(node => getComputedStyle(node).backgroundColor);
      const box = (await card.boundingBox())!;
      const position = { x: box.width - 8, y: 8 };
      await card.hover({ position });
      await page.waitForFunction(before => getComputedStyle(document.querySelector('[data-notification-presentation="resume"]')!).backgroundColor !== before, background);
      await card.click({ position });
      await page.waitForURL('**/assets/55001');
    } finally { await opened.close(); }
  });

  it('通知已读按钮的共享悬停底色沿用按钮圆角', async () => {
    const opened = await visit(browser, '/settings/diagnostics', VIEWPORTS[0]!, async page => {
      await page.route('**/api/background-issues', route => route.fulfill({ json: { issues: [{
        key: 'notification-hover', title: '待处理通知样本', href: '/settings/diagnostics', link_label: '查看诊断',
        since: null, noticed_at: '2026-11-28T00:04:00Z', retry: null, retry_available: false,
      }] } }));
    });
    try {
      const { page } = opened;
      await page.locator('#notificationCenter').click();
      const menu = page.getByRole('dialog', { name: '通知中心' });
      await menu.locator('[data-notification-categories] button').filter({ hasText: '待处理' }).click();
      const button = menu.getByRole('button', { name: '将这条标为已读' });
      await button.hover();
      const pane = menu.locator('[data-moving-surface="hover"]');
      await pane.waitFor();
      assert.equal(await pane.evaluate(node => getComputedStyle(node).borderRadius),
        await button.evaluate(node => getComputedStyle(node).borderRadius));
    } finally { await opened.close(); }
  });

  it('撤销全部已读只恢复本次操作的通知，且通知面板打开时可点撤销', async () => {
    const titles = ['先标记的事项', '批量标记的事项'];
    const opened = await visit(browser, '/settings/diagnostics', VIEWPORTS[1]!, async page => {
      await page.route('**/api/background-issues', route => route.fulfill({ json: {
        issues: titles.map((title, index) => ({
          key: `notice-${index}`, title, href: '/settings/diagnostics', link_label: '查看诊断',
          since: null, noticed_at: '2026-11-28T00:04:00Z', retry: null, retry_available: false,
        })),
      } }));
    });
    try {
      const { page } = opened;
      await page.locator('#notificationCenter').click();
      const menu = page.locator('[data-notification-menu]');
      const earlier = menu.locator('[data-notification-card]').filter({ hasText: titles[0] });
      const later = menu.locator('[data-notification-card]').filter({ hasText: titles[1] });
      await earlier.getByRole('button', { name: '将这条标为已读' }).click();
      await earlier.waitFor({ state: 'hidden' });
      await menu.getByRole('button', { name: '全部标为已读' }).click();
      await later.waitFor({ state: 'hidden' });
      const receipt = page.locator('#toasts [data-sonner-toast][data-front="true"]');
      await receipt.getByRole('button', { name: '撤销' }).click();
      await later.waitFor();
      assert.equal(await earlier.count(), 0);
      await receipt.getByText('已撤销', { exact: true }).waitFor();
    } finally { await opened.close(); }
  });

  it('显示系统自动保留的启动诊断', async () => {
    const opened = await visit(browser, '/settings/diagnostics', VIEWPORTS[0]!, async page => {
      await page.route('**/api/diagnostics/startup', route => route.fulfill({ json: { available: true, pending: false,
        capture: { status: 'failed', started_at: 1795824338000, stages: [{ role: 'web', stage: 'bind_listener',
          status: 'failed', elapsed_ms: 42 }] } } }));
    });
    try {
      const section = opened.page.locator('#diagnostics-startup');
      await section.getByRole('button', { name: '最近一次启动记录', exact: true }).click();
      await section.getByText(/绑定服务端口.*42/).waitFor();
      assert.equal(await section.getByRole('button', { name: '记录下次启动', exact: true }).count(), 0);
    } finally { await opened.close(); }
  });
  for (const viewport of VIEWPORTS) {
    it(`方形站标、状态标签与可识别的作品表格（${viewport.name}）`, { timeout: 60_000 }, async () => {
      const opened = await visit(browser, '/settings/diagnostics', viewport, async page => {
        await page.route('**/api/diagnostics', async route => {
          const report = await (await route.fetch()).json();
          report.sources.find((source: { source: string }) => source.source === 'minnano-av').status = 'ok';
          report.checks.media_mounts = { label: '媒体挂载', status: 'warning', reason: '媒体目录不存在',
            action: '检查媒体目录', target: '/settings/library', details: {} };
          report.library.groups.cover = { label: '缺封面', status: 'ok', count: 31, truncated: false,
            items: Array.from({ length: 31 }, (_, index) => ({ id: index + 1, code: null,
              title: index === 1 ? `演示条目 2 ${'很长的片名'.repeat(40)}` : `演示条目 ${index + 1}`, name: `演示文件 ${index + 1}.mp4`,
              path: `R:\\Media\\演示文件 ${index + 1}.mp4`, location: 'local', duration: 123, size: 1048576 })) };
          await route.fulfill({ json: report });
        });
      });
      try {
        const { page } = opened;
        await page.locator('#diagnostics-sessions > details > summary').click();
        const icon = page.locator('[data-diagnostic-source="minnano-av"] img');
        await icon.waitFor();
        assert.equal(await icon.evaluate(node => getComputedStyle(node).borderRadius), '0px');
        const badge = page.locator('[data-diagnostic-check="media_mounts"] [data-diagnostic-status="warning"]');
        await badge.waitFor();
        assert.notEqual(await badge.evaluate(node => getComputedStyle(node).backgroundColor), 'rgba(0, 0, 0, 0)');
        await page.getByRole('button', { name: '缺封面 · 31 项', exact: true }).click();
        const table = page.getByRole('grid', { name: '缺封面', exact: true });
        await table.waitFor();
        assert.equal(await table.getByRole('row').count(), 21);
        const actionsColumn = table.getByRole('columnheader', { name: /^操作(?: |$)/ });
        const actionsIndex = await actionsColumn.evaluate(node => (node as HTMLTableCellElement).cellIndex);
        await table.locator('tbody tr').first().locator('td, th').nth(actionsIndex)
          .getByRole('button', { name: '忽略「演示条目 1」的问题', exact: true }).waitFor();
        assert.ok((await table.innerText()).includes('演示文件 1.mp4'));
        assert.ok((await table.innerText()).includes('R:\\Media\\演示文件 1.mp4'));
        await verifyColumnContentWidth(table, 'path', '[data-middle-truncate]');
        // 长标题折到第二行截尾，全名在悬停提示里；媒体库格带图标。
        const longTitle = table.locator('[data-health-title]').nth(1);
        assert.ok((await longTitle.getAttribute('title'))?.endsWith('很长的片名'));
        const clamp = await longTitle.evaluate(node => {
          const text = node.querySelector('span > span')!;
          return { height: text.getBoundingClientRect().height, line: parseFloat(getComputedStyle(text).lineHeight),
            clipped: text.scrollHeight > text.clientHeight };
        });
        assert.ok(clamp.clipped, '长标题没有被截断');
        assert.ok(clamp.height <= clamp.line * 2 + 1, `标题高 ${clamp.height}px，超过两行`);
        assert.equal(await table.getByRole('row').nth(1).locator('[data-source-mark]').count(), 1);
        const pagination = page.getByRole('navigation', { name: '缺封面分页' });
        await pagination.getByRole('button', { name: '下一页', exact: true }).click();
        assert.equal(await table.getByRole('row').count(), 12);
        assert.ok((await table.innerText()).includes('演示条目 21'));
        assert.ok((await layout(page)).scrollWidth <= viewport.width);
        assert.deepEqual(opened.problems, []);
        await page.goto(new URL('/sources', page.url()).href);
        const settingsIcon = page.locator('#source-mgstage summary img');
        await settingsIcon.waitFor();
        assert.equal(await settingsIcon.evaluate(node => getComputedStyle(node).borderRadius), '0px');
      } finally { await opened.close(); }
    });
    it(`配置导航停在搜索栏下方，分区切换保持正文可见（${viewport.name}）`, { timeout: 60_000 }, async () => {
      let measured = 0;
      const opened = await visit(browser, '/settings/diagnostics', viewport, async page => {
        await page.route('**/api/configuration/storage/measure', async route => {
          measured++;
          await route.continue();
        });
      });
      try {
        const { page } = opened;
        await page.locator('#diagnostics-sessions').waitFor();
        await settle(page);
        await page.evaluate(() => window.scrollTo(0, 650));
        const nav = page.getByRole('tablist', { name: '配置分区' });
        const pinned = await nav.evaluate(element => ({ nav: element.getBoundingClientRect().top,
          search: document.querySelector('.top')!.getBoundingClientRect().bottom }));
        assert.ok(pinned.nav >= pinned.search + 7, JSON.stringify(pinned));
        assert.ok(pinned.nav <= pinned.search + 9, JSON.stringify(pinned));
        await nav.getByRole('tab', { name: '网络与访问', exact: true }).click();
        await settle(page);
        const visible = await page.locator('.ui-board-group-active').evaluate(element => ({ panel: element.getBoundingClientRect().top,
          nav: document.querySelector('.ui-board-local-nav')!.getBoundingClientRect().bottom,
          search: document.querySelector('.top')!.getBoundingClientRect().bottom }));
        assert.ok(visible.panel >= (viewport.mobile ? visible.nav : visible.search), JSON.stringify(visible));
        assert.equal(measured, 0);
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close(); }
    });
    it(`诊断深链等待时保留分区与正文布局（${viewport.name}）`, { timeout: 60_000 }, async () => {
      const opened = await visit(browser, '/settings/library', viewport);
      let release!: () => void;
      const gate = new Promise<void>(resolve => { release = resolve; });
      try {
        const { page } = opened;
        await page.route('**/api/diagnostics', async route => { await gate; await route.continue(); });
        await page.goto(new URL('/settings/diagnostics', page.url()).href);
        const panel = page.locator('.ui-board-group-active');
        const skeleton = panel.locator('[data-skeleton="diagnostics"]');
        await skeleton.waitFor();
        await page.getByRole('tab', { name: '系统诊断', selected: true }).waitFor();
        assert.equal(await panel.locator('section[aria-label="媒体库与目录"]').count(), 0);
        assert.equal(await skeleton.getAttribute('aria-busy'), 'true');
        assert.equal(await panel.locator('article[data-diagnostic-source]').count(), 0);
        const pending = await panel.evaluate(element => {
          const body = element.getBoundingClientRect();
          return { x: body.x, width: body.width, height: body.height };
        });
        assert.ok(pending.width > 0 && pending.height > 0, `诊断分区等待态不可见：${JSON.stringify(pending)}`);
        release();
        await page.getByRole('tab', { name: '系统诊断', selected: true }).waitFor();
        await page.locator('#diagnostics-sessions').waitFor();
        await settle(page);
        await skeleton.waitFor({ state: 'detached' });
        const ready = await panel.boundingBox();
        assert.ok(Math.abs(ready!.x - pending.x) <= 1, JSON.stringify({ pending, ready }));
        assert.ok(Math.abs(ready!.width - pending.width) <= 1, JSON.stringify({ pending, ready }));
        assert.deepEqual(opened.problems, []);
      } finally { release(); await opened.close(); }
    });
    it(`入口、错误层级与来源卡片（${viewport.name}）`, { timeout: 60_000 }, async () => {
      const opened = await visit(browser, '/settings/library', viewport);
      try {
        const { page } = opened;
        await page.route('**/api/diagnostics', async route => {
          const report = await (await route.fetch()).json();
          for (const source of report.sources) {
            source.status = source.source === 'minnano-av' ? 'warning' : source.source === 'javdb' ? 'stale' : 'unchecked';
          }
          report.checks.media_mounts = { label: '媒体挂载', status: 'warning', reason: '本地磁盘：目录不存在',
            action: '检查媒体目录与挂载状态', target: '/settings/library', details: {} };
          await route.fulfill({ json: report });
        });
        await page.getByRole('tab', { name: '系统诊断', exact: true }).click();
        await page.locator('section[aria-label="来源会话"]').waitFor();
        await settle(page);
        assert.equal(new URL(page.url()).pathname, '/settings/diagnostics');
        const toc = page.getByRole('navigation', { name: '本页目录', exact: true });
        const toggle = toc.getByRole('button', { name: '本页目录', exact: true });
        if (viewport.mobile) {
          assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
          await toggle.click();
          assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
        }
        await toc.getByRole('link', { name: '来源会话', exact: true }).click();
        if (viewport.mobile) assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        assert.equal(new URL(page.url()).hash, '#diagnostics-sessions');
        await settle(page);
        const sessions = page.locator('#diagnostics-sessions');
        const source = sessions.locator(':scope > article').first();
        assert.equal(await sessions.locator(':scope > article').count(), 2);
        assert.equal(await source.getAttribute('data-diagnostic-source'), 'minnano-av');
        await sessions.getByRole('link', { name: '打开来源和凭证' }).waitFor();
        const sessionDetails = source.getByRole('button', { name: '会话详情', exact: true });
        assert.equal(await sessionDetails.getAttribute('aria-expanded'), 'false');
        await sessionDetails.focus();
        await sessionDetails.press('Enter');
        assert.equal(await sessionDetails.getAttribute('aria-expanded'), 'true');
        const other = sessions.locator('summary').filter({ hasText: /其他来源 ·/ });
        const folded = sessions.locator('details > div article').first();
        assert.equal(await other.getAttribute('aria-expanded'), 'false');
        assert.equal(await folded.isVisible(), false);
        assert.ok(await source.locator('img').getAttribute('src'));
        const shape = await source.evaluate(element => {
          const next = element.nextElementSibling!;
          return { gap: next.getBoundingClientRect().top - element.getBoundingClientRect().bottom,
            background: getComputedStyle(element.firstElementChild!).backgroundColor };
        });
        assert.ok(shape.gap >= 12);
        assert.notEqual(shape.background, 'rgba(0, 0, 0, 0)');
        await other.click();
        await folded.waitFor();
        const row = page.locator('[data-diagnostic-check="media_mounts"]');
        await row.waitFor();
        const shown = await row.evaluate(element => {
          const title = element.querySelector('h3')!;
          const reason = element.querySelector('[data-check-reason]')!;
          const button = element.querySelector('a[href]')!;
          const box = element.getBoundingClientRect();
          const action = button.getBoundingClientRect();
          return { titleWeight: getComputedStyle(title).fontWeight, reasonWeight: getComputedStyle(reason).fontWeight,
            titleSize: getComputedStyle(title).fontSize, reasonSize: getComputedStyle(reason).fontSize,
            middle: Math.abs((box.top + box.bottom - action.top - action.bottom) / 2),
            right: box.right - action.right };
        });
        assert.ok(shown.titleWeight !== shown.reasonWeight || shown.titleSize !== shown.reasonSize);
        if (!viewport.mobile) {
          assert.ok(shown.middle <= 2, JSON.stringify(shown));
          assert.ok(shown.right <= 24, JSON.stringify(shown));
        }
        assert.ok((await layout(page)).scrollWidth <= viewport.width);
        await page.locator('summary').filter({ hasText: /其他检查 ·/ }).click();
        const groups = page.locator('[data-diagnostic-group]');
        assert.ok(await groups.count() > 1);
        const grouping = await groups.first().evaluate(element => {
          const heading = element.querySelector('h3')!;
          const card = heading.nextElementSibling!;
          const item = card.querySelector('h4')!;
          return { title: parseFloat(getComputedStyle(heading).fontSize), item: parseFloat(getComputedStyle(item).fontSize),
            background: getComputedStyle(card).backgroundColor, gap: element.nextElementSibling!.getBoundingClientRect().top - element.getBoundingClientRect().bottom };
        });
        assert.ok(grouping.title > grouping.item);
        assert.notEqual(grouping.background, 'rgba(0, 0, 0, 0)');
        assert.ok(grouping.gap >= 20);
        assert.deepEqual(opened.problems, []);
        await page.reload();
        await page.getByRole('tab', { name: '系统诊断', selected: true }).waitFor();
        await page.locator('section[aria-label="来源会话"]').waitFor();
      } finally { await opened.close(); }
    });
  }
});
