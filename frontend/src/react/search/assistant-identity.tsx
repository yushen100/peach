import { useState, type ReactNode } from 'react';
import { RiCheckLine, RiFileCopyLine } from '@remixicon/react';
import { VisuallyHidden } from 'react-aria';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import { Icon } from '../settings-panel/icon';
import { copyTextToClipboard } from '../../ui-kit/clipboard';
import { AssistantAvatar } from './assistant-mascot';
import { isDefaultAssistantAvatar, type AssistantProfile } from './assistant-profile';
import { assistantCopy as copy } from './assistant-workspace';

const assistantName = (profile: AssistantProfile) => profile.name.trim() || copy('help.assistant');

export function AssistantResponse({ profile, children, text, conversation = false, pending = false }: {
  profile: AssistantProfile; children: ReactNode; text?: string; conversation?: boolean; pending?: boolean;
}) {
  return <div role="group" aria-label={assistantName(profile)} data-ai-reply-group=""
    data-ai-chat-response={conversation || undefined}
    className={cx('flex min-w-0 flex-col', conversation ? 'w-fit items-start gap-1' : 'gap-2')}>
    {children}
    {!pending ? <AssistantIdentity profile={profile} text={text?.trim() ? text : undefined} /> : null}
  </div>;
}

function AssistantIdentity({ profile, text }: { profile: AssistantProfile; text?: string }) {
  const [receipt, setReceipt] = useState<'replyCopied' | 'copyFailed'>();
  const copyReply = async () => {
    if (text) setReceipt(await copyTextToClipboard(text) ? 'replyCopied' : 'copyFailed');
  };
  return <div data-ai-response-identity="" className="flex min-h-7 w-full min-w-0 items-center gap-1.5 ps-2 pe-1 text-caption-1-medium text-text-secondary">
    <span data-ai-help-avatar="" className="inline-flex size-5 shrink-0 items-center justify-center">
      {!isDefaultAssistantAvatar(profile) ? <AssistantAvatar look={profile} />
        : <span className="flex [&>svg]:size-4 [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-2"><Icon name="bot-orb" /></span>}
    </span>
    <span className="truncate" data-copy-key={profile.name.trim() ? undefined : 'catalog.libraryAssistant.help.assistant'}>{assistantName(profile)}</span>
    {profile.tag.trim() ? <span className="truncate rounded-md bg-background-primary-default px-1.5 py-0.5">{profile.tag.trim()}</span> : null}
    <VisuallyHidden><span role="status">{receipt ? copy('profile.' + receipt) : ''}</span></VisuallyHidden>
    {text ? <Button type="button" size="xs" variant="secondary" iconOnly data-ai-copy-reply=""
      className="ms-auto shrink-0" leadingIcon={receipt === 'replyCopied' ? RiCheckLine : RiFileCopyLine}
      aria-label={copy('profile.copyReply')} title={copy('profile.' + (receipt ?? 'copyReply'))}
      onBlur={() => setReceipt(undefined)} onClick={() => void copyReply()} /> : null}
  </div>;
}
