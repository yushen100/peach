import { useState, type FormEvent, type ReactNode } from 'react';
import { confirmModal } from '@peach/legacy/ui';

import { SettingsCard, SettingsRow } from '@/components/application/settings/settings-rows';
import { Button } from '@/components/base/buttons/button';
import { Select, SelectItem } from '@/components/base/select/select';
import { Switch } from '@/components/base/switch/switch';

import { apiSend } from '../../api';
import type {
  AutomaticUpdateState, ConfigurationFact, ConfigurationGroupProps, ConfigurationProps, UninstallState,
} from '../bundle';
import { PathLine } from '../components/path-line';
import { SectionToc, type TocEntry } from '../components/section-toc';
import { StartupSettingsSection } from './general-settings';
import { LedgerBackupSettings } from './ledger-backup-settings';
import { BackgroundWorkSettings } from './background-work-settings';
import { ReleaseUpdates } from './release-updates';
import { RetentionSettings } from './retention-settings';
import { CommunitySharingSettings } from './community-sharing-settings';
import { RemoteReportingSettings } from './remote-reporting-settings';
import { Disclosure, ErrorText, ExternalLink, Fact, FactList, Footer, Help, Rows, Section, Stack } from './section';
import { StorageSettings } from './storage-settings';
import { UpgradeRepairs } from './upgrade-repairs';
import { busyProps, useAction } from './use-action';
import { localizedFact } from './coded-text';
import { codedText, serverText } from '../../core/server-text';
import { t } from '../../i18n';

const INTERVALS = [['6', t('settings:automaticUpdates.every6Hours')], ['24', t('settings:automaticUpdates.daily')], ['168', t('settings:automaticUpdates.weekly')]] as const;

function MaintenanceGroup({ entry, children }: { entry: TocEntry; children: ReactNode }) {
  return <section id={entry.id} aria-labelledby={`${entry.id}-title`} className="flex min-w-0 flex-col gap-3">
    <h3 id={`${entry.id}-title`} className="px-3 text-title-3-medium text-text-primary"><span>{entry.label}</span></h3>
    <div className="flex min-w-0 flex-col gap-6">{children}</div>
  </section>;
}

export function MaintenanceSettings(
  { data, receipt, reopenTutorial, active }: ConfigurationGroupProps & Pick<ConfigurationProps, 'reopenTutorial'> & { active: boolean },
) {
  const updates = { id: 'maintenance-updates', label: t('settings:maintenanceGroups.updates') };
  const runtime = { id: 'maintenance-runtime', label: t('settings:maintenanceGroups.runtime') };
  const backups = { id: 'maintenance-backups', label: t('settings:maintenanceGroups.backups') };
  const privacy = { id: 'maintenance-privacy', label: t('settings:maintenanceGroups.privacy') };
  const entries = [updates, runtime, ...(data.storage ? [backups] : []), privacy,
    ...(data.uninstall ? [{ id: 'uninstallPeach', label: t('settings:uninstall.title') }] : [])];
  return (
    <SectionToc inline label={t('settings:configurationPage.contents')} entries={entries}>
      <MaintenanceGroup entry={updates}>
        {data.updates ? <ReleaseUpdates initial={data.updates} initialJob={data.update_job} /> : null}
        {data.automatic_updates?.available ? <AutomaticUpdates initial={data.automatic_updates} receipt={receipt} /> : null}
        <UpgradeRepairs lastCapacityCheckPassed={data.storage?.budget?.last_check?.paused === false} />
      </MaintenanceGroup>
      <MaintenanceGroup entry={runtime}>
        {(data.startup_supported ?? data.startup?.available) ? <StartupSettingsSection active={active} initial={data.startup} receipt={receipt} /> : null}
        {data.storage ? <BackgroundWorkSettings receipt={receipt} /> : null}
        {data.storage ? <StorageSettings initial={data.storage} receipt={receipt} active={active} /> : null}
        <Facts facts={data.facts} receipt={receipt} />
        <TutorialSettings receipt={receipt} reopenTutorial={reopenTutorial} />
      </MaintenanceGroup>
      {data.storage ? <MaintenanceGroup entry={backups}>
        <LedgerBackupSettings receipt={receipt} />
        <RetentionSettings receipt={receipt} />
      </MaintenanceGroup> : null}
      <MaintenanceGroup entry={privacy}>
        {data.remote_reporting ? <Section guide="diagnostics-reporting" title={t('settings:dataSharing.diagnosticsTitle')}>
          <RemoteReportingSettings initial={data.remote_reporting} receipt={receipt} />
        </Section> : null}
        <Section id="librarySharing" guide="reporting" title={t('settings:dataSharing.communityTitle')}>
          <CommunitySharingSettings active={active} receipt={receipt} />
        </Section>
      </MaintenanceGroup>
      {data.uninstall ? <UninstallSettings uninstall={data.uninstall} receipt={receipt} /> : null}
    </SectionToc>
  );
}

/** 恢复账本共享的教程入口，保留首次设置与章节进度。 */
export function TutorialSettings({ reopenTutorial }: ConfigurationProps) {
  return (
    <section aria-label={t('settings:tour.guidedTour')} className="w-full"><SettingsCard>
      <Rows><SettingsRow label={t('settings:tour.guidedTour')} description={t('settings:tour.reopenDescription')}>
        <Button variant="secondary" onClick={() => void reopenTutorial()}>{t('settings:tour.reopen')}</Button>
      </SettingsRow></Rows>
    </SettingsCard></section>
  );
}

export function AutomaticUpdates({ initial, receipt }: { initial: AutomaticUpdateState; receipt(message: string): void }) {
  const [mode, setMode] = useState(initial.mode);
  const [hours, setHours] = useState(initial.interval_hours);
  const action = useAction(initial.error ? codedText(initial, 'error') : initial.error);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!initial.available) return;
    void action.run('save', (signal) => apiSend<AutomaticUpdateState>('/api/configuration/automatic-updates',
      { mode, interval_hours: hours }, 'POST', signal), () => receipt(t('settings:shared.settingsSaved')));
  };

  const checkHelp = t(initial.available ? 'settings:autoUpdate.autoCheckHelp' : 'settings:automaticUpdates.needsTray');
  return (
    <Section id="automaticUpdates" guide="automatic-updates" title={t('settings:autoUpdate.title')} onSubmit={submit}>
      <Rows>
        <SettingsRow label={t('settings:autoUpdate.autoCheck')} description={checkHelp}>
          <Switch aria-label={t('settings:autoUpdate.autoCheck')} isSelected={mode !== 'off'} isDisabled={!initial.available}
            onChange={(on) => setMode(on ? 'check' : 'off')} />
        </SettingsRow>
        <SettingsRow label={t('settings:autoUpdate.frequency')}>
          <Select aria-label={t('settings:autoUpdate.frequency')} selectedKey={String(hours)} isDisabled={!initial.available || mode === 'off'}
            onSelectionChange={(key) => { if (key !== null) setHours(Number(key)); }}>
            {INTERVALS.map(([key, name]) => <SelectItem key={key} id={key}>{name}</SelectItem>)}
          </Select>
        </SettingsRow>
        {initial.download_available ? <SettingsRow label={t('settings:autoUpdate.autoDownload')} description={t('settings:autoUpdate.autoDownloadHelp')}>
          <Switch aria-label={t('settings:autoUpdate.autoDownload')} isSelected={mode === 'download'}
            isDisabled={!initial.available || !initial.download_available || mode === 'off'}
            onChange={(on) => setMode(on ? 'download' : 'check')} />
        </SettingsRow> : null}
      </Rows>
      {action.error ? <Stack divided><ErrorText>{action.error}</ErrorText></Stack> : null}
      <Footer>
        <Button type="submit" disabled={!initial.available} {...busyProps(action.busy === 'save')}>{t('settings:shared.saveSettings')}</Button>
      </Footer>
    </Section>
  );
}

/* 缺的媒体工具在能装的平台上带「安装」：下载、校验、解压都在那一次请求里做完，回来的运行信息整块
 * 替换，刚装好的那一行直接写着版本。其余平台没有发布的工具包，仍是官方下载外链。 */
function Facts({ facts: loaded, receipt }: { facts: ConfigurationFact[]; receipt(message: string): void }) {
  const [installed, setInstalled] = useState<ConfigurationFact[] | null>(null);
  const facts = installed ?? loaded;
  const action = useAction();
  const install = (tool: string) => void action.run(tool, (signal) => apiSend<{ message: string; facts: ConfigurationFact[] }>(
    '/api/configuration/media-tools', { tool }, 'POST', signal), (result) => {
    setInstalled(result.facts.map(localizedFact));
    receipt(serverText(result) || result.message);
  });
  return (
    <Section guide="facts" title={t('settings:runtimeInfo.title')}>
      <FactList>
        {facts.map(({ term, value, install_tool: tool, download_url: url, download_label: label }) => (
          <Fact key={term} term={term}>
            {/* 「安装」钉在说明右边：说明在自己那一栏里折行，按钮不被挤到下一行。 */}
            {tool ? <span className="flex min-w-0 items-center gap-3">
              <span className="min-w-0">{value}</span>
              <Button size="small" className="shrink-0" onClick={() => install(tool)}
                {...busyProps(action.busy === tool)}>{t('settings:shared.install')}</Button>
            </span> : <>
              {value}
              {url ? <ExternalLink href={url}>{label}</ExternalLink> : null}
            </>}
          </Fact>
        ))}
      </FactList>
      {action.error ? <ErrorText>{action.error}</ErrorText> : null}
    </Section>
  );
}

export function UninstallSettings(
  { uninstall, receipt }: { uninstall: UninstallState; receipt(message: string): void },
) {
  const [fullSelected, setRemoveData] = useState(false);
  const removeData = uninstall.full_available && fullSelected;
  const [accepted, setAccepted] = useState('');
  const remove = () => void confirmModal({
    title: t('settings:uninstall.title'),
    holdToConfirm: true,
    danger: true,
    body: removeData
      ? t('settings:uninstall.confirmFull')
      : t('settings:uninstall.confirmAppOnly'),
    confirmLabel: t('settings:uninstall.title'),
    onConfirm: async () => {
      const result = await apiSend<{ message: string }>('/api/configuration/uninstall', { delete_data: removeData, confirmation: 'uninstall-peach' }); // 服务端校验的确认值，用户不输入
      setAccepted(serverText(result) || result.message);
    },
  });
  // 底栏左边一句说这颗按钮此刻意味着什么：拦住卸载的理由（源码安装、更新还在跑）和按下去
  // 之后的回执都在答「这颗现在能不能按」，摆在正文末尾就得先读完整段说明才找得到。
  const status = accepted || codedText(uninstall, 'message');
  if (!uninstall.available) return <Section id="uninstallPeach" guide="uninstall" title={t('settings:uninstall.title')}>
    <Stack><Help>{status}</Help></Stack>
  </Section>;
  const paths = [...new Set([uninstall.data_root, ...uninstall.directories])];
  return (
    <Section id="uninstallPeach" guide="uninstall" title={t('settings:uninstall.title')}>
      <Stack><Help>{t('settings:uninstall.help')}</Help></Stack>
      {uninstall.full_available ? <Rows>
        <SettingsRow label={t('settings:uninstall.full')} description={t('settings:uninstall.fullHelp')}>
          <Switch aria-label={t('settings:uninstall.full')} isSelected={removeData} isDisabled={Boolean(accepted)} onChange={setRemoveData} />
        </SettingsRow>
      </Rows> : null}
      <Stack divided>
        <Disclosure summary={t('settings:shared.dataDirectory')}>
          {paths.map((path) => (
            <PathLine key={path} path={path} className="text-body-2-regular text-text-secondary" onRevealed={receipt} />
          ))}
        </Disclosure>
      </Stack>
      <Footer status={status ? <p role={accepted ? 'status' : undefined}>{status}</p> : null}>
        <Button variant="secondary" disabled={Boolean(accepted)} onClick={remove}>{t('settings:uninstall.title')}</Button>
      </Footer>
    </Section>
  );
}
