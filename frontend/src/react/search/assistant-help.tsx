import { useRef, useState, type ReactNode } from 'react';
import { RiExternalLinkLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import { apiSend, errorMessage } from '../../api';
import { interfaceLanguage } from '../../i18n';
import { Icon } from '../settings-panel/icon';
import { Disclosure, ErrorText, ExternalLink } from '../settings/section';
import type { TaskProfile } from '../settings/ai-library-settings';
import { useAction } from '../settings/use-action';
import { ConversationUsagePopover, EMPTY_USAGE, type TokenUsage } from './assistant-footer';
import { SearchTrace } from './assistant-progress';
import { SearchComposer, assistantCopy } from './assistant-workspace';

const copy = (key: string) => assistantCopy('help.' + key);
const helpQuestions = ['install', 'mobile', 'storage', 'cloud', 'troubleshoot'] as const;
const messageBubble = 'w-fit rounded-2xl bg-background-primary-default px-3 py-[11px]'
  + ' text-body-regular leading-relaxed wrap-anywhere text-text-primary shadow-card';

type HelpResult = {
  answer: string;
  sources: { url: string; excerpt: string }[];
  summary_failed?: boolean;
  bundled?: boolean;
  usage?: TokenUsage | null;
};

type HelpReply = { state: 'pending' | 'stopped' } | { state: 'failed'; error: string } | { state: 'done'; result: HelpResult };
type HelpTurn = { id: number; question: string; reply: HelpReply };

export function useAssistantHelp(summarize: boolean, selection: TaskProfile | null) {
  const [open, setOpen] = useState(false);
  const [showThread, setShowThread] = useState(false);
  const [query, setQuery] = useState('');
  const [turns, setTurns] = useState<HelpTurn[]>([]);
  const nextId = useRef(0);
  const action = useAction();
  const busy = Boolean(action.busy);
  const current = turns.at(-1);
  const activeTurn = showThread ? current : undefined;
  const updateReply = (id: number, reply: HelpReply) => {
    setTurns(previous => previous.map(turn => turn.id === id ? { ...turn, reply } : turn));
  };
  const stop = () => {
    action.cancel();
    if (current?.reply.state === 'pending') updateReply(current.id, { state: 'stopped' });
  };
  const back = () => {
    if (activeTurn) {
      if (busy) stop();
      setShowThread(false);
    } else {
      setOpen(false);
    }
  };
  const reset = () => { action.cancel(); setOpen(false); setShowThread(false); setQuery(''); setTurns([]); };
  const submit = (prompt = query, topic?: typeof helpQuestions[number]) => {
    const text = prompt.trim();
    if (!text || busy) return;
    const id = ++nextId.current;
    void action.run('help', signal => {
      setShowThread(true);
      setTurns(previous => [...previous, { id, question: text, reply: { state: 'pending' } }]);
      setQuery('');
      return apiSend<HelpResult>('/api/ai-library/help-search', {
        query: text, summarize, topic, prompt_language: interfaceLanguage, ...(selection && { connection: selection }),
      }, 'POST', signal);
    }, result => updateReply(id, { state: 'done', result }), error => updateReply(id, { state: 'failed', error: errorMessage(error) }));
  };
  const home = interfaceLanguage.startsWith('zh') ? 'https://peach.video/help/' : 'https://peach.video/en/help/';
  const guideButton = <Button size="small" variant="secondary" trailingIcon={RiExternalLinkLine}
    data-ai-button="entry" data-copy-interact=""
    onClick={event => { if (!event.altKey) window.open(home, '_blank', 'noopener,noreferrer'); }}>
    <span data-copy-key="catalog.libraryAssistant.help.openGuide">{copy('openGuide')}</span>
  </Button>;
  const usage = turns.reduce((total, { reply }) => {
    const measured = reply.state === 'done' ? reply.result.usage : null;
    if (!measured) return total;
    return {
      requests: total.requests + 1, measured: total.measured + 1,
      input_tokens: total.input_tokens + measured.input_tokens, output_tokens: total.output_tokens + measured.output_tokens,
    };
  }, EMPTY_USAGE);
  const compose = (model: ReactNode) => <SearchComposer help
    query={query} setQuery={setQuery} busy={busy} loading={busy} canSubmit={Boolean(query.trim())}
    submit={submit} stop={stop} conditions={null} model={model} status={<>
      <p className="basis-full text-caption-1-regular text-text-secondary"
        data-copy-key={'catalog.libraryAssistant.help.' + (summarize ? 'shareModel' : 'share')}>
        {copy(summarize ? 'shareModel' : 'share')}
      </p>
      {usage.measured ? <ConversationUsagePopover usage={usage} /> : null}
    </>} />;
  const content = activeTurn ? <div className="flex min-w-0 flex-col gap-8 pb-4">
    {turns.map(({ id, question, reply }) => <div key={id} data-ai-search-current={id === activeTurn.id ? '' : undefined}
      className="flex min-w-0 flex-col gap-4 sm:gap-5">
      <p data-ai-chat-message="" data-ai-help-question="" className={cx(messageBubble, 'ml-auto whitespace-pre-wrap')}>{question}</p>
      <div role="group" aria-label={copy('assistant')} className="flex min-w-0 items-start gap-2">
        <span aria-hidden="true" data-ai-help-avatar="" className="inline-flex size-8 shrink-0 items-center justify-center rounded-2lg border border-separator-border bg-background-primary-default text-foreground-icon-primary [&>svg]:size-5 [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-2">
          <Icon name="bot-orb" />
        </span>
        <div data-ai-help-reply="" aria-live="polite" className={cx(messageBubble, 'flex min-w-0 flex-col gap-3')}>
          {reply.state === 'pending' ? <SearchTrace steps={[{ key: 'help', state: 'running' }]} /> : null}
          {reply.state === 'stopped' ? <p className="text-body-regular text-text-secondary"
            data-copy-key="catalog.libraryAssistant.stopped">{assistantCopy('stopped')}</p> : null}
          {reply.state === 'failed' ? <ErrorText>{reply.error}</ErrorText> : null}
          {reply.state === 'done' ? <HelpAnswer result={reply.result} /> : null}
        </div>
      </div>
    </div>)}
  </div> : <div className="flex min-w-0 flex-col items-center gap-4 text-center">
      <h2 className="text-title-1-medium text-text-primary" data-copy-key="catalog.libraryAssistant.help.title">{copy('title')}</h2>
      <p className="text-body-regular text-text-secondary" data-copy-key="catalog.libraryAssistant.help.intro">{copy('intro')}</p>
      <div role="group" aria-label={copy('suggested')} className="flex flex-wrap justify-center gap-2">
        {helpQuestions.map(name => {
          const key = 'questions.' + name;
          const prompt = copy(key);
          return <Button key={name} type="button" size="small" variant="secondary" data-ai-button="example" data-copy-interact=""
            className="min-w-0 max-w-full text-left [&>span]:min-w-0 [&>span]:shrink"
            onClick={event => { if (!event.altKey) submit(prompt, name); }}>
            <span className="whitespace-normal wrap-anywhere" data-copy-key={'catalog.libraryAssistant.help.' + key}>{prompt}</span>
          </Button>;
        })}
      </div>
      {current ? <Button type="button" variant="secondary" size="small" data-ai-button="entry" data-copy-interact=""
        onClick={event => { if (!event.altKey) setShowThread(true); }}>
        <span data-copy-key="catalog.libraryAssistant.help.resume">{copy('resume')}</span>
      </Button> : null}
  </div>;
  return {
    open, enter: () => setOpen(true), back, reset, busy, turnId: activeTurn?.id,
    backLabel: activeTurn ? copy('back') : undefined, compose, content, guideButton,
  };
}

function HelpAnswer({ result }: { result: HelpResult }) {
  const isExcerpt = !result.answer;
  const [primary, ...otherSources] = result.sources;
  const body = result.answer || primary?.excerpt;
  const sources = isExcerpt ? otherSources : result.sources;
  const notes = [
    ...(result.bundled ? ['bundled'] : []),
    ...(result.summary_failed ? ['summaryFailed'] : []),
  ];
  return <div data-ai-search-reveal="" className="flex min-w-0 flex-col gap-2.5">
    {body ? <p className="whitespace-pre-wrap">{body}</p>
      : <p data-copy-key="catalog.libraryAssistant.help.empty">{copy('empty')}</p>}
    {isExcerpt && primary ? <div className="self-start"><HelpSourceLink url={primary.url} /></div> : null}
    {sources.length ? <Disclosure summary={<span data-copy-key="catalog.libraryAssistant.help.sources">{copy('sources')}</span>}>
      <ul className="flex min-w-0 flex-col gap-4">
        {sources.map(({ url, excerpt }, index) => <li key={url + index} className="flex min-w-0 flex-col items-start gap-1">
          <p className="text-body-2-regular whitespace-pre-wrap wrap-anywhere text-text-secondary">{excerpt}</p>
          <HelpSourceLink url={url} />
        </li>)}
      </ul>
    </Disclosure> : null}
    {notes.map(note => <p key={note} className="text-caption-1-regular text-text-secondary"
      data-copy-key={'catalog.libraryAssistant.help.' + note}>{copy(note)}</p>)}
  </div>;
}

function HelpSourceLink({ url }: { url: string }) {
  return <ExternalLink href={url}>
    <span data-copy-key="catalog.libraryAssistant.help.openSource">{copy('openSource')}</span>
  </ExternalLink>;
}
