import { useState } from 'react';
import { esc } from '@peach/legacy/core';
import { showToast } from '../toaster';
import { apiGet, errorMessage } from '../../api';
import { t } from '../../i18n';
import { ProfileEditor } from '../entity-hero/profile-editor';
import type { EntityPageData } from '../entity-page/entity-page';
import { entityPortraitImg, visiblePortrait, type VisiblePortrait } from '../entity-page/entity-portrait';
import { ProfileEditButton } from '../library-shortcuts/shortcut-controls';
import { toastHost } from './tag-operations';
import { queryClient } from '../query';

type Target = { kind: string; id: number; name: string; portrait?: string };

export function IndexProfileEdit({ className, kind, id, name, portrait = '', overlay = false, label }:
  Target & { className?: string; overlay?: boolean; label?: string }) {
  const [session, setSession] = useState<{ entity: EntityPageData; portrait: VisiblePortrait | undefined } | null>(null);
  const [loading, setLoading] = useState(false);
  const edit = async (button: HTMLButtonElement) => {
    const displayed = visiblePortrait(button.closest('[data-index-profile-cell], tr')?.querySelector('[data-person-ring] img'));
    setLoading(true);
    try {
      const entity = await queryClient.fetchQuery({ queryKey: ['index-profile-edit', kind, id],
        queryFn: ({ signal }) => apiGet<EntityPageData>(`/api/entity?kind=${kind}&id=${id}`, signal) });
      if (!entity.id) throw new Error(t('catalog:peopleIndex.loadFailed', { title: name }));
      setSession({ entity, portrait: displayed });
    } catch (error) {
      showToast('profile-open-failed', { html: esc(errorMessage(error)), alert: true, timeout: 6000, action: null });
    } finally {
      setLoading(false);
    }
  };
  return <>
    <ProfileEditButton className={className} label={label} data-rectangle-ignore="" data-media-overlay-action={overlay ? '' : undefined}
      aria-busy={loading || undefined} aria-disabled={loading || undefined}
      onClick={event => { if (!loading) void edit(event.currentTarget) }} />
    {session ? <ProfileEditor kind={kind} entity={session.entity} shownPortrait={session.portrait}
      portrait={entityPortraitImg(kind, session.entity) || portrait} close={() => setSession(null)}
      receipt={toastHost.receipt} actions={{ openEntity: () => {}, avatarPicked: () => void queryClient.invalidateQueries() }} /> : null}
  </>;
}
