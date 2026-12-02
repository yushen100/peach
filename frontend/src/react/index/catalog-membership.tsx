import { FileDropArea } from '../components/file-drop-field';
import type { UploadReading } from '../../api';
import { UploadProgress } from '../components/upload-progress';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RiImageAddLine } from '@remixicon/react';
import { FileTrigger, Radio } from 'react-aria-components';
import { Avatar } from '@/components/base/avatar/avatar';
import { Button } from '@/components/base/buttons/button';
import { esc, firstGrapheme } from '@peach/legacy/core';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { InputBase, TextField } from '@/components/base/input/input';
import { Label } from '@/components/base/input/label';
import { Textarea } from '@/components/base/textarea/textarea';
import { apiGet, apiSend, errorMessage } from '../../api';
import { t } from '../../i18n';
import { sendAvatarPick } from '../avatar-picker/avatar-picker';
import type { MediaFolder } from '../catalog-folders/catalog-folders';
import { FolderTree } from '../catalog-folders/catalog-folders-page';
import type { MediaPage } from '../catalog-grid/types';
import { ModalFrame, ModalHeader, useModalExit } from '../components/modal-frame';
import { Note } from '../components/note';
import { SEGMENT, SEGMENTED_TRACK, SegmentedRadioGroup } from '../components/segmented';
import { queryClient } from '../query';
import { busyProps, useAction } from '../settings/use-action';
import { WorkResultBody, workTitle, type SearchWork } from '../search/assistant-results';
import { EntityActionButton } from '../library-shortcuts/shortcut-controls';
import { spriteGlyph } from '../components/sprite-glyph';
import './catalog-membership.css';

const VideoAdd = spriteGlyph('video-add');
const UserAdd = spriteGlyph('user-add');
const FileAdd = spriteGlyph('file-add');
const Search = spriteGlyph('search');
const Folder = spriteGlyph('folder-open');
import { IndexSearch } from './index-search';
import { toastHost } from './tag-operations';

export type MembershipKind = 'performer' | 'studio' | 'series' | 'tag';
export type ProfileKind = MembershipKind | 'agency';
export interface MembershipTarget { id: number; name: string }

export const isMembershipKind = (kind: string): kind is MembershipKind =>
  kind === 'performer' || kind === 'studio' || kind === 'series' || kind === 'tag';

const URL = '/api/catalog-membership';
const PAGE_SIZE = 20;
const ART_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const msg = (key: string, values: Record<string, unknown> = {}) => t(`catalog:membership.${key}`, values);

function Copy({ name }: { name: string }) {
  return <span data-copy-key={`catalog.membership.${name}`}>{msg(name)}</span>;
}

export function NewCatalogProfile({ kind, onCreated }: {
  kind: ProfileKind; onCreated(target: MembershipTarget): void;
}) {
  const [open, setOpen] = useState(false);
  return <>
    <Button data-copy-interact="" variant="secondary" data-index-create="" leadingIcon={kind === 'performer' ? UserAdd : FileAdd} onClick={() => setOpen(true)}>
      <Copy name={`create.${kind}`} />
    </Button>
    {open ? <CreateProfile kind={kind} close={() => setOpen(false)} onCreated={onCreated} /> : null}
  </>;
}

function CreateProfile({ kind, close, onCreated }: {
  kind: ProfileKind; close(): void; onCreated(target: MembershipTarget): void;
}) {
  const [name, setName] = useState('');
  const [aliases, setAliases] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState('');
  const [created, setCreated] = useState<(MembershipTarget & { created: boolean }) | null>(null);
  const action = useAction();
  const busy = !!action.busy;
  const title = `create.${kind}`;
  const modal = useModalExit(close);
  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = globalThis.URL.createObjectURL(file);
    setPreview(url);
    return () => globalThis.URL.revokeObjectURL(url);
  }, [file]);
  const [transfer, setTransfer] = useState<UploadReading | null>(null);
  const chooseImage = (image: File) => { setFile(image); action.setError('') };
  const finish = (result: MembershipTarget & { created: boolean }) => {
    void queryClient.invalidateQueries();
    toastHost.receipt(esc(msg(result.created ? 'created' : 'existing', { name: result.name })));
    modal.dismiss(() => onCreated(result));
  };
  const save = () => void action.run('create', async signal => {
    const result = created ?? await apiSend<MembershipTarget & { created: boolean }>(URL, {
      operation: 'create', kind, name: name.trim(), description,
      aliases: aliases.split(/[,\n\uFF0C]/).map(alias => alias.trim()).filter(Boolean),
    }, 'POST', signal);
    if (file && result.created) {
      setCreated(result);
      setTransfer({ loaded: 0, total: file.size, sent: false });
      try { await sendAvatarPick(kind, result.id, { file }, setTransfer) }
      finally { setTransfer(null) }
    }
    return result;
  }, finish);
  return <ModalFrame isOpen={modal.isOpen} onExited={modal.exited} width="form" fitVisualViewport
    onOpenChange={on => { if (!on && !busy) modal.dismiss() }}>
    <form className="peach-react flex min-h-0 flex-col" onSubmit={event => { event.preventDefault(); if (!busy && name.trim()) save() }}>
      <ModalHeader title={<Copy name={title} />} onClose={() => modal.dismiss()} closeDisabled={busy} />
      <div data-modal-body="footer" data-modal-content="" className="flex flex-col gap-4 overflow-y-auto">
        {transfer && <UploadProgress reading={transfer} />}
        {kind !== 'tag' ? <div className="flex min-w-0 items-center gap-3">
          {kind === 'performer'
            ? <Avatar aria-hidden size="lg" className="size-13" src={preview} initials={firstGrapheme(name.trim()) || undefined} />
            : <span aria-hidden className="inline-flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-avatar-neutral-background text-text-secondary">
              {preview ? <img src={preview} alt="" className="size-full object-cover" /> : firstGrapheme(name.trim())}
            </span>}
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <FileDropArea compact label={msg(kind === 'performer' ? 'chooseAvatar' : 'chooseArtwork')} disabled={busy}
              accept={ART_TYPES.join(',')} onFile={chooseImage}>
            <FileTrigger acceptedFileTypes={ART_TYPES}
              onSelect={files => { if (files?.[0]) chooseImage(files[0]) }}>
              <Button data-copy-interact="" variant="secondary" size="small" leadingIcon={RiImageAddLine} disabled={busy}>
                <Copy name={kind === 'performer' ? 'chooseAvatar' : 'chooseArtwork'} />
              </Button>
            </FileTrigger>
            </FileDropArea>
            {file ? <Button data-copy-interact="" variant="ghost" disabled={busy} onClick={() => setFile(undefined)}><Copy name="removeImage" /></Button> : null}
          </div>
        </div> : null}
        <TextField isRequired isDisabled={busy || !!created} value={name} autoComplete="off"
          maxLength={kind === 'tag' ? 80 : 200} onChange={value => { setName(value); action.setError('') }}>
          <Label isRequired><Copy name="name" /></Label>
          <InputBase data-1p-ignore="" data-lpignore="true" />
        </TextField>
        <Textarea label={<Copy name="aliases" />} hint={<Copy name="aliasHint" />} value={aliases}
          maxLength={4000} isDisabled={busy || !!created} onChange={setAliases} />
        <Textarea label={<Copy name="description" />} value={description} maxLength={2000}
          isDisabled={busy || !!created} onChange={setDescription} />
        {created && action.error ? <Note tone="warning"><Copy name="profileSavedImagePending" /></Note> : null}
        {action.error ? <Note tone="error">{action.error}</Note> : null}
      </div>
      <footer data-modal-footer="actions">
        {(!created || file) ? <Button data-copy-interact="" variant="secondary" disabled={busy} onClick={created ? () => finish(created) : () => modal.dismiss()}>
          {created ? <Copy name="openProfile" /> : t('catalog:shared.cancel')}
        </Button> : null}
        <Button data-copy-interact="" variant="primary" type="submit" disabled={!name.trim()} {...busyProps(busy)}>
          <Copy name={created ? (file ? 'retryImage' : 'openProfile') : 'createSave'} />
        </Button>
      </footer>
    </form>
  </ModalFrame>;
}

export function AddCatalogVideos({ kind, target, onAdded }: {
  kind: MembershipKind; target: MembershipTarget; onAdded?(): void;
}) {
  const [open, setOpen] = useState(false);
  return <>
    <EntityActionButton label={msg('addVideos')} data-copy-interact="" data-catalog-add-videos="" onClick={() => setOpen(true)}>
      <VideoAdd />
      <Copy name="addVideos" />
    </EntityActionButton>
    {open ? <CatalogAssignment kind={kind} targets={[target]} close={() => setOpen(false)} onAdded={onAdded} /> : null}
  </>;
}

interface AssignmentPlan { token: string; total: number; changed: number; conflicts: number; unchanged: number }

export function CatalogAssignment({ kind, targets, close, onAdded }: {
  kind: MembershipKind; targets: readonly MembershipTarget[]; close(): void; onAdded?(): void;
}) {
  const [mode, setMode] = useState<'videos' | 'folders'>('videos');
  const [picked, setPicked] = useState<ReadonlyMap<number, string>>(new Map());
  const [folder, setFolder] = useState<MediaFolder | null>(null);
  const [recursive, setRecursive] = useState(true);
  const [plan, setPlan] = useState<AssignmentPlan | null>(null);
  const action = useAction();
  const busy = !!action.busy;
  const modal = useModalExit(close);
  const body = { kind, entity_ids: targets.map(target => target.id), asset_ids: [...picked.keys()],
    ...(folder ? { folder: folder.id, recursive } : {}) };
  const dirty = () => { setPlan(null); action.setError('') };
  const toggle = (id: number, name: string, on: boolean) => {
    setPicked(current => {
      const next = new Map(current);
      if (on) next.set(id, name); else next.delete(id);
      return next;
    });
    dirty();
  };
  const preview = () => void action.run('preview', signal => apiSend<AssignmentPlan>(`${URL}/preview`, body, 'POST', signal), setPlan);
  const save = () => {
    if (!plan?.changed) return;
    void action.run('save', signal => apiSend<AssignmentPlan>(URL, { ...body, operation: 'add', token: plan.token }, 'POST', signal), result => {
      void queryClient.invalidateQueries();
      toastHost.receipt(msg('added', { count: result.changed }));
      modal.dismiss(onAdded);
    }, cause => { setPlan(null); action.setError(errorMessage(cause)) });
  };
  return <ModalFrame isOpen={modal.isOpen} onExited={modal.exited} width="form" fitVisualViewport
    onOpenChange={on => { if (!on && !busy) modal.dismiss() }}
    surfaceData={{ 'data-catalog-assignment': kind }}>
    <div className="peach-react flex min-h-0 flex-col">
      <ModalHeader title={<Copy name="addVideos" />} description={<span className="wrap-anywhere">
        {targets.map(target => target.name).join(' · ')}
      </span>} onClose={() => modal.dismiss()} closeDisabled={busy} />
      <div data-modal-body="footer" data-modal-content="" className="flex flex-col gap-3 overflow-y-auto">
        <SegmentedRadioGroup aria-label={msg('sourceMode')} orientation="horizontal" value={mode} isDisabled={busy}
          className={SEGMENTED_TRACK} onChange={value => setMode(value as typeof mode)}>
          <Radio className={SEGMENT} value="videos"><Search /><Copy name="findVideos" /></Radio>
          <Radio className={SEGMENT} value="folders"><Folder /><Copy name="findFolders" /></Radio>
        </SegmentedRadioGroup>
        {mode === 'videos' ? <VideoPicker picked={picked} toggle={toggle} busy={busy} /> :
          <FolderPicker folder={folder} pick={value => { setFolder(value); dirty() }} busy={busy} />}
        {picked.size ? <details className="text-body-2-regular">
          <summary>{msg('videosSelected', { count: picked.size })}</summary>
          <ul className="mt-2 flex max-h-32 flex-col gap-2 overflow-y-auto">
            {[...picked].map(([id, name]) => <li key={id}><Checkbox size="sm" isSelected isDisabled={busy}
              onChange={on => toggle(id, name, on)}><span className="wrap-anywhere">{name}</span></Checkbox></li>)}
          </ul>
        </details> : null}
        {folder ? <div className="flex flex-col gap-2">
          <Checkbox size="sm" isSelected isDisabled={busy} onChange={on => { if (!on) { setFolder(null); dirty() } }}>
            <span className="wrap-anywhere">{folder.path}</span>
          </Checkbox>
          <Checkbox size="sm" isSelected={recursive} isDisabled={busy}
            onChange={on => { setRecursive(on); dirty() }}>{t('catalog:folderRule.applyToSubfolders')}</Checkbox>
        </div> : null}
        {plan ? <div data-catalog-assignment-plan="" className="flex flex-col gap-2">
          <p className="text-body-medium">{msg('plan', { total: plan.total, count: plan.changed, unchanged: plan.unchanged })}</p>
          {plan.conflicts ? <Note tone="warning">{msg('conflicts', { count: plan.conflicts })}</Note> : null}
        </div> : null}
        {action.error ? <Note tone="error">{action.error}</Note> : null}
      </div>
      <footer data-modal-footer="actions">
        {plan ? <Button data-copy-interact="" variant="ghost" className="mr-auto" disabled={busy} onClick={dirty}><Copy name="changeSelection" /></Button> : null}
        <Button data-copy-interact="" variant="secondary" disabled={busy} onClick={() => modal.dismiss()}>{t('catalog:shared.cancel')}</Button>
        {plan ? <Button data-copy-interact="" variant="primary" disabled={!plan.changed} {...busyProps(busy)} onClick={save}><Copy name="apply" /></Button> :
          <Button data-copy-interact="" variant="primary" disabled={!picked.size && !folder} {...busyProps(busy)} onClick={preview}><Copy name="review" /></Button>}
      </footer>
    </div>
  </ModalFrame>;
}

function VideoPicker({ picked, toggle, busy }: {
  picked: ReadonlyMap<number, string>; toggle(id: number, name: string, on: boolean): void; busy: boolean;
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const params = new URLSearchParams({ q: query, limit: String(PAGE_SIZE), offset: String(page * PAGE_SIZE) });
  const results = useQuery({ queryKey: ['catalog-assignment-videos', query, page],
    queryFn: ({ signal }) => apiGet<MediaPage>(`/api/catalog-membership/videos?${params}`, signal), enabled: !!query });
  return <div className="flex min-w-0 flex-col gap-2">
    <IndexSearch fullWidth label={msg('findVideos')} placeholder={msg('videoPlaceholder')} value={query}
      onQuery={next => { setQuery(next); setPage(0) }} />
    {query ? <div aria-busy={results.isPending} className="flex flex-col gap-2">
      {results.isPending ? <p role="status" className="text-body-2-regular text-text-secondary"><Copy name="searching" /></p> : null}
      {results.isError ? <Note tone="error" action={<Button data-copy-interact="" size="small" variant="secondary" onClick={() => void results.refetch()}>
        {t('catalog:shared.retryNow')}
      </Button>}>{errorMessage(results.error)}</Note> : null}
      {results.data ? <>
        {results.data.items.length ? <ul className="flex min-w-0 max-h-72 flex-col gap-1.5 overflow-x-hidden overflow-y-auto rounded-lg border border-separator-border p-1.5">
          {results.data.items.map(item => {
            const work = item as SearchWork;
            const name = workTitle(work) || String(item.id);
            return <li key={item.id} data-assignment-result="" className="min-w-0 shrink-0">
              <Checkbox data-assignment-row="" className="flex w-full min-w-0 items-start [&>span:last-child]:min-w-0 [&>span:last-child]:flex-1"
              size="sm" isSelected={picked.has(item.id)} isDisabled={busy || item.location === 'online'}
              onChange={on => toggle(item.id, name, on)}>
              <WorkResultBody item={work} selectable />
            </Checkbox></li>;
          })}
        </ul> : <p className="text-body-2-regular text-text-secondary"><Copy name="noVideos" /></p>}
        {page || results.data.has_more ? <div className="flex gap-2">
          <Button data-copy-interact="" size="small" variant="secondary" disabled={!page || busy} onClick={() => setPage(page - 1)}><Copy name="previous" /></Button>
          <Button data-copy-interact="" size="small" variant="secondary" disabled={!results.data.has_more || busy} onClick={() => setPage(page + 1)}><Copy name="next" /></Button>
        </div> : null}
      </> : null}
    </div> : null}
  </div>;
}

function FolderPicker({ folder, pick, busy }: { folder: MediaFolder | null; pick(folder: MediaFolder): void; busy: boolean }) {
  return <div inert={busy} data-assignment-folders="" className="flex min-w-0 flex-col">
    <FolderTree scope={{}} selected={folder?.id || ''} go={(_id, node) => pick(node)} showVideoCount />
  </div>;
}
