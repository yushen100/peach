import { useEffect, useState } from 'react';
import { ComboBox, ComboBoxItem } from '@/components/base/combobox/combobox';
import { ActionSpinner } from '../components/action-spinner';
import { useQuery } from '@tanstack/react-query';
import { RiSearchLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { apiGet } from '../../api';
import { t } from '../../i18n';
import { Note } from '../components/note';
import type { ManagedTag } from './tag-operations';

/** 按现有在线词表补全名称与别名，选择候选只填写名称。 */
export function TagNameInput({ value, onChange }: { value: string; onChange(value: string): void }) {
  const [term, setTerm] = useState('');
  const [composing, setComposing] = useState(false);
  useEffect(() => {
    if (composing || !value.trim()) { setTerm(''); return }
    const timer = setTimeout(() => setTerm(value.trim()), 250);
    return () => clearTimeout(timer);
  }, [value, composing]);
  const current = !!term && term === value.trim() && !composing;
  const suggestions = useQuery({
    queryKey: ['tag-management', 'online', 'suggest', term],
    queryFn: ({ signal }) => apiGet<{ items: ManagedTag[] }>(
      `/api/tag-management?${new URLSearchParams({ scope: 'online', q: term, limit: '8' })}`, signal),
    enabled: current,
  });
  const options = current ? suggestions.data?.items ?? [] : [];
  const busy = current && suggestions.isFetching;
  return <>
    <div onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
      onKeyDownCapture={event => {
        if (event.key === 'Escape' && event.target instanceof HTMLInputElement && event.target.getAttribute('aria-expanded') === 'true') event.preventDefault();
      }}>
      <ComboBox<ManagedTag> aria-label={t('catalog:tagOperations.tagName')} data-tag-name-combobox=""
        data-search-combo="" data-has-options={options.length > 0 || undefined} allowsCustomValue autoFocus ref={node => {
          const input = node?.querySelector('input');
          if (input) input.maxLength = 80;
        }} leadingIcon={busy ? ActionSpinner : RiSearchLine}
        placeholder={t('shell:tagPicker.searchPlaceholder')} inputValue={value} onInputChange={onChange} items={options}
        emptyMessage={value.trim() && (!current || busy) ? t('shell:tagPicker.loading') : t('catalog:tagManager.noMatches')}>
        {tag => <ComboBoxItem id={tag.k} textValue={tag.k} className="pe-4">
          <span className="min-w-0 grow truncate">{tag.k}</span>
          <span data-tag-option-count="" className="shrink-0 text-caption-1-regular tabular-nums text-text-tertiary">{tag.n.toLocaleString()}</span>
        </ComboBoxItem>}
      </ComboBox>
    </div>
    {current && suggestions.isError ? <Note tone="error" action={<Button variant="secondary" onClick={() => void suggestions.refetch()}>{t('shell:shared.retryNow')}</Button>}>
      {t('shell:detailTags.optionsLoadFailed')}
    </Note> : null}
  </>;
}
