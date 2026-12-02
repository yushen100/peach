/* 关注页的一张卡：一个作品，本站的 alt 与 WIP、跨站的另见都折在里面。
 *
 * 形状同馆藏作品卡（`../components/media-card.tsx`）：封面格在上，下面一行头像、两行标题、一行署名
 * 与时间，再往下是标签和「媒体未取得」。封面格左上是来源与另见角标，右下是时长，右上是合并
 * 计数；保存、已看、忽略几枚圆键悬停或键盘聚焦时出现在计数那个位置、计数淡出，触屏上常驻并排在计数下面。
 *
 * 结构与样式钩子沿用作品卡的 `data-media-*`（几何、悬停面、选中描边、勾选圆都在
 * `../components/media-card.css`），关注卡自己多出来的几格用 `data-follow-*`，写在
 * `./follow-feed.css`。标题前的版本字样、另见徽章、头像圆框与来源图标是 `./follow-marks.ts` 拼的
 * HTML 串，类名沿用遗留样式表，详情里用的是同一份，这一格 React 不拥有里面的节点。
 *
 * 一叠（`isMix`）悬停时逐张翻过组里彼此不同的画面，时序与门槛同 Mix 卡（`../components/use-stack-flip.ts`）。
 * 翻的是卡片渲染时就在手上的缩略图，悬停不为动画再发请求；第一张是静止封面本身。 */
import { memo, useCallback, useEffect, useRef, useState, type ComponentPropsWithoutRef, type MouseEvent } from 'react';
import { hasSelectionModifier } from '../../selection';
import { esc, fmtDur, icon, entityPath } from '@peach/legacy/core';
import { spinnerHtml } from '@peach/legacy/ui';
import { tagLabel } from '@peach/legacy/tags';
import { CardDate, CardTags, WhoLabel } from '../components/card-meta';
import { RecommendationReason } from '../components/recommendation-reason';

import { suppressShiftTextSelection } from '../components/row-click';
import { MIX_FLIP_FACES, useStackFlip } from '../components/use-stack-flip';
import {
  followStack, itemForMedia, videoItems, type FollowContext, type FollowFeedActions,
  type FollowGroup, type FollowMedia, type FollowSource,
} from './follow-feed';
import {
  followBadges, followCompactWhen, followIdentity, followMediaIssue, followTitle, followTitleMarks, followWhen,
  learnFollowDims, sourceMark,
} from './follow-marks';
import { t } from '../../i18n';
import { RiBookmarkLine, RiEyeLine, RiEyeOffLine, RiRestartLine } from '@remixicon/react';
import { OpenDetailsIcon, SelectItemsIcon } from '../components/action-icons';
import { useWorkContextMenu, type WorkContextOperation } from '../components/work-context-menu';

/** 时长只在是真时长时写：来源没给、给了 0 或给了一个明显是占位的数，都不出这一格。 */
const realDuration = (value: unknown) => Number(value) > 0;

export function FollowAuthorLink({ name, actions, children, ...attrs }: {
  name: string; actions: Pick<FollowFeedActions, 'openAuthor'>;
} & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'onClick'>) {
  return <a {...attrs} href={entityPath('creator', name)} onClick={(event) => {
    event.stopPropagation();
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    actions.openAuthor(name);
  }}>{children}</a>;
}

export interface FollowCardProps {
  variant?: 'grid' | 'next';
  retryKey?: number;
  group: FollowGroup;
  /** 这张卡的创作者名下那几个来源：头像与署名读它。 */
  authorSources: readonly FollowSource[];
  media: FollowMedia;
  context: FollowContext;
  selected: boolean;
  selectMode: boolean;
  /** 这张卡正在写的那一下（状态或保存），和写失败时留在卡上的那一句。 */
  busy: string;
  failure: string;
  actions: Pick<FollowFeedActions, 'openDetail' | 'openAuthor' | 'canFlip'> & Partial<Pick<FollowFeedActions, 'toggleSelection'>>;
  onStatus?(id: number, to: string): void;
  onSave?(id: number): void;
  /** 接着看那一排的推荐理由（`variant="next"`）：顶替标签行，和作品详情的接着看同一个写法。 */
  reason?: { reasons: readonly string[]; tags: readonly string[] };
}

/** 卡面没有画面时的那一格：来源的站标居中，和本来就没给缩略图的卡同一个样子。 */
const NoThumb = ({ provider }: { provider: string }) => (
  <span data-follow-nothumb="" dangerouslySetInnerHTML={{ __html: sourceMark(provider) }} />
);

/** 卡面图片失败时尝试原图代理；数据刷新时允许失败图片重新取图。 */
function Thumb({ src, fallback, width, height, provider, onLearn, retryKey }: {
  src: string; fallback?: string; width?: number; height?: number; provider: string;
  retryKey?: number;
  onLearn?: (width: number, height: number) => void;
}) {
  const [broken, setBroken] = useState(false);
  const [proxied, setProxied] = useState(false);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  useEffect(() => { setBroken(false) }, [retryKey]);
  if (broken) return <NoThumb provider={provider} />;
  return (
    <img src={proxied ? fallback : src} alt="" loading="lazy" referrerPolicy="no-referrer"
      width={width || natural?.width} height={height || natural?.height}
      onError={() => {
        if (fallback && fallback !== src && !proxied) setProxied(true);
        else setBroken(true);
      }}
      onLoad={onLearn ? (event) => {
        const image = event.currentTarget;
        if (image.naturalWidth && image.naturalHeight) {
          setNatural({ width: image.naturalWidth, height: image.naturalHeight });
          onLearn(image.naturalWidth, image.naturalHeight);
        }
      } : undefined} />
  );
}

function FollowCardView(props: FollowCardProps) {
  const menu = useWorkContextMenu();
  const { group, authorSources, media, context, selected, selectMode, busy, failure, actions } = props;
  const item = itemForMedia(group, media);
  const imageView = media === 'images';
  const selectedMedia = imageView ? (item.media_items || []).find((entry) => entry.media_kind === 'image') : undefined;
  const thumbUrl = selectedMedia?.thumb_url || item.thumb_url || '';
  const imageFallback = imageView && item.playable
    ? `/follow-stream?id=${item.id}${selectedMedia ? `&media=${selectedMedia.index}` : ''}`
    : undefined;
  /* width/height 让浏览器在图片落地前按固有比例占位；图片视图补齐尺寸，视频卡片不回写。
     比例取卡面上这张图自己的：卡面是媒体清单里那张就落在那张上；
     卡面就是条目自己的缩略图时落在条目上。都没有就不硬猜，走无尺寸占位那套，并在这张图加载完后
     使用固有尺寸并回写给它的主人。 */
  const cardMedia = selectedMedia && selectedMedia.thumb_url === thumbUrl ? selectedMedia : null;
  const itemOwnsCard = !cardMedia || thumbUrl === item.thumb_url;
  const sized = imageView
    ? [cardMedia, itemOwnsCard ? item : null].find((owner) => Number(owner?.width) > 0 && Number(owner?.height) > 0)
    : null;
  const learn = imageView && !sized && thumbUrl
    ? (width: number, height: number) => learnFollowDims(item.id, cardMedia ? cardMedia.index : null, width, height)
    : undefined;
  const videos = media === 'videos' ? videoItems(group) : [];
  const embedded = item.media_items || [];
  const mixTarget = embedded.length > 1 ? item.id : (videos[0]?.id || item.id);
  /* 角标与翻卡都取服务端对整组的判定（`group.stack`）：同一个画面只翻一次，跨站重复算来源。 */
  const stack = followStack({
    cover: thumbUrl, coverFace: (selectedMedia?.thumb_url ? selectedMedia : item).face, stack: group.stack,
    imageView, limit: MIX_FLIP_FACES,
  });
  const faces = useRef(stack.faces);
  faces.current = stack.faces;
  const flip = useStackFlip({
    load: async () => faces.current, canFlip: () => faces.current.length > 1 && actions.canFlip(),
    referrerPolicy: 'no-referrer',
  });
  /* 壳在滚动、换页和开多选时按 `_stopHover` 收掉一切悬停动效，这张卡的翻页也在其中。 */
  const stop = useRef(flip.onPointerLeave);
  stop.current = flip.onPointerLeave;
  const attach = useCallback((el: (HTMLElement & { _stopHover?: () => void }) | null) => {
    if (el) el._stopHover = () => stop.current();
  }, []);

  const identity = followIdentity(item, authorSources, context);
  const title = followTitle(item);
  const picProvider = item.resource_provider || item.provider;
  const tags = (item.tags || []).slice(0, 3);
  const issue = followMediaIssue(item, context);
  const badges = followBadges(group, item);
  const saved = item.status === 'saved';
  const operations: WorkContextOperation[] = [
    { id: 'open', label: t('catalog:mediaActions.open'), icon: OpenDetailsIcon, run: () => actions.openDetail(item.id) },
  ];
  if (props.onSave) operations.push({ id: 'save', label: t(saved ? 'follow:shared.saved' : 'follow:followDetail.saveToDatabase'),
    icon: RiBookmarkLine, disabled: saved || !!busy, run: () => props.onSave?.(item.id) });
  if (props.onStatus) {
    operations.push(
      { id: 'seen', label: t('follow:followDetail.markSeen'), icon: RiEyeLine, disabled: item.status === 'seen' || !!busy,
        run: () => props.onStatus?.(item.id, 'seen') },
      { id: 'ignored', label: t('follow:shared.ignore'), icon: RiEyeOffLine, disabled: item.status === 'ignored' || !!busy,
        run: () => props.onStatus?.(item.id, 'ignored') });
    if (item.status === 'seen' || item.status === 'ignored') operations.push({ id: 'new', label: t('follow:followDetail.markUnseen'),
      icon: RiRestartLine, disabled: !!busy, run: () => props.onStatus?.(item.id, 'new') });
  }
  if (actions.toggleSelection) operations.push({ id: 'select', label: t(selected ? 'catalog:mediaActions.deselect' : 'catalog:mediaActions.select'),
    icon: SelectItemsIcon, run: () => actions.toggleSelection?.(item.id, false) });
  const menuContext = { key: item.id, operations };

  const click = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    /* 标签在这张卡上只是读的，点它什么都不做，多选里也不算点了这张卡。 */
    if (target.closest('[data-media-tag]')) return;
    if (actions.toggleSelection && (selectMode || hasSelectionModifier(event))) {
      event.preventDefault();
      actions.toggleSelection(item.id, event.shiftKey);
      return;
    }
    actions.openDetail(item.id);
  };
  const act = (event: MouseEvent, run: () => void) => { event.stopPropagation(); run() };

  return (
    <article ref={attach} data-media-card="" data-variant={props.variant || 'grid'} data-follow-item={item.id} data-rectangle-key={item.id} data-status={item.status}
      data-follow-image={imageView ? '' : undefined} data-collection={stack.isMix ? '' : undefined}
      data-selected={selected ? '' : undefined} onClick={click} onMouseDown={suppressShiftTextSelection}
      onContextMenu={event => menu.onContextMenu(event, menuContext)} onKeyDown={event => menu.onKeyDown(event, menuContext)}
      onMouseEnter={flip.onPointerEnter} onMouseLeave={flip.onPointerLeave}>
      {menu.menu}
      <div data-follow-visual="" data-mix-stack={stack.isMix ? '' : undefined}>
        <button type="button" data-follow-open="" aria-pressed={selectMode ? selected : undefined}
          aria-label={selectMode ? t('shell:mediaCard.selectNamed', { name: title }) : t('follow:followCard.openDetails', { title })} />
        <div data-media-pic="">
          {thumbUrl
            ? <Thumb key={thumbUrl} src={thumbUrl} fallback={imageFallback} width={sized?.width} height={sized?.height}
                provider={picProvider} onLearn={learn} retryKey={props.retryKey} />
            : <NoThumb provider={picProvider} />}
          {stack.faces.length > 1 ? (
            <div data-mix-faces="" hidden={!flip.faces.length}>
              {flip.faces.map((src, index) => (
                <div key={src} data-mix-face={index === flip.current ? 'on' : index === flip.leaving ? 'off' : ''}>
                  <img src={src} alt="" loading="eager" referrerPolicy="no-referrer" />
                </div>
              ))}
            </div>
          ) : null}
          <div data-follow-sources="">
            <span data-media-badge="" title={item.provider_label || item.provider}
              aria-label={t('follow:followFeed.sourceLabel', { source: item.provider_label || item.provider })}
              dangerouslySetInnerHTML={{ __html: sourceMark(item.provider, item.provider_label) }} />
            {badges ? <span data-follow-badges="" dangerouslySetInnerHTML={{ __html: badges }} /> : null}
          </div>
          {actions.toggleSelection ? <span data-media-check="" onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            actions.toggleSelection?.(item.id, event.shiftKey);
          }} dangerouslySetInnerHTML={{ __html: icon('check') }} /> : null}
          {realDuration(item.duration) ? <span data-media-duration="">{fmtDur(item.duration)}</span> : null}
          {!selectMode ? <div data-follow-corner="">
            {stack.isMix ? (
              <button type="button" data-follow-collection={mixTarget}
                onClick={(event) => act(event, () => actions.openDetail(mixTarget))}>
                <span className="contents" dangerouslySetInnerHTML={{ __html: icon(stack.glyph) }} />{stack.label}
              </button>
            ) : null}
            {props.variant !== 'next' ? <div data-follow-actions="">
              <button type="button" data-follow-save={item.id} title={saved ? t('follow:shared.saved') : t('follow:followDetail.saveToDatabase')}
                aria-label={saved ? t('follow:shared.saved') : t('follow:followDetail.saveToDatabase')} disabled={saved}
                aria-busy={busy === 'save' || undefined} aria-disabled={Boolean(busy) || undefined}
                onClick={(event) => act(event, () => props.onSave?.(item.id))}
                dangerouslySetInnerHTML={{ __html: busy === 'save' ? spinnerHtml() : icon(saved ? 'check' : 'bookmark-plus') }} />
              <button type="button" data-follow-status={item.id} data-to="seen" title={t('follow:followDetail.markSeen')} aria-label={t('follow:followDetail.markSeen')}
                disabled={item.status === 'seen'} aria-busy={busy === 'seen' || undefined}
                aria-disabled={Boolean(busy) || undefined}
                onClick={(event) => act(event, () => props.onStatus?.(item.id, 'seen'))}
                dangerouslySetInnerHTML={{ __html: busy === 'seen' ? spinnerHtml() : icon('eye') }} />
              <button type="button" data-follow-status={item.id} data-to="ignored" title={t('follow:shared.ignore')} aria-label={t('follow:shared.ignore')}
                disabled={item.status === 'ignored'} aria-busy={busy === 'ignored' || undefined}
                aria-disabled={Boolean(busy) || undefined}
                onClick={(event) => act(event, () => props.onStatus?.(item.id, 'ignored'))}
                dangerouslySetInnerHTML={{ __html: busy === 'ignored' ? spinnerHtml() : icon('eye-off') }} />
              {item.status === 'seen' || item.status === 'ignored' ? (
                <button type="button" data-follow-status={item.id} data-to="new" title={t('follow:followDetail.markUnseen')} aria-label={t('follow:followDetail.markUnseen')}
                  aria-busy={busy === 'new' || undefined} aria-disabled={Boolean(busy) || undefined}
                  onClick={(event) => act(event, () => props.onStatus?.(item.id, 'new'))}
                  dangerouslySetInnerHTML={{ __html: busy === 'new' ? spinnerHtml() : icon('rotate-ccw') }} />
              ) : null}
            </div> : null}
          </div> : null}
        </div>
      </div>
      <div data-media-meta="">
        {identity.entityName ? (
          <FollowAuthorLink name={identity.entityName} actions={actions} data-media-avatar="" data-follow-avatar=""
            aria-label={t('follow:followFeed.viewCreatorPage', { name: identity.author })} dangerouslySetInnerHTML={{ __html: identity.avatar }} />
        ) : <span data-media-avatar="" data-follow-avatar="" title={t('follow:followCard.creatorAvatar')}
          dangerouslySetInnerHTML={{ __html: identity.avatar }} />}
        <div data-media-text="">
          <button type="button" data-media-title=""
            dangerouslySetInnerHTML={{ __html: followTitleMarks(group, item) + esc(title) }} />
          {/* 署名、日期与标签行用作品卡的同一份零件（`../components/card-meta.tsx`）；名字外面是作者页链接，
              标签只读（卡上不筛选），另外记下来源类型。 */}
          <div data-media-byline="" data-follow-byline="">
            {identity.entityName ? (
              <FollowAuthorLink name={identity.entityName} actions={actions} data-media-who="" data-follow-author="" data-inline-action="" title={identity.author}>
                <WhoLabel name={identity.author} />
              </FollowAuthorLink>
            ) : <span data-media-who="" data-follow-author="" title={identity.author}><WhoLabel name={identity.author} /></span>}
            <span data-media-facts="">
              <CardDate value={item.published_at || ''} label={followCompactWhen(item)} title={followWhen(item)} />
            </span>
            {identity.credited ? <span data-follow-credit="" title={t('follow:followCard.credited', { names: identity.credited })}>{t('follow:followCard.credited', { names: identity.credited })}</span> : null}
          </div>
          {props.variant === 'next'
            ? props.reason ? <RecommendationReason reasons={props.reason.reasons} tags={props.reason.tags.map(tag => tagLabel(tag))} /> : null
            : <CardTags data-follow-labels="" tags={tags} label={tagLabel} readOnly
              attrs={(tag) => ({ 'data-tag-cat': `r34-${item.tag_types?.[tag] || 'unknown'}`, 'data-follow-tag': tag })} />}
          {issue ? <span data-follow-issue="">{issue}</span> : null}
        </div>
      </div>
      <span data-follow-state="" aria-live="polite">{failure}</span>
    </article>
  );
}

/** 一屏几百张，选择与写操作之外的重画不该连带每一张：比较的都是引用，壳递进来的助手与动作身份不变。 */
export const FollowCard = memo(FollowCardView);
