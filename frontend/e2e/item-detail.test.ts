/* 作品详情岛（`item-detail`）在真浏览器里的行为：从目录卡进出、深链、后退回到详情与刷新后关掉回哪一页、
 * 播放列表换条后关掉回列表页、舞台在媒体框里挂 Video.js、
 * 脱盘说明、共演收起、标题折叠、评分与标签的撤销、反馈键态、四种队列、播放列表排序与移出、保存 Mix、接着看、
 * 实体页入口与手机布局。
 *
 * 桩数据见 `item-fixture.ts`；读写接口全部由桩接住，演示库数据库一次都不写。 */
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import type { Browser, Page } from 'playwright-core';

import { layout, launch, VIEWPORTS } from './harness.ts';
import { CATALOG, EDITIONS, ITEM, NAMES, PARTS, PLAYLIST, RELATED, card as itemCard, openItemPage } from './item-fixture.ts';

const DESKTOP = VIEWPORTS.find((viewport) => !viewport.mobile)!;
const MOBILE = VIEWPORTS.find((viewport) => viewport.mobile)!;
const DETAIL_READY = '#stage[open] [data-item-side]';
/** 主网格卡点标题打开分卷；竖屏带中的同条目卡点标题进入沉浸。 */
const PART_CARD = `#grid [data-media-card][data-variant="grid"][data-id="${ITEM.part}"] [data-media-text] > button[data-media-title][data-open]`;
/** 桩里的片源没有正片，播放器拿到空响应会报一条 VIDEOJS 错误；量的不是它。 */
const withoutPlayer = (problems: string[]) => problems.filter((line) => !line.includes('VIDEOJS'));
const pathIs = (page: Page, path: string) => page.waitForFunction(
  (wanted) => (wanted.includes('?') ? location.pathname + location.search : location.pathname) === wanted, path, { timeout: 10_000 });
const undo = (page: Page) => page.locator('#toasts').getByRole('button', { name: '撤销' }).last().click();
const current = (page: Page) => page.locator('#stage [data-queue-item][aria-current="true"]').getAttribute('data-queue-item');
const ids = (page: Page, selector: string, attribute: string) => page.locator(selector).evaluateAll(
  (nodes, name) => nodes.map((node) => Number(node.getAttribute(name))), attribute);


/** 换条前记下舞台节点并盯住骨架：原地换条时浮窗还是同一个节点，中途不回骨架，焦点留在浮窗里。 */
const watchStage = (page: Page) => page.evaluate(() => {
  const watch = { stage: document.getElementById('stage'), skeleton: false, heights: [] as number[] };
  const sample = () => {
    const media = document.querySelector('#stage [data-stage-media]');
    if (media) watch.heights.push(media.getBoundingClientRect().height);
    if (watch.heights.length < 120) requestAnimationFrame(sample);
  }; sample();
  new MutationObserver(() => { if (document.querySelector('#stage [data-skeleton="detail"]')) watch.skeleton = true })
    .observe(document.body, { childList: true, subtree: true });
  Object.assign(window, { stageWatch: watch });
});
const stageKept = (page: Page) => page.evaluate(() => {
  const watch = (window as unknown as { stageWatch: { stage: Element | null; skeleton: boolean; heights: number[] } }).stageWatch;
  if (Math.max(...watch.heights) - Math.min(...watch.heights) > 1)
    throw new Error(`作品切换画框高度不稳定：${JSON.stringify(watch.heights)}`);
  return { same: document.getElementById('stage') === watch.stage, skeleton: watch.skeleton,
    focused: !!watch.stage?.contains(document.activeElement) };
});

describe('作品详情岛', () => {
  let browser: Browser;

  before(async () => {
    browser = await launch();
  });

  after(async () => {
    await browser.close();
  });

  it('AI 助手、编辑与删除在桌面和手机按同一顺序排列', { timeout: 60_000 }, async () => {
    for (const viewport of [DESKTOP, MOBILE]) {
      const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, viewport);
      try {
        const geometry = await opened.page.locator('[data-title-tools]').evaluate(node => {
          const buttons = ['[aria-label="AI 助手"]', '[aria-label="编辑资料"]', '[data-item-delete]']
            .map(selector => {
              const { x, y, width, height } = node.querySelector(selector)!.getBoundingClientRect();
              return { x, y, width, height };
            });
          return { buttons, gaps: buttons.slice(1).map((button, i) => button.x - buttons[i].x - buttons[i].width) };
        });
        const [assistant, ...neighbors] = geometry.buttons;
        for (const button of neighbors) {
          assert.ok(Math.abs(assistant.y - button.y) <= 1, JSON.stringify(geometry));
          assert.equal(assistant.width, button.width);
          assert.equal(assistant.height, button.height);
        }
        assert.ok(geometry.gaps.every(gap => gap >= 0 && gap <= 12), JSON.stringify(geometry));
      } finally { await opened.close() }
    }
  });

  it('作品 AI 在点击开始翻译后才提交所选语言', { timeout: 30_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    const posts: unknown[] = [];
    try {
      const { page } = opened;
      await page.route('**/api/ai-library/connections', route => route.fulfill({ json: {
        providers: [{ id: 'openai', label: 'OpenAI', model: 'fixture-model', configured: true }],
      } }));
      await page.route(`**/api/ai-library/assets/${ITEM.plain}`, route => {
        const request = route.request();
        if (request.method() === 'GET') return route.fulfill({ json: { translations: [], official_samples: 0 } });
        posts.push(request.postDataJSON());
        return route.fulfill({ json: { task: 'translate', title: 'Fixture translation', token: 'fixture' } });
      });
      await page.locator('[data-title-tools]').getByRole('button', { name: 'AI 助手', exact: true }).click();
      const dialog = page.getByRole('dialog', { name: 'AI 助手', exact: true });
      await dialog.getByRole('button', { name: '译文语言' }).click();
      await page.getByRole('option', { name: '英语', exact: true }).click();
      assert.deepEqual(posts, []);
      await dialog.getByRole('button', { name: '开始翻译', exact: true }).click();
      await dialog.getByRole('textbox', { name: '译文标题', exact: true }).waitFor();
      assert.deepEqual(posts.map(body => (body as { language: string }).language), ['en']);
    } finally { await opened.close() }
  });

  it('推荐加载保持详情高度稳定，理由与悬停圆角适配默认视口', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    let release = () => {};
    try {
      const page = opened.page;
      let requested!: () => void;
      const received = new Promise<void>(resolve => { requested = resolve });
      const waiting = new Promise<void>(resolve => { release = resolve });
      await page.route(url => url.pathname === '/api/related', async route => {
        requested();
        await waiting;
        await route.fulfill({ json: { items: RELATED.map(id => ({ ...itemCard(id), why: '标签接近' })) } });
      });
      await page.reload();
      await received;
      const media = page.locator('#stage [data-item-media]');
      const initialHeight = await media.evaluate(node => node.getBoundingClientRect().height);
      const placeholder = page.locator('#stage .related-skeleton .skeletoncard').first();
      await placeholder.waitFor();
      const pendingCard = await placeholder.evaluate(node => ({
        width: (node as HTMLElement).offsetWidth,
        height: (node as HTMLElement).offsetHeight,
        radius: getComputedStyle(node.querySelector('i')!).borderTopLeftRadius,
        gap: getComputedStyle(node.parentElement!).columnGap,
      }));
      release();
      const reasons = '#stage [data-item-related] [aria-label^="查看推荐理由"]';
      await page.locator(reasons).first().waitFor();
      const visible = () => page.waitForFunction(selector => {
        const scroll = document.querySelector('#stage [data-stage-scroll]')!;
        const bottom = scroll.getBoundingClientRect().bottom;
        return scroll.scrollTop === 0 && [...document.querySelectorAll(selector)]
          .every(reason => reason.getBoundingClientRect().bottom <= bottom + 1);
      }, reasons);
      await visible();
      const finalHeight = await media.evaluate(node => node.getBoundingClientRect().height);
      assert.ok(Math.abs(initialHeight - finalHeight) <= 1, `${initialHeight} → ${finalHeight}`);
      const card = page.locator('#stage [data-item-related] [data-media-card]').first();
      const readyCard = await card.evaluate(node => ({
        width: (node as HTMLElement).offsetWidth,
        height: (node as HTMLElement).offsetHeight,
        radius: getComputedStyle(node.querySelector('[data-media-pic]')!).clipPath.match(/round ([^ )]+)/)?.[1],
        gap: getComputedStyle(node.parentElement!).columnGap,
      }));
      assert.deepEqual(pendingCard, readyCard, '推荐骨架与就绪卡片的外框、封面圆角和间距一致');
      await card.hover();
      const shape = await card.evaluate(node => ({
        shadow:getComputedStyle(node).boxShadow,
        outer:parseFloat(getComputedStyle(node,'::before').borderTopLeftRadius),
        inner:parseFloat(getComputedStyle(node).getPropertyValue('--surface-radius')),
        height:node.getBoundingClientRect().height,
      }));
      assert.equal(shape.shadow, 'none');
      assert.equal(shape.outer, shape.inner + 8);
      assert.ok(shape.height < 220, JSON.stringify(shape));
      await page.locator('#stage [data-item-related] h3').evaluate(node => {
        node.textContent = '接着看 '.repeat(60);
      });
      await visible();
      await page.setViewportSize({ width: 1280, height: 720 });
      await visible();
      assert.deepEqual((await layout(page)).offenders, []);
    } finally { release(); await opened.close() }
  });

  for (const viewport of VIEWPORTS) it(`封面上传按钮与提示完整落在拖放区内（${viewport.name}）`, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, viewport);
    try {
      const { page } = opened;
      await page.locator('#stage [data-item-edit-open]').click();
      const drop = page.locator('[data-edit-cover] [data-file-drop]');
      await drop.waitFor();
      const contained = await drop.evaluate(zone => {
        const frame = zone.getBoundingClientRect();
        return [...zone.children].every(child => {
          const box = child.getBoundingClientRect();
          return box.left >= frame.left && box.right <= frame.right + 1
            && box.top >= frame.top && box.bottom <= frame.bottom + 1;
        });
      });
      assert.ok(contained);
    } finally { await opened.close() }
  });

  for (const viewport of VIEWPORTS) it(`本地标签选择器复用覆盖式滚动条（${viewport.name}）`, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, viewport);
    try {
      const { page } = opened;
      // 标签增删收进了「编辑资料」：选择器长在编辑框里。
      await page.locator('#stage [data-item-edit-open]').click();
      const editor = page.locator('dialog[data-item-edit-dialog]');
      await editor.waitFor();
      await editor.locator('[data-tag-plus]').evaluate(node => node.scrollIntoView({ block:'center', behavior:'instant' }));
      await editor.locator('[data-tag-plus]').click();
      const menu = editor.locator('[data-tag-picker]');
      await menu.waitFor({ state:'visible' });
      const scrollbar = await menu.locator('[data-tag-body]').evaluate(node => ({
        hidden:getComputedStyle(node).scrollbarWidth,
        track:!!node.parentElement?.querySelector('.ovtrack.ov-y'),
        positioned:getComputedStyle(node.parentElement!).position,
      }));
      assert.deepEqual(scrollbar, { hidden:'none', track:true, positioned:'relative' });
    } finally { await opened.close(); }
  });

  it('手机标签选择器随可见视口缩小并保留输入焦点', async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, MOBILE);
    try {
      const { page } = opened;
      await page.locator('#stage [data-item-edit-open]').click();
      const editor = page.locator('dialog[data-item-edit-dialog]');
      await editor.locator('[data-tag-plus]').click();
      const menu = editor.locator('[data-tag-picker]');
      const input = menu.locator('input');
      await input.fill('标签');
      await page.evaluate(() => {
        const viewport = window.visualViewport!;
        Object.defineProperty(viewport, 'height', { configurable: true, value: 280 });
        viewport.dispatchEvent(new Event('resize'));
      });
      const bounds = await menu.boundingBox();
      assert.ok(bounds && bounds.height > 54 && bounds.y + bounds.height <= 273, JSON.stringify(bounds));
      assert.equal(await input.evaluate(node => node === document.activeElement), true);
    } finally { await opened.close(); }
  });

  for (const kind of ['parts', 'editions'] as const) for (const count of [1, 2, 3]) {
    it(`${kind} 队列的 ${count} 张卡按内容分配空间，推荐卡等宽对齐`, { timeout: 60_000 }, async () => {
      const opened = await openItemPage(browser, '/', DESKTOP, { ready: '#grid [data-media-card]' });
      try {
        const page = opened.page;
        const seed = kind === 'parts' ? ITEM.part : ITEM.edition;
        const group = kind === 'parts' ? PARTS : EDITIONS;
        await page.route(url => url.pathname === `/api/${kind}`, route => route.fulfill({ json: {
          ...group, items: Array.from({ length: count }, (_, index) => ({ ...group.items[index % group.items.length], id: seed + index })),
        } }));
        await page.goto(new URL(`/assets/${seed}?${kind}=${seed}`, page.url()).toString());
        await page.locator('#stage [data-queue-row]').first().waitFor();
        await page.locator('#stage [data-item-related] [data-media-card]').first().waitFor();
        const measured = await page.locator('[data-detail-continuation]').evaluate(node => {
          const queue = node.querySelector('[data-mix-queue]')!.getBoundingClientRect();
          const cards = [...node.querySelectorAll('[data-queue-row]')].map(card => card.getBoundingClientRect());
          const related = node.querySelector('[data-item-related] [data-media-card]')!.getBoundingClientRect();
          return { width: queue.width, full: node.getBoundingClientRect().width, cards: cards.map(card => ({ width: card.width, y: card.y })), related: { width: related.width, y: related.y } };
        });
        const width = measured.cards[0]!.width;
        if (count < 3) assert.ok(Math.abs(measured.width - (count * width + (count - 1) * 10 + 28)) < 1, JSON.stringify(measured));
        else assert.ok(Math.abs(measured.width - measured.full / 2) < 1, JSON.stringify(measured));
        assert.ok(measured.cards.every(card => Math.abs(card.width - measured.related.width) < 1 && Math.abs(card.y - measured.related.y) < 1), JSON.stringify(measured));
        if (count === 2) await page.screenshot({ path: `../build/detail-two-${kind}.png` });
        assert.deepEqual(withoutPlayer(opened.problems), []);
      } finally { await opened.close() }
    });
  }

  for (const destination of ['/tasks', '/performers']) {
    it(`分卷等待响应时后退到 ${destination}：舞台撤回，晚到的响应不能改变地址或历史深度`, { timeout: 60_000 }, async () => {
      const opened = await openItemPage(browser, '/', DESKTOP, { ready: PART_CARD, catalogIds: [...CATALOG, ITEM.part] });
      let release = () => {};
      try {
        const page = opened.page;
        await page.evaluate(async (path) => {
          const moduleUrl = '/dist/peach-app.js';
          const { peachHistory } = await import(moduleUrl);
          peachHistory.push(path);
        }, destination);
        await pathIs(page, destination);
        await page.evaluate(async () => { const moduleUrl = '/dist/peach-app.js'; (await import(moduleUrl)).peachHistory.push('/') });
        await page.locator(PART_CARD).waitFor();
        const depth = await page.evaluate(() => history.length);
        let arrived = () => {};
        const requested = new Promise<void>(resolve => { arrived = resolve });
        const gate = new Promise<void>(resolve => { release = resolve });
        let finished = () => {};
        const responded = new Promise<void>(resolve => { finished = resolve });
        await page.route((url) => url.pathname === '/api/parts', async route => {
          arrived();
          await gate;
          try { await route.fallback() }
          catch (error) { assert.match(route.request().failure()?.errorText || '', /ERR_ABORTED/, String(error)) }
          finally { finished() }
        });
        await page.locator(PART_CARD).click();
        await requested;
        await page.locator('#stage[open]').waitFor();
        assert.equal(await page.evaluate(() => location.pathname), '/');
        assert.equal(await page.evaluate(() => history.length), depth, '队列未取齐时没有临时历史条目');
        await page.goBack();
        await pathIs(page, destination);
        await page.waitForFunction(() => !document.querySelector('#stage[open]'));
        const seq = await page.evaluate(async () => { const moduleUrl = '/dist/peach-app.js'; return (await import(moduleUrl)).peachHistory.navigation.seq });
        release();
        await responded;
        await page.waitForTimeout(500);
        assert.equal(await page.locator('#stage[open]').count(), 0);
        assert.equal(await page.evaluate(() => location.pathname), destination);
        assert.equal(await page.evaluate(() => history.length), depth);
        assert.equal(await page.evaluate(async () => { const moduleUrl = '/dist/peach-app.js'; return (await import(moduleUrl)).peachHistory.navigation.seq }), seq);
        assert.deepEqual(opened.stub.writes, []);
        assert.deepEqual(withoutPlayer(opened.problems), []);
      } finally { release(); await opened.close() }
    });
  }

  it('点分卷的同一任务里重放源页 POP：队列意图不取数、不铺舞台、不写条目', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, '/', DESKTOP, { ready: PART_CARD, catalogIds: [...CATALOG, ITEM.part] });
    try {
      const page = opened.page;
      const depth = await page.evaluate(() => history.length);
      await page.locator(PART_CARD).evaluate(node => {
        (node as HTMLElement).click();
        window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
      });
      await page.waitForTimeout(500);
      assert.equal(opened.stub.reads.get('/api/parts') || 0, 0);
      assert.equal(await page.locator('#stage[open]').count(), 0);
      assert.deepEqual(await page.evaluate(() => [location.pathname, history.length]), ['/', depth]);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally { await opened.close() }
  });

  it('首次舞台宿主接上时重放源页 POP：包已到货的旧队列请求也不能开舞台', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, '/', DESKTOP, { ready: PART_CARD, catalogIds: [...CATALOG, ITEM.part] });
    try {
      const page = opened.page;
      assert.equal(await page.locator('[data-stage-host]').count(), 0);
      const depth = await page.evaluate(() => history.length);
      await page.evaluate(() => {
        const append = document.body.append.bind(document.body);
        document.body.append = (...nodes: (Node | string)[]) => {
          append(...nodes);
          if (nodes.some(node => node instanceof HTMLElement && node.hasAttribute('data-stage-host'))) {
            document.body.append = append;
            document.body.dataset.queueStagePop = '1';
            window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
          }
        };
      });
      await page.locator(PART_CARD).click();
      await page.locator('body[data-queue-stage-pop]').waitFor({ state: 'attached' });
      await page.waitForTimeout(500);
      assert.equal(opened.stub.reads.get('/api/parts') || 0, 0);
      assert.equal(await page.locator('#stage[open]').count(), 0);
      assert.deepEqual(await page.evaluate(() => [location.pathname, history.length]), ['/', depth]);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally { await opened.close() }
  });

  it('目录点卡进详情：地址换成这一条；关掉回列表不重取', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, '/', DESKTOP, { ready: `#grid [data-media-card][data-id="${ITEM.plain}"]` });
    try {
      const page = opened.page;
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.route(/\/api\/item\?/, async route => {
        await new Promise(resolve => setTimeout(resolve, 400));
        await route.fallback();
      });
      await page.evaluate(() => {
        const heights: number[] = [];
        Object.assign(window, { coldCatalogHeights: heights });
        const sample = () => {
          const dialog = document.querySelector<HTMLDialogElement>('#stage[open]');
          if (dialog) heights.push(dialog.clientHeight);
          if (heights.length < 180) requestAnimationFrame(sample);
        }; requestAnimationFrame(sample);
      });
      const listed = opened.stub.reads.get('/api/items') || 0;
      const backgroundPlayState=()=>page.locator('.top .search').first().evaluate(
        node=>getComputedStyle(node).animationPlayState);
      const initialPlayState=await backgroundPlayState();
      await page.locator(`#grid [data-media-card][data-id="${ITEM.plain}"] [data-media-title]`).first().click();
      await pathIs(page, `/assets/${ITEM.plain}`);
      await page.locator(DETAIL_READY).waitFor();
      const heights = await page.evaluate(() => (window as unknown as { coldCatalogHeights: number[] }).coldCatalogHeights);
      assert.ok(heights.length > 5 && Math.max(...heights) - Math.min(...heights) < 1, JSON.stringify(heights));
      assert.ok((await backgroundPlayState()).split(',').every(state=>state.trim()==='paused'));
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'closeStage', '内容到了焦点不在关闭键上');
      await page.locator('#closeStage').click();
      await pathIs(page, '/');
      await page.locator('#stage[open]').waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});
      assert.equal(await page.locator('#stage[open]').count(), 0);
      assert.equal(await backgroundPlayState(),initialPlayState,'关闭详情恢复背景动画状态');
      await page.locator(`#grid [data-media-card][data-id="${ITEM.plain}"]`).first().waitFor();
      assert.equal(opened.stub.reads.get('/api/items') || 0, listed, '关掉详情回列表重取了一遍');
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('深链进详情：单条取这一条；关掉之后照地址补画列表', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      assert.equal(opened.stub.reads.get('/api/item'), 1);
      await page.locator('#closeStage').click();
      await pathIs(page, '/');
      await page.locator(`#grid [data-media-card][data-id="${ITEM.plain}"]`).first().waitFor({ timeout: 15_000 });
      assert.ok((opened.stub.reads.get('/api/items') || 0) >= 1, '深链关掉之后没有补取列表');
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('后退回到详情再关掉：回到这一条打开时压着的那一页，地址与画面一致', { timeout: 90_000 }, async () => {
    const opened = await openItemPage(browser, '/trash', DESKTOP, { ready: `#grid [data-media-card][data-id="${ITEM.plain}"]` });
    try {
      const page = opened.page;
      const openCard = async (id: number) => {
        await page.locator(`#grid [data-media-card][data-id="${id}"] [data-media-title]`).first().click();
        await pathIs(page, `/assets/${id}`);
        await page.locator(DETAIL_READY).waitFor();
      };
      await openCard(ITEM.plain);
      await page.locator('#closeStage').click();
      await pathIs(page, '/trash');
      await page.locator('[data-nav=""]:visible').first().click();
      await pathIs(page, '/');
      await page.locator(`#grid [data-media-card][data-id="${ITEM.cast}"]`).first().waitFor({ timeout: 15_000 });
      await openCard(ITEM.cast);
      for (const path of ['/', '/trash', `/assets/${ITEM.plain}`]) {
        await page.goBack();
        await pathIs(page, path);
      }
      await page.locator(DETAIL_READY).waitFor();
      await page.locator('#closeStage').click();
      await pathIs(page, '/trash');
      await page.locator('#stage[open]').waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});
      assert.equal(await page.locator('#stage[open]').count(), 0);
      await page.locator(`#grid [data-media-card][data-id="${ITEM.plain}"]`).first().waitFor();
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('刷新落在详情上不读条目记的来处：下面补画目录网格，关掉回首页', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, '/trash', DESKTOP, { ready: `#grid [data-media-card][data-id="${ITEM.plain}"]` });
    try {
      const page = opened.page;
      await page.locator(`#grid [data-media-card][data-id="${ITEM.plain}"] [data-media-title]`).first().click();
      await pathIs(page, `/assets/${ITEM.plain}`);
      await page.locator(DETAIL_READY).waitFor();
      assert.deepEqual(await page.evaluate(() => history.state?.usr?.backgroundLocation), { pathname: '/trash', search: '' });
      await page.reload({ waitUntil: 'load' });
      await page.locator(DETAIL_READY).waitFor({ timeout: 15_000 });
      await page.locator('#closeStage').click();
      await pathIs(page, '/');
      await page.locator(`#grid [data-media-card][data-id="${ITEM.plain}"]`).first().waitFor({ timeout: 15_000 });
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('播放列表里换条再关掉回到列表页并重读；后退回到其中一条再关掉也一样', { timeout: 90_000 }, async () => {
    const opened = await openItemPage(browser, '/', DESKTOP, { ready: `#grid [data-media-card][data-id="${ITEM.plain}"]` });
    try {
      const page = opened.page;
      let listed = 0;
      // 列表摘要反映成功写入的续播点，关闭后卡片与再次打开都应使用它。
      await page.route((url) => url.pathname === '/api/playlists', (route) => {
        listed += 1;
        const progress = opened.stub.writes.findLast(write => write.url === '/api/playlist'
          && write.body.action === 'progress' && write.body.id === PLAYLIST.id);
        const current = Number(progress?.body.asset_id || PLAYLIST.items[0]);
        return route.fulfill({ json: { items: [{
          id: PLAYLIST.id, name: PLAYLIST.name, item_count: PLAYLIST.items.length,
          current_asset_id: current, preview_asset_id: current,
        }] } });
      });
      await page.goto(new URL('/playlists', page.url()).toString(), { waitUntil: 'load' });
      const card = page.locator(`[data-playlist-card="${PLAYLIST.id}"]`);
      const step = async (id: number) => {
        await page.locator(`#stage [data-queue-item="${id}"]`).click();
        await pathIs(page, `/assets/${id}?playlist=${PLAYLIST.id}`);
        await page.locator(`#stage [data-queue-item="${id}"][aria-current="true"]`).waitFor();
      };
      const enter = async (resume: number) => {
        await card.locator('[data-mix-open]').click();
        await pathIs(page, `/assets/${resume}?playlist=${PLAYLIST.id}`);
        await page.locator(DETAIL_READY).waitFor();
        await step(PLAYLIST.items[1]!);
        await step(PLAYLIST.items[2]!);
      };
      const closeToList = async (resume: number) => {
        const before = listed;
        await page.locator('#closeStage').click();
        await pathIs(page, '/playlists');
        await page.locator('#stage[open]').waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});
        await card.waitFor();
        assert.equal(await page.locator('#stage[open]').count(), 0);
        for (const deadline = Date.now() + 10_000; listed <= before && Date.now() < deadline;) await page.waitForTimeout(50);
        assert.ok(listed > before, '关掉之后列表页没有重读');
        await card.locator(`img[src*="id=${resume}&"]`).first().waitFor();
      };
      await card.waitFor({ timeout: 15_000 });
      await enter(PLAYLIST.items[0]!);
      await closeToList(PLAYLIST.items[2]!);
      await enter(PLAYLIST.items[2]!);
      await page.goBack();
      await pathIs(page, `/assets/${PLAYLIST.items[1]}?playlist=${PLAYLIST.id}`);
      await page.locator(`#stage [data-queue-item="${PLAYLIST.items[1]}"][aria-current="true"]`).waitFor();
      await page.locator(DETAIL_READY).waitFor();
      await closeToList(PLAYLIST.items[1]!);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('舞台在媒体框里挂上 Video.js，氛围光画布与统计角标跟它进同一块媒体区', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      await page.locator('#stage [data-item-media="video"] > .video-js video.vjs-tech').waitFor({ state: 'attached' });
      const shape = await page.evaluate(() => {
        const media = document.querySelector('#stage [data-item-media="video"]')!;
        return { id: media.querySelector(':scope > .video-js')!.id, canvas: !!media.querySelector(':scope > [data-ambient-canvas]'),
          stats: !!media.querySelector('#playerStatsBtn'), videos: media.querySelectorAll('video').length };
      });
      assert.deepEqual(shape, { id: 'vid', canvas: true, stats: true, videos: 1 });
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  for (const viewport of [DESKTOP, MOBILE]) {
    it(`${viewport.name}：目录刷新失败后，原因完整显示在媒体区内`, { timeout: 60_000 }, async () => {
      const opened = await openItemPage(browser, `/assets/${ITEM.offline}`, viewport);
      try {
        const page = opened.page;
        const gate = page.locator('#stage [data-item-gate="offline"]');
        assert.match(await gate.innerText(), /媒体目录无法访问/);
        assert.equal(await page.locator('#stage .vjs-tech').count(), 0, '脱盘的条目挂了播放器');
        await page.locator('#offlineRetry').click();
        await page.locator('#offlineRetry', { hasText: '仍无法读取 · 刷新' }).waitFor();
        assert.deepEqual(opened.problems, []);
        await page.route(url => url.pathname === '/api/sources', route => route.fulfill({ status: 503, json: { detail: '目录探测暂不可用' } }));
        await page.locator('#offlineRetry').click();
        const alert = gate.getByRole('alert').filter({ hasText: '目录探测暂不可用' });
        await alert.waitFor();
        const { width, panelWidth, fits } = await alert.evaluate(node => {
          const note = node.getBoundingClientRect();
          const panel = node.closest('[data-item-gate]')!.getBoundingClientRect();
          return { width: note.width, panelWidth: panel.width,
            fits: note.top >= panel.top && note.bottom <= panel.bottom };
        });
        assert.ok(width >= Math.min(240, panelWidth / 2), '错误提示应有足够宽度显示多字一行');
        assert.ok(fits, '错误提示应完整显示在媒体区内');
        assert.equal(await page.locator('#stage .vjs-tech').count(), 0, '未确认在线时不打开播放器');
      } finally {
        await opened.close();
      }
    });

    it(`${viewport.mobile ? '手机' : '桌面'}来源状态：权限原因可见，未取得状态不判脱盘`, { timeout: 60_000 }, async () => {
      const opened = await openItemPage(browser, `/assets/${ITEM.offline}`, viewport);
      try {
        const page = opened.page;
        let online: boolean | null = false;
        await page.route((url) => url.pathname === '/api/sources', (route) => route.fulfill({ json: {
          sources: [{ location: 'local', online: true }, { location: '115', online,
            state: online === false ? 'permission_denied' : 'timeout',
            message: online === false ? 'CloudDrive · 115：没有权限读取' : 'CloudDrive · 115：探测未返回' }],
        } }));
        await page.reload({ waitUntil: 'load' });
        await page.locator(DETAIL_READY).waitFor();
        assert.match(await page.locator('#stage [data-item-gate="offline"]').innerText(), /没有权限读取/);
        online = null;
        await page.reload({ waitUntil: 'load' });
        await page.locator(DETAIL_READY).waitFor();
        assert.equal(await page.locator('#stage [data-item-gate="offline"]').count(), 0);
        assert.equal(await page.locator('body.offline-source').count(), 0);
        assert.deepEqual(withoutPlayer(opened.problems), []);
      } finally {
        await opened.close();
      }
    });
  }

  for (const viewport of [DESKTOP, MOBILE]) {
  it(`${viewport.name}：出演超过 8 位时从「还有 N 位」打开完整名单`, { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.cast}`, viewport);
    try {
      const page = opened.page;
      const shown = () => page.locator('#stage [data-item-identity] [data-entity-kind="performer"]:visible').count();
      assert.equal(await shown(), 8);
      const button = page.locator('[data-item-identity]').getByRole('button', { name: new RegExp(`还有 ${NAMES.length - 8} 位`) });
      const appearance = await button.evaluate(node => {
        const style = getComputedStyle(node);
        return { border: style.borderTopStyle, width: parseFloat(style.borderTopWidth),
          background: style.backgroundColor, icon: !!node.querySelector('svg'), height: node.getBoundingClientRect().height };
      });
      assert.equal(appearance.border, 'solid');
      assert.ok(appearance.width >= 1);
      assert.notEqual(appearance.background, 'rgba(0, 0, 0, 0)');
      assert.equal(appearance.icon, true);
      assert.ok(appearance.height >= 32);
      const centers = await button.evaluate((node) => {
        const own = node.getBoundingClientRect();
        const siblings = [...node.closest('[data-id-row]')!.querySelectorAll<HTMLElement>('[data-id-cell]')]
          .map((cell) => cell.getBoundingClientRect()).filter((cell) => cell.top < own.bottom && cell.bottom > own.top);
        return { margin: getComputedStyle(node).marginTop,
          delta: siblings.map((cell) => own.top + own.height / 2 - cell.top - cell.height / 2) };
      });
      assert.equal(centers.margin, '0px', '展开按钮应在出演名单行内垂直居中');
      assert.ok(centers.delta.every((delta) => Math.abs(delta) < 1), JSON.stringify(centers));
      await button.focus();
      await page.keyboard.press('Enter');
      const cast = page.getByRole('dialog', { name: '艺人', exact: true }).locator('li');
      await cast.first().waitFor();
      assert.equal(await cast.count(), NAMES.length);
      assert.ok((await cast.last().innerText()).includes(NAMES.at(-1)!));
      assert.equal(await shown(), 8);
      await page.keyboard.press('Escape');
      await cast.first().waitFor({ state: 'hidden' });
      assert.equal(await button.getAttribute('aria-expanded'), 'false');
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });
  }

  it('标题折成两行，真溢出才给展开键；展开键与标题文字都能展开，再点收回', { timeout: 60_000 }, async () => {
    const short = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      assert.equal(await short.page.locator('#stage [data-title-fold]').isHidden(), true);
    } finally {
      await short.close();
    }
    const opened = await openItemPage(browser, `/assets/${ITEM.long}`, DESKTOP);
    try {
      const page = opened.page;
      const title = page.locator('#stage [data-detail-title]');
      const fold = page.locator('#stage [data-title-fold]');
      const lines = () => title.evaluate((node) => Math.round(node.clientHeight / parseFloat(getComputedStyle(node).lineHeight)));
      assert.equal(await fold.isVisible(), true);
      assert.equal(await lines(), 2);
      await fold.click();
      assert.equal(await fold.getAttribute('aria-label'), '收起标题');
      assert.ok(await lines() > 2, '展开之后整段标题都在');
      await title.click();
      assert.equal(await fold.getAttribute('aria-label'), '展开标题');
      assert.equal(await lines(), 2);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('评分：点当前那一颗是撤销评分；回执的撤销写回原分', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      const value = page.locator('#detailRating [data-rating-value]');
      assert.equal((await value.innerText()).trim(), '3 星');
      await page.locator('#detailRating [data-rate="3"]').click();
      await page.locator('#detailRating [data-rating-value]', { hasText: '未评分' }).waitFor();
      assert.equal(await page.locator('#detailRating [data-on="true"]').count(), 0);
      await undo(page);
      await page.locator('#detailRating [data-rating-value]', { hasText: '3 星' }).waitFor();
      assert.deepEqual(opened.stub.writes.filter((write) => write.url === '/api/feedback').map((write) => write.body), [
        { id: ITEM.plain, kind: 'rate', value: 0 },
        { id: ITEM.plain, kind: 'rate', value: 60 },
      ]);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('编辑资料：侧栏标签只读；框里删一枚、新建一枚，保存时一次交出去', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      assert.equal(await page.locator('#detailTags [data-remove-tag], #detailTags [data-edit-tag], #detailTags #tagPlus').count(), 0,
        '侧栏的标签还带着增删改键');
      await page.locator('#stage [data-item-edit-open]').click();
      const editor = page.locator('dialog[data-item-edit-dialog]');
      await editor.waitFor();
      const tag = (name: string) => editor.locator(`[data-detail-tag] [data-tag="${name}"]`);
      await editor.locator('[data-remove-tag="剧情"]').click();
      await tag('剧情').waitFor({ state: 'detached' });
      await editor.locator('#tagPlus').click();
      await editor.locator('#tagPicker:not([hidden])').waitFor();
      await editor.locator('#tagPickSearch').fill('新建的标签');
      await editor.locator('#tagPicker [data-pick="新建的标签"]', { hasText: '新建“新建的标签”' }).waitFor();
      await editor.locator('#tagPickSearch').press('Enter');
      await tag('新建的标签').waitFor();
      assert.equal(await editor.locator('#tagPicker').isHidden(), true, '加完标签选择器没有收起');
      assert.equal(await editor.count(), 1, '在选择器里按回车把整个编辑框提交了');
      assert.deepEqual(opened.stub.writes.filter((write) => write.url === '/api/item-edit'), [], '保存之前就写了');
      await editor.locator('[data-modal-confirm]').click();
      await editor.waitFor({ state: 'detached' });
      const [saved] = opened.stub.writes.filter((write) => write.url === '/api/item-edit').map((write) => write.body);
      assert.deepEqual(saved?.tags, { add: ['新建的标签'], remove: ['剧情'] });
      assert.equal(saved?.id, ITEM.plain);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  for (const viewport of [DESKTOP, MOBILE]) {
    it(`${viewport.name}详情动作保持单行，提示显示在浮窗顶层`, { timeout: 60_000 }, async () => {
      const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, viewport);
      try {
        const page = opened.page;
        const actions = page.locator('#stage [data-item-feedback] button');
        const rects = await actions.evaluateAll(nodes => nodes.map(node => {
          const r = node.getBoundingClientRect(); return { top: r.top, width: r.width };
        }));
        assert.equal(rects.length, 7);
        assert.equal(await page.locator('#stage [data-fb="cloud-download"]').count(), 0);
        assert.ok(Math.max(...rects.map(r => r.top)) - Math.min(...rects.map(r => r.top)) <= 1);
        assert.ok(rects.every(r => r.width >= 30));
        await actions.first().scrollIntoViewIfNeeded();
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        await actions.first().focus();
        const tip = page.locator('#board-control-tooltip');
        await tip.waitFor({state:'visible'});
        assert.equal(await tip.evaluate(node => node.matches(':popover-open')), true);
        assert.equal(await tip.evaluate(node => node.closest('dialog')?.id), 'stage');
        const r = await tip.boundingBox();
        assert.ok(r && r.x >= 0 && r.y >= 0 && r.x + r.width <= viewport.width && r.y + r.height <= viewport.height);
        await actions.first().evaluate(node => (node as HTMLElement).blur());
        assert.equal(await tip.isHidden(), true);
      } finally { await opened.close() }
    });
  }

  it('稍后看与反馈键：写完键态跟着服务端的回话变', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      await page.locator('#stageLater').click();
      await page.locator('#stageLater[aria-pressed="true"]').waitFor();
      await page.locator('#stage [data-kind="dislike"]').click();
      await page.locator('#stage [data-kind="dislike"][aria-pressed="true"]').waitFor();
      await page.locator('#stage [data-kind="seen"]').click();
      await page.locator('#stage [data-kind="seen"][aria-pressed="true"]').waitFor();
      assert.equal(await page.locator('#stage [data-kind="dislike"]').getAttribute('aria-pressed'), 'false', '看过与不合口味同时亮着');
      assert.deepEqual(opened.stub.writes.map((write) => [write.url, write.body.kind ?? null]), [
        ['/api/watch-later', null], ['/api/feedback', 'dislike'], ['/api/feedback', 'seen'],
      ]);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  for (const viewport of [DESKTOP, MOBILE]) {
    it(`${viewport.name}完整文件与修复分卷共用一张卡，版本队列只续播同版下一卷`, { timeout: 60_000 }, async () => {
      const opened = await openItemPage(browser, '/', viewport, { catalogIds: [ITEM.edition], ready: '#grid [data-media-card]' });
      try {
        const page = opened.page;
        const full = await page.evaluate(async id => (await fetch(`/api/item?id=${id}`)).json(), ITEM.edition);
        const repair = await page.evaluate(async () => (await fetch('/api/item?id=32')).json());
        const edition_group = { key: 'PCH-031', seed_id: 31, count: 2, editions: ['1080p', '4K 修复'] };
        const part_group = { key: 'PCH-031:32', seed_id: 32, count: 2 };
        const files = [
          { ...full, edition_group, edition_label: '1080p', version_id: 31 },
          { ...repair, edition_group, part_group, edition_label: '4K 修复', version_id: 32, part_label: '1' },
          { ...repair, id: 33, edition_group, part_group, edition_label: '4K 修复', version_id: 32, part_label: '2' },
        ];
        await page.route(url => url.pathname === '/api/item', route => {
          const file = files.find(row => row.id === Number(new URL(route.request().url()).searchParams.get('id')));
          return file ? route.fulfill({ json: file }) : route.fallback();
        });
        await page.route(url => url.pathname === '/api/editions', route => route.fulfill({ json: { title: 'PCH-031', count: 2, items: files } }));
        await page.route(url => url.pathname === '/api/items', route => route.fulfill({ json: {
          items: [files[2], files[0], files[1]].map(row => ({ ...row, tags: row.tags.map((tag: { k: string }) => tag.k) })),
          total: 3, work_total: 1, has_more: false,
        } }));
        await page.reload({ waitUntil: 'load' });
        const card = page.locator('#grid [data-media-card][data-variant="grid"]');
        await card.first().waitFor();
        assert.equal(await card.count(), 1);
        assert.deepEqual(await card.locator('[data-media-group]').allTextContents(), ['2 个版本']);
        await card.locator('[data-media-title]').click();
        await pathIs(page, '/assets/33?editions=31');
        await page.locator('#stage [data-queue-item="33"][aria-current="true"]').waitFor();
        assert.equal(await page.locator('#stage [data-queue-item]').count(), 3);
        assert.equal(await page.locator('#stage').getByText('2 个版本', { exact: true }).count(), 1);
        await page.locator('#stage [data-queue-item="32"]').click();
        await page.locator('#stage [data-queue-item="32"][aria-current="true"]').waitFor();
        await page.locator('#stage video.vjs-tech').dispatchEvent('ended');
        await pathIs(page, '/assets/33?editions=31');
        await page.locator('#stage [data-queue-item="33"][aria-current="true"]').waitFor();
        await page.locator('#stage video.vjs-tech').dispatchEvent('ended');
        assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, '/assets/33?editions=31');
        const bounds = await layout(page);
        assert.ok(bounds.scrollWidth <= bounds.viewportWidth + 1, JSON.stringify(bounds));
        assert.deepEqual(withoutPlayer(opened.problems), []);
      } finally {
        await opened.close();
      }
    });
  }

  for (const [kind, path, next, wanted] of [
    ['Mix', `/assets/${ITEM.plain}?mix=${ITEM.plain}`, 14, `/assets/14?mix=${ITEM.plain}`],
    ['分卷', `/assets/22?parts=${ITEM.part}`, 23, `/assets/23?parts=${ITEM.part}`],
    ['版本', `/assets/${ITEM.edition}?editions=${ITEM.edition}`, 32, `/assets/32?editions=${ITEM.edition}`],
    ['播放列表', `/assets/11?playlist=${PLAYLIST.id}`, 15, `/assets/15?playlist=${PLAYLIST.id}`],
  ] as const) {
    it(`${kind}队列：深链停在给的那一条，点另一条原地换过去且不重取队列`, { timeout: 60_000 }, async () => {
      const opened = await openItemPage(browser, path, DESKTOP);
      try {
        const page = opened.page;
        assert.equal(await current(page), new URL(path, page.url()).pathname.split('/').at(-1));
        const reads = new Map(opened.stub.reads);
        await watchStage(page);
        await page.locator(`#stage [data-queue-item="${next}"]`).click();
        await pathIs(page, wanted);
        await page.locator(`#stage [data-queue-item="${next}"][aria-current="true"]`).waitFor();
        await page.locator(DETAIL_READY).waitFor();
        assert.deepEqual(await stageKept(page), { same: true, skeleton: false, focused: true }, `${kind}队列换一条重开了浮窗`);
        if (kind === '分卷') assert.match(await page.locator('#stage [data-detail-title]').innerText(), /第 3 卷/);
        for (const url of ['/api/parts', '/api/editions', '/api/related']) {
          assert.equal(opened.stub.reads.get(url) || 0, reads.get(url) || 0, `同一个${kind}队列里换一条又取了 ${url}`);
        }
        if (kind === '播放列表') {
          assert.deepEqual(opened.stub.writes.filter((write) => write.body.action === 'progress').map((write) => write.body.asset_id),
            [11, next], '播放列表没有记下续播位置');
        }
        assert.deepEqual(withoutPlayer(opened.problems), []);
      } finally {
        await opened.close();
      }
    });
  }

  it('详情队列可向左或向右拖动换位，排序和移出均可撤销', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/11?playlist=${PLAYLIST.id}`, DESKTOP);
    try {
      const page = opened.page;
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const order = () => ids(page, '#stage [data-queue-row]', 'data-queue-row');
      const wait = (wanted: number[]) => page.waitForFunction((want) => JSON.stringify([...document
        .querySelectorAll('#stage [data-queue-row]')].map((row) => Number(row.getAttribute('data-queue-row')))) === want,
      JSON.stringify(wanted), { timeout: 10_000 });
      const drop = async (from: number, to: number, fraction: number) => {
        const button = (id: number) => page.locator(`#stage [data-queue-row="${id}"] [data-mix-item]`);
        await button(from).scrollIntoViewIfNeeded();
        const source = await button(from).boundingBox();
        const target = await button(to).boundingBox();
        assert.ok(source && target);
        await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
        await page.mouse.down();
        await page.mouse.move(target.x + target.width * fraction, target.y + target.height / 2, { steps: 8 });
        await page.locator('#stage [data-navigation-order="playlist-queue"] [data-navigation-drop-line]').waitFor();
        await page.mouse.up();
      };
      assert.deepEqual(await order(), PLAYLIST.items);
      await drop(11, 14, 0.25);
      await wait([14, 11, 15, 16]);
      await undo(page);
      await wait(PLAYLIST.items);
      await drop(14, 11, 0.75);
      await wait([14, 11, 15, 16]);
      await undo(page);
      await wait(PLAYLIST.items);
      await page.locator('#stage [data-queue-remove="15"]').click();
      await page.locator('[data-modal-confirm]').click();
      await wait([11, 14, 16]);
      await undo(page);
      await wait(PLAYLIST.items);
      assert.deepEqual(opened.stub.writes.filter((write) => write.body.action !== 'progress')
        .map((write) => [write.body.action, write.body.asset_ids ?? write.body.asset_id]), [
        ['reorder', [14, 11, 15, 16]], ['reorder', PLAYLIST.items],
        ['reorder', [14, 11, 15, 16]], ['reorder', PLAYLIST.items],
        ['remove', 15], ['add', [15]], ['reorder', PLAYLIST.items],
      ]);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('拖动长队列时滚动位置稳定，失效条目旁的落点和撤销正确', { timeout: 60_000 }, async () => {
    const playlistItems = [itemCard(11), { ...itemCard(17), disposal: 'vanished' },
      ...Array.from({ length: 198 }, (_, index) => ({ ...itemCard(14), id: 1000 + index }))];
    const opened = await openItemPage(browser, `/assets/11?playlist=${PLAYLIST.id}`, DESKTOP, { playlistItems });
    try {
      const { page } = opened;
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const queue = page.locator('#stage [data-navigation-order="playlist-queue"]');
      const item = (id: number) => queue.locator(`[data-queue-row="${id}"] [data-mix-item]`);
      const original = playlistItems.map(row => row.id);
      const wanted = [original[1], original[2], original[0], ...original.slice(3)];
      const order = () => ids(page, '#stage [data-queue-row]', 'data-queue-row');
      const scroll = () => queue.evaluate(node => node.scrollLeft);
      await item(11).scrollIntoViewIfNeeded();
      const source = await item(11).boundingBox();
      const target = await item(1000).boundingBox();
      assert.ok(source && target);
      assert.equal(await item(17).isDisabled(), true);
      const start = await scroll();
      await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
      await page.mouse.down();
      const bounds = await queue.boundingBox();
      assert.ok(bounds);
      await page.mouse.move(target.x + target.width / 2, bounds.y - 30, { steps: 8 });
      const floating = queue.locator('[data-navigation-drag-preview]:popover-open');
      const lifted = await floating.boundingBox();
      assert.ok(lifted && lifted.y < bounds.y);
      assert.equal(await floating.evaluate(node => getComputedStyle(node).pointerEvents), 'none');
      await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 });
      await queue.locator('[data-navigation-drop-line]').waitFor();
      assert.equal(await scroll(), start);
      await page.mouse.up();
      await floating.waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.querySelector('#stage [data-queue-row]')?.getAttribute('data-queue-row') === '17');
      assert.deepEqual(await order(), wanted);
      await undo(page);
      await page.waitForFunction(() => document.querySelector('#stage [data-queue-row]')?.getAttribute('data-queue-row') === '11');
      assert.deepEqual(await order(), original);
    } finally { await opened.close(); }
  });

  it('键盘在当前详情打开排序弹窗，取消不写入，保存后队列在同一舞台更新', { timeout: 60_000 }, async () => {
    const path = `/assets/11?playlist=${PLAYLIST.id}`;
    const opened = await openItemPage(browser, path, DESKTOP);
    try {
      const { page } = opened;
      const trigger = page.getByRole('button', { name: '编辑播放列表' });
      const dialog = page.getByRole('dialog', { name: `调整播放顺序 · ${PLAYLIST.name}` });
      const firstMove = dialog.locator('[data-tab="14"]').getByRole('button', { name: /上移/ });
      const writes = () => opened.stub.writes.filter(({ body }) => body.action === 'reorder');
      await watchStage(page);
      await trigger.focus();
      await trigger.press('Enter');
      await dialog.waitFor();
      await firstMove.focus();
      await firstMove.press('Enter');
      await dialog.getByRole('button', { name: '取消', exact: true }).click();
      await dialog.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement?.matches('[data-edit-playlist]'));
      assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
      assert.equal(writes().length, 0);
      assert.deepEqual(await ids(page, '#stage [data-queue-row]', 'data-queue-row'), PLAYLIST.items);

      await trigger.press('Enter');
      await firstMove.click();
      await dialog.getByRole('button', { name: '保存顺序', exact: true }).click();
      await dialog.waitFor({ state: 'hidden' });
      await pathIs(page, path);
      assert.deepEqual(await ids(page, '#stage [data-queue-row]', 'data-queue-row'), [14, 11, 15, 16]);
      assert.deepEqual(writes().map(({ body }) => body.asset_ids), [[14, 11, 15, 16]]);
      assert.deepEqual(await stageKept(page), { same: true, skeleton: false, focused: true });
      assert.equal(await current(page), '11');
    } finally {
      await opened.close();
    }
  });

  it('排序弹窗可立即反向拖动，两个方向都能在目标行换位', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/11?playlist=${PLAYLIST.id}`, DESKTOP);
    try {
      const { page } = opened;
      await page.locator('#stage [data-edit-playlist]').click();
      const dialog = page.getByRole('dialog', { name: `调整播放顺序 · ${PLAYLIST.name}` });
      const rows = dialog.locator('[data-tab]');
      const order = () => rows.evaluateAll(nodes => nodes.map(node => Number(node.getAttribute('data-tab'))));
      const drop = async (from: number, to: number, fraction: number) => {
        const source = await dialog.locator(`[data-tab="${from}"]`).boundingBox();
        const target = await dialog.locator(`[data-tab="${to}"]`).boundingBox();
        assert.ok(source && target);
        await page.mouse.move(source.x + 20, source.y + source.height / 2);
        await page.mouse.down();
        await page.mouse.move(target.x + 24, target.y + target.height * fraction, { steps: 8 });
        await dialog.locator('[data-navigation-drop-line]').waitFor();
        await page.mouse.up();
      };
      await drop(11, 14, 0.25);
      assert.deepEqual(await order(), [14, 11, 15, 16]);
      assert.equal(await rows.first().evaluate(node => node.getAnimations().some(animation => animation.id === 'sidebar-reorder')), false);
      await drop(11, 14, 0.75);
      assert.deepEqual(await order(), PLAYLIST.items);
      assert.equal(opened.stub.writes.some(({ body }) => body.action === 'reorder'), false);
    } finally {
      await opened.close();
    }
  });

  it('保存 Mix：确认之后转去新建的那份播放列表', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}?mix=${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      await page.locator('#stage [data-save-mix]').click();
      await page.locator('[name="name"]').fill('我的 Mix');
      await page.locator('[data-modal-confirm]').click();
      await page.waitForFunction(() => location.pathname.startsWith('/assets/') && new URLSearchParams(location.search).get('playlist') === '8', undefined, { timeout: 10_000 });
      await page.locator('#stage [data-queue-row]').first().waitFor();
      assert.deepEqual(await ids(page, '#stage [data-queue-row]', 'data-queue-row'), [ITEM.plain, ...RELATED]);
      const created = opened.stub.writes.find((write) => write.body.action === 'create')!;
      assert.deepEqual(created.body, {
        action: 'create', name: '我的 Mix', asset_ids: [ITEM.plain, ...RELATED], source_kind: 'mix',
        source_seed_asset_id: ITEM.plain,
      });
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('接着看：一排卡按相关作品的顺序；点一张原地换到那一条', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      await page.locator('#nrow [data-media-card]').first().waitFor();
      assert.deepEqual(await ids(page, '#nrow [data-media-card]', 'data-id'), RELATED);
      const before = await page.locator('#stage [data-detail-title]').innerText();
      await watchStage(page);
      await page.locator(`#nrow [data-media-card][data-id="${RELATED[0]}"] [data-media-title]`).click();
      await pathIs(page, `/assets/${RELATED[0]}`);
      await page.waitForFunction((title) => {
        const now = document.querySelector('#stage [data-detail-title]');
        return !!now && (now as HTMLElement).innerText !== title;
      }, before, { timeout: 10_000 });
      await page.locator(DETAIL_READY).waitFor();
      assert.deepEqual(await stageKept(page), { same: true, skeleton: false, focused: true }, '接着看换一条重开了浮窗');
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });

  it('点女优进她的实体页，舞台收起', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      await page.route(url => url.pathname === '/api/entity', route => {
        assert.equal(new URL(route.request().url()).searchParams.get('id'), '1');
        return route.fulfill({ json: {
          id: 1, kind: 'performer', canonical_name: NAMES[0], aliases: [], display_aliases: [], user_aliases: [],
          asset_count: 1, tags: [], related_performers: [], links: [], metadata: {},
          has_image: false, has_avatar: false, representative_asset_id: null, entry_links: [],
        } });
      });
      await page.locator(`#stage [data-item-identity] [data-entity-kind="performer"][data-entity-name="${NAMES[0]}"]`).click();
      await pathIs(page, '/performers/1');
      await page.locator('#index [data-entity-title] h2').filter({ hasText: NAMES[0] }).waitFor();
      await page.waitForFunction(() => !document.querySelector('#stage[open]'), undefined, { timeout: 10_000 });
      assert.equal(await page.evaluate(() => document.body.classList.contains('entity-open')), true);
    } finally {
      await opened.close();
    }
  });

  it('取不到这一条：整页一屏居中的说明加重试，不塌成一条窄条', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const page = opened.page;
      await page.route((url) => url.pathname === '/api/item', (route) => route.fulfill({ status: 500, json: { error: 'database is locked' } }));
      await page.goto(new URL('/assets/987654', page.url()).toString(), { waitUntil: 'load' });
      const failure = page.locator('#stage [data-detail-failure]');
      await failure.locator('[data-empty-state]').waitFor({ timeout: 15_000 });
      await failure.getByRole('button', { name: '立即重试', exact: true }).waitFor();
      assert.equal(await page.locator('#stage [data-media-error]').count(), 0, '整页失败不再在舞台里画红色横条');
      const box = await page.evaluate(() => {
        const frame = document.querySelector('#stage [data-detail-failure]')!.getBoundingClientRect();
        const note = document.querySelector('#stage [data-detail-failure] [data-empty-state]')!.getBoundingClientRect();
        return { height: frame.height, dy: Math.abs((note.top + note.bottom) / 2 - (frame.top + frame.bottom) / 2),
                 dx: Math.abs((note.left + note.right) / 2 - (frame.left + frame.right) / 2) };
      });
      assert.ok(box.height >= 260, `失败那一屏塌成了窄条：${JSON.stringify(box)}`);
      assert.ok(box.dy < 2 && box.dx < 2, `说明没有居中：${JSON.stringify(box)}`);
    } finally {
      await opened.close();
    }
  });

  it('长标签单行省略，高度和别的标签一样', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, MOBILE);
    try {
      const page = opened.page;
      const heights = await page.evaluate(() => {
        const tag = document.querySelector('#detailTags [data-tag]') as HTMLElement;
        const before = tag.getBoundingClientRect().height;
        tag.textContent = 'customer-feedback-from-enterprise-onboarding-customer-feedback-from-enterprise-onboarding';
        return { before, after: tag.getBoundingClientRect().height, wide: tag.scrollWidth > tag.clientWidth };
      });
      assert.equal(heights.after, heights.before, `长标签折行了：${JSON.stringify(heights)}`);
      assert.equal(heights.wide, true, '长标签应当被省略');
      assert.deepEqual((await layout(page)).offenders, [], '长标签撑出视口');
    } finally {
      await opened.close();
    }
  });

  it('桩片源的连续解码错误不消耗真实诊断预算，其他错误继续下传', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, DESKTOP);
    try {
      const forwarded: unknown[] = [];
      await opened.page.context().route((url) => url.pathname === '/api/diagnostics/client-error', (route) => {
        forwarded.push(route.request().postDataJSON());
        return route.fulfill({ json: { recorded: false } });
      });
      const replies = await opened.page.evaluate(async () => {
        const send = async (kind: string, source_route: string, message = '夹具错误') => (await fetch('/api/diagnostics/client-error', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind, message, playback: { source_route } }),
        })).json();
        const ambient = await send('media', '/stream', '并发播放器错误');
        const media = await Promise.all(Array.from({ length: 21 }, () => send('media', '/stream')));
        return { ambient, media, other: await send('error', '/stream'), external: await send('media', '/external') };
      });
      assert.deepEqual(replies.ambient, { recorded: true });
      assert.deepEqual(replies.media, Array.from({ length: 21 }, () => ({ recorded: true })));
      assert.equal(opened.stub.mediaErrors.filter((sent) => sent.message === '夹具错误').length, 21);
      assert.deepEqual(replies.other, { recorded: false });
      assert.deepEqual(replies.external, { recorded: false });
      assert.deepEqual(forwarded, [
        { kind: 'error', message: '夹具错误', playback: { source_route: '/stream' } },
        { kind: 'media', message: '夹具错误', playback: { source_route: '/external' } },
      ]);
    } finally { await opened.close() }
  });

  it('手机 390：详情不横向溢出，侧栏排在播放区下面', { timeout: 60_000 }, async () => {
    const opened = await openItemPage(browser, `/assets/${ITEM.plain}`, MOBILE);
    try {
      const page = opened.page;
      assert.deepEqual((await layout(page)).offenders, [], '详情里有元素越出视口右边');
      const boxes = await page.evaluate(() => ({
        media: document.querySelector('#stage [data-item-media]')!.getBoundingClientRect().bottom,
        side: document.querySelector('#stage [data-item-side]')!.getBoundingClientRect().top,
      }));
      assert.ok(boxes.side >= boxes.media - 1, `侧栏不在播放区下面：${JSON.stringify(boxes)}`);
      assert.deepEqual(withoutPlayer(opened.problems), []);
    } finally {
      await opened.close();
    }
  });
});
