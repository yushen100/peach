import { RiClaudeFill, RiDeepseekFill, RiOpenaiFill, RiServerLine } from '@remixicon/react';
import { cx } from '@/utils/cx';
import opencodeDark from './logos/opencode-logo-transparent-dark.svg';
import opencodeLight from './logos/opencode-logo-transparent-light.svg';

const LOGOS: Partial<Record<string, typeof RiOpenaiFill>> = {
  anthropic: RiClaudeFill,
  openai: RiOpenaiFill,
  'openai-oauth': RiOpenaiFill,
  deepseek: RiDeepseekFill,
};

export function AIProviderLogo({ provider, className }: { provider: string; className?: string }) {
  const size = cx('size-4 shrink-0', className);
  if (provider === 'opencode') return <span aria-hidden="true" data-ai-provider-logo={provider}
    className={cx('inline-flex items-center justify-center', size)}>
    <img src={opencodeLight} alt="" width="16" height="20" className="h-4/5 w-auto dark:hidden" />
    <img src={opencodeDark} alt="" width="16" height="20" className="hidden h-4/5 w-auto dark:block" />
  </span>;
  const Icon = LOGOS[provider] ?? (provider.startsWith('custom-') || provider === 'custom' ? RiServerLine : undefined);
  return Icon ? <Icon aria-hidden="true" data-ai-provider-logo={provider} className={size} /> : null;
}

export function AIProviderLabel({ provider, label }: { provider: string; label: string }) {
  return <span className="flex min-w-0 items-center gap-2">
    <AIProviderLogo provider={provider} />
    <span className="min-w-0 wrap-anywhere">{label}</span>
  </span>;
}
