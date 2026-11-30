import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it, test } from 'node:test';
import type { Browser } from 'playwright-core';
import { launch, requiredEnv, visit, VIEWPORTS, withPageDiagnostics } from './harness.ts';

test('助手筛选支持点击、回车、逗号批量选择及统一发行日期入口', { timeout: 45_000 }, async () => {
  const browser = await launch();
  try {
    const { page, close } = await visit(browser, '/ai', VIEWPORTS[1], async page => {
      await page.route('**/api/suggest?*', route => route.fulfill({ json: {
        q: '3D', groups: [{ kind: 'tag', items: [{ value: '3D动画' }] }],
      } }));
      await page.route('**/api/items?*', route => route.fulfill({ json: { items: [] } }));
    });
    try {
      await page.getByRole('button', { name: '查询条件', exact: true }).click();
      const menu = page.getByRole('dialog', { name: '查询条件', exact: true });
      const row = (name: string) => menu.locator('[data-ai-search-filter-row]').filter({ hasText: name });
      await row('标签').click();
      const tags = menu.getByRole('combobox', { name: '标签', exact: true });
      await tags.fill('3D');
      await menu.getByRole('option', { name: '3D动画' }).click();
      await tags.fill('剧情，高清');
      await tags.press('Enter');
      await menu.getByRole('button', { name: '清除筛选 高清', exact: true }).click();
      await row('发行日期').click();
      assert.equal(await row('发行年份').count(), 0);
      assert.equal(await menu.getByRole('combobox', { name: '发行年份', exact: true }).count(), 0);
      await menu.getByRole('button', { name: '起始日期', exact: true }).click();
      const date = page.getByRole('dialog', { name: '起始日期', exact: true }).getByPlaceholder('YYYY/MM/DD');
      await date.fill('2024/01/01');
      await date.press('Enter');
      await menu.getByRole('button', { name: '结束日期', exact: true }).waitFor();
      const request = page.waitForRequest(request => request.url().includes('/api/items?') && request.url().includes('column_filters='));
      await menu.getByRole('button', { name: '搜索作品', exact: true }).click();
      const params = new URL((await request).url()).searchParams;
      assert.equal(params.get('tag'), '3D动画,剧情');
      assert.deepEqual(JSON.parse(params.get('column_filters') || '{}'), { release: { range: { min: '2024-01-01' } } });
    } finally {
      await close();
    }
  } finally {
    await browser.close();
  }
});

test('模型连接已移除时提示配置并更新连接状态', { timeout: 45_000 }, async () => {
  const browser = await launch();
  let configured = true;
  let catalogRequests = 0;
  try {
    const { page, close } = await visit(browser, '/ai', VIEWPORTS[1], async page => {
      await page.route('**/api/ai-library/connections', route => route.fulfill({ json: {
        providers: [{ id: 'openai', label: 'OpenAI', model: 'gpt-6.2-sol', configured }],
        settings_editable: true,
      } }));
      await page.route('**/api/ai-library/search-models?provider=openai', route => {
        catalogRequests += 1;
        configured = false;
        return route.fulfill({ status: 400, json: { message_code: 'api.aiLibrary.unconfigured' } });
      });
    });
    try {
      const trigger = page.getByRole('button', { name: '模型', exact: true });
      await trigger.getByText('GPT-6.2-Sol').waitFor();
      await trigger.click();
      const picker = page.getByRole('dialog', { name: '模型', exact: true });
      await picker.getByText('请先连接一个 AI 服务。', { exact: true }).waitFor();
      await picker.getByText('未配置', { exact: true }).waitFor();
      assert.equal(await picker.getByRole('link', { name: '配置 AI 服务' }).getAttribute('href'), '/settings/ai');
      assert.equal(await picker.getByText('GPT-6.2-Sol').count(), 0);
      assert.equal(await picker.getByRole('button', { name: '重新读取模型' }).count(), 0);
      assert.equal(catalogRequests, 1);
    } finally {
      await close();
    }
  } finally {
    await browser.close();
  }
});

test('使用说明支持预览、移除和粘贴截图，并发送纯图片问题', { timeout: 45_000 }, async () => {
  const browser = await launch();
  const sent: { query: string; image: string }[] = [];
  try {
    const { page, close } = await visit(browser, '/ai', VIEWPORTS[0], async page => {
      await page.route('**/api/ai-library/connections', route => route.fulfill({ json: {
        providers: [{
          id: 'openai', label: 'OpenAI', model: 'gpt-5.6-sol', configured: true,
          efforts: ['default'], default_efforts: { search: 'default' },
        }], settings_editable: true,
      } }));
      await page.route('**/api/ai-library/search-plan', route => {
        sent.push(route.request().postDataJSON());
        return route.fulfill({ json: { filters: {}, help: { answer: '在网络与访问里打开 Peach 代理。', sources: [] } } });
      });
    });
    try {
      const png = await page.evaluate(() => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        context.font = '20px sans-serif';
        context.fillText('Peach 代理', 12, 28);
        return canvas.toDataURL('image/png').split(',')[1];
      });
      await page.locator('[data-ai-example-category="help"]').click();
      const options = page.getByRole('button', { name: '查询条件', exact: true });
      await options.click();
      const dialog = page.getByRole('dialog', { name: '查询条件', exact: true });
      await dialog.waitFor();
      assert.equal(await options.getAttribute('aria-expanded'), 'true');
      const chooser = page.waitForEvent('filechooser');
      await dialog.getByRole('button', { name: '添加附件', exact: true }).click();
      await (await chooser).setFiles({ name: 'proxy.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
      await dialog.waitFor({ state: 'hidden' });
      const preview = page.getByRole('img', { name: '图片预览' });
      const send = page.getByRole('button', { name: '发送', exact: true });
      await preview.evaluate((image: HTMLImageElement) => image.decode());
      assert.ok(await preview.evaluate(image => Boolean(image.closest('[data-ai-search-composer]'))));
      assert.deepEqual(sent, []);
      await page.getByRole('button', { name: '移除附件', exact: true }).click();
      await preview.waitFor({ state: 'hidden' });
      assert.ok(await send.isDisabled());

      await page.getByRole('combobox', { name: '问 Peach 使用问题，或处理馆藏' }).evaluate((input, base64) => {
        const data = new DataTransfer();
        const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
        data.items.add(new File([bytes], 'paste.png', { type: 'image/png' }));
        input.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }));
      }, png);
      await preview.waitFor();
      await send.click();
      await page.getByText('在网络与访问里打开 Peach 代理。', { exact: true }).waitFor();
      const reply = page.locator('[data-ai-reply-group]').filter({ hasText: '在网络与访问里打开 Peach 代理。' });
      const identity = reply.locator('[data-ai-response-identity]');
      assert.ok(await identity.evaluate(node => node.previousElementSibling?.hasAttribute('data-ai-chat-reply')));
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
          writeText: async (text: string) => { document.documentElement.dataset.copiedReply = text; },
        } });
      });
      const copyReply = identity.getByRole('button', { name: '复制回复', exact: true });
      await copyReply.focus();
      await copyReply.press('Enter');
      await identity.getByRole('status').filter({ hasText: '已复制回复' }).waitFor({ state: 'attached' });
      assert.equal(await page.locator('html').getAttribute('data-copied-reply'), '在网络与访问里打开 Peach 代理。');
      assert.equal(sent.length, 1);
      assert.equal(sent[0].query, '');
      assert.equal(sent[0].image, png);
      assert.ok(await page.locator('[data-ai-chat-question]').getByRole('img', { name: '图片预览' }).isVisible());
    } finally {
      await close();
    }
  } finally {
    await browser.close();
  }
});

test('馆藏和使用说明共用输入、工具和对话，示例切换不影响请求', { timeout: 45_000 }, async () => {
  const browser = await launch();
  try {
    const { page, close } = await visit(browser, '/ai', VIEWPORTS[0], async page => {
      await page.route('**/api/ai-library/connections', route => route.fulfill({ json: {
        providers: [{ id: 'openai', label: 'OpenAI', model: 'gpt-5.6-sol', configured: true }], settings_editable: true,
      } }));
      await page.route('**/api/items?*', route => route.fulfill({ json: { items: [] } }));
      await page.route('**/api/ai-library/search-plan', route => {
        const { query, assistant, use_model: useModel, previous_help: previousHelp } = route.request().postDataJSON();
        assert.equal(assistant, true);
        assert.equal(useModel, true);
        if (query === '为什么首页空白') {
          return route.fulfill({ json: { filters: {}, help: {
            answer: '空白出现在 Peach 的哪个页面？', sources: [], suggestions: ['首次设置页', '馆藏首页'],
          } } });
        }
        assert.equal(query, '馆藏检索示例');
        assert.equal(previousHelp.question, '馆藏首页');
        return route.fulfill({ json: { filters: { q: query } } });
      });
      await page.route('**/api/ai-library/help-search', route => {
        const { query, summarize, previous_help: previousHelp } = route.request().postDataJSON();
        assert.equal(summarize, true);
        assert.equal(query, '馆藏首页');
        assert.equal(previousHelp.question, '为什么首页空白');
        return route.fulfill({ json: { answer: '检查入库状态。', sources: [{
          kind: 'manual', excerpt: '打开扫描与采集。',
          url: 'https://github.com/peach-mitao/peach/blob/v0.63.0/docs/OPERATIONS.md#扫描一个目录',
        }] } });
      });
    });
    try {
      const composer = page.locator('[data-ai-search-compose]');
      const input = page.getByRole('combobox', { name: '问 Peach 使用问题，或处理馆藏' });
      const controls = () => composer.locator('button[aria-label]').evaluateAll(buttons =>
        buttons.map(button => button.getAttribute('aria-label')));
      await input.fill('为什么首页空白');
      const initialControls = await controls();
      await page.locator('[data-ai-example-category="help"]').click();
      const examples = page.getByRole('group', { name: '常见问题' });
      const guide = page.getByRole('link', { name: '打开使用帮助' });
      assert.equal(await guide.getAttribute('href'), 'https://peach.video/help/');
      const exampleBox = await examples.boundingBox();
      const guideBox = await guide.boundingBox();
      assert.ok(exampleBox && guideBox && guideBox.y >= exampleBox.y + exampleBox.height);
      assert.equal(await input.inputValue(), '为什么首页空白');
      assert.deepEqual(await controls(), initialControls);
      await input.press('Enter');
      await page.getByText('空白出现在 Peach 的哪个页面？', { exact: true }).waitFor();
      await page.getByRole('group', { name: '推荐回复' }).getByRole('button', { name: '馆藏首页', exact: true }).click();
      await page.getByText('检查入库状态。', { exact: true }).waitFor();
      assert.deepEqual(await controls(), initialControls);
      await input.fill('馆藏检索示例');
      await input.press('Enter');
      await page.locator('[data-ai-search-results]').waitFor();
      await page.getByRole('button', { name: '返回 AI 助手', exact: true }).click();
      await examples.waitFor();
      assert.equal(await page.locator('[data-ai-chat-question]').count(), 0);
      await page.getByRole('button', { name: '继续对话', exact: true }).click();
      assert.deepEqual(await page.locator('[data-ai-chat-question]').allTextContents(),
        ['为什么首页空白', '馆藏首页', '馆藏检索示例']);
      assert.equal(await page.locator('[data-ai-help-reply]').count(), 2);
    } finally {
      await close();
    }
  } finally {
    await browser.close();
  }
});

test('普通助手发送完整日志和原视频，视频发送前要求问题', { timeout: 60_000 }, async () => {
  const browser = await launch();
  const directory = await mkdtemp(join(tmpdir(), 'peach-assistant-'));
  const videoFile = join(directory, 'example.mp4');
  const sent: { query: string; scope: string; attachment_text?: string; image?: string; video?: { mime_type: string; data: string } }[] = [];
  try {
    const generated = spawnSync(requiredEnv('PEACH_E2E_FFMPEG'), [
      '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=128x72:rate=8',
      '-t', '2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', videoFile,
    ], { encoding: 'utf8' });
    assert.equal(generated.status, 0, generated.stderr);
    const { page, close } = await visit(browser, '/ai', VIEWPORTS[1], async page => {
      await page.route('**/api/ai-library/connections', route => route.fulfill({ json: {
        providers: [{
          id: 'openai', label: 'OpenAI', model: 'gpt-5.6-sol', configured: true, base_url: 'https://preview.example/api/v1',
          efforts: ['default'], default_efforts: { search: 'default' },
        }], settings_editable: true,
      } }));
      await page.route('**/api/ai-library/search-plan', route => {
        const request = route.request().postDataJSON();
        sent.push(request);
        return route.fulfill({ json: {
          filters: {}, answer: request.video ? '样本画面中出现彩色图案。' : '日志显示来源连接超时。',
        } });
      });
    });
    try {
      const input = page.locator('[data-ai-search-composer] input[type=file]');
      const send = page.locator('[data-ai-search-composer]').getByRole('button', { name: '发送', exact: true });
      const lastLine = '\nPEACH TEST: source-timeout-at-end';
      await input.setInputFiles({
        name: 'example.log', mimeType: 'text/plain',
        buffer: Buffer.from('ignored-prefix\n' + 'a'.repeat(65536) + lastLine),
      });
      await page.getByText('日志或文本文件超过 64 KB。请自行选择要分享的内容后再发送。').waitFor();
      assert.ok(await send.isDisabled());
      const completeLog = 'PEACH TEST: first event\n' + lastLine;
      await input.setInputFiles({ name: 'example.log', mimeType: 'text/plain', buffer: Buffer.from(completeLog) });
      await page.getByText('example.log', { exact: true }).waitFor();
      await send.click();
      await page.getByText('日志显示来源连接超时。', { exact: true }).waitFor();
      assert.equal(sent[0].query, '');
      assert.equal(sent[0].scope, 'library');
      assert.equal(sent[0].attachment_text, completeLog);
      assert.ok(!(await page.evaluate(() => localStorage.getItem('peach.ai-search.recent.v1')))?.includes(lastLine.trim()));

      const video = (await readFile(videoFile)).toString('base64');
      const transfer = await page.evaluateHandle(base64 => {
        const data = new DataTransfer();
        const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
        data.items.add(new File([bytes], 'example.mp4', { type: 'video/mp4' }));
        return data;
      }, video);
      const dropTarget = page.locator('[data-ai-attachment-target]');
      await dropTarget.dispatchEvent('dragenter', { dataTransfer: transfer });
      await dropTarget.dispatchEvent('dragover', { dataTransfer: transfer });
      const dropHint = page.getByText('松开以添加附件', { exact: true });
      await dropHint.waitFor();
      await dropTarget.dispatchEvent('dragleave', { dataTransfer: transfer });
      await dropHint.waitFor({ state: 'hidden' });
      await dropTarget.dispatchEvent('dragenter', { dataTransfer: transfer });
      await dropTarget.dispatchEvent('drop', { dataTransfer: transfer });
      await transfer.dispose();
      await page.getByText('请说明你想让模型分析视频里的什么内容。', { exact: true }).waitFor();
      assert.ok(await send.isDisabled());
      await page.locator('[data-ai-search-suggest-input]').fill('描述视频开头的画面');
      await send.click();
      await page.getByText('样本画面中出现彩色图案。', { exact: true }).waitFor();
      assert.deepEqual(sent[1].video, { mime_type: 'video/mp4', data: video });
      assert.equal(sent[1].query, '描述视频开头的画面');
      assert.equal(sent[1].image, undefined);
      assert.equal(sent[1].attachment_text, undefined);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    } finally {
      await close();
    }
  } finally {
    await browser.close();
    await rm(videoFile, { force: true });
    await rmdir(directory);
  }
});

const DESKTOP = VIEWPORTS.find(viewport => !viewport.mobile)!;

describe('AI 助手和模型设置', () => {
  let browser: Browser;
  before(async () => { browser = await launch(); });
  after(async () => { await browser.close(); });

  it('助手资料与头像偏好在重新打开页面后保留', { timeout: 30_000 }, async () => {
    const { page, close } = await visit(browser, '/ai', DESKTOP);
    try {
      const rail = page.getByRole('complementary', { name: '对话记录', exact: true });
      await page.getByRole('button', { name: '收起对话记录', exact: true }).click();
      await rail.waitFor({ state: 'hidden' });
      await page.getByRole('button', { name: '展开对话记录', exact: true }).click();
      await rail.waitFor();
      const settings = page.getByRole('button', { name: '助手设置', exact: true });
      const drawer = page.getByRole('dialog', { name: '助手设置', exact: true });
      await settings.click();
      const resetAvatar = drawer.getByRole('button', { name: '恢复默认头像', exact: true });
      assert.equal(await resetAvatar.count(), 0);
      const profileRows = drawer.locator('[data-ai-profile-fields]');
      assert.equal(await profileRows.locator('[data-ai-profile-row="name"]').evaluate(row => getComputedStyle(row, '::after').insetInlineEnd), '0px');
      await drawer.getByRole('textbox', { name: '名称', exact: true }).fill('Preview assistant');
      const calmSelector = '[data-ai-avatar-expression]:has(input[aria-label="平静"])';
      const calm = drawer.locator(calmSelector);
      await calm.hover();
      const expressionPosition = await calm.getAttribute('style');
      await page.mouse.wheel(0, 12);
      await page.waitForFunction(({ selector, before }) => {
        const style = document.querySelector(selector)?.getAttribute('style');
        return style && style !== before;
      }, { selector: calmSelector, before: expressionPosition });
      assert.equal(await calm.getByRole('radio').isChecked(), true);
      const ring = drawer.locator('[data-ai-avatar-shapes]');
      const orb = ring.locator('label:has(input[aria-label="圆形"])');
      await orb.hover();
      await page.mouse.wheel(0, 120);
      await ring.locator('label:not([data-off-arc]):has(input[aria-label="星形"])').waitFor();
      assert.equal(await orb.getByRole('radio').isChecked(), true);
      const shield = drawer.locator('label:has(input[aria-label="盾形"])');
      await shield.click();
      await drawer.getByRole('button', { name: '关闭', exact: true }).click();
      await page.getByText('Preview assistant', { exact: true }).waitFor();
      await page.reload();
      await settings.click();
      assert.equal(await drawer.getByRole('textbox', { name: '名称', exact: true }).inputValue(), 'Preview assistant');
      assert.equal(await shield.getByRole('radio').isChecked(), true);
      await drawer.locator('label:has(input[aria-label="开心"])').click();
      await drawer.locator('label:has(input[aria-label="青绿色"])').click();
      await resetAvatar.click();
      await resetAvatar.waitFor({ state: 'detached' });
      assert.equal(await orb.getByRole('radio').isChecked(), true);
      assert.equal(await calm.getByRole('radio').isChecked(), true);
      assert.equal(await drawer.getByRole('radio', { name: '中性色', exact: true }).isChecked(), true);
      assert.equal(await drawer.getByRole('textbox', { name: '名称', exact: true }).inputValue(), 'Preview assistant');
    } finally {
      await close();
    }
  });

  it('AI 助手提交后自动查询馆藏，结果页仍可调整条件', { timeout: 30_000 }, async () => {
    const keyword = 'catalog-example';
    const efforts = ['default', 'low', 'medium', 'high', 'xhigh', 'max'];
    const defaultEfforts = { search: 'low' };
    let sent: unknown;
    let plans = 0;
    let queries = 0;
    const opened = await visit(browser, '/ai', DESKTOP, async page => {
      await page.route('**/api/libraries', route => route.fulfill({ json: { libraries: [{ id: 'fixture-library', name: 'Fixture library' }] } }));
      await page.route('**/api/ai-library/connections', route => route.fulfill({ json: { providers: [
        { id: 'openai', label: 'OpenAI', model: 'fixture-model', configured: true, efforts, default_efforts: defaultEfforts },
        { id: 'openai-oauth', label: 'ChatGPT', model: 'gpt-oauth-fixture', configured: true, efforts, default_efforts: defaultEfforts },
        { id: 'deepseek', label: 'DeepSeek', model: 'deepseek-flash', configured: true, efforts, default_efforts: defaultEfforts },
        { id: 'anthropic', label: 'Claude', model: 'claude-sonnet-5', configured: false, efforts, default_efforts: defaultEfforts },
      ] } }));
      await page.route('**/api/ai-library/search-models?provider=openai', route => route.fulfill({ json: { models: [
        { id: 'gpt-6.2-sol', label: 'GPT-6.2 Sol', efforts, default_efforts: defaultEfforts },
      ] } }));
      await page.route('**/api/ai-library/search-models?provider=deepseek', route => route.fulfill({ json: { models: [
        { id: 'deepseek-flash', label: 'DeepSeek Flash', efforts, default_efforts: defaultEfforts },
      ] } }));
      await page.route('**/api/ai-library/search-models?provider=openai-oauth', route => route.fulfill({ json: { models: [
        { id: 'gpt-oauth-fixture', label: 'Subscription model', efforts, default_efforts: defaultEfforts },
      ] } }));
      await page.route('**/api/ai-library/search-plan', route => {
        const request = route.request().postDataJSON();
        sent = request;
        plans++;
        if (request.query === 'Only show unwatched') {
          return route.fulfill({ json: { filters: { q: keyword, state: 'fresh' } } });
        }
        if (request.query === 'Translate DEMO-001 to English') {
          return route.fulfill({ json: { filters: {}, work: { kind: 'translate', target: 'DEMO-001', language: 'en' } } });
        }
        return route.fulfill({ json: { filters: { q: keyword }, usage: { input_tokens: 31, output_tokens: 12 } } });
      });
      await page.route(url => url.pathname === '/api/items' && url.searchParams.get('q') === keyword
        && url.searchParams.get('column_filters') === '{"release":{"range":{"min":"2024-01-01"}}}'
        && url.searchParams.get('library') === 'fixture-library',
        route => ++queries === 1 ? route.fulfill({ status: 503, json: { detail: '馆藏索引正在更新' } })
          : route.fulfill({ json: { items: [{ id: 41, title: new URL(route.request().url()).searchParams.has('state')
            ? 'Unwatched fixture work' : 'Fixture work' }] } }));
      await page.route(url => url.pathname === '/api/items' && url.searchParams.get('q') === 'DEMO-001',
        route => route.fulfill({ json: { items: [{ id: 42, code: 'DEMO-001', title: 'Work to translate' }] } }));
    });
    try {
      const page = opened.page;
      page.setDefaultTimeout(7_000);
      await withPageDiagnostics(page, '模型与馆藏流程', async () => {
        await page.getByRole('main').getByRole('button', { name: /媒体库/ }).click();
        await page.getByRole('option', { name: 'Fixture library', exact: true }).click();
        await page.getByRole('button', { name: '模型', exact: true }).click();
        const choices = page.getByRole('dialog', { name: '模型', exact: true });
        const providers = choices.getByRole('tablist', { name: 'AI 服务', exact: true });
        assert.equal(await providers.getByRole('tab', { name: /Claude/ }).count(), 0);
        assert.equal(await providers.getByRole('tab').count(), 2);
        const setup = choices.locator('[data-ai-provider-setup]');
        await setup.getByRole('img', { name: 'Claude', exact: true }).waitFor({ state: 'visible' });
        await setup.getByRole('link', { name: '配置 AI 服务', exact: true }).waitFor({ state: 'visible' });
        await choices.getByRole('button', { name: '快速搜索', exact: true }).click();
        const modelSearch = choices.getByRole('textbox', { name: '搜索模型', exact: true });
        await setup.waitFor({ state: 'hidden' });
        const closeModelSearch = choices.getByRole('button', { name: '关闭模型搜索', exact: true });
        await closeModelSearch.hover();
        await closeModelSearch.focus();
        assert.equal(await modelSearch.evaluate(input => {
          const shell = input.closest('[data-input-size]')?.querySelector(':scope > div[data-rac]');
          return shell ? getComputedStyle(shell).outlineStyle : null;
        }), 'none');
        await modelSearch.fill('deepseek');
        await choices.getByRole('radio', { name: 'DeepSeek Flash · DeepSeek', exact: true }).waitFor();
        await closeModelSearch.click();
        await setup.waitFor({ state: 'visible' });
        await choices.getByRole('button', { name: '快速搜索', exact: true }).click();
        await modelSearch.press('Escape');
        await choices.getByRole('button', { name: '快速搜索', exact: true }).waitFor();
        await providers.getByRole('tab', { name: 'DeepSeek', exact: true }).click();
        await choices.getByText('DeepSeek Flash', { exact: true }).waitFor({ state: 'visible' });
        assert.equal(await choices.getByRole('radiogroup', { name: 'OpenAI 连接方式', exact: true }).count(), 0);
        await providers.getByRole('tab', { name: 'OpenAI', exact: true }).click();
        const methods = choices.getByRole('radiogroup', { name: 'OpenAI 连接方式', exact: true });
        await methods.getByText('ChatGPT 订阅', { exact: true }).click();
        await choices.getByText('Subscription model', { exact: true }).waitFor();
        await methods.getByText('API Key', { exact: true }).click();
        await choices.getByText('GPT-6.2-Sol', { exact: true }).click();
        await choices.getByRole('button', { name: '思考强度', exact: true }).click();
        const effortLayer = page.getByRole('dialog', { name: '思考强度', exact: true });
        const effort = effortLayer.getByRole('slider', { name: '思考强度' });
        const stops = effortLayer.locator('[data-ai-search-effort-stops] i');
        assert.equal(await stops.count(), efforts.length);
        await effort.press('End');
        await effortLayer.locator('[data-effort-flow]').waitFor();
        assert.equal(await stops.count(), 0);
        assert.equal(await effort.getAttribute('max'), String(efforts.length - 1));
        await effort.press('ArrowLeft');
        await effortLayer.locator('[data-effort-flow]').waitFor({ state: 'hidden' });
        assert.equal(await stops.count(), efforts.length);
        await effort.press('End');
        await effort.press('Escape');
        await effortLayer.waitFor({ state: 'hidden' });
        await choices.getByRole('button', { name: '快速搜索', exact: true }).press('Escape');
        assert.equal(await page.locator('[data-ai-composer-trigger="end"]').innerText(), 'GPT-6.2-Sol');
        await page.getByRole('button', { name: '查询条件', exact: true }).click();
        const conditions = page.getByRole('dialog', { name: '查询条件', exact: true });
        const releaseRow = conditions.getByRole('button', { name: '发行日期', exact: true });
        assert.equal(await releaseRow.evaluate(node => getComputedStyle(node).backgroundColor), 'rgba(0, 0, 0, 0)');
        await releaseRow.click();
        await conditions.getByRole('button', { name: '起始日期', exact: true }).click();
        const date = page.getByRole('dialog', { name: '起始日期', exact: true }).getByPlaceholder('YYYY/MM/DD');
        await date.fill('2024/01/01');
        await date.press('Enter');
        await releaseRow.press('Escape');
        const composer = page.getByRole('combobox', { name: '问 Peach 使用问题，或处理馆藏' });
        await composer.fill('Find the fixture work');
        await composer.press('Enter');
        const failed = page.locator('[data-ai-search-source="library"]').getByRole('alert').filter({ hasText: '馆藏索引正在更新' });
        await failed.getByRole('button', { name: '重试', exact: true }).click();
        await page.getByRole('link', { name: 'Fixture work' }).waitFor({ state: 'visible' });
        const results = page.locator('[data-ai-reply-group]').filter({ has: page.getByRole('link', { name: 'Fixture work' }) });
        assert.ok(await results.locator('[data-ai-response-identity]').evaluate(node =>
          node.previousElementSibling?.hasAttribute('data-ai-search-results')));
        assert.equal(await results.getByRole('button', { name: '复制回复', exact: true }).count(), 0);
        assert.equal(plans, 1, '重试结果查询时不重新生成查询条件');
        assert.equal(await composer.inputValue(), '');
        assert.deepEqual(sent, { assistant: true, use_model: true, query: 'Find the fixture work', scope: 'library', prompt_language: 'zh-CN',
          connection: { provider: 'openai', model: 'gpt-6.2-sol', effort: 'max' } });
        const usageButton = page.getByRole('button', { name: 'AI 用量', exact: true });
        await usageButton.click();
        const usage = page.getByRole('dialog', { name: 'AI 用量', exact: true });
        await usage.getByText('43', { exact: true }).waitFor({ state: 'visible' });
        await page.keyboard.press('Escape');
        const filter = page.getByRole('combobox', { name: '馆藏关键词或番号' });
        assert.equal(await filter.isVisible(), false);
        assert.equal(await page.locator('[data-ai-search-transcript] [data-search-step="library"]').count(), 1);
        await page.getByRole('button', { name: '查询条件', exact: true }).click();
        await conditions.getByRole('button', { name: /馆藏关键词或番号/ }).click();
        await filter.waitFor({ state: 'visible' });
        assert.equal(await filter.inputValue(), '');
        await conditions.getByRole('group', { name: '馆藏关键词或番号', exact: true }).getByText(keyword, { exact: true }).waitFor();
        await filter.press('Escape');
        await composer.fill('Only show unwatched');
        await composer.press('Enter');
        await page.getByRole('link', { name: 'Unwatched fixture work' }).waitFor({ state: 'visible' });
        assert.deepEqual((sent as { previous_filters: unknown }).previous_filters, { q: keyword, releaseFrom: '2024-01-01' });
        await composer.fill('Translate DEMO-001 to English');
        await composer.press('Enter');
        await page.getByRole('link', { name: 'Work to translate' }).waitFor({ state: 'visible' });
      });
    } finally {
      await opened.close();
    }
  });

  it('模型显隐随连接保存，助手仍可使用隐藏的默认模型', { timeout: 45_000 }, async () => {
    const efforts = ['default', 'low'];
    const default_efforts = { search: 'low' };
    const models = [
      { id: 'fixture-default', label: 'Default fixture', efforts, default_efforts },
      { id: 'fixture-other', label: 'Other fixture', efforts, default_efforts },
      { id: 'fixture-third', label: 'Third fixture', efforts, default_efforts },
      { id: 'fixture-extra', label: 'Extra fixture', efforts, default_efforts },
    ];
    const opened = await visit(browser, '/settings/ai', DESKTOP, async page => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.route('**/api/ai-library/connections', route => route.fulfill({ json: { settings_editable: true, providers: [
        { id: 'openai', label: 'OpenAI', model: 'fixture-default', configured: true, efforts, default_efforts },
        { id: 'deepseek', label: 'DeepSeek', model: 'fixture-default', configured: true, efforts, default_efforts },
      ] } }));
      await page.route('**/api/ai-library/search-models?provider=*', route => route.fulfill({ json: { models } }));
    });
    try {
      const { page } = opened;
      const manage = page.getByRole('region', { name: 'OpenAI', exact: true })
        .getByRole('button', { name: '管理可见模型', exact: true });
      await manage.click();
      const editor = page.getByRole('dialog', { name: '管理可见模型', exact: true });
      await editor.getByRole('button', { name: '隐藏 Default fixture', exact: true }).click();
      await editor.getByRole('button', { name: '隐藏 Extra fixture', exact: true }).click();
      await editor.getByText('显示 2 / 4 个模型', { exact: true }).waitFor();
      await editor.getByRole('button', { name: '选择要添加的模型' }).click();
      await page.getByRole('option', { name: 'Extra fixture', exact: true }).click();
      await page.locator('[data-trigger="Select"]').waitFor({ state: 'detached' });
      await editor.getByRole('button', { name: '添加', exact: true }).click();
      const source = editor.getByRole('group', { name: 'Extra fixture', exact: true });
      const grip = source.locator('[data-sidebar-grip]');
      await grip.hover();
      const handle = (await grip.boundingBox())!;
      await page.mouse.down();
      await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2 - 10);
      await source.and(page.locator('[data-dragging]')).waitFor();
      const target = await editor.getByRole('group', { name: 'Other fixture', exact: true }).evaluate((element: HTMLElement) => {
        const list = element.parentElement!.getBoundingClientRect();
        return { x: list.left + 40, y: list.top + element.offsetTop + element.offsetHeight * .25 };
      });
      await page.mouse.move(target.x, target.y, { steps: 8 });
      await editor.locator('[data-navigation-drag-preview]:popover-open').waitFor();
      await editor.locator('[data-navigation-drop-line]').waitFor();
      await page.mouse.up();
      await editor.getByRole('button', { name: '保存配置', exact: true }).click();
      await editor.waitFor({ state: 'hidden' });
      await page.locator('#drawer [data-sidebar-nav] [data-nav="ai"]').click();
      await page.locator('[data-ai-composer-trigger="end"]').click();
      const menu = page.getByRole('dialog', { name: '模型', exact: true });
      await menu.getByText('Other fixture', { exact: true }).waitFor();
      await menu.getByText('当前模型已隐藏，仍用于此对话', { exact: true }).waitFor();
      assert.equal(await menu.getByRole('radio', { name: 'Default fixture', exact: true }).count(), 0);
      assert.deepEqual(await menu.getByRole('radiogroup', { name: '模型', exact: true })
        .getByRole('radio').evaluateAll(rows => rows.map(row => (row as HTMLInputElement).value)),
      ['fixture-extra', 'fixture-other', 'fixture-third']);
      await menu.getByRole('tab', { name: 'DeepSeek', exact: true }).click();
      await menu.getByRole('radio', { name: 'Default fixture', exact: true }).waitFor();
    } finally {
      await opened.close();
    }
  });
});
