import { useEffect, useState, type ReactNode } from 'react';
import { RiCheckLine, RiErrorWarningLine, RiStopLine } from '@remixicon/react';
import { LogRow, useLogMotion } from '@/components/application/agent-log/agent-log';
import { AgentThinking } from '@/components/application/agent-thinking/agent-thinking';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import { interfaceLanguage, t } from '../../i18n';
import { cardClass } from '../components/card';
import { Disclosure } from '../settings/section';
import { demoCatalogue, demoCollection } from './assistant-demo-catalog';
import { AssistantResponse } from './assistant-identity';
import type { AssistantProfile } from './assistant-profile';
import { SearchWorks, type SearchResult, type SearchSource } from './assistant-results';
import { ASSISTANT_CHAT_BUBBLE, assistantCopy as copy } from './assistant-workspace';

export type SearchStep = { key: 'interpret' | 'fixedTask' | 'help' | SearchSource; state: 'waiting' | 'running' | 'done' | 'failed' | 'stopped' };
const STEP_VARIANT = { interpret: 'wave', fixedTask: 'wave', help: 'spin', library: 'spin', external: 'infinity' } as const;

export function SearchTrace({ steps, demo = false }: { steps: SearchStep[]; demo?: boolean }) {
  const reduce = useLogMotion();
  const [open, setOpen] = useState<boolean>();
  if (!steps.some(step => step.state !== 'waiting')) return null;
  const running = steps.some(step => step.state === 'running');
  const count = steps.filter(step => step.state === 'done').length;
  const pending = steps.filter(step => step.state === 'waiting' || step.state === 'running').length;
  return <div data-ai-search-trace="" className={cardClass({ variant: 'outlined', radius: 'default', padding: 'none', className: 'w-full max-w-md px-3 py-2.5' })}>
    <Disclosure isOpen={open ?? running} onOpenChange={setOpen} summary={<>
      <span className="min-w-0 flex-1" data-copy-key="catalog.libraryAssistant.process">{copy('process')}</span>
      <span className="shrink-0 rounded-full bg-background-secondary-default px-2 text-caption-1-medium tabular-nums">
        {running ? t('catalog:libraryAssistant.stepsRemaining', { count: pending })
          : t('catalog:libraryAssistant.stepsCompleted', { count, total: steps.length })}
      </span>
    </>}>
      <ol className="min-w-0" aria-label={copy('process')}>
        {steps.map(({ key, state }, index) => {
          const Icon = state === 'done' ? RiCheckLine : state === 'stopped' ? RiStopLine : state === 'failed' ? RiErrorWarningLine : null;
          const labelKey = demo && key === 'library' ? 'demoSearchLibrary'
            : demo && key === 'external' ? 'checkingCache' : 'steps.' + key;
          return <LogRow key={key} first={index === 0} last={index === steps.length - 1} reduce={reduce}>
            <div data-search-step={key} data-search-state={state} className={cx('flex min-h-8 min-w-0 items-center gap-2 rounded-full px-2 py-1',
              state === 'running' && 'bg-background-secondary-default')}>
              {state === 'running' ? <div className="min-w-0" data-ai-search-thinking={STEP_VARIANT[key]}
                data-copy-key={'catalog.libraryAssistant.' + labelKey}>
                <AgentThinking variant={STEP_VARIANT[key]} label={copy(labelKey)} />
              </div> : <>
                {Icon ? <Icon className={cx('size-4 shrink-0', state === 'done' ? 'text-notification-success-foreground'
                  : state === 'failed' ? 'text-text-error-primary' : 'text-text-secondary')} aria-hidden />
                  : <span aria-hidden className="mx-0.5 size-3 shrink-0 rounded-full border border-dashed border-border-button-default" />}
                <span className="min-w-0 flex-1 text-body-2-regular text-text-primary"
                  data-copy-key={'catalog.libraryAssistant.' + labelKey}>{copy(labelKey)}</span>
                <span className="shrink-0 text-caption-1-regular text-text-secondary">{copy('stepStates.' + state)}</span>
              </>}
            </div>
          </LogRow>;
        })}
      </ol>
    </Disclosure>
  </div>;
}

type DemoPhase = 'interpret' | SearchSource | 'done';
const DEMOS = {
  combined: { matches: () => true, external: true },
  unwatched: { matches: (entry: DemoEntry) => entry.unwatched, external: false },
  marked: { matches: (entry: DemoEntry) => entry.marked, external: false },
  translation: { matches: (entry: DemoEntry) => !entry.translated.includes(interfaceLanguage), external: false },
};
type DemoEntry = typeof demoCollection[number];
export type SearchDemoId = keyof typeof DEMOS;

export function SearchDemoCases({ choose, children }: {
  choose(id: SearchDemoId): void; children?: ReactNode;
}) {
  return <div role="group" aria-label={copy('demoCases')} className="flex w-full flex-wrap justify-center gap-2">
    {(Object.keys(DEMOS) as SearchDemoId[]).map(id => {
      const key = 'demos.' + id + '.prompt';
      return <Button key={id} size="small" variant="secondary" data-copy-interact=""
        data-ai-button="example" className="min-w-0 max-w-full text-left [&>span]:min-w-0 [&>span]:shrink"
        onClick={event => { if (!event.altKey) choose(id); }}>
        <span className="whitespace-normal wrap-anywhere" data-copy-key={'catalog.libraryAssistant.' + key}>{copy(key)}</span>
      </Button>;
    })}
    {children}
  </div>;
}

function demoSteps(id: SearchDemoId, phase: DemoPhase, stopped: boolean): SearchStep[] {
  const keys: SearchStep['key'][] = ['interpret', 'library'];
  if (DEMOS[id].external) keys.push('external');
  const current = phase === 'done' ? keys.length : keys.indexOf(phase);
  return keys.map((key, index) => ({
    key, state: index < current ? 'done' : index > current ? 'waiting' : stopped ? 'stopped' : 'running',
  }));
}

export function useSearchDemo(id: SearchDemoId | null) {
  const [phase, setPhase] = useState<DemoPhase>('interpret');
  const [stopped, setStopped] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!id || phase === 'done' || stopped) return;
    const next = phase === 'interpret' ? 'library' : phase === 'library' && DEMOS[id].external ? 'external' : 'done';
    const timer = window.setTimeout(() => setPhase(next), { interpret: 2300, library: 2100, external: 2650 }[phase]);
    return () => window.clearTimeout(timer);
  }, [id, phase, run, stopped]);
  const results: Partial<Record<SearchSource, SearchResult>> = {};
  if (id && (phase === 'external' || phase === 'done')) {
    const items = demoCollection.filter(DEMOS[id].matches).map(entry => entry.work);
    if (id === 'translation') items.sort((a, b) => b.release_date.localeCompare(a.release_date));
    results.library = { items };
    if (phase === 'done' && DEMOS[id].external) results.external = { items: [demoCatalogue['IDPC-032']] };
  }
  return {
    phase, results, run, stopped,
    stop: () => setStopped(true),
    restart: () => { setPhase('interpret'); setStopped(false); setRun(value => value + 1); },
  };
}

export function SearchDemo({ id, simulation, profile }: {
  id: SearchDemoId; simulation: ReturnType<typeof useSearchDemo>; profile: AssistantProfile;
}) {
  const { phase, results } = simulation;
  const promptKey = 'demos.' + id + '.prompt';
  return <>
    <p className={cx(ASSISTANT_CHAT_BUBBLE, 'ml-auto')} data-ai-chat-question=""
      data-copy-key={'catalog.libraryAssistant.' + promptKey} data-ai-search-reveal="">{copy(promptKey)}</p>
    <p className="text-caption-1-regular text-text-secondary"
      data-copy-key="catalog.libraryAssistant.demoCatalogueStatus">{copy('demoCatalogueStatus')}</p>
    <SearchTrace steps={demoSteps(id, phase, simulation.stopped)} demo />
    {results.library || results.external ? <AssistantResponse profile={profile}>
      <div data-ai-search-results="" className="flex flex-col gap-4">
        {results.library ? <SearchWorks result={results.library} source="library" localOnly title={copy('demoCollection')} /> : null}
        {results.external ? <SearchWorks result={results.external} source="external" localOnly /> : null}
      </div>
    </AssistantResponse> : null}
  </>;
}
