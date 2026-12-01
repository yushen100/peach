import { t } from '../../i18n';
import { SIDEBAR_FILTER_CHOICES, SIDEBAR_FILTER_DEFAULTS, SIDEBAR_FILTER_LABELS,
  SIDEBAR_FILTER_ORDER_LABELS, type SidebarFilterContext } from '../../sidebar-filters';
import { OrderedPreferenceList } from '../components/ordered-preference-list';
import { useCommitSidebarFilterOrder } from '../sidebar/sidebar-order';
import { resetSidebarOrder } from '../../sidebar';
import type { SettingsEditorHost } from './settings-panel-api';

export function SidebarFilterSettings({ host, context }: { host: SettingsEditorHost; context: SidebarFilterContext }) {
  const { store, feedback } = host;
  const save = useCommitSidebarFilterOrder(store, context, feedback);
  const order = store.value.sidebarFilters?.[context] ?? SIDEBAR_FILTER_DEFAULTS[context];
  const defaults = resetSidebarOrder(order, SIDEBAR_FILTER_DEFAULTS[context]);
  const items = SIDEBAR_FILTER_CHOICES[context].map(key => ({
    key, label: t(SIDEBAR_FILTER_LABELS[key]), copyKey: SIDEBAR_FILTER_LABELS[key].replace(':', '.'),
  }));
  return <OrderedPreferenceList id={`sidebar-filter-order-${context}`} items={items} order={order}
    onChange={save} allowEmpty scrollable={context === 'catalog'}
    chooseLabel={t('settings:sidebarFilters.choose')} allShown={t('settings:sidebarFilters.allShown')}
    empty={<p className="text-caption-1-regular text-text-secondary" data-copy-key="settings.sidebarFilters.empty">
      {t('settings:sidebarFilters.empty')}
    </p>}
    resetOrder={{ label: t(SIDEBAR_FILTER_ORDER_LABELS[context]), keys: order, defaults, commit: save }} />;
}
