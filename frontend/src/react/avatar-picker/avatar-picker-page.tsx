import { FileDropArea } from '../components/file-drop-field';
import type { UploadReading } from '../../api';
import { UploadProgress } from '../components/upload-progress';
/* 换头像：资料页圆框角上那个加号。
 *
 * 自动挑的那张按来源优先级来，而那个顺序回答的是「先试哪一张」，不是「哪一张适合当
 * 头像」——图库里排第一的常常是压着书名的写真封面，同一个人往下翻几张就有片商的正脸
 * 原图。所以这里不做更聪明的自动挑选，只把候选摊开让人看一眼就能换。
 *
 * 这一屏要回答的是「换成哪一张」，所以候选网格占掉中间全部高度，头部和底下那排操作
 * 固定不动，只有网格滚。候选到点开弹层才取：资料页每进一次就预取一遍，多数时候没人点。
 * 弹层外壳是 `../components/modal-frame.tsx`。 */
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, CSSProperties } from 'react';
import { RiAddLine, RiArrowLeftLine } from '@remixicon/react';
import { useMutation, useQuery } from '@tanstack/react-query';

import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Chip } from '@/components/base/badges/chip';
import { Button } from '@/components/base/buttons/button';
import { IconButton } from '@/components/base/buttons/icon-button';
import { Input } from '@/components/base/input/input';

import { errorMessage } from '../../api';
import {
  centeredBox, isUsableSize, previewStyle, windowStyle, type CropBox, type CropSize,
} from '../../crop-geometry';
import type { AvatarPickerProps } from '../bundle';
import { ModalFrame, ModalHeader } from '../components/modal-frame';
import { Note } from '../components/note';
import { useOverlayScrollbar } from '../components/overlay-scrollbar';
import { CropFrame } from '../crop/crop-frame';
import { queryClient } from '../query';
import { busyProps } from '../settings/use-action';
import {
  avatarChoicesKey, baseLabel, baseVersion, choiceDetail, choicesInterval, choiceFrame, choiceImageUrl, choiceLabel, cropNote,
  fetchAvatarChoices, fetchCodeCover, frameAddress, frameChoice, frameFile, framesItself, indexNote,
  pickerNote, sendAvatarPick, sharedCast,
  type AvatarChoice, type AvatarSubmission,
} from './avatar-picker';
import { t } from '../../i18n';

/** 候选还没回来时摆几格占位：一排四格摆两排，和最常见的一屏候选差不多高。 */
const SKELETON_TILES = 8;
/** 格子的比例，与 `--aspect-avatar-choice` 同一个数。 */
const TILE_ASPECT = 3 / 4;

/** 框选使用服务端转换后的候选；本机文件在确认时提交原始字节。 */
interface Cropping { choice: AvatarChoice; file?: File }

/** 进框选的四条路。都要先问服务端一次：图有多大、脸在哪。 */
const AVATAR_FILE_TYPES = 'image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/tiff,image/x-icon,image/vnd.microsoft.icon,image/jp2,.jpg,.jpeg,.jpe,.jfif,.png,.webp,.avif,.gif,.bmp,.dib,.tif,.tiff,.ico,.jp2,.j2k,.jpf,.jpx';

type Opening =
  | { via: 'choice'; choice: AvatarChoice }
  | { via: 'code'; code: string }
  | { via: 'url'; url: string }
  | { via: 'file'; file: File };

/** 框选交回来的那一块；null 是整张装。 */
type CropPick = { ref: string; crop: CropBox; version: string } | null;

async function openCrop(kind: string, id: number, wanted: Opening, observe: (reading: UploadReading) => void): Promise<Cropping> {
  switch (wanted.via) {
    case 'choice': return { choice: await frameChoice(kind, id, wanted.choice) };
    case 'code': return { choice: await fetchCodeCover(wanted.code) };
    case 'url': return { choice: await frameAddress(kind, id, wanted.url) };
    case 'file': return { choice: await frameFile(kind, id, wanted.file, observe), file: wanted.file };
  }
}

export function AvatarPicker({ kind, entityId, name, onPicked }: AvatarPickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* 加号压在圆框右下角那一圈上——它属于这张头像，离得远了就成了页面上一个不知道
          管什么的按钮。定位归外面这一层；头像那张图自己带 `z-index:1`，这一层要抬到它上面，
          不然按钮有一半藏在图底下。按钮收成 28px 的圆——它坐在一个圆的边上，方钮压在弧线
          上会遮掉一大块脸；一圈页面底色的描边把它和图分开。BoardUI 的 IconButton 只有方形，
          形状归组件自己管，所以这里是一枚原生按钮，底色、描边、悬停与焦点环取它同一套 token。
          悬停时底色透出身后的脸：暗色那档的悬停色本来就带 60% 透明，浅色那档是实色，
          这里给它补同样的 60%，两档读起来是同一个动作。 */}
      <span className="absolute right-1 bottom-1 z-10">
        <button type="button" aria-haspopup="dialog" aria-label={t('catalog:avatarPicker.changeFor', { name })}
          onClick={() => setOpen(true)}
          className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-foreground-icon-primary shadow-xs outline-none ring-2 ring-background-full transition-colors hover:border-border-button-hover hover:bg-background-primary-hover/60 dark:hover:bg-background-primary-hover focus-visible:ring-border-focus-ring active:bg-background-primary-active">
          <RiAddLine aria-hidden className="size-4" />
        </button>
      </span>
      <ModalFrame isOpen={open} onOpenChange={setOpen} width="avatar-picker" label={t('catalog:avatarPicker.change')}>
        <AvatarPickerBody kind={kind} entityId={entityId} name={name} onPicked={onPicked} localOnly={false}
          close={() => setOpen(false)} />
      </ModalFrame>
    </>
  );
}

/** 弹层内容。只在弹层开着时挂载，候选也就只在这时候取。 */
export function AvatarPickerBody({ kind, entityId, name, onPicked, close, localOnly }: AvatarPickerProps & { close(): void; localOnly: boolean }) {
  const file = useRef<HTMLInputElement>(null);
  const grid = useOverlayScrollbar<HTMLDivElement>();
  const [source, setSource] = useState<'file' | 'code' | 'url'>('file');
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  /* 每一张图点开的都是框选，不是当场换图：图库人像多是全身竖图，整张装进圆框脸只占
     一小块。整屏换掉而不是再叠一层弹层：这一步要的是尽可能大的底图，而弹层套弹层只会
     让底图更小。 */
  const [cropping, setCropping] = useState<Cropping | null>(null);
  const [lostChoices, setLostChoices] = useState<Set<string>>(new Set());
  const [imageAttempts, setImageAttempts] = useState<Record<string, number>>({});
  const key = avatarChoicesKey(kind, entityId);
  const picked = useRef(false);

  const listing = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => fetchAvatarChoices(kind, entityId, signal),
    enabled: !localOnly,
    // 失败或索引过期时重新读取；有效候选在反复开合时复用。
    retryOnMount: true,
    refetchOnMount: (query) => query.state.data?.index_stale ? 'always' : false,
    refetchInterval: choicesInterval,
  });
  /* 换成功之后这一份候选里「在用」是哪一格已经过期，扔掉它，下次点开重新取。要等到弹层
     真的收起来再扔：这时候还有人在读这个键，当场清掉它会立刻再取一遍，白问一趟。 */
  useEffect(() => () => {
    if (picked.current) queryClient.removeQueries({ queryKey: avatarChoicesKey(kind, entityId) });
  }, [kind, entityId]);
  /* 三种来源共用一个出口，成功后就地关掉并让宿主重画。失败留在原地并说出原因——
     这一步会改掉盘上的图，静默失败等于让人以为换好了。 */
  const [transfer, setTransfer] = useState<UploadReading | null>(null);
  const submit = useMutation({
    mutationFn: (submission: AvatarSubmission) => sendAvatarPick(kind, entityId, submission, setTransfer),
    onMutate: () => setTransfer(null),
    onSuccess: () => {
      picked.current = true;
      close();
      onPicked();
    },
  });
  /* 进框选之前等服务端量完再切屏：先摆个居中框、脸回来再挪，人可能已经在拖了。
     作品画面那一组不必问，列表里就带着尺寸和取景区。 */
  const opening = useMutation({
    mutationFn: (wanted: Opening) => openCrop(kind, entityId, wanted, setTransfer),
    onMutate: () => { setTransfer(null); submit.reset() },
    onSuccess: setCropping,
  });
  const opens = (via: Opening['via']) => opening.isPending && opening.variables?.via === via;

  function pickFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const chosen = input.files?.[0];
    input.value = '';
    if (chosen && !busy) opening.mutate({ via: 'file', file: chosen });
  }

  /* 框选交回来的那一块按它的来路交：本机文件再发一次原字节，其余按 ref。整张装的那条
     不带框，也不带版本——整张图不存在「框画在哪一版上」的问题。 */
  function pickCrop(picked: CropPick) {
    if (submit.isPending || !cropping) return;
    const { choice, file } = cropping;
    if (file) submit.mutate(picked ? { file, crop: picked.crop } : { file });
    else submit.mutate(picked ?? { ref: choice.ref });
  }

  const data = listing.data;
  const choices = data?.choices ?? [];
  const problem = (submit.error ? errorMessage(submit.error) : '')
    || (!cropping && opening.error ? errorMessage(opening.error) : '')
    || (listing.error ? errorMessage(listing.error) : '');
  const busy = submit.isPending || opening.isPending;
  const index = cropping || localOnly ? '' : indexNote(data);
  // 只有候选那一份没取到时提示旁边给「重试」：提交和取封面失败，重来的是那颗键自己。
  const listingFailed = !!problem && !!listing.error && problem === errorMessage(listing.error);
  const showGrid = !localOnly && (listing.isPending || choices.length > 0);
  const back = () => {
    submit.reset();
    opening.reset();
    setCropping(null);
  };
  return (
    <>
      <ModalHeader title={cropping ? t('catalog:avatarPicker.cropTitle') : t(localOnly ? 'catalog:membership.changeArtwork' : 'catalog:avatarPicker.change')}
        meta={!cropping && choices.length
          ? <span className="text-caption-1-regular text-text-secondary">{t('catalog:avatarPicker.choicesCount', { count: choices.length })}</span> : null}
        leading={cropping ? <IconButton icon={RiArrowLeftLine} size="small" aria-label={t('catalog:avatarPicker.backToChoices')}
          disabled={busy} onClick={back} /> : null}
        description={cropping ? cropNote(cropping.choice) : localOnly ? name : pickerNote(name, data)} onClose={close} />
      {(opens('file') || (submit.isPending && submit.variables && 'file' in submit.variables)) && <UploadProgress reading={transfer} />}
      {index || problem ? <div className="flex shrink-0 flex-col gap-2" data-modal-content="">
        {index ? <Note tone="neutral">{index}</Note> : null}
        {problem ? <Note tone="error" action={listingFailed ? (
          <Button variant="secondary" size="small" {...busyProps(listing.isFetching)}
            onClick={() => { if (!listing.isFetching) void listing.refetch() }}>{t('catalog:shared.retryNow')}</Button>
        ) : undefined}>{problem}</Note> : null}
      </div> : null}
      {cropping ? (
        <CropStep kind={kind} entityId={entityId} choice={cropping.choice}
          busy={submit.isPending} confirm={pickCrop} />
      ) : (
      <>
      {/* 正文和覆盖式滚动条共用定位宿主，头部与选图操作保持可见。 */}
      {showGrid ? (
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={grid} data-modal-body="footer" data-modal-content="" className="flex flex-1 flex-col overflow-y-auto">
          {/* 候选回来之前摆同一种格子的占位，格子外框、比例与标签那一行都和真格子一样，
              换上真格子时网格不跳。 */}
          <div role="listbox" aria-label={t('catalog:avatarPicker.choicesLabel')} aria-busy={listing.isPending || undefined}
            data-skeleton={listing.isPending ? 'avatar-choices' : undefined}
            className="inline-grid grid-cols-3 content-start gap-2 sm:grid-cols-4">
            {listing.isPending ? Array.from({ length: SKELETON_TILES }, (_, index) => (
              <span key={index} aria-hidden data-avatar-skeleton
                className="flex flex-col gap-1 overflow-hidden rounded-2lg border border-separator-border bg-background-secondary-default pb-1 text-caption-1-regular">
                <span className="relative block w-full aspect-avatar-choice skeleton-sheen" />
                <span className="relative mx-auto w-2/3 rounded-sm skeleton-sheen">&nbsp;</span>
              </span>
            )) : choices.map((choice) => (
              <button type="button" key={choice.ref} role="option" data-avatar-choice
                aria-selected={choice.current} title={choiceDetail(choice)} {...busyProps(busy)}
                onClick={() => {
                  if (busy) return;
                  if (lostChoices.has(choice.ref)) {
                    setLostChoices(previous => new Set([...previous].filter(ref => ref !== choice.ref)));
                    setImageAttempts(previous => ({ ...previous, [choice.ref]: (previous[choice.ref] || 0) + 1 }));
                    opening.reset();
                    submit.reset();
                    return;
                  }
                  if (choice.crop) { submit.reset(); opening.reset(); setCropping({ choice }) }
                  else opening.mutate({ via: 'choice', choice });
                }}
                className="relative flex cursor-pointer flex-col gap-1 overflow-hidden rounded-2lg border border-transparent bg-background-secondary-default pb-1 text-center text-caption-1-regular text-text-secondary outline-none hover:border-border-button-hover hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring aria-selected:border-border-focus-ring aria-selected:bg-background-tertiary-default aria-selected:text-text-primary aria-disabled:cursor-progress aria-disabled:opacity-60">
                <ChoiceImage key={imageAttempts[choice.ref] || 0}
                  src={choiceImageUrl(kind, entityId, choice.ref, baseVersion(choice, choice.ref))}
                  choice={choice} onUnavailable={() => setLostChoices(previous => new Set(previous).add(choice.ref))} />
                <span className="truncate px-1">{choiceLabel(choice)}</span>
                {choice.current
                  ? <span className="absolute top-1 left-1"><Chip variant="caption" color="gray">{t('catalog:avatarPicker.inUse')}</Chip></span>
                  : null}
                {/* 合演封面上最大那张脸多半是领衔的另一位，格子不围着它取景，这里标出人数。 */}
                {sharedCast(choice) || choice.user_cropped
                  ? <span className="absolute top-1 right-1"><Chip variant="caption" color="gray">{sharedCast(choice) ? t('catalog:avatarPicker.castCount', { count: choice.cast }) : t('catalog:avatarPicker.cropped')}</Chip></span>
                  : null}
              </button>
            ))}
          </div>
        </div>
      </div>
      ) : null}
      <footer data-modal-footer="tools" className="flex-col" data-avatar-sources="">
        <div className="flex w-full min-w-0 flex-wrap items-center gap-3">
          {!localOnly && <SegmentedControl aria-label={t('catalog:avatarPicker.sourceLabel')} selectedKeys={[source]}
            isDisabled={busy} onSelectionChange={keys => {
              const next = [...keys][0];
              if (next === 'file' || next === 'code' || next === 'url') setSource(next);
            }}>
            <SegmentedControlItem id="file">{t('catalog:avatarPicker.localImage')}</SegmentedControlItem>
            <SegmentedControlItem id="code">{t('catalog:avatarPicker.codeCover')}</SegmentedControlItem>
            <SegmentedControlItem id="url">{t('catalog:avatarPicker.imageUrl')}</SegmentedControlItem>
          </SegmentedControl>}
          {localOnly || source === 'file' ? <FileDropArea compact className="min-w-0 flex-1 basis-56"
            label={t('catalog:avatarPicker.chooseFromDevice')} disabled={busy} accept={AVATAR_FILE_TYPES}
            onFile={chosen => opening.mutate({ via: 'file', file: chosen })}>
            <Button size="small" variant="secondary" onClick={() => file.current?.click()}
              {...busyProps(opens('file'))}>{t('catalog:avatarPicker.chooseFromDevice')}</Button>
            <input ref={file} type="file" accept={AVATAR_FILE_TYPES} tabIndex={-1} aria-hidden
              className="hidden" onChange={pickFile} />
          </FileDropArea> : <form noValidate className="flex min-w-0 flex-1 basis-56 items-center gap-2"
            onSubmit={event => {
              event.preventDefault();
              if (busy) return;
              if (source === 'code' && code.trim()) opening.mutate({ via: 'code', code: code.trim() });
              if (source === 'url' && url.trim()) opening.mutate({ via: 'url', url: url.trim() });
            }}>
            <div className="min-w-0 flex-1">
              {source === 'code'
                ? <Input aria-label={t('catalog:shared.code')} placeholder={t('catalog:avatarPicker.codePlaceholder')} value={code} onChange={setCode} />
                : <Input type="url" aria-label={t('catalog:avatarPicker.imageUrl')} placeholder="https://…" value={url} onChange={setUrl} />}
            </div>
            <Button type="submit" variant="secondary" disabled={!(source === 'code' ? code : url).trim()}
              {...busyProps(opens(source))}>{t(source === 'code' ? 'catalog:avatarPicker.cropFromCover' : 'catalog:avatarPicker.useUrl')}</Button>
          </form>}
        </div>
        {(localOnly || source === 'file') && <span className="text-caption-1-regular text-text-secondary"
          data-copy-key="catalog.avatarPicker.formatsHint">{t('catalog:avatarPicker.formatsHint')}</span>}
      </footer>
      </>
      )}
    </>
  );
}

/** 一格候选的图。图到之前那一格是 Skeleton 微光，到了骨架淡出、图从模糊里清晰起来。
 *
 *  要框的横图（作品画面、番号封面）不整张铺满居中：封面正中常常是书脊或背景，格子
 *  在后端给的取景区里取一块 3:4，看到的就是框选那一步默认框住的那张脸。竖的图库
 *  人像照旧 `object-cover`。 */
function ChoiceImage({ src, choice, onUnavailable }: {
  src: string; choice: AvatarChoice; onUnavailable(): void;
}) {
  const image = useRef<HTMLImageElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [lost, setLost] = useState(false);
  /* 缓存里的图可能在挂上 `onLoad` 之前就已经解码完，那一次 `load` 不会再来。 */
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth) setRevealed(true);
  }, []);
  const size = { width: choice.width, height: choice.height };
  const place = framesItself(choice) ? windowStyle(choiceFrame(choice, size, TILE_ASPECT), size) : null;
  const shown = revealed || lost ? true : undefined;
  return (
    <span data-choice-lost={lost || undefined}
      className="relative block w-full aspect-avatar-choice overflow-hidden">
      {/* 失败保留来源与重试入口，不把空白格当作可进入框选的图片。 */}
      {lost ? <span className="absolute inset-0 flex items-center justify-center px-3">{t('catalog:avatarPicker.imageNotFound')}</span>
        : <img ref={image} loading="lazy" alt="" src={src} data-revealed={shown}
        onLoad={() => setRevealed(true)} onError={() => { setLost(true); onUnavailable() }}
        className={place
          ? 'reveal-content absolute max-w-none top-(--tile-top) left-(--tile-left) h-(--tile-height) w-(--tile-width)'
          : 'reveal-content absolute inset-0 size-full object-cover'}
        style={place ? {
          '--tile-top': place.top, '--tile-left': place.left,
          '--tile-height': place.height, '--tile-width': place.width,
        } as CSSProperties : undefined} />}
      <span aria-hidden data-revealed={shown}
        className="reveal-skeleton pointer-events-none absolute inset-0 skeleton-sheen" />
    </span>
  );
}

/** 框选那一步：一张底图、一个方框、一个圆预览。
 *
 *  比例锁死 1:1 且不给解锁：头像框是圆的，非方图装进去只会被再裁一次，而第二次
 *  裁在哪由 CSS 说了算，人在这里框的那一块就不作数了。
 *
 *  不是非框不可的图（人像那几路）多一个「整张使用」：有的图本来就是一张合用的大头照。 */
function CropStep({ kind, entityId, choice, busy, confirm }: {
  kind: string; entityId: number; choice: AvatarChoice; busy: boolean;
  confirm(picked: CropPick): void;
}) {
  const bases = choice.bases.length ? choice.bases : [choice.ref];
  const [base, setBase] = useState(bases[0]);
  const [size, setSize] = useState<CropSize | null>(null);
  const [box, setBox] = useState<CropBox | null>(null);
  const version = baseVersion(choice, base);
  const src = choiceImageUrl(kind, entityId, base, version);
  const frame = useOverlayScrollbar<HTMLDivElement>();
  /* 换底图就是换一张图，上一张的框一个数都不留：同一组坐标落在另一张图上是一块
     错位的区域，而错位在屏幕上和「本来就框在这儿」看不出区别。 */
  function pickBase(next: string) {
    setBase(next);
    setSize(null);
    setBox(null);
  }
  const preview = box && size ? previewStyle(box, size) : null;
  const person = kind === 'performer' || kind === 'creator';
  const aspect = kind === 'series' ? 3 / 4 : 1;
  return (
    <>
      <div ref={frame} data-modal-body="footer" data-modal-content="" className="flex flex-1 flex-col items-center gap-4 overflow-y-auto">
        {src ? (
          <CropFrame src={src} aspect={aspect} box={box} size={size}
            label={t('catalog:avatarPicker.cropFrame', { label: choiceLabel(choice) })}
            onSize={(next) => {
              setSize(next);
              /* 这一格自己那张图从取景区里落默认框：检出脸就正好是批处理会截的那一块。
                 换成九宫格的某一格就居中，取景区只对它自己那张作数。 */
              if (isUsableSize(next)) {
                setBox(person && base === choice.ref ? choiceFrame(choice, next, aspect) : centeredBox(next, aspect));
              }
            }}
            onBox={setBox} />
        ) : null}
        {/* 底图那一排：封面加九宫格九格。一部作品里哪一格有正脸，只能看着换。 */}
        {bases.length > 1 ? (
          <div role="radiogroup" aria-label={t('catalog:avatarPicker.baseImage')} className="flex flex-wrap justify-center gap-2">
            {bases.map((ref) => (
              <button type="button" key={ref} role="radio" aria-checked={ref === base}
                data-crop-base onClick={() => pickBase(ref)}
                className="cursor-pointer rounded-lg px-2 py-1 text-caption-1-regular text-text-secondary outline-none hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring aria-checked:bg-background-tertiary-default aria-checked:text-text-primary">
                {baseLabel(ref)}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <footer data-modal-footer="spread">
        {/* 圆预览就是它上线之后的样子。背景图和上面那张是同一个地址，不多取一次。 */}
        <span aria-hidden data-crop-preview
          className={`${person ? 'rounded-full' : 'rounded-lg'} ${kind === 'series' ? 'aspect-3/4 w-12' : 'size-crop-preview'} shrink-0 border border-separator-border bg-background-secondary-default bg-(image:--crop-preview) bg-(position:--crop-preview-at) bg-(length:--crop-preview-size) bg-no-repeat`}
          style={preview ? {
            '--crop-preview': `url("${src}")`,
            '--crop-preview-size': preview.size,
            '--crop-preview-at': preview.position,
          } as CSSProperties : undefined} />
        <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
          {choice.crop ? null : (
            <Button variant="secondary" {...busyProps(busy)}
              onClick={() => { if (!busy) confirm(null) }}>{t('catalog:avatarPicker.useWhole')}</Button>
          )}
          <Button disabled={!box || !size} {...busyProps(busy)}
            onClick={() => { if (box && !busy) confirm({ ref: base, crop: box, version }) }}>{t('catalog:avatarPicker.useArea')}</Button>
        </div>
      </footer>
    </>
  );
}
