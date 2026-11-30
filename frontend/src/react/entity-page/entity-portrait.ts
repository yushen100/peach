import { entityFaceImg, facePos, imageFallbackAttrs } from '@peach/card-art';
import { esc } from '@peach/legacy/core';
import type { EntityPageData } from './entity-page';

export interface VisiblePortrait {
  src: string;
  position: string;
}

/** 编辑窗口优先使用用户此刻看到的图，包括头像回退后实际显示的那张。 */
export function visiblePortrait(image: HTMLImageElement | null | undefined): VisiblePortrait | undefined {
  if (!image?.complete || !image.naturalWidth || image.hidden) return;
  return { src: image.currentSrc || image.src, position: getComputedStyle(image).objectPosition };
}

export function entityPortraitImg(kind: string, entity: EntityPageData & { logo_version?: string }): string {
  const company = kind === 'studio' || kind === 'agency';
  const own = entity.id ? entityFaceImg({ kind, id: entity.id, hasImage: entity.has_image, version: entity.image_version,
    rep: company || !entity.has_avatar ? null : entity.representative_asset_id, standIn: entity.avatar_stand_in,
    mark: kind === 'agency' ? entity.mark_link_id : null,
    logo: company && entity.has_logo ? entity.canonical_name : '', logoVersion: entity.logo_version, logoVariant: 'large',
    preferImage: entity.user_image === true, cover: entity.representative_cover,
    alt: esc(entity.canonical_name), lazy: false, style: company ? '' : facePos(entity.avatar_focus),
    focus: company ? null : entity.avatar_focus, dropStyle: true, thumb: false }) : '';
  const follow = kind === 'creator' ? entity.follow : null;
  return own || (follow?.avatar ? `<img src="${esc(follow.avatar)}" alt="${esc(entity.canonical_name)}" referrerpolicy="no-referrer" ${
    imageFallbackAttrs({ fallbacks: [follow.avatar_fallback || ''] })}>` : '');
}
