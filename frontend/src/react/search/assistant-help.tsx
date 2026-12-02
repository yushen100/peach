import { RiArrowRightLine, RiBookOpenLine, RiCodeSSlashLine, RiExternalLinkLine, RiGithubLine, RiGlobalLine } from '@remixicon/react';
import { useCallback, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@/components/base/buttons/button';
import { LinkButton } from '@/components/base/buttons/link-button';
import { cx } from '@/utils/cx';
import { cardClass } from '../components/card';
import { interfaceLanguage } from '../../i18n';
import { Disclosure, ErrorText, ExternalLink } from '../settings/section';
import { SearchTrace } from './assistant-progress';
import { ASSISTANT_CHAT_BUBBLE, assistantCopy } from './assistant-workspace';
import { HelpExcerpt, HelpQuote } from './help-excerpt';
import { AssistantResponse } from './assistant-identity';
import type { AssistantProfile } from './assistant-profile';
import type { ConversationUsage } from './assistant-footer';

const copy = (key: string) => assistantCopy('help.' + key);
const helpQuestions = ['install', 'mobile', 'scraping', 'proxy', 'storage', 'cloud', 'troubleshoot'] as const;
export type HelpTopic = typeof helpQuestions[number];

type HelpSource = { url: string; excerpt: string; kind?: 'manual' | 'code' | 'issue' | 'discussion' };
export type HelpResult = {
  answer: string;
  answer_origin?: 'guide' | 'model';
  sources: HelpSource[];
  citations?: { paragraph: string; source: number }[];
  summary_failed?: boolean;
  bundled?: boolean;
  observation?: string;
  suggestions?: string[];
  usage?: ConversationUsage | null;
};

export function HelpQuestions({ choose, disabled }: {
  choose(topic: HelpTopic, prompt: string): void; disabled: boolean;
}) {
  return <div role="group" aria-label={copy('suggested')} className="flex min-w-0 flex-wrap justify-center gap-2 text-center">
    {helpQuestions.map(topic => {
      const key = 'questions.' + topic;
      const prompt = copy(key);
      return <Button key={topic} type="button" size="small" variant="secondary" data-ai-button="example" data-copy-interact=""
        disabled={disabled} className="min-w-0 max-w-full text-left [&>span]:min-w-0 [&>span]:shrink"
        onClick={event => { if (!event.altKey) choose(topic, prompt); }}>
        <span className="whitespace-normal wrap-anywhere" data-copy-key={'catalog.libraryAssistant.help.' + key}>{prompt}</span>
      </Button>;
    })}
  </div>;
}

export function HelpGuideLink() {
  const home = interfaceLanguage.startsWith('zh') ? 'https://peach.video/help/' : 'https://peach.video/en/help/';
  return <LinkButton href={home} target="_blank" rel="noopener noreferrer" size="small" trailingIcon={RiExternalLinkLine} data-copy-interact="">
    <span data-copy-key="catalog.libraryAssistant.help.openGuide">{copy('openGuide')}</span>
  </LinkButton>;
}

export function HelpReply({ result, pending, stopped, error, profile, chooseSuggestion, optionsDisabled }: {
  result?: HelpResult; pending?: boolean; stopped?: boolean; error?: string; profile: AssistantProfile;
  optionsDisabled?: boolean;
  chooseSuggestion?(label: string): void;
}) {
  const text = result && (result.answer || [result.observation, result.sources[0]?.excerpt].filter(Boolean).join('\n\n'));
  return <AssistantResponse profile={profile} conversation pending={pending} text={text}>
    <div data-ai-help-reply="" data-ai-chat-reply="" aria-live="polite"
      className={cx(ASSISTANT_CHAT_BUBBLE, 'flex min-w-0 flex-col gap-3')}>
      {pending ? <SearchTrace steps={[{ key: 'help', state: 'running' }]} /> : null}
      {stopped ? <p className="text-body-regular text-text-secondary"
        data-copy-key="catalog.libraryAssistant.stopped">{assistantCopy('stopped')}</p> : null}
      {error ? <ErrorText>{error}</ErrorText> : null}
      {result ? <HelpAnswer result={result} /> : null}
      {chooseSuggestion && result?.suggestions?.length ? <HelpChoices label={copy('suggestedReplies')} disabled={optionsDisabled}
        options={result.suggestions} choose={chooseSuggestion} /> : null}
    </div>
  </AssistantResponse>;
}

function HelpChoices({ label, options, choose, disabled }: {
  label: string; options: string[]; choose(label: string): void; disabled?: boolean;
}) {
  return <fieldset data-ai-help-choices="" className="flex min-w-0 flex-col gap-2"
    onKeyDown={event => {
      if (event.defaultPrevented || disabled || event.repeat || event.altKey || event.ctrlKey || event.metaKey
        || event.shiftKey || event.nativeEvent.isComposing || !/^[1-9]$/.test(event.key)) return;
      const option = options[Number(event.key) - 1];
      if (!option) return;
      event.preventDefault();
      choose(option);
    }}>
    <legend className="mb-1.5 px-0 text-caption-1-medium text-text-secondary"
      data-copy-key="catalog.libraryAssistant.help.suggestedReplies">{label}</legend>
    {options.map((option, index) => <button key={option} type="button"
      className={cardClass({ variant: 'outlined', radius: 'default', padding: 'none', interactive: true, className: 'flex min-h-10 w-full items-center gap-3 px-3 py-2 text-start text-body-2-medium text-text-primary disabled:cursor-not-allowed disabled:opacity-50' })}
      aria-keyshortcuts={String(index + 1)} disabled={disabled} onClick={() => choose(option)}>
      <span className="min-w-0 flex-1 whitespace-normal wrap-anywhere">{option}</span>
      <kbd aria-hidden className="hidden min-w-5 shrink-0 justify-center rounded-md bg-background-tertiary-default px-1 text-caption-1-medium text-text-secondary sm:inline-flex">{index + 1}</kbd>
      <RiArrowRightLine aria-hidden className="size-4 shrink-0 text-foreground-icon-secondary" />
    </button>)}
  </fieldset>;
}

function HelpAnswer({ result }: { result: HelpResult }) {
  const sourceId = useId();
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [selected, setSelected] = useState<number>();
  const origin = useRef<HTMLButtonElement>(null);
  const { citations, sources: allSources } = result;
  const paragraphEnd = useCallback((paragraph: string) => citations?.filter(citation =>
    citation.paragraph === paragraph && Number.isInteger(citation.source) && allSources[citation.source - 1],
  ).map(({ source }) => <sup key={source} className="ms-1">
    <LinkButton type="button" size="xs" variant="secondary"
      aria-label={copy('sources') + ' ' + source} aria-controls={sourceId + '-' + source}
      onClick={event => {
        origin.current = event.currentTarget;
        flushSync(() => { setSourcesOpen(true); setSelected(source); });
        document.getElementById(sourceId + '-' + source)?.focus();
      }}>[{source}]</LinkButton>
  </sup>), [citations, allSources, sourceId]);
  const returnToParagraph = () => { origin.current?.focus(); setSelected(undefined); };
  const isExcerpt = !result.answer;
  const [primary, ...otherSources] = result.sources;
  const body = result.answer ? <HelpExcerpt excerpt={result.answer} paragraphEnd={citations?.length ? paragraphEnd : undefined} />
    : primary ? <HelpSourceRow source={primary} />
    : <p data-copy-key="catalog.libraryAssistant.help.empty">{copy('empty')}</p>;
  const sources = isExcerpt ? otherSources : result.sources;
  const notes = [...(result.bundled ? ['bundled'] : []),
    ...(result.summary_failed ? [result.sources.length ? 'summaryFailed' : 'answerFailed'] : [])];
  return <div data-ai-search-reveal="" className="flex min-w-0 flex-col gap-2.5">
    {isExcerpt && result.observation ? <p className="whitespace-pre-wrap">
      <strong data-copy-key="catalog.libraryAssistant.help.attachmentObservation">{copy('attachmentObservation')}</strong> {result.observation}
    </p> : null}
    {result.answer && result.answer_origin ? <span className="text-caption-1-medium text-text-secondary"
      data-copy-key={'catalog.libraryAssistant.help.' + result.answer_origin}>{copy(result.answer_origin)}</span> : null}
    {body}
    {sources.length ? <div data-ai-help-sources="">
      <Disclosure isOpen={sourcesOpen} onOpenChange={open => { setSourcesOpen(open); if (!open) setSelected(undefined); }} summary={<>
        <span data-copy-key="catalog.libraryAssistant.help.sources">{copy('sources')}</span>
        <span aria-hidden className="rounded-full bg-background-secondary-default px-1.5 text-caption-1-medium tabular-nums">{sources.length}</span>
      </>}>
        <ul className="flex min-w-0 flex-col divide-y divide-separator-border">
          {sources.map((source, index) => <li key={source.url + index} id={sourceId + '-' + (index + 1)} tabIndex={-1}
            className="rounded-sm py-2 first:pt-0 last:pb-0 focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            onKeyDown={event => {
              if (event.key === 'Escape' && selected === index + 1) {
                event.preventDefault(); event.stopPropagation(); returnToParagraph();
              }
            }}>
            <HelpSourceRow source={source} number={citations?.length ? index + 1 : undefined} />
            {selected === index + 1 ? <Button type="button" variant="ghost" size="small" data-copy-interact=""
              onClick={event => { if (!event.altKey) returnToParagraph(); }}>
              <span data-copy-key="catalog.libraryAssistant.help.backToParagraph">{copy('backToParagraph')}</span>
            </Button> : null}
          </li>)}
        </ul>
      </Disclosure>
    </div> : null}
    {notes.map(note => <p key={note} className="text-caption-1-regular text-text-secondary"
      data-copy-key={'catalog.libraryAssistant.help.' + note}>{copy(note)}</p>)}
  </div>;
}

const SOURCE_ICONS = { manual: RiBookOpenLine, code: RiCodeSSlashLine, issue: RiGithubLine, discussion: RiGithubLine };

function HelpSourceRow({ source, number }: { source: HelpSource; number?: number | undefined }) {
  const key = source.kind ? 'source.' + source.kind : 'openSource';
  const Icon = source.kind ? SOURCE_ICONS[source.kind] : RiGlobalLine;
  const host = URL.canParse(source.url) ? new URL(source.url).hostname : '';
  return <figure data-ai-help-source="" className="m-0 flex min-w-0 flex-col gap-2">
    <figcaption className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">
      <ExternalLink href={source.url} leadingIcon={Icon}>
        {number ? <span>[{number}] </span> : null}
        <span data-copy-key={'catalog.libraryAssistant.help.' + key}>{copy(key)}</span>
      </ExternalLink>
      {host ? <span className="px-1.5 text-caption-1-regular text-text-secondary wrap-anywhere">{host}</span> : null}
    </figcaption>
    {source.excerpt ? <HelpQuote source={source.url} ruled={source.kind !== 'code'}>
      <HelpExcerpt excerpt={source.excerpt} source={source.url} />
    </HelpQuote> : null}
  </figure>;
}
