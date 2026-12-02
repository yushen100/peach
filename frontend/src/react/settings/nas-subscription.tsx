import { useState } from 'react';
import { confirmModal } from '@peach/legacy/ui';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Switch } from '@/components/base/switch/switch';
import { apiSend } from '../../api';
import { clientPlatform } from '../../player/external-schemes';
import { t } from '../../i18n';
import { writeClipboardText } from '../../ui-kit/clipboard';
import { Disclosure, ErrorText, Help, Stack } from './section';
import { busyProps, useAction } from './use-action';

const endpoint = '/api/ai-library/openai/oauth';
const desktop = 'http://127.0.0.1:8900/settings/ai?connection=chatgpt&nas=1';
const label = (key: string) => t('settings:aiLibrary.nas.' + key);
const copy = (key: string) => <span data-copy-key={'settings.aiLibrary.nas.' + key}>{label(key)}</span>;
type Result = { configured: boolean; status: string; shared: boolean; open_mode?: boolean; revoked?: boolean };

export function desktopClient(): boolean {
  const platform = clientPlatform();
  return platform === 'windows' || platform === 'mac';
}

export function NASBrowser({ pairable, owner }: { pairable: boolean; owner: boolean }) {
  const [challenge, setChallenge] = useState('');
  const [copied, setCopied] = useState(false);
  const action = useAction();
  const pairing = !owner && pairable && new URLSearchParams(location.search).get('nas') === 'pair';
  const launcher = desktopClient() && (owner || pairing) && location.origin !== new URL(desktop).origin;
  if (!pairing && !launcher) return null;
  return <Disclosure summary={copy(pairing ? 'authorizeBrowser' : 'manage')} defaultOpen={pairing}>
    <Stack>
      {launcher ? <><Help>{copy('openHelp')}</Help><div><ButtonLink href={desktop} target="_blank" rel="noopener noreferrer" size="small">{copy('openDesktop')}</ButtonLink></div></> : null}
      {pairing ? <>
        <Help>{copy('pairHelp')}</Help>
        {challenge ? <>
          <Input label={label('pairCode')} value={challenge} isReadOnly />
          <div><Button size="small" variant="secondary" onClick={() => void action.run('copy', () => writeClipboardText(challenge), () => setCopied(true))}>
            {copied ? t('shell:shared.copied') : copy('copyCode')}</Button></div>
        </> : null}
        <div><Button size="small" variant="secondary" onClick={() => void action.run('pair',
          signal => apiSend<{ challenge: string }>(endpoint + '/browser', {}, 'POST', signal), result => { setChallenge(result.challenge); setCopied(false); })}
          {...busyProps(action.busy === 'pair')}>{copy(challenge ? 'newCode' : 'getCode')}</Button></div>
      </> : null}
      {action.error ? <ErrorText>{action.error}</ErrorText> : null}
    </Stack>
  </Disclosure>;
}

export function NASDesktop() {
  const [host, setHost] = useState('');
  const [container, setContainer] = useState('');
  const [challenge, setChallenge] = useState('');
  const [state, setState] = useState<Result | null>(null);
  const [nasAddress, setNASAddress] = useState('');
  let pairingUrl: URL | undefined;
  try {
    const base = new URL(nasAddress);
    if (!base.username && !base.password && (base.protocol === 'https:' || (base.protocol === 'http:'
      && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)))) {
      pairingUrl = new URL('/settings/ai?connection=chatgpt&nas=pair', base.origin);
    }
  } catch { /* 尚未输入完整地址。 */ }
  const [notice, setNotice] = useState('');
  const action = useAction();
  const busy = Boolean(action.busy);
  const run = (operation: string) => {
    setNotice('');
    return action.run(operation, signal => apiSend<Result>(endpoint + '/nas', {
      host: host.trim(), container: container.trim(), action: operation,
      ...(operation === 'approve' ? { challenge: challenge.trim() } : {}),
    }, 'POST', signal), next => {
      setState(previous => ({ ...previous, ...next }));
      if (operation === 'approve') { setChallenge(''); setNotice(label('approved')); }
      if (operation === 'disconnect' && !next.revoked) setNotice(t('settings:aiLibrary.oauthRevocationUnconfirmed'));
    });
  };
  const clear = () => { setState(null); setNotice(''); setChallenge(''); setNASAddress(''); };
  return <Disclosure summary={copy('manage')} defaultOpen={new URLSearchParams(location.search).has('nas')}>
    <Stack>
      <Help>{copy('sshHelp')}</Help>
      <Input label={label('host')} value={host} onChange={next => { clear(); setHost(next); }} isDisabled={busy} />
      <Input label={label('container')} value={container} onChange={next => { clear(); setContainer(next); }} isDisabled={busy} />
      <div><Button size="small" variant="secondary" disabled={busy || !host.trim() || !container.trim()}
        onClick={() => run('status')} {...busyProps(action.busy === 'status')}>{copy('read')}</Button></div>
      {state ? <>
        <Help role="status">{t('settings:aiLibrary.oauthStatus.' + state.status)}</Help>
        {state.configured && state.open_mode ? <Switch isSelected={state.shared} isDisabled={busy} onChange={next => run(next ? 'share' : 'unshare')}>
          {t('settings:aiLibrary.oauthLanSharing')}</Switch> : null}
        {state.status === 'disconnected' ? <div><Button size="small" disabled={busy} onClick={() => run('connect')}
          {...busyProps(action.busy === 'connect')}>{copy('connect')}</Button></div>
          : <div><Button size="small" variant="secondary" disabled={busy} onClick={() => void confirmModal({
            title: label('disconnect'), body: t('settings:aiLibrary.nas.removeBody', { host: host.trim(), container: container.trim() }),
            confirmLabel: label('disconnect'), cancelLabel: t('settings:shared.cancel'), onConfirm: () => run('disconnect'),
          })}>{copy('disconnect')}</Button></div>}
        <Disclosure summary={copy('authorizeBrowser')}>
          <Stack>
          <Input label={label('webAddress')} hint={label('webAddressHelp')} value={nasAddress} onChange={setNASAddress} />
          {pairingUrl ? <div><ButtonLink href={pairingUrl.href} target="_blank" rel="noopener noreferrer" size="small">{copy('openPair')}</ButtonLink></div> : null}
          <Input label={label('pairCode')} hint={label('approveHelp')} value={challenge} onChange={setChallenge}
            isDisabled={busy} autoComplete="off" />
          <div><Button size="small" variant="secondary" disabled={busy || !/^[a-f0-9]{64}$/.test(challenge.trim())}
            onClick={() => run('approve')}>{copy('authorizeBrowser')}</Button></div></Stack>
        </Disclosure>
      </> : null}
      {action.busy === 'connect' ? <Help role="status">{copy('awaitAuth')}</Help> : null}
      {notice ? <Help role="status">{notice}</Help> : null}
      {action.error ? <ErrorText>{action.error}</ErrorText> : null}
    </Stack>
  </Disclosure>;
}
