import { useState, useSyncExternalStore } from 'react';
import { appSettingsStore } from '../../appearance/settings';
import { MANAGE_MENU_SECTIONS, MANAGE_SECTIONS } from '../../application/navigation-items';
import { errorMessage } from '../../api';
import { orderLibraries } from '../../library-catalog';
import { NAVIGATION_GROUPS, navigationFixedKeys, type NavigationGroup } from '../../navigation-order';
import { t } from '../../i18n';
import { LibraryLabel } from '../components/library-label';
import { useLibraryTints } from '../components/library-tint';
import { useNavigationOrder } from '../components/navigation-order';
import { OrderedPreferenceList } from '../components/ordered-preference-list';
import { Select, SelectItem } from '../components/select';
import { useCommitNavigationOrder } from '../sidebar/sidebar-order';
import { useSaveSettings } from './settings-data';
import type { SettingsSaveFeedback } from './settings-panel-api';

const GROUP_GLYPHS = {
  review: 'square-check-big', configuration: 'folder-cog', favorites: 'bookmark', jav: 'jav',
  follow: 'rss', tags: 'tags', preferences: 'settings',
} satisfies Record<NavigationGroup, string>;

export function NavigationOrderPreferences({ feedback }: { feedback?: SettingsSaveFeedback }) {
  const [group, setGroup] = useState<NavigationGroup | 'manage' | 'libraries'>('manage');
  return <div className="peach-react flex flex-col gap-3">
    <Select aria-label={t('shell:navigationOrder.group')} selectedKey={group} onSelectionChange={key => setGroup(key as typeof group)}>
      <SelectItem id="manage" glyph="wrench">{t('shell:navigationOrder.manageMenu')}</SelectItem>
      <SelectItem id="libraries" glyph="database">{t('shell:shared.library')}</SelectItem>
      {(Object.keys(NAVIGATION_GROUPS) as NavigationGroup[]).map(key =>
        <SelectItem key={key} id={key} glyph={GROUP_GLYPHS[key]}>{NAVIGATION_GROUPS[key].label}</SelectItem>)}
    </Select>
    {group === 'manage' ? <ManageOrderPreferences feedback={feedback} /> : group === 'libraries'
      ? <LibraryOrderPreferences feedback={feedback} /> : <GroupOrderPreferences key={group} group={group} feedback={feedback} />}
  </div>;
}

function GroupOrderPreferences({ group, feedback }: { group: NavigationGroup; feedback?: SettingsSaveFeedback }) {
  const order = useNavigationOrder(group, feedback);
  const items = NAVIGATION_GROUPS[group].items.map(([key, label]) => ({ key, label }));
  return <OrderedPreferenceList items={items} order={order.keys} onChange={order.commit}
    fixed={navigationFixedKeys(group)} resetOrder={order} />;
}

function ManageOrderPreferences({ feedback }: { feedback?: SettingsSaveFeedback }) {
  const store = appSettingsStore();
  useSyncExternalStore(store.subscribe, store.version);
  const commit = useCommitNavigationOrder(store, 'manageOrder', feedback);
  const order = store.value.manageOrder;
  const items = MANAGE_SECTIONS.map(([key, label]) => ({ key, label }));
  return <OrderedPreferenceList items={items} order={order} onChange={commit}
    resetOrder={{ label: t('shell:navigationOrder.manageMenu'), keys: order, defaults: MANAGE_MENU_SECTIONS, commit }} />;
}

function LibraryOrderPreferences({ feedback }: { feedback?: SettingsSaveFeedback }) {
  const store = appSettingsStore();
  useSyncExternalStore(store.subscribe, store.version);
  const libraries = [...useLibraryTints({ names: true }).values()].filter(row => row.name);
  const save = useSaveSettings('library-order');
  const commit = (keys: string[]) => {
    store.value.libraryOrder = keys;
    const persisted = store.save();
    const report = feedback?.();
    save.mutate({ libraryOrder: keys }, {
      onSuccess: () => report?.('saved'),
      onError: () => report?.(persisted ? 'local' : 'failed'),
    });
  };
  const order = orderLibraries(libraries, store.value.libraryOrder, row => row.id).map(row => row.id);
  const items = libraries.map(library => ({ key: library.id, label: library.name, content: <LibraryLabel library={library} /> }));
  return <>
    <OrderedPreferenceList items={items} order={order} onChange={commit}
      resetOrder={{ label: t('shell:shared.library'), keys: order, defaults: libraries.map(row => row.id), commit }} />
    {save.isError ? <p role="alert">{t('shell:navigationOrder.librarySyncFailed', { error: errorMessage(save.error) })}</p> : null}
  </>;
}
