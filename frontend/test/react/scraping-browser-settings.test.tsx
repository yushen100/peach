import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';

import { queryClient } from '../../src/react/query';
import { ScrapingBrowserSettings, useScrapingBrowser } from '../../src/react/settings/scraping-browser-settings';
import { choose, mount, settle } from './render';

notifyManager.setScheduler((notify) => notify());
afterEach(() => queryClient.clear());

function BrowserSettings({ receipt }: { receipt(): void }) {
  const sources = useScrapingBrowser(true);
  return <ScrapingBrowserSettings receipt={receipt} sources={sources} />;
}

it('服务端缺少采集浏览器时隐藏模式选择', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ sources: [], browser_available: false }))));
  const host = await mount(<QueryClientProvider client={queryClient}><BrowserSettings receipt={vi.fn()} /></QueryClientProvider>);
  await settle();
  expect(host.querySelector('#scrapingBrowserModeSetting')).toBeNull();
});

it('后台采集浏览器默认保留窗口，改成无窗口写进采集设置', async () => {
  const state: Record<string, unknown> = { sources: [], browser_mode: 'window', browser_available: true };
  const sent: { url: string; body: unknown }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body));
      sent.push({ url, body });
      Object.assign(state, body);
      return { ok: true, json: async () => ({ ok: true, browser_mode: state.browser_mode }) };
    }
    return { ok: true, json: async () => ({ ...state }) };
  }));
  const receipt = vi.fn();
  const host = await mount(<QueryClientProvider client={queryClient}><BrowserSettings receipt={receipt} /></QueryClientProvider>);
  await settle();
  expect(host.querySelector('#scrapingBrowserModeSetting button')?.textContent).toContain('保留窗口');
  await choose(host.querySelector('#scrapingBrowserModeSetting button'), '无窗口');
  await settle();
  expect(sent).toEqual([{ url: '/api/scraping/settings', body: { browser_mode: 'headless' } }]);
  expect(host.querySelector('#scrapingBrowserModeSetting button')?.textContent).toContain('无窗口');
  expect(receipt).toHaveBeenCalled();
});
