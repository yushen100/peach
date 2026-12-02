/* 后台采集浏览器的模式：保留屏幕外窗口（自动过不了的验证可以从任务栏点开再点），或不创建窗口
   （过不了就让来源冷却）。存在这台机器的凭据目录里，读写走 `/api/scraping` 与 `/api/scraping/settings`。 */
import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { SettingsRow } from '@/components/application/settings/settings-rows';
import { Select, SelectItem } from '@/components/base/select/select';

import { apiSend, errorMessage } from '../../api';
import { rememberShape } from '../../configuration-skeleton';
import { queryClient } from '../query';
import { SCRAPING_KEY, SCRAPING_SETTINGS_URL, fetchSources, type BrowserMode, type ScrapingData } from '../scraping/scraping';
import { ErrorText, Rows, Section, Stack } from './section';
import { t } from '../../i18n';

const MODES: BrowserMode[] = ['window', 'headless'];
const modeLabel = (mode: BrowserMode) => mode === 'headless' ? t('settings:scrapingBrowser.headless') : t('settings:scrapingBrowser.window');

export function useScrapingBrowser(active: boolean) {
  const sources = useQuery({ queryKey: SCRAPING_KEY, queryFn: ({ signal }) => fetchSources(signal), enabled: active, refetchOnMount: 'always' });
  const available = sources.data?.browser_available;
  useEffect(() => {
    /* 有没有采集浏览器决定这一分区在不在：下次骨架照这个结构画。 */
    if (available !== undefined) rememberShape('scrapingBrowser', { available });
  }, [available]);
  return sources;
}

export function ScrapingBrowserSettings({ sources, receipt }: {
  sources: ReturnType<typeof useScrapingBrowser>; receipt(message: string): void;
}) {
  const save = useMutation({
    mutationFn: (mode: BrowserMode) => apiSend<{ browser_mode: BrowserMode }>(SCRAPING_SETTINGS_URL, { browser_mode: mode }),
    onSuccess: (result) => {
      queryClient.setQueryData<ScrapingData>(SCRAPING_KEY, (current) => current && { ...current, browser_mode: result.browser_mode });
      receipt(t('settings:shared.settingsSaved'));
    },
  }, queryClient);
  const error = save.error || sources.error;
  if (!sources.data?.browser_available && !error) return null;
  return (
    <Section title={t('settings:scrapingBrowser.title')}>
      {sources.data?.browser_available ? <Rows>
        <SettingsRow label={t('settings:scrapingBrowser.mode')} description={t('settings:scrapingBrowser.modeHelp')}>
          <div id="scrapingBrowserModeSetting" className="shrink-0">
            <Select aria-label={t('settings:scrapingBrowser.mode')} selectedKey={sources.data?.browser_mode ?? 'window'}
              isDisabled={save.isPending}
              onSelectionChange={(key) => { if (key !== null) save.mutate(String(key) as BrowserMode) }}>
              {MODES.map((mode) => <SelectItem key={mode} id={mode}>{modeLabel(mode)}</SelectItem>)}
            </Select>
          </div>
        </SettingsRow>
      </Rows> : null}
      {error ? <Stack divided><ErrorText>{errorMessage(error)}</ErrorText></Stack> : null}
    </Section>
  );
}
