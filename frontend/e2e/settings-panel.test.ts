/* 设置面板（`settings-panel` 岛，ADR-0031）：开合与焦点、每一类设置改完立刻生效并落到该去的地方。
 * 写接口的桩在 `settings-fixture.ts`；面板的版式与像素由 `design-settings.test.ts` 量，这里只写行为。 */
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import type { Browser, BrowserContext, Page } from 'playwright-core';

import { launch, layout, requiredEnv, settle, visit, VIEWPORTS } from './harness.ts';
import { openHome, openPanel, ORDER, PANEL, stubServer, type Server } from './settings-fixture.ts';

const DESKTOP = VIEWPORTS.find((viewport) => !viewport.mobile)!;
const MOBILE = VIEWPORTS.find((viewport) => viewport.mobile)!;

/** 等到条件成立，最多五秒。 */
async function until(page: Page, condition: () => boolean, message: string): Promise<void> {
  for (let tries = 0; tries < 100 && !condition(); tries += 1) await page.waitForTimeout(50);
  assert.ok(condition(), message);
}

/** 等到 `path` 收到一次带 `key` 的写入，返回那一次的请求体。 */
async function posted(page: Page, server: Server, path: string, key: string): Promise<Record<string, unknown>> {
  const find = () => server.posts.find((post) => post.path === path && key in post.body);
  await until(page, () => !!find(), `${path} 没有收到 ${key} 的写入`);
  return find()!.body;
}

const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('peach.settings.v1') || '{}'));

async function pick(page: Page, field: string, value: string): Promise<void> {
  await page.locator(`${field} button[aria-haspopup="listbox"]`).click();
  await page.getByRole('listbox').locator(`[data-select-option="${value}"]`).click();
}

/** 自建一份上下文：起始设置只在本地还没有时写一次，刷新之后不会被冲掉。 */
async function persistentContext(browser: Browser): Promise<BrowserContext> {
  const context = await browser.newContext({
    viewport: { width: DESKTOP.width, height: DESKTOP.height }, reducedMotion: 'reduce', colorScheme: 'light',
  });
  await context.addInitScript(() => {
    if (!localStorage.getItem('peach.settings.v1')) {
      localStorage.setItem('peach.settings.v1', JSON.stringify({ detailAutoplay: false }));
    }
  });
  return context;
}

describe('设置面板', () => {
  let browser: Browser;
  before(async () => { browser = await launch() });
  after(async () => { await browser?.close() });

  it('持久标注开关不自动加载工具，明确开启仅在当前页面有效', { timeout: 60_000 }, async () => {
    let loads = 0;
    const opened = await visit(browser, '/', DESKTOP, async (page) => {
      await page.addInitScript(() => localStorage.setItem('peach.agentation', 'on'));
      await page.route('**/dev/agentation.js', (route) => {
        loads += 1;
        return route.fulfill({ contentType: 'application/javascript', body: 'document.body.dataset.annotationTool = "ready";' });
      });
    });
    const { page } = opened;
    try {
      await page.waitForFunction(() => localStorage.getItem('peach.agentation') === null);
      assert.equal(loads, 0);
      assert.equal(await page.evaluate(() => localStorage.getItem('peach.agentation')), null);
      await page.goto(`${requiredEnv('PEACH_E2E_ORIGIN')}/?agentation=on`);
      await page.waitForFunction(() => document.body.dataset.annotationTool === 'ready');
      assert.equal(loads, 1);
      assert.equal(new URL(page.url()).searchParams.has('agentation'), false);
      await page.reload();
      await page.locator('#settingsBtn').waitFor({ state: 'attached' });
      await settle(page);
      assert.equal(loads, 1);
      assert.equal(await page.evaluate(() => document.body.dataset.annotationTool), undefined);
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close(); }
  });

  it('五个偏好分区各自显示对应设置，Peach 配置单独直达配置页', { timeout: 60_000 }, async () => {
    const opened = await openHome(browser);
    const { page } = opened;
    try {
      await openPanel(page);
      assert.deepEqual(await page.locator(PANEL).getByRole('tab').allTextContents(),
        ['外观与导航', '浏览与播放', 'JAV 与新作', '搜索与推荐', '内容显示']);
      for (const [name, field] of [
        ['外观与导航', '#themeSetting'], ['浏览与播放', '#detailAutoplaySetting'],
        ['JAV 与新作', '#javImageSetting'], ['搜索与推荐', '#relatedLimitSetting'], ['内容显示', '#censorSetting'],
      ]) {
        await page.locator(PANEL).getByRole('tab', { name, exact: true }).click();
        await page.locator(field!).waitFor({ state: 'visible' });
        assert.deepEqual((await layout(page)).offenders, []);
      }
      assert.equal(await page.locator(`${PANEL} #videoThumbnailSetting, ${PANEL} #followScheduleSetting`).count(), 0);
      const configuration = page.locator(PANEL).getByRole('button', { name: 'Peach 配置', exact: true });
      await configuration.click();
      await page.waitForURL((url) => url.pathname === '/settings/library');
      await page.locator(PANEL).waitFor({ state: 'hidden' });
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });

  it('顶部工具栏即时应用顺序和显隐，刷新后恢复，重置回到默认', { timeout: 60_000 }, async () => {
    const context = await persistentContext(browser);
    const page = await context.newPage();
    const problems: string[] = [];
    page.on('pageerror', error => problems.push(error.message));
    const buttons = ['immerseBtn', 'wallBtn', 'selectMode', 'density', 'notificationCenter', 'tutorialBtn'];
    const toolbar = page.locator('header.top');
    const getOrder = () => toolbar.locator('button').evaluateAll((nodes, ids) =>
      nodes.map(node => node.id).filter(id => ids.includes(id)), buttons);
    const list = page.locator('#topToolbarOrderSetting');
    const hideNotifications = list.getByRole('button', { name: '隐藏 通知中心', exact: true });
    const resetMenu = list.getByRole('button', { name: '顶部工具栏排序设置', exact: true });
    try {
      await stubServer(page);
      await page.goto(`${requiredEnv('PEACH_E2E_ORIGIN')}/`, { waitUntil: 'load' });
      await openPanel(page);
      assert.deepEqual(await getOrder(), buttons);
      assert.equal(await resetMenu.count(), 0);
      await list.locator('[data-sidebar-key="notificationCenter"][data-sidebar-move="-1"]').click();
      const reordered = ['immerseBtn', 'wallBtn', 'selectMode', 'notificationCenter', 'density', 'tutorialBtn'];
      assert.deepEqual(await getOrder(), reordered);
      await hideNotifications.click();
      const hiddenLast = ['immerseBtn', 'wallBtn', 'selectMode', 'density', 'tutorialBtn', 'notificationCenter'];
      assert.deepEqual((await stored(page)).topToolbar, { order: hiddenLast, hidden: ['notificationCenter'] });
      assert.equal(await resetMenu.count(), 0);
      await page.locator('#settingsClose').click();
      assert.equal(await toolbar.locator('#notificationCenter').isVisible(), false);
      assert.equal(await toolbar.locator('#q').isVisible(), true);
      await page.reload();
      await openPanel(page);
      assert.deepEqual(await getOrder(), hiddenLast);
      assert.equal(await hideNotifications.count(), 0);
      await list.locator('[data-sidebar-add]').click();
      assert.deepEqual(await getOrder(), hiddenLast);
      await resetMenu.click();
      await page.getByRole('button', { name: '恢复顶部工具栏默认顺序', exact: true }).click();
      assert.deepEqual(await getOrder(), buttons);
      assert.deepEqual((await stored(page)).topToolbar, { order: buttons, hidden: [] });
      await page.locator('#settingsClose').click();
      await toolbar.locator('#notificationCenter').click();
      await page.getByRole('dialog', { name: '通知中心' }).waitFor();
      assert.deepEqual(problems, []);
    } finally { await context.close(); }
  });

  it('导航下拉在弹层里显示可见的选项图标', { timeout: 60_000 }, async () => {
    const opened = await visit(browser, '/', DESKTOP, async page => {
      const server = await stubServer(page);
      server.settings.sidebarOrder = ORDER.filter(key => key !== 'follow');
    });
    const { page } = opened;
    try {
      await openPanel(page);
      const assertIcons = async (trigger: ReturnType<Page['locator']>) => {
        await trigger.scrollIntoViewIfNeeded();
        await trigger.click();
        const menu = page.getByRole('listbox');
        await menu.waitFor({ timeout: 5_000 });
        const shown = await menu.getByRole('option').evaluateAll(nodes => nodes.map(node => {
          const icon = node.querySelector('svg');
          if (!icon) return false;
          const size = icon.getBoundingClientRect();
          return size.width > 0 && size.height > 0 && getComputedStyle(icon).stroke !== 'none';
        }));
        assert.ok(shown.length > 0 && shown.every(Boolean));
        await page.keyboard.press('Escape');
        await menu.waitFor({ state: 'hidden' });
      };
      await assertIcons(page.locator('#sidebarOrderSetting button[aria-haspopup="listbox"]'));
      await assertIcons(page.getByRole('button', { name: /导航分组/ }));
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close(); }
  });

  it('齿轮打开、关闭键与 Escape 关上；焦点进来落在关闭键、Tab 在面板里转圈、关上后回到齿轮', { timeout: 60_000 }, async () => {
    const opened = await openHome(browser);
    const { page } = opened;
    try {
      await page.locator('#settingsBtn').click();
      await page.locator(`${PANEL}:not([hidden])`).waitFor({ timeout: 10_000 });
      await page.waitForFunction(() => document.activeElement?.id === 'settingsClose');
      assert.equal(await page.locator(PANEL).getAttribute('aria-modal'), 'true');
      assert.equal(await page.evaluate(() => document.body.classList.contains('settings-open')), true);

      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate((panel) => !!document.activeElement?.closest(panel), PANEL), true,
        '从第一枚往回 Tab 跳出了面板');
      assert.notEqual(await page.evaluate(() => document.activeElement?.id), 'settingsClose', '往回 Tab 没有落到最后一枚');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'settingsClose', '最后一枚往后 Tab 没有回到第一枚');

      await page.locator('#settingsClose').click();
      await page.locator(PANEL).waitFor({ state: 'hidden', timeout: 5_000 });
      await page.waitForFunction(() => document.activeElement?.id === 'settingsBtn');
      assert.equal(await page.evaluate(() => document.body.classList.contains('settings-open')), false);

      await page.locator('#settingsBtn').click();
      await page.locator(`${PANEL}:not([hidden])`).waitFor({ timeout: 10_000 });
      await page.keyboard.press('Escape');
      await page.locator(PANEL).waitFor({ state: 'hidden', timeout: 5_000 });
      await page.waitForFunction(() => document.activeElement?.id === 'settingsBtn');
      assert.deepEqual(opened.problems, []);
    } finally {
      await opened.close();
    }
  });

  it('主题选深色当场换上，刷新之后仍是深色', { timeout: 60_000 }, async () => {
    const context = await persistentContext(browser);
    try {
      const page = await context.newPage();
      await stubServer(page);
      await page.goto(`${requiredEnv('PEACH_E2E_ORIGIN')}/`, { waitUntil: 'load' });
      await settle(page);
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), false);
      await openPanel(page);
      await page.locator('#themeSetting [data-preference-choice="dark"]').click();
      await page.waitForFunction(() => document.documentElement.classList.contains('dark'));
      assert.equal((await stored(page)).theme, 'dark');

      await page.reload({ waitUntil: 'load' });
      await settle(page);
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), true, '刷新后主题没有保持');
      await openPanel(page);
      assert.equal(await page.locator('#themeSetting [data-preference-choice="dark"]').isChecked(), true, '刷新后面板里选中的不是深色');
    } finally {
      await context.close();
    }
  });

  it('改过的 SFW 快捷键按物理键位生效，原来的 Shift+S 不再切换', { timeout: 60_000 }, async () => {
    const opened = await openHome(browser);
    try {
      const page = opened.page;
      const censored = () => page.evaluate(() => document.body.classList.contains('censor'));
      await page.evaluate(() => localStorage.setItem('peach.sfw-shortcut', 'Alt+KeyH'));
      await page.reload({ waitUntil: 'load' });
      await settle(page);
      await page.locator('body').click({ position: { x: 1, y: 1 } });
      await page.keyboard.press('Shift+S');
      assert.equal(await censored(), false);
      await page.keyboard.press('Alt+KeyH');
      assert.equal(await censored(), true);
      await openPanel(page);
      await page.locator(PANEL).getByRole('tab', { name: '内容显示', exact: true }).click();
      assert.equal(await page.locator(`${PANEL} [data-shortcut-keys]`).innerText(), 'Alt+H');
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });

  it('Shift+S 在页面上切换 SFW 并记住，在输入框里不切换', { timeout: 60_000 }, async () => {
    const opened = await openHome(browser);
    try {
      const page = opened.page;
      const censored = () => page.evaluate(() => document.body.classList.contains('censor'));
      await page.locator('body').click({ position: { x: 1, y: 1 } });
      await page.keyboard.press('Shift+S');
      assert.equal(await censored(), true);
      assert.equal(await page.evaluate(() => localStorage.getItem('peach-censor')), '1');
      await page.keyboard.press('Shift+S');
      assert.equal(await censored(), false);
      await page.locator('#q').focus();
      await page.keyboard.press('Shift+S');
      assert.equal(await censored(), false, '在搜索框里打大写 S 不该切换 SFW');
      assert.deepEqual(opened.problems, []);
    } finally { await opened.close() }
  });

  it('界面音效关掉后点按不再出声，打开后又出声', { timeout: 60_000 }, async () => {
    const opened = await visit(browser, '/', DESKTOP);
    const { page } = opened;
    try {
      /* 每一声都要新建一枚振荡器或噪声源；数它们就知道响没响。 */
      await page.context().addInitScript(() => {
        const counted = window as unknown as { __uiTones: number };
        counted.__uiTones = 0;
        for (const method of ['createOscillator', 'createBufferSource'] as const) {
          const native = AudioContext.prototype[method];
          AudioContext.prototype[method] = function (this: AudioContext) {
            counted.__uiTones += 1;
            return native.call(this);
          } as never;
        }
      });
      await stubServer(page);
      await page.reload({ waitUntil: 'load' });
      await settle(page);
      await openPanel(page);
      const tones = () => page.evaluate(() => (window as unknown as { __uiTones: number }).__uiTones);
      const box = page.locator('#uiSoundsSetting');
      assert.equal(await box.isChecked(), true, '界面音效默认没有打开');
      await page.locator('label[data-setting-row]:has(#uiSoundsSetting)').click();
      assert.equal(await box.isChecked(), false);
      assert.equal((await stored(page)).uiSounds, false);
      const silent = await tones();
      await page.locator(PANEL).getByRole('tab', { name: '浏览与播放', exact: true }).click();
      await page.locator(PANEL).getByRole('tab', { name: '外观与导航', exact: true }).click();
      assert.equal(await tones(), silent, '关掉界面音效之后点分区还在出声');
      await page.locator('label[data-setting-row]:has(#uiSoundsSetting)').click();
      assert.equal((await stored(page)).uiSounds, true);
      await page.locator(PANEL).getByRole('tab', { name: '浏览与播放', exact: true }).click();
      assert.ok(await tones() > silent, '打开界面音效之后点分区不出声');
      assert.deepEqual(opened.problems, []);
    } finally {
      await opened.close();
    }
  });

  it('光晕预设点一档就换上；拉条按一下方向键改参数并落盘', { timeout: 60_000 }, async () => {
    const opened = await openHome(browser);
    const { page } = opened;
    try {
      await openPanel(page);
      const grid = page.locator('#homeGlowControls [data-glow-grid]');
      await grid.waitFor({ state: 'visible', timeout: 10_000 });
      const target = grid.locator('[data-glow-preset][aria-pressed="false"]').first();
      const key = await target.getAttribute('data-glow-preset');
      const label = await target.getAttribute('aria-label');
      await target.click();
      await page.waitForFunction((preset) => document.querySelector(
        `#homeGlowControls [data-glow-preset="${preset}"]`)?.getAttribute('aria-pressed') === 'true', key);
      assert.equal(await page.locator('#homeGlowControls [data-glow-preset-name]').textContent(), label);
      assert.equal((await stored(page)).homeGlow.preset, key);

      /* 「玻璃原色」那一档收起强度；挑一档有三枚光晕的，再动强度。 */
      if (await page.locator('[data-glow-field="strength"]').isHidden()) {
        await grid.locator('[data-glow-preset="ash"]').click();
      }
      const dial = page.locator('[data-glow-dial="strength"]').getByRole('slider');
      const before = Number(await dial.inputValue());
      await dial.focus();
      await page.keyboard.press(before > 0 ? 'ArrowLeft' : 'ArrowRight');
      const expected = before > 0 ? before - 1 : before + 1;
      await page.waitForFunction((value) => document.querySelector<HTMLInputElement>(
        '[data-glow-dial="strength"] input[type="range"]')?.value === String(value), expected);
      assert.equal((await stored(page)).homeGlow.strength, expected, '拉条改的强度没有落盘');

      await page.locator('label[data-setting-row]:has(#homeGlowSetting)').click();
      await page.locator('#homeGlowControls [data-glow-setting]').waitFor({ state: 'hidden', timeout: 5_000 });
      assert.ok(await page.locator('#sidebarGlowTitle').isVisible());
      assert.ok(await page.locator('#homeGlowSetting').isVisible());
      assert.equal((await stored(page)).homeGlow.on, false);
      assert.deepEqual(opened.problems, []);
    } finally {
      await opened.close();
    }
  });

  it('JAV 默认封面与默认排序方向改完落盘；随机排序时方向收起', { timeout: 60_000 }, async () => {
    const opened = await openHome(browser);
    const { page } = opened;
    try {
      await openPanel(page, 'JAV 与新作');
      await page.locator('#javImageSetting [data-preference-choice="thumbnail"]').click();
      assert.equal((await stored(page)).javImage, 'thumbnail');
      assert.equal(await page.locator('#javImageSetting [data-preference-choice="thumbnail"]').isChecked(), true);

      await page.locator(PANEL).getByRole('tab', { name: '浏览与播放', exact: true }).click();
      await pick(page, '#defaultSortSetting', 'seed');
      await page.locator('#defaultSortDirectionSetting').waitFor({ state: 'hidden', timeout: 5_000 });

      await pick(page, '#defaultSortSetting', 'rating');
      await page.locator('#defaultSortDirectionSetting').waitFor({ state: 'visible', timeout: 5_000 });
      await pick(page, '#defaultSortDirectionSetting', 'asc');
      await page.waitForFunction(() =>
        document.querySelector('#defaultSortDirectionSetting [data-sort-direction-label]')?.textContent === '升序');
      const saved = await stored(page);
      assert.equal(saved.defaultSort, 'rating');
      assert.equal(saved.defaultSortDirection, 'asc');
      assert.deepEqual(opened.problems, []);
    } finally {
      await opened.close();
    }
  });

  it('侧栏排序拖动一行：侧栏当场按新顺序重排，再写进数据库', { timeout: 60_000 }, async () => {
    const opened = await openHome(browser);
    const { page, server } = opened;
    try {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await openPanel(page);
      const list = page.locator('#sidebarOrderSetting');
      await list.evaluate((node) => node.scrollIntoView({ block: 'center' }));
      const rows = list.locator('[data-sidebar-row][data-tab]');
      const keys = () => rows.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-sidebar-row')));
      const initial = await keys();
      assert.deepEqual(initial, ORDER, '面板里的顺序不是数据库那一份');
      const drag = async () => {
        const source = rows.nth(1);
        const grip = source.locator('[data-sidebar-grip]');
        await grip.hover();
        const from = (await source.boundingBox())!;
        const handle = (await grip.boundingBox())!;
        await page.mouse.down();
        await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2 + 10);
        await source.and(page.locator('[data-dragging]')).waitFor();
        const target = await rows.nth(3).evaluate((element: HTMLElement) => {
          const list = element.parentElement!.getBoundingClientRect();
          return { x: list.left + 40, y: list.top + element.offsetTop + element.offsetHeight * 0.75 };
        });
        await page.mouse.move(target.x, target.y, { steps: 8 });
        return from;
      };
      await drag();
      await page.keyboard.press('Escape');
      await page.mouse.up();
      await settle(page);
      assert.equal(await list.isVisible(), true);
      assert.deepEqual(await keys(), initial);
      assert.equal(server.posts.some(post => post.path === '/api/settings' && 'sidebarOrder' in post.body), false);
      const from = await drag();
      assert.equal(await rows.nth(1).getAttribute('data-dragging'), '', '拖动中的那一行没有标出来');
      const preview = await list.locator('[data-navigation-drag-preview]:popover-open').boundingBox();
      assert.ok(preview);
      assert.ok(Math.abs(preview.width - from.width) < 1 && Math.abs(preview.height - from.height) < 1,
        '拖起后仍使用原行宽高');
      await list.locator('[data-navigation-drop-line]').waitFor();
      await list.locator('[data-sidebar-row][data-tab]:not([data-dragging])').evaluateAll(nodes => {
        if (!nodes.some(node => (node as HTMLElement).style.getPropertyValue('--sidebar-nudge') !== '0px'
          && getComputedStyle(node).transitionProperty.includes('translate'))) throw new Error('落点旁的条目没有让位动效');
      });
      await page.mouse.up();
      const moved = [initial[0], initial[2], initial[3], initial[1], ...initial.slice(4)];
      await page.waitForFunction((want) => JSON.stringify([...document.querySelectorAll(
        '#sidebarOrderSetting [data-sidebar-row]')].map((node) => node.getAttribute('data-sidebar-row'))) === want,
      JSON.stringify(moved));
      const nav = await page.locator('#drawer [data-sidebar-nav] [data-nav]').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('data-nav')));
      assert.deepEqual(nav, moved, '侧栏没有跟着面板里的新顺序重排');
      assert.deepEqual((await posted(page, server, '/api/settings', 'sidebarOrder')).sidebarOrder, moved);
      assert.deepEqual((await stored(page)).sidebarOrder, moved);
      assert.deepEqual(opened.problems, []);
    } finally {
      await opened.close();
    }
  });

  it(`手机 ${MOBILE.width} 宽：面板铺满不横向溢出，分区横排可切换`, { timeout: 60_000 }, async () => {
    const opened = await openHome(browser, MOBILE);
    const { page } = opened;
    try {
      await openPanel(page);
      const geometry = await layout(page);
      assert.ok(geometry.scrollWidth <= geometry.viewportWidth, `页面横向溢出：${geometry.scrollWidth}px`);
      assert.deepEqual(geometry.offenders, []);
      const card = (await page.locator(`${PANEL} [data-settings-card]`).boundingBox())!;
      assert.ok(card.x >= 0 && card.x + card.width <= MOBILE.width, '设置卡片越出了视口');
      const tops = await page.locator(PANEL).getByRole('tab').evaluateAll((nodes) =>
        nodes.slice(0, 3).map((node) => Math.round(node.getBoundingClientRect().top)));
      assert.equal(new Set(tops).size, 1, '窄屏下分区没有横排');
      await page.locator(PANEL).getByRole('tab', { name: 'JAV 与新作', exact: true }).click();
      await page.locator('#javImageSetting').waitFor({ state: 'visible', timeout: 5_000 });
      assert.deepEqual((await layout(page)).offenders, []);
      assert.deepEqual(opened.problems, []);
    } finally {
      await opened.close();
    }
  });
});
