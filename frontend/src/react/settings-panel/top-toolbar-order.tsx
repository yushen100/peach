import { TOP_TOOLBAR_BUTTONS } from '../../appearance/top-toolbar';
import { resetSidebarOrder } from '../../sidebar';
import { t } from '../../i18n';
import { OrderedPreferenceList } from '../components/ordered-preference-list';
import { Icon } from './icon';
import type { SettingsEditorHost } from './settings-panel-api';

const DETAILS = {
  immerseBtn: { glyph: 'play', label: 'immersive' },
  wallBtn: { glyph: 'gallery-thumbnails', label: 'videoWall' },
  selectMode: { glyph: 'square-check-big', label: 'selectMode' },
  density: { glyph: 'layout-grid', label: 'density' },
  notificationCenter: { glyph: 'bell', label: 'notifications' },
  tutorialBtn: { glyph: 'compass', label: 'tutorial' },
} as const;

export function TopToolbarOrder({ host }: { host: SettingsEditorHost }) {
  const preferences = host.store.value.topToolbar;
  const order = preferences.order.filter(key => !preferences.hidden.includes(key));
  const save = (next: string[]) => {
    const hidden = preferences.order.filter(key => !next.includes(key));
    host.store.value.topToolbar = { order: [...next, ...hidden], hidden };
    host.saveLocal();
  };
  const items = TOP_TOOLBAR_BUTTONS.map(key => {
    const { glyph, label } = DETAILS[key];
    return { key, label: t(`settings:topToolbar.${label}`), icon: <Icon name={glyph} />, copyKey: `settings.topToolbar.${label}` };
  });
  return <OrderedPreferenceList id="topToolbarOrderSetting" items={items} order={order}
    onChange={save} allowEmpty chooseLabel={t('settings:topToolbar.pickButton')} allShown={t('settings:topToolbar.allShown')}
    resetOrder={{ label: t('settings:topToolbar.title'), keys: order, defaults: resetSidebarOrder(order, TOP_TOOLBAR_BUTTONS), commit: save }} />;
}
