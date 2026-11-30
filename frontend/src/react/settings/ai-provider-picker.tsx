import { Select, SelectItem } from '@/components/base/select/select';
import { t } from '../../i18n';
import { AIProviderLabel } from '../components/ai-provider-logo';

type Provider = { id: string; label: string };

export const aiProviderId = (connection: string) => connection === 'openai-oauth' ? 'openai' : connection;

export function groupAIProviders<T extends Provider>(connections: T[]) {
  const providers = new Map<string, { id: string; label: string; connections: T[] }>();
  for (const connection of connections) {
    const id = aiProviderId(connection.id);
    const group = providers.get(id);
    if (group) group.connections.push(connection);
    else providers.set(id, { id, label: id === 'openai' ? 'OpenAI' : connection.label, connections: [connection] });
  }
  return [...providers.values()];
}

export const aiMethodLabel = (id: string) => id === 'openai-oauth' ? t('settings:aiLibrary.oauthTitle') : 'API Key';

export function AIProviderPicker({ connections, value, onChange, label, disabled, firstChoice }: {
  connections: Provider[];
  value?: string;
  onChange(id: string): void;
  label: string;
  disabled?: boolean;
  firstChoice?: Provider;
}) {
  const groups = groupAIProviders(connections);
  const selected = groups.find(group => group.connections.some(connection => connection.id === value));
  const key = selected?.id ?? value ?? firstChoice?.id;
  return <div className="flex min-w-0 flex-wrap gap-2">
    <Select className="min-w-0 flex-1" aria-label={label} selectedKey={key ?? null} isDisabled={disabled}
      onSelectionChange={next => {
        const group = groups.find(entry => entry.id === next);
        if (group && group !== selected) onChange(group.connections[0].id);
        else if (next === firstChoice?.id && firstChoice) onChange(firstChoice.id);
      }}>
      {firstChoice ? <SelectItem id={firstChoice.id}>{firstChoice.label}</SelectItem> : null}
      {value && !selected && value !== firstChoice?.id
        ? <SelectItem id={value}>{t('settings:aiLibrary.taskConnectionMissing')}</SelectItem> : null}
      {groups.map(group => <SelectItem key={group.id} id={group.id} textValue={group.label}>
        <AIProviderLabel provider={group.id} label={group.label} />
      </SelectItem>)}
    </Select>
    {selected && selected.connections.length > 1 ? <Select aria-label={t('settings:aiLibrary.connectionMethod')}
      selectedKey={value} isDisabled={disabled}
      onSelectionChange={next => { if (next !== null) onChange(String(next)); }}>
      {selected.connections.map(row => <SelectItem key={row.id} id={row.id}>{aiMethodLabel(row.id)}</SelectItem>)}
    </Select> : null}
  </div>;
}
