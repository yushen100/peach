import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { ENTER_SELECTION_EVENT, hasSelectionModifier } from '../../selection';
import { canPanRectangle, selectionDragAction } from '../../ui-kit/scroll';
import { clickedBlank } from './row-click';

export type RectangleCommit = (keys: string[], add: boolean) => void;

const enterSelection = () => window.dispatchEvent(new Event(ENTER_SELECTION_EVENT));
const itemKey = (item: HTMLElement) => item.dataset.rectangleKey ?? item.dataset.key ?? item.dataset.id;
const editable = 'input,select,textarea,[contenteditable]:not([contenteditable="false"]),[data-work-context-menu],[data-rectangle-ignore],.react-aria-ColumnResizer';

type Point = Pick<PointerEvent, 'clientX' | 'clientY'>;
type PositionedItem = { item: HTMLElement; rect: DOMRect };
type ViewportPosition = { left: number; top: number; width: number; height: number };
interface Drag {
  pointer: number;
  x: number;
  y: number;
  add: boolean;
  panOrigin?: readonly [number, number];
  phase: 'pending' | 'dragging' | 'canceled';
  rectangle?: HTMLDivElement;
  hits: Set<HTMLElement>;
  lastPoint?: Point;
  frame?: number;
  scrollViewport?: HTMLElement;
  geometry?: { items: PositionedItem[]; origin: ViewportPosition };
  stopWatching?: () => void;
}

export function useRectangleSelection(commit: RectangleCommit | undefined, {
  items = '[data-rectangle-key]', start = items, selecting = false, onEnter = enterSelection, table = false, commitOnRelease = false,
  cacheGeometry = commitOnRelease,
}: { items?: string; start?: string; selecting?: boolean; onEnter?(): void; table?: boolean;
  commitOnRelease?: boolean; cacheGeometry?: boolean } = {}) {
  const drag = useRef<Drag | null>(null);
  const clearVisual = () => {
    const active = drag.current;
    if (!active) return;
    if (active.frame !== undefined) cancelAnimationFrame(active.frame);
    active.stopWatching?.();
    active.rectangle?.remove();
    for (const item of active.hits) item.removeAttribute('data-rectangle-hit');
    active.hits.clear();
  };
  const clear = () => { clearVisual(); drag.current = null };
  const enabled = !!commit;
  useEffect(() => {
    if (!enabled) return;
    const cancel = (event: KeyboardEvent) => {
      const active = drag.current;
      if (event.key !== 'Escape' || !active || active.phase === 'pending') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      active.phase = 'canceled';
      clearVisual();
    };
    window.addEventListener('keydown', cancel, true);
    return () => { window.removeEventListener('keydown', cancel, true); clear() };
  }, [enabled]);

  const bounds = (element: HTMLElement, active: Drag, point: Point) => {
    const host = element.getBoundingClientRect();
    const x = Math.max(0, Math.min(host.width, point.clientX - host.left));
    const y = Math.max(0, Math.min(host.height, point.clientY - host.top));
    return { host, left: Math.min(x, active.x), right: Math.max(x, active.x),
      top: Math.min(y, active.y), bottom: Math.max(y, active.y) };
  };
  const measureItems = (host: HTMLElement) =>
    [...host.querySelectorAll<HTMLElement>(items)].flatMap(item => {
      if (item.closest('[inert]')) return [];
      const rect = item.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 ? [{ item, rect }] : [];
    });
  const intersects = (rect: DOMRect, box: ReturnType<typeof bounds>, dx = 0, dy = 0) => rect.width > 0 && rect.height > 0
    && rect.left + dx < box.right + box.host.left && rect.right + dx > box.left + box.host.left
    && rect.top + dy < box.bottom + box.host.top && rect.bottom + dy > box.top + box.host.top;
  const hitItems = (host: HTMLElement, box: ReturnType<typeof bounds>) =>
    [...host.querySelectorAll<HTMLElement>(items)].filter(item => !item.closest('[inert]') && intersects(item.getBoundingClientRect(), box));

  const cachedHits = (host: HTMLElement, active: Drag, box: ReturnType<typeof bounds>) => {
    const viewport = active.scrollViewport!;
    const rect = viewport.getBoundingClientRect();
    const position = { left: rect.left - viewport.scrollLeft, top: rect.top - viewport.scrollTop, width: rect.width, height: rect.height };
    if (!active.geometry || active.geometry.origin.width !== position.width || active.geometry.origin.height !== position.height) {
      active.geometry = { items: measureItems(host), origin: position };
    }
    // 同一滚动容器里的项目整体平移，滚动时只读视口坐标。
    const { origin, items: measured } = active.geometry;
    const dx = position.left - origin.left, dy = position.top - origin.top;
    return measured.filter(({ rect: itemRect }) => intersects(itemRect, box, dx, dy)).map(({ item }) => item);
  };
  const paint = (host: HTMLElement, active: Drag, point: Point) => {
    const box = bounds(host, active, point);
    const next = new Set(active.scrollViewport ? cachedHits(host, active, box) : hitItems(host, box));
    for (const item of active.hits) if (!next.has(item)) item.removeAttribute('data-rectangle-hit');
    for (const item of next) if (!active.hits.has(item)) item.setAttribute('data-rectangle-hit', '');
    active.hits = next;
    Object.assign(active.rectangle!.style, { left: `${box.left}px`, top: `${box.top}px`,
      width: `${box.right - box.left}px`, height: `${box.bottom - box.top}px` });
  };
  const schedulePaint = (host: HTMLElement, active: Drag) => {
    if (active.frame !== undefined) return;
    active.frame = requestAnimationFrame(() => {
      delete active.frame;
      if (drag.current === active && active.phase === 'dragging' && active.lastPoint) paint(host, active, active.lastPoint);
    });
  };
  const watchGeometry = (host: HTMLElement, active: Drag) => {
    const invalidate = () => { delete active.geometry; schedulePaint(host, active) };
    const viewport = (table && host.querySelector<HTMLElement>('.overflow-x-auto')) || host;
    const repaint = (event: Event) => {
      const target = event.target;
      if (cacheGeometry && target instanceof Element && target !== viewport && host.contains(target)) invalidate();
      else schedulePaint(host, active);
    };
    const scroll = new AbortController();
    window.addEventListener('scroll', repaint, { capture: true, passive: true, signal: scroll.signal });
    if (!cacheGeometry) {
      active.stopWatching = () => scroll.abort();
      return;
    }
    active.scrollViewport = viewport;
    const resize = new ResizeObserver(invalidate);
    resize.observe(viewport);
    const layout = table ? host.querySelector('tbody') : host;
    if (layout && layout !== viewport) resize.observe(layout);
    if (layout && !table) for (const section of layout.children) {
      if (section !== active.rectangle) resize.observe(section);
    }
    const changes = new MutationObserver(invalidate);
    changes.observe(host, { childList: true, subtree: true });
    active.stopWatching = () => { scroll.abort(); resize.disconnect(); changes.disconnect() };
  };

  return {
    'data-rectangle-area': enabled ? '' : undefined,
    'data-rectangle-select': enabled && selecting ? '' : undefined,
    onClickCapture(event: MouseEvent<HTMLElement>) {
      if (!commit || selecting || event.defaultPrevented || event.button !== 0 || !hasSelectionModifier(event)) return;
      const host = event.currentTarget, target = event.target;
      if (!(target instanceof Element) || target.closest('[data-rectangle-area]') !== host || target.closest(editable)) return;
      const item = [...host.querySelectorAll<HTMLElement>(items)].find(candidate => candidate.contains(target));
      if (!item) return;
      const key = itemKey(item);
      // 卡片的主入口可显式参与修饰键点按，卡内其它控件处理自己的点击。
      if (!key || item.closest('[inert]') || (!clickedBlank(event, item) && !target.closest('[data-rectangle-trigger]'))) return;
      event.preventDefault();
      event.stopPropagation();
      if (!commitOnRelease) onEnter();
      commit([key], true);
    },
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!enabled || event.pointerType !== 'mouse' || event.button !== 0 || (table && event.altKey)) return;
      const add = hasSelectionModifier(event);
      if (!add && (event.ctrlKey || event.metaKey || event.altKey)) return;
      const host = event.currentTarget, target = event.target;
      if (!(target instanceof Element) || target.closest('[data-rectangle-area]') !== host || target.closest(editable)
        || (target !== host && !target.hasAttribute('data-rectangle-gap') && !target.closest(start))) return;
      const box = host.getBoundingClientRect();
      clear();
      drag.current = { pointer: event.pointerId, x: event.clientX - box.left, y: event.clientY - box.top, add, phase: 'pending', hits: new Set() };
      if (canPanRectangle(target, event.nativeEvent)) drag.current.panOrigin = [event.clientX, event.clientY];
      // 保留原处的短按，跨过阈值后才由选择区接收松开。
      target.setPointerCapture(event.pointerId);
    },
    onDragStart(event: { preventDefault(): void }) { if (drag.current) event.preventDefault() },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const active = drag.current;
      if (!active || active.pointer !== event.pointerId || active.phase === 'canceled' || !(event.buttons & 1)) return;
      const host = event.currentTarget;
      if (active.phase === 'pending') {
        if (active.panOrigin) {
          const action = selectionDragAction(event.clientX - active.panOrigin[0], event.clientY - active.panOrigin[1]);
          if (!action) return;
          if (action === 'pan') { clear(); return }
        } else {
          const box = bounds(host, active, event);
          if (Math.hypot(box.right - box.left, box.bottom - box.top) < 5) return;
        }
        active.phase = 'dragging';
        host.setPointerCapture(event.pointerId);
        if (table) getSelection()?.removeAllRanges();
        if (!selecting && !commitOnRelease) onEnter();
        const rectangle = document.createElement('div');
        rectangle.dataset.cardSelectionRectangle = '';
        rectangle.setAttribute('aria-hidden', 'true');
        host.append(rectangle);
        active.rectangle = rectangle;
        watchGeometry(host, active);
      }
      active.lastPoint = { clientX: event.clientX, clientY: event.clientY };
      schedulePaint(host, active);
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const active = drag.current;
      if (!active || active.pointer !== event.pointerId) return;
      const host = event.currentTarget;
      const keys = active.phase === 'dragging' ? hitItems(host, bounds(host, active, event))
        .map(itemKey).filter((key): key is string => Boolean(key)) : null;
      clear();
      if (keys) commit?.(keys, active.add || hasSelectionModifier(event));
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) { if (event.pointerId === drag.current?.pointer) clear() },
    onLostPointerCapture(event: PointerEvent<HTMLElement>) {
      if (event.pointerId === drag.current?.pointer && !event.currentTarget.hasPointerCapture(event.pointerId)) clear();
    },
  };
}
