import { peachHistory } from '@peach/history';

// 只在这次卡片导航中移交已显示的封面；深链、后退及其它入口各有自己的导航对象。
const origins = new WeakMap<object, { code: string; box: HTMLElement; src: string }>();

export function openWithCardCover(card: HTMLElement | null, code: string, navigate: () => void): void {
  const box = card?.querySelector<HTMLElement>('[data-jav-cover-box]');
  const image = box?.querySelector<HTMLImageElement>('img[data-jav-cover]');
  const src = image?.currentSrc;
  navigate();
  if (!box || !src || !image?.complete || !image.naturalWidth || !image.dataset.javCover) return;
  const source = new URL(src);
  const official = new URL(image.dataset.javCover, document.baseURI);
  // 本地缩略档与大图共用番号；卡片也可能正在显示视频海报或另一张独立正封。
  if (source.href !== official.href && !(source.origin === official.origin && source.pathname === '/cover'
    && official.pathname === '/cover' && !source.searchParams.has('front')
    && source.searchParams.get('code') === official.searchParams.get('code'))) return;
  origins.set(peachHistory.navigation, { code, box, src });
}

export function takeCardCover(code: string) {
  const visit = peachHistory.navigation;
  const entry = origins.get(visit);
  origins.delete(visit);
  return entry?.code === code ? entry : undefined;
}

export async function revealCardCover(box: HTMLElement, show: () => void): Promise<void> {
  if (!document.startViewTransition || !CSS.supports('selector(:active-view-transition-type(peach-work-cover))')
    || !box.isConnected || !box.getClientRects().length
    || matchMedia('(prefers-reduced-motion: reduce)').matches) { show(); return }
  box.style.viewTransitionName = 'peach-work-cover';
  const transition = document.startViewTransition({ types: ['peach-work-cover'], update() {
    box.style.removeProperty('view-transition-name');
    show();
  } });
  await transition.updateCallbackDone;
}
