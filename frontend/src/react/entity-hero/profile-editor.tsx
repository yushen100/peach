import { useMemo, useState, type CSSProperties } from 'react';
import { RiImageEditLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { InputBase, TextField } from '@/components/base/input/input';
import { Label } from '@/components/base/input/label';
import { Textarea } from '@/components/base/textarea/textarea';
import { apiSend } from '../../api';
import { t } from '../../i18n';
import { AvatarPickerBody } from '../avatar-picker/avatar-picker-page';
import { ModalFrame, ModalHeader, useModalExit } from '../components/modal-frame';
import { Disclosure } from '../settings/section';
import { Note } from '../components/note';
import { Select, SelectItem } from '../components/select';
import { queryClient } from '../query';
import { busyProps, useAction } from '../settings/use-action';
import { entityDisplayName, nameScript } from '../../core/entity-names';
import { nameChoices, type EntityHeroActions, type EntityHeroData, type EntityHeroHelpers } from './entity-hero';
import { ProfileEditorDetails, profileText, type ProfileEditValues } from './profile-editor-details';
import { firstGrapheme } from '@peach/legacy/core';
import { parseFallbacks } from '../../card-art/image-fallback';
import { ImageWithFallback } from '../components/image-with-fallback';
import type { VisiblePortrait } from '../entity-page/entity-portrait';

const msg = (key: string) => t(`catalog:profileEditor.${key}`);
const splitAliases = (value: string) => value.split(/[,\n\uFF0C]/).map(alias => alias.trim()).filter(Boolean);

function Copy({ name }: { name: string }) {
  return <span data-copy-key={`catalog.profileEditor.${name}`}>{msg(name)}</span>;
}

export function ProfileEditor({ kind, entity, portrait, shownPortrait, actions, receipt, close }: {
  kind: string; entity: EntityHeroData; portrait: string;
  shownPortrait?: VisiblePortrait | undefined;
  actions: Pick<EntityHeroActions, 'openEntity' | 'avatarPicked' | 'contributeName' | 'mergeDuplicate' | 'deleteProfile'>;
  receipt: EntityHeroHelpers['receipt']; close(): void;
}) {
  const [expected] = useState(() => ({ name: entity.canonical_name, aliases: entity.user_aliases || [],
    description: entity.metadata?.user_profile_description || '' }));
  const [name, setName] = useState(expected.name);
  const [aliasText, setAliasText] = useState(expected.aliases.join('\n'));
  const [description, setDescription] = useState(expected.description);
  const [originalDetails] = useState<ProfileEditValues>(() => entity.profile_edit || { revision: '', fields: {}, links: {} });
  const [details, setDetails] = useState(originalDetails);
  const [imageEditor, setImageEditor] = useState(false);
  const [imageVersion, setImageVersion] = useState(0);
  const artwork = useMemo(() => {
    const template = document.createElement('template');
    template.innerHTML = portrait;
    const image = template.content.querySelector('img');
    const sources = [image?.getAttribute('src') || '', ...parseFallbacks(image?.dataset.fallbacks)].filter(Boolean);
    return { sources, position: image?.style.objectPosition || '' };
  }, [portrait]);
  const action = useAction();
  const busy = !!action.busy;
  const choices = new Map(nameChoices(entity, nameScript()).map(choice => [choice.value, choice.label]));
  for (const choice of [expected.name, ...splitAliases(aliasText), name]) {
    if (choice && !choices.has(choice)) choices.set(choice, choice);
  }
  const sourcedAliases = (entity.display_aliases || []).filter(alias => !expected.aliases.includes(alias));
  const fields = Object.fromEntries(Object.entries(details.fields).filter(([key, value]) =>
    profileText(originalDetails.fields[key]) !== profileText(value)).map(([key, value]) => [key, profileText(value)]));
  const links = Object.fromEntries(Object.entries(details.links).filter(([key, link]) => {
    const original = originalDetails.links[key];
    return original ? link.label !== original.label || link.url !== original.url : !!link.url.trim();
  }));
  const corrections = !!(Object.keys(fields).length || Object.keys(links).length);
  const dirty = expected.name !== name.trim() || expected.aliases.join('\n') !== aliasText || expected.description !== description || corrections;
  const artworkAllowed = kind !== 'tag';
  const localOnly = kind !== 'performer' && kind !== 'creator';
  const title = msg('title');
  const modal = useModalExit(() => {
    close();
    if (imageVersion) actions.avatarPicked();
  });
  const done = () => modal.dismiss();
  const secondary = (run: () => void) => modal.dismiss(run);
  const save = () => void action.run('profile', signal => apiSend<{ name: string }>('/api/catalog-membership', {
    operation: 'edit-profile', id: entity.id, kind, expected, name: name.trim(), aliases: splitAliases(aliasText), description,
    ...(corrections ? { details: { revision: originalDetails.revision, fields, links } } : {}),
  }, 'POST', signal), result => {
    modal.dismiss(() => {
      void queryClient.invalidateQueries();
      actions.avatarPicked();
      if (result.name !== expected.name) {
        actions.openEntity(kind, result.name);
        if (kind !== 'tag') receipt(t('catalog:entityPage.primaryNameChanged', { name: result.name }), { undo: async () => {
          await apiSend('/api/entity-name', { kind, name: result.name, canonical: expected.name });
          actions.avatarPicked();
          actions.openEntity(kind, expected.name);
        } });
      }
      if (result.name === expected.name || kind === 'tag') receipt(t('catalog:itemEdit.saved'));
    });
  });

  return <ModalFrame isOpen={modal.isOpen} onExited={modal.exited}
    width={imageEditor && !localOnly ? 'avatar-picker' : 'form'} fitVisualViewport
    label={title} surfaceData={{ 'data-profile-editor': kind }}
    onOpenChange={open => { if (!open && !busy) { if (imageEditor) setImageEditor(false); else done() } }}>
    {imageEditor ? <AvatarPickerBody kind={kind} entityId={entity.id} name={entity.canonical_name} localOnly={localOnly}
      onPicked={() => setImageVersion(Date.now())} close={() => setImageEditor(false)} /> :
      <form className="peach-react flex min-h-0 flex-col" onSubmit={event => { event.preventDefault(); if (dirty && !busy && name.trim()) save() }}>
        <ModalHeader title={<Copy name="title" />} description={entityDisplayName(kind, expected.name, entity.id)}
          onClose={done} closeDisabled={busy} />
        <div data-modal-body="footer" data-modal-content="" className="flex flex-col gap-4 overflow-y-auto">
          {artworkAllowed ? <div className="flex items-center gap-3" data-profile-artwork="">
            <span data-profile-portrait="" className={`relative flex size-14 shrink-0 items-center justify-center overflow-hidden bg-background-tertiary-default text-text-secondary [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover ${localOnly ? 'rounded-lg' : 'rounded-full'}`}>
              {firstGrapheme(entity.canonical_name)}
              <ImageWithFallback alt="" src={imageVersion
                ? `/entity-image?kind=${encodeURIComponent(kind)}&id=${entity.id}&thumb=1&v=${imageVersion}`
                : shownPortrait?.src || artwork.sources[0] || ''}
                fallbacks={shownPortrait || imageVersion ? artwork.sources : artwork.sources.slice(1)}
                className="object-(--profile-portrait-position)"
                style={{ '--profile-portrait-position': imageVersion ? undefined : shownPortrait?.position || artwork.position } as CSSProperties} />
            </span>
            <Button data-profile-avatar="" data-copy-interact="" size="small" variant="secondary" leadingIcon={RiImageEditLine} disabled={busy}
              onClick={() => setImageEditor(true)}><Copy name={localOnly ? 'changeArtwork' : 'changeAvatar'} /></Button>
            {imageVersion ? <span className="text-caption-1-regular text-text-secondary"><Copy name="imageSaved" /></span> : null}
          </div> : null}
          {kind === 'tag' ? <TextField isRequired isDisabled={busy} value={name} maxLength={80} onChange={setName} autoComplete="off">
            <Label isRequired><Copy name="name" /></Label><InputBase data-1p-ignore="" data-lpignore="true" />
          </TextField> : <div className="flex min-w-0 flex-col gap-1">
            <Label><Copy name="name" /></Label>
            <Select aria-label={msg('name')} selectedKey={name} isDisabled={busy}
              onSelectionChange={key => { if (key != null) setName(String(key)) }}>
              {[...choices].map(([choice, label]) => <SelectItem key={choice} id={choice}>{label}</SelectItem>)}
            </Select>
            <p className="text-caption-1-regular text-text-secondary"><Copy name="nameHint" /></p>
          </div>}
          <Textarea name="profile-aliases" label={<Copy name="aliases" />} hint={<Copy name="aliasesHint" />} value={aliasText}
            isDisabled={busy} onChange={setAliasText} />
          {sourcedAliases.length ? <Disclosure trailing summary={<Copy name="sourcedAliases" />}>
            <p className="mt-1 wrap-anywhere">{sourcedAliases.join(' · ')}</p>
          </Disclosure> : null}
          <Textarea name="profile-description" label={<Copy name="description" />} value={description} maxLength={2000}
            isDisabled={busy} onChange={setDescription} />
          <ProfileEditorDetails kind={kind} values={details} originalLinks={originalDetails.links} disabled={busy}
            onField={(field, value) => setDetails(current => ({ ...current, fields: { ...current.fields, [field]: value } }))}
            onLink={(key, value) => setDetails(current => ({ ...current, links: { ...current.links, [key]: value } }))}
            onRemove={key => setDetails(current => {
              const links = { ...current.links };
              const original = originalDetails.links[key];
              if (original) links[key] = { ...original, url: '' };
              else delete links[key];
              return { ...current, links };
            })} />
          {name.trim() && name.trim() !== expected.name && kind !== 'tag' ? <Note tone="neutral">
            {t('catalog:entityPage.changePrimaryNameBody', { chosen: name.trim(), current: expected.name })}
          </Note> : null}
          {actions.contributeName || actions.mergeDuplicate || actions.deleteProfile ? <section
            data-copy-interact="" className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
            {actions.contributeName ? <Button size="small" variant="ghost" disabled={dirty || busy}
              data-copy-key="catalog.seedName.title" onClick={event => { if (!event.altKey) secondary(actions.contributeName!) }}>
              {t('catalog:seedName.title')}</Button> : null}
            {actions.mergeDuplicate ? <Button data-profile-merge="" size="small" variant="ghost" disabled={dirty || busy}
              data-copy-key="shell.entityMerge.menu" onClick={event => { if (!event.altKey) secondary(actions.mergeDuplicate!) }}>
              {t('shell:entityMerge.menu')}</Button> : null}
            {actions.deleteProfile ? <Button data-profile-delete="" size="small" variant="danger" disabled={dirty || busy}
              data-copy-key="catalog.rosterActions.deleteMenu" onClick={event => { if (!event.altKey) secondary(actions.deleteProfile!) }}>
              {t('catalog:rosterActions.deleteMenu')}</Button> : null}
          </section> : null}
          {action.error ? <Note tone="error">{action.error}</Note> : null}
        </div>
        <footer data-modal-footer="actions" data-copy-interact="">
          <Button variant="secondary" disabled={busy} onClick={done}>{t(imageVersion ? 'catalog:shared.close' : 'catalog:shared.cancel')}</Button>
          <Button data-profile-save="" variant="primary" type="submit" disabled={!dirty || !name.trim()} {...busyProps(busy)}><Copy name="save" /></Button>
        </footer>
      </form>}
  </ModalFrame>;
}
