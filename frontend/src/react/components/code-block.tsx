import { writeClipboardText } from '../../ui-kit/clipboard';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import { cardClass } from './card';
import { useOverlayScrollbar } from './overlay-scrollbar';
import { t } from '../../i18n';

/** 只读代码块，复制使用完整原文。 */
export function CodeBlock({ code, language, label, maxCharacters, bounded = true, copyLabel, onCopy, surface = 'card', wrap = false }: {
  code: string; language?: string; label?: string; maxCharacters?: number;
  bounded?: boolean; copyLabel?: string; onCopy?(): void; wrap?: boolean;
  surface?: 'card' | 'embedded';
}) {
  const scroll = useOverlayScrollbar<HTMLPreElement>();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const receipt = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    setCopied(false); setFailed(false);
    return () => clearTimeout(receipt.current);
  }, [code]);
  const embedded = surface === 'embedded';
  const truncated = maxCharacters !== undefined && code.length > maxCharacters;
  const copy = async () => {
    try {
      await writeClipboardText(code);
      setFailed(false); setCopied(true); onCopy?.();
      clearTimeout(receipt.current);
      receipt.current = setTimeout(() => setCopied(false), 4000);
    } catch {
      clearTimeout(receipt.current);
      setCopied(false); setFailed(true);
    }
  };
  return <div className={cx('min-w-0 overflow-hidden',
    !embedded && cardClass({ bordered: 'soft', radius: 'plain', padding: 'none', className: 'bg-background-tertiary-default' }))} data-code-block>
    <div className={cx('flex min-w-0 items-center justify-between gap-3 border-b border-separator-border',
      embedded ? 'pb-1' : 'px-3 py-2')}>
      <span className="text-caption-1-medium text-text-secondary">{language?.toUpperCase() || t('shell:codeBlock.label')}</span>
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-2">
        <span role="status" className="text-caption-1-regular text-text-secondary empty:sr-only">{copied ? t('shell:shared.copied') : null}</span>
        <Button type="button" variant={embedded ? 'ghost' : 'secondary'} size={embedded ? 'xs' : 'small'}
          onClick={() => void copy()}>{copyLabel || (truncated ? t('shell:codeBlock.copyAll') : t('shell:codeBlock.copyCode'))}</Button>
      </div>
    </div>
    <div className="relative min-w-0">
      <pre ref={scroll} tabIndex={0} aria-label={label ?? t('shell:codeBlock.label')}
        className={cx('m-0 overflow-auto overscroll-contain select-text font-mono text-caption-1-regular text-text-primary',
          wrap ? 'whitespace-pre-wrap wrap-anywhere' : 'whitespace-pre',
          embedded ? 'py-2' : 'p-3', bounded && 'max-h-80')}>
        <code>{maxCharacters === undefined ? code : code.slice(0, maxCharacters)}</code>
      </pre>
    </div>
    {failed ? <p role="alert" className={cx('m-0 pb-2 text-caption-1-regular text-text-secondary', !embedded && 'px-3')}>
      {t('shell:codeBlock.copyFailed')}
    </p> : null}
  </div>;
}

export function CommandBlock({ command }: { command: string }) {
  return <CodeBlock code={command} language={t('shell:codeBlock.command')} label={t('shell:codeBlock.command')}
    copyLabel={t('shell:codeBlock.copyCommand')} wrap />;
}
