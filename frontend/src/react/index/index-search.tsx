import { ComboBox, ComboBoxItem, ComboBoxSection } from '@/components/base/combobox/combobox';
import { SearchField } from '@/components/base/search-field/search-field';
import { useContext, useEffect, useRef, useState, type InputHTMLAttributes } from 'react';
import { ComboBoxStateContext } from 'react-aria-components';
import { useQuery } from '@tanstack/react-query';
import { t } from '../../i18n';
import { composingKey } from '../components/ime';
import { spriteGlyph } from '../components/sprite-glyph';
import { SEARCH_AFTER_MS, useSearchText } from '../components/use-search-text';
import { groupSuggestions, optionId, SuggestionDetails, type SuggestKind, type SuggestOption } from '../follow-manage/follow-search';

const SearchGlyph = spriteGlyph('search');
// React Aria 把这两个 HTML 属性传给内部的 TextField。
const searchInput = { type: 'search', enterKeyHint: 'search' } satisfies InputHTMLAttributes<HTMLInputElement>;

export interface IndexSearchProps {
  label: string; value: string; onQuery(q: string): void; placeholder?: string;
  fullWidth?: boolean;
  /** 敲字时给候选：给了就在框下开一张建议下拉，上下键选、回车或点一下填进框并立刻筛。`key` 分开各处的缓存。 */
  suggest?: { key: string; kind?: SuggestKind; load(term: string, signal: AbortSignal): Promise<SuggestOption[]> };
}

/* 只读筛选不配提交按钮，节律见 `useSearchText`。筛选浮层里的那一枚是 `FilterSearch`，同一套节律。 */
export function IndexSearch(props: IndexSearchProps) {
  return props.suggest ? <SuggestingSearch {...props} suggest={props.suggest} /> : <PlainSearch {...props} />;
}

function PlainSearch({ label, value, onQuery, placeholder, fullWidth }: IndexSearchProps) {
  const search = useSearchText(value, onQuery);
  return (
    <div data-index-search="" className={fullWidth ? 'w-full min-w-0' : 'ml-auto min-w-0 max-w-80 flex-1'} {...search.composition}>
      <SearchField aria-label={label} value={search.text} onChange={search.change} onClear={() => search.commit('')}
        clearLabel={t('catalog:shared.clearSearch')} placeholder={placeholder ?? label} spellCheck="false" autoComplete="off"
        enterKeyHint="search" onKeyDown={search.onKeyDown} />
    </div>
  );
}

/** 输入时集合还空着。第一批候选到达时，从字段内取到 React Aria 的状态打开列表；
 * 同一批候选里按 Escape 或点收起后，由 ComboBox 自己维持收起。 */
function SearchGlyphWithSuggestions(props: { className?: string }) {
  const state = useContext(ComboBoxStateContext);
  const opened = useRef(false);
  useEffect(() => {
    if (state?.isOpen) opened.current = true;
    else if (state?.isFocused && !opened.current) state.open(null, 'input');
  }, [state]);
  return <SearchGlyph {...props} />;
}

function SuggestingSearch({ label, value, onQuery, placeholder, suggest, fullWidth }: IndexSearchProps & { suggest: NonNullable<IndexSearchProps['suggest']> }) {
  const search = useSearchText(value, onQuery);
  const [term, setTerm] = useState('');
  const [composing, setComposing] = useState(false);
  const [focused, setFocused] = useState(false);
  const [committed, setCommitted] = useState<string | null>(null);
  const trimmed = search.text.trim();
  useEffect(() => {
    if (composing || !trimmed) { setTerm(''); return }
    const wait = setTimeout(() => setTerm(trimmed), SEARCH_AFTER_MS);
    return () => clearTimeout(wait);
  }, [trimmed, composing]);
  const current = !!trimmed && term === trimmed && focused && !composing && committed !== search.text;
  const query = useQuery({
    queryKey: ['index-search-suggestions', suggest.key, term],
    queryFn: ({ signal }) => suggest.load(term, signal),
    enabled: current, retry: false, staleTime: 60_000,
  });
  const options = current ? (query.data ?? []).filter(option => option.value.toLocaleLowerCase() !== trimmed.toLocaleLowerCase()) : [];
  const commit = (next: string) => { setCommitted(next); search.commit(next) };
  const renderOption = (option: SuggestOption) => {
    const key = optionId('suggest', option);
    return <ComboBoxItem key={key} id={key} textValue={option.value} data-copy-interact="">
      <SuggestionDetails option={option} kind={suggest.kind ?? 'performer'} />
    </ComboBoxItem>;
  };
  return <div data-index-search="" className={fullWidth ? 'w-full min-w-0' : 'ml-auto min-w-0 max-w-80 flex-1'}
    onCompositionStart={() => { setComposing(true); search.composition.onCompositionStart() }}
    onCompositionEnd={event => { setComposing(false); search.composition.onCompositionEnd(event) }}
    onKeyDownCapture={event => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement)) return;
      if (composing || composingKey(event.nativeEvent)) { event.stopPropagation(); return }
      // Tab 把焦点交给下一控件，只有按回车或点候选才把它填进过滤框。
      if (event.key === 'Tab') { event.stopPropagation(); return }
      if (event.key === 'Enter' && !input.hasAttribute('aria-activedescendant')) {
        event.preventDefault(); commit(input.value);
      }
      if (event.key === 'Escape' && input.getAttribute('aria-expanded') === 'true') event.preventDefault();
    }}>
    <ComboBox {...searchInput} data-search-combo="" data-has-options={options.length > 0 || undefined} aria-label={label} placeholder={placeholder ?? label} allowsCustomValue allowsEmptyCollection={false} emptyMessage={null}
      shouldFocusWrap menuTrigger="manual" defaultFilter={() => true} inputValue={search.text} value={null}
      leadingIcon={options.length ? SearchGlyphWithSuggestions : SearchGlyph}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      onInputChange={next => { setCommitted(null); search.change(next) }}
      onChange={key => {
        const option = options.find(item => optionId('suggest', item) === key);
        if (option) commit(option.value);
      }}>
      {groupSuggestions(options).flatMap(group => group.label
        ? [<ComboBoxSection key={group.label} title={group.label}>{group.options.map(renderOption)}</ComboBoxSection>]
        : group.options.map(renderOption))}
    </ComboBox>
  </div>;
}
