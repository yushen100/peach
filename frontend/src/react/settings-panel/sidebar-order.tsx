import { resetSidebarOrder } from '../../sidebar';
import { t } from '../../i18n';
import { OrderedPreferenceList } from '../components/ordered-preference-list';
import { useCommitNavigationOrder } from '../sidebar/sidebar-order';
import { Icon } from './icon';
import type { SettingsEditorHost } from './settings-panel-api';

export function SidebarOrder({ host }: { host: SettingsEditorHost }) {
  const commit = useCommitNavigationOrder(host.store, 'sidebarOrder', host.feedback);
  const order = host.store.value.sidebarOrder;
  const defaults = resetSidebarOrder(order);
  const items = host.navCatalog.map(([key, label, glyph]) => ({ key, label, icon: <Icon name={glyph ?? ''} /> }));
  return <OrderedPreferenceList id="sidebarOrderSetting" items={items} order={order} onChange={commit}
    chooseLabel={t('settings:sidebarOrder.pickPage')} allShown={t('settings:sidebarOrder.allShown')}
    resetOrder={{ label: t('settings:sidebarOrder.groupLabel'), keys: order, defaults, commit }} />;
}
