import { useEffect, useId, useLayoutEffect, useRef, useState, type ClipboardEventHandler, type DOMAttributes, type ReactNode } from 'react';
import { RiArrowLeftLine, RiArrowUpLine, RiExpandLeftRightLine, RiStopFill } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { IconButton } from '@/components/base/buttons/icon-button';
import { ComposerLoader } from '@/components/application/composer-loader/composer-loader';
import { cx } from '@/utils/cx';
import { t } from '../../i18n';
import { ModalFrame, ModalHeader } from '../components/modal-frame';
import { useOverlayScrollbar } from '../components/overlay-scrollbar';
import { AssistantMascot } from './assistant-mascot';
import type { AssistantProfile } from './assistant-profile';
import { AssistantSuggestInput } from './assistant-suggest';
import './assistant-boardui-motion.css';

export const assistantCopy = (key: string) => t('catalog:libraryAssistant.' + key);
export const ASSISTANT_CHAT_BUBBLE = 'w-fit rounded-2xl bg-background-primary-default p-3 text-body-regular wrap-anywhere text-text-primary shadow-card';

export function AssistantWorkspace({ focusKey, resultKey, active, edgeAligned, compose, history, children, onBack, backDisabled, backLabel = assistantCopy('backToAssistant'), headerAction }: {
  focusKey: string; resultKey: string; active: boolean; compose: ReactNode;
  edgeAligned: boolean;
  history(close?: () => void): ReactNode; children: ReactNode; headerAction?: ReactNode;
  onBack?(): void; backDisabled?: boolean; backLabel?: string;
}) {
  const scroll = useOverlayScrollbar<HTMLDivElement>();
  const rail = useOverlayScrollbar<HTMLElement>();
  const workspace = useRef<HTMLDivElement>(null);
  const historyTrigger = useRef<HTMLButtonElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(true);
  const railId = useId();
  const railAction = assistantCopy(railOpen ? 'closeHistory' : 'openHistory');
  useLayoutEffect(() => {
    const panel = workspace.current;
    if (!panel) return;
    const measure = () => {
      panel.style.setProperty('--ai-workspace-top', `${Math.max(0, panel.getBoundingClientRect().top + window.scrollY)}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    const observer = new ResizeObserver(measure);
    for (const element of document.querySelectorAll('.top, [data-network-banner]')) observer.observe(element);
    return () => { window.removeEventListener('resize', measure); observer.disconnect(); };
  }, []);
  useEffect(() => {
    if (!historyOpen || !workspace.current) return;
    const observer = new ResizeObserver(() => {
      if (!historyTrigger.current?.getClientRects().length) setHistoryOpen(false);
    });
    observer.observe(workspace.current);
    return () => observer.disconnect();
  }, [historyOpen]);
  useEffect(() => {
    const panel = scroll.current;
    const current = panel?.querySelector('[data-ai-search-current]');
    if (panel) panel.scrollTop = current ? current.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop - 12 : 0;
  }, [focusKey, scroll]);
  useEffect(() => {
    const panel = scroll.current;
    const source = resultKey.split(',').at(-1);
    const results = source === 'library' || source === 'external' ? panel?.querySelector(`[data-ai-search-source="${source}"]`) : null;
    if (resultKey && panel && results) {
      panel.scrollTop += results.getBoundingClientRect().top - panel.getBoundingClientRect().top - 12;
    }
  }, [resultKey, scroll]);

  return <div ref={workspace} className="@container w-full min-w-0" data-ai-search-workspace="">
    <div data-ai-search-layout="">
      <section data-ai-search-pane="" data-ai-search-edge={edgeAligned || undefined} className="rounded-3xl">
        <header className="flex min-h-14 min-w-0 shrink-0 items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            {onBack ? <IconButton icon={RiArrowLeftLine} size="small" data-ai-button="round"
              aria-label={backLabel} title={backLabel} disabled={backDisabled} onClick={onBack} /> : null}
            <h1 className="truncate text-headline-medium text-text-primary" data-copy-key="catalog.libraryAssistant.title">{assistantCopy('title')}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerAction}
            <Button ref={historyTrigger} size="small" variant="secondary" iconOnly leadingIcon={RiExpandLeftRightLine}
              data-ai-button="round" data-ai-history-trigger="drawer" aria-haspopup="dialog" aria-expanded={historyOpen}
              aria-label={assistantCopy('openHistory')} title={assistantCopy('openHistory')} onClick={() => setHistoryOpen(true)} />
            <Button size="small" variant="secondary" iconOnly leadingIcon={RiExpandLeftRightLine}
              data-ai-button="round" data-ai-history-trigger="rail" aria-controls={railId} aria-expanded={railOpen}
              aria-label={railAction} title={railAction} onClick={() => setRailOpen(open => !open)} />
          </div>
        </header>
        <div ref={scroll} data-ai-search-scroll="" data-ai-search-transcript="">
          <div data-ai-search-content="" data-ai-search-active={active || undefined} className={cx('flex flex-col gap-4 py-4',
            !active && 'min-h-full justify-center')}>
            {children}
          </div>
        </div>
        {compose ? <div data-ai-search-content="" data-ai-search-compose="">{compose}</div> : null}
      </section>
      <aside ref={rail} id={railId} hidden={!railOpen} aria-label={assistantCopy('history')} data-ai-search-rail="" className="rounded-3xl">
        {history()}
      </aside>
    </div>
    <ModalFrame width="form" side="right" isOpen={historyOpen} onOpenChange={setHistoryOpen} fitVisualViewport>
      <ModalHeader title={assistantCopy('history')} onClose={() => setHistoryOpen(false)} />
      <div data-modal-body="" data-modal-content="" className="min-w-0 overflow-y-auto">{history(() => setHistoryOpen(false))}</div>
    </ModalFrame>
  </div>;
}

type ComposerAttachments = {
  onPaste: ClipboardEventHandler<HTMLFormElement>;
  dropTarget: Pick<DOMAttributes<HTMLDivElement>, 'onDragEnter' | 'onDragOver' | 'onDragLeave' | 'onDrop'>;
  dragging: boolean;
  fileInput: ReactNode;
  preview: ReactNode;
};

export function SearchComposer({ query, setQuery, busy, stop, submit, conditions, model, status, loading, canSubmit, fixedTask, demo = false, attachment }: {
  query: string; setQuery(value: string): void; busy: boolean; stop(): void; submit(): void; demo?: boolean;
  loading: boolean;
  fixedTask?: string;
  canSubmit: boolean; conditions: ReactNode; model: ReactNode; status: ReactNode;
  attachment?: ComposerAttachments;
}) {
  const sendLabel = assistantCopy(fixedTask ? 'steps.fixedTask' : 'sendSearch');
  const prompt = assistantCopy(fixedTask ? 'fixedTaskInput' : 'prompt');
  const preview = attachment?.preview;
  return <div className="relative flex min-w-0 flex-col gap-1.5" {...attachment?.dropTarget}
    data-file-drop={attachment ? '' : undefined} data-drop-target={attachment?.dragging || undefined}
    data-ai-attachment-target={attachment ? '' : undefined} data-dragging={attachment?.dragging || undefined}>
    <div data-ai-search-composer-motion={loading ? 'active' : 'idle'}>
      <ComposerLoader active={loading} radius={preview ? 24 : undefined}>
        <form aria-busy={loading} data-ai-search-composer="" data-has-attachment={Boolean(preview) || undefined}
          className={cx('relative flex min-w-0 flex-col border border-transparent focus-within:border-border-focus-ring', preview ? 'rounded-3xl' : 'rounded-full')}
          onPaste={attachment?.onPaste} onSubmit={event => { event.preventDefault(); if (!busy && !demo && canSubmit) submit(); }}>
          {attachment?.fileInput}
          {preview ? <div data-ai-composer-attachments="" className="flex min-w-0 px-2 pt-2">{preview}</div> : null}
          <div data-ai-composer-row="" className="flex min-w-0 items-center gap-2">
            {conditions}
            <AssistantSuggestInput label={prompt} placeholder={prompt}
              value={query} onChange={setQuery} disabled={busy || demo} composer suggestions={!fixedTask} />
            {model}
            {busy || loading
              ? <Button type="button" iconOnly variant="secondary" leadingIcon={RiStopFill} data-ai-composer-send="" data-ai-composer-stop=""
                className="shrink-0" aria-label={assistantCopy('stop')} title={assistantCopy('stop')} onClick={stop} />
              : <Button type="submit" iconOnly leadingIcon={RiArrowUpLine} data-ai-composer-send="" disabled={demo || !canSubmit}
                  className="shrink-0" aria-label={sendLabel} title={sendLabel} />}
          </div>
          {attachment?.dragging ? <div data-ai-attachment-drop-hint="" role="status"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center border border-dashed border-border-focus-ring bg-background-primary-default/90 px-3 text-center text-body-medium text-text-primary">
            <span data-copy-key="catalog.libraryAssistant.attachment.drop">{assistantCopy('attachment.drop')}</span>
          </div> : null}
        </form>
      </ComposerLoader>
    </div>
    <AssistantFooter>{status}</AssistantFooter>
  </div>;
}

export function AssistantFooter({ children }: { children: ReactNode }) {
  return <footer className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2">{children}</footer>;
}

export function SearchWelcome({ demoCases, profile }: {
  demoCases: ReactNode; profile: AssistantProfile;
}) {
  return <div className="flex min-w-0 flex-col items-center gap-4 text-center">
    <AssistantMascot label={assistantCopy('playMascot')} look={profile} />
    <div className="flex min-w-0 flex-col gap-1.5">
      <h2 className="text-title-1-medium text-text-primary" data-copy-key="catalog.libraryAssistant.welcome">{assistantCopy('welcome')}</h2>
      {profile.name.trim() || profile.tag.trim() ? <p className="text-body-medium text-text-primary wrap-anywhere">
        {[profile.name.trim(), profile.tag.trim()].filter(Boolean).join(' · ')}
      </p> : null}
      <p className="text-body-regular text-text-secondary wrap-anywhere"
        data-copy-key={profile.description.trim() ? undefined : 'catalog.libraryAssistant.description'}>
        {profile.description.trim() || assistantCopy('description')}
      </p>
    </div>
    {demoCases}
  </div>;
}
