import { act } from 'react';
import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import * as legacyUi from '@peach/legacy/ui';
import { queryClient } from '../../src/react/query';
import { CustomSources } from '../../src/react/scraping/custom-sources';
import { click, mount, pending, settle, type } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => queryClient.clear());

it('提交时标出无效字段，修改名称后仅保留地址错误', async () => {
  const fetcher = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ items: [] }) }));
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<QueryClientProvider client={queryClient}><CustomSources receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  await click(Array.from(host.querySelectorAll('button')).find(button => button.textContent === '添加来源'));
  const form = host.querySelector('form')!;
  expect(form.querySelector('[aria-invalid="true"]')).toBeNull();
  const save = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  await act(async () => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })) });
  expect(form.querySelectorAll('input[aria-invalid="true"]')).toHaveLength(2);
  await type(form.querySelector('input'), '示例来源');
  expect(form.querySelectorAll('input[aria-invalid="true"]')).toHaveLength(1);
  expect(save.disabled).toBe(false);
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('来源停用由服务端结果确认，保留配置以便再次启用', async () => {
  const row = { id: 'custom-1234567890abcdef', name: '示例来源', endpoint: 'https://example.com/{code}',
    fields: { code: 'id' }, content_types: ['censored'], enabled: true };
  const fetcher = vi.fn(async (_url, options) => ({ ok: true, status: 200,
    json: async () => ({ items: [{ ...row, enabled: options?.method === 'POST' ? false : true }] }) }));
  vi.stubGlobal('fetch', fetcher);
  const receipt = vi.fn();
  const host = await mount(<QueryClientProvider client={queryClient}><CustomSources receipt={receipt} /></QueryClientProvider>);
  await settle();
  const disable = Array.from(host.querySelectorAll('button')).find(button => button.textContent === '停用');
  await click(disable!);
  await settle();
  expect(receipt).toHaveBeenCalledWith('已停用来源');
  expect(host.textContent).toContain('已停用');
  const sent = JSON.parse(fetcher.mock.calls.find(([, options]) => options?.method === 'POST')?.[1].body);
  expect(sent).toMatchObject({ id: row.id, enabled: false, fields: { code: 'id' } });
});

it('试查期间修改配置后不展示旧请求的结果', async () => {
  const row = { id: 'custom-1234567890abcdef', name: '示例来源', endpoint: 'https://example.com/{code}',
    fields: { code: 'id', title: 'title' }, content_types: ['censored'], enabled: false };
  const waiting = pending<{ ok: boolean; status: number; json(): Promise<unknown> }>();
  vi.stubGlobal('fetch', vi.fn(async (_url, options) => options?.method === 'POST' ? waiting.answer
    : { ok: true, status: 200, json: async () => ({ items: [row] }) }));
  const host = await mount(<QueryClientProvider client={queryClient}><CustomSources receipt={() => {}} /></QueryClientProvider>);
  await settle();
  await click(Array.from(host.querySelectorAll('button')).find(button => button.textContent === '编辑'));
  const form = host.querySelector('form')!;
  const code = Array.from(form.querySelectorAll('input')).filter(input => input.type === 'text').at(-1)!;
  await type(code, 'ABW-032');
  await act(async () => { code.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) });
  await settle();
  await type(form.querySelector<HTMLInputElement>('input[placeholder="https://example.com/api/movies/{code}"]'), 'https://example.org/{code}');
  await waiting.release({ ok: true, status: 200, json: async () => ({ record: { title: '旧请求标题' } }) });
  await settle();
  expect(host.querySelector('pre')).toBeNull();
  expect(host.textContent).not.toContain('旧请求标题');
});

it('删除自定义来源的确认弹层用危险样式', async () => {
  const row = { id: 'custom-1234567890abcdef', name: '示例来源', endpoint: 'https://example.com/{code}',
    fields: { code: 'id' }, content_types: ['censored'], enabled: true };
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ items: [row] }) })));
  const modal = vi.spyOn(legacyUi, 'confirmModal').mockResolvedValue({ confirmed: false });
  const host = await mount(<QueryClientProvider client={queryClient}><CustomSources receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  await click(Array.from(host.querySelectorAll('button')).find(button => button.textContent === '删除'));
  expect(modal.mock.calls[0]?.[0]).toMatchObject({ title: '删除自定义来源', confirmLabel: '删除来源', danger: true });
  modal.mockRestore();
});
