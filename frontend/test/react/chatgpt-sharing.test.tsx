import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';

import { queryClient } from '../../src/react/query';
import { AILibrarySettings } from '../../src/react/settings/ai-library-settings';
import { NASDesktop } from '../../src/react/settings/nas-subscription';
import { buttonNamed, click, mount, settle, switches, type } from './render';

notifyManager.setScheduler(notify => notify());
const initialUrl = location.href;
afterEach(() => { queryClient.clear(); history.replaceState(null, '', initialUrl); });

it.each([false, true])('访客仅在专用入口申请配对且不能管理订阅，配对页 %s', async (pairing) => {
  history.replaceState(null, '', '/settings/ai?connection=chatgpt' + (pairing ? '&nas=pair' : ''));
  const connection = { id: 'openai-oauth', model: 'sample', configured: false, status: 'disconnected',
    manage: false, open_mode: true, transfer_only: true, sharing_off: true, pairable: true };
  const challenge = 'b'.repeat(64);
  const fetcher = vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith('/browser')
    ? { challenge } : { providers: [connection], settings_editable: false })));
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<QueryClientProvider client={queryClient}><AILibrarySettings active receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  expect(host.textContent).toContain('已连接，局域网共享已关闭');
  if (!pairing) {
    expect(buttonNamed('授权 NAS 浏览器', host) ?? buttonNamed('管理 NAS 订阅', host)).toBeNull();
    expect(buttonNamed('生成配对码', host)).toBeFalsy();
    return;
  }
  await click(buttonNamed('生成配对码', host));
  await settle();
  expect(host.querySelector<HTMLInputElement>('input[readonly]')?.value).toBe(challenge);
  expect(switches(host)).toHaveLength(0);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it('桌面管理指定的 NAS，切换共享后重新选择目标需要重新读取状态', async () => {
  const calls: Record<string, unknown>[] = [];
  vi.stubGlobal('fetch', async (_path: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    calls.push(body);
    return new Response(JSON.stringify({ configured: true, status: 'connected', open_mode: true, shared: body.action === 'share' }));
  });
  const host = await mount(<NASDesktop />);
  await click(buttonNamed('管理 NAS 订阅', host));
  const [ssh, container] = host.querySelectorAll<HTMLInputElement>('input');
  await type(ssh, 'my-nas');
  await type(container, 'peach-1');
  await click(buttonNamed('读取 NAS 连接状态', host));
  await settle();
  await click(switches(host)[0]);
  await settle();
  expect(calls).toEqual([
    { host: 'my-nas', container: 'peach-1', action: 'status' },
    { host: 'my-nas', container: 'peach-1', action: 'share' },
  ]);
  await type(ssh, 'second-nas');
  expect(switches(host)).toHaveLength(0);
});
