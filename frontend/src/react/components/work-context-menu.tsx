import { ContextMenuItem, ContextMenuSeparator } from '@/components/base/context-menu/context-menu';
import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type DOMAttributes, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { SelectItemsIcon } from './action-icons';
import { mergeProps, Overlay, useOverlay, useOverlayPosition } from 'react-aria';
import { Menu } from 'react-aria-components';
import { MENU_ITEMS_CONTAINER, MENU_POPOVER_COMPACT, MENU_POPOVER_SURFACE } from '@/components/base/dropdown/menu-styles';
import { cx } from '@/utils/cx';
import { t } from '../../i18n';

export interface WorkContextOperation {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  disabled?: boolean;
  danger?: boolean;
  run(anchor: HTMLElement): void | Promise<void>;
}
export function rowSelectionOperation(selected: boolean, toggle: () => void): WorkContextOperation {
  return { id: 'select', label: t(selected ? 'shell:dataTable.clearSelection' : 'shell:dataTable.selectColumn'),
    icon: SelectItemsIcon, run: toggle };
}

export interface WorkContext { key: string | number; operations: WorkContextOperation[] }
interface Target extends WorkContext { anchor: HTMLElement; x: number; y: number }

/** 触屏长按走同一菜单入口。短按、移动和第二根手指都交还给页面。 */
function useTouchContext(): Pick<DOMAttributes<HTMLElement>, 'onPointerDownCapture' | 'onPointerMoveCapture' | 'onPointerUpCapture'
  | 'onPointerCancelCapture' | 'onLostPointerCapture' | 'onMouseDownCapture' | 'onContextMenuCapture' | 'onClickCapture'> {
  const pending = useRef<{ id: number; x: number; y: number; timer: ReturnType<typeof setTimeout> } | null>(null);
  const consumed = useRef<HTMLElement | null>(null);
  const cancel = () => {
    clearTimeout(pending.current?.timer);
    pending.current = null;
  };
  useEffect(() => () => clearTimeout(pending.current?.timer), []);
  const end = (event: PointerEvent<HTMLElement>) => {
    if (pending.current?.id === event.pointerId) cancel();
  };
  const takePress = (anchor: HTMLElement, origin: Element, pointerId: number) => {
    consumed.current = anchor;
    // 与 React Aria 的长按一致，释放时不再由原来那行补发一次点击。
    origin.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId, pointerType: 'touch' }));
  };
  return {
    onPointerDownCapture: event => {
      cancel();
      consumed.current = null;
      const anchor = event.currentTarget;
      const origin = event.target;
      if (event.pointerType !== 'touch' || !event.isPrimary || !(origin instanceof Element) || !anchor.contains(origin)) return;
      const control = origin.closest('a,button,input,textarea,select,[contenteditable=true],[role=button]');
      if (control && control !== anchor && !control.matches('[data-open], [data-media-open]')) return;
      const { clientX: x, clientY: y, pointerId: id } = event;
      pending.current = { id, x, y, timer: setTimeout(() => {
        pending.current = null;
        if (!anchor.isConnected) return;
        const allowed = anchor.dispatchEvent(new MouseEvent('contextmenu', {
          bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2,
        }));
        if (!allowed) takePress(anchor, origin, id);
      }, 500) };
    },
    onPointerMoveCapture: event => {
      const press = pending.current;
      if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) cancel();
    },
    onPointerUpCapture: end,
    onPointerCancelCapture: end,
    onLostPointerCapture: end,
    onMouseDownCapture: event => {
      if (event.button === 0 && consumed.current === event.currentTarget) event.preventDefault();
    },
    onContextMenuCapture: event => {
      if (!event.nativeEvent.isTrusted || event.currentTarget === consumed.current) {
        if (event.nativeEvent.isTrusted) { event.preventDefault(); event.stopPropagation(); }
        return;
      }
      const press = pending.current;
      if (press && event.target instanceof Element) {
        cancel();
        takePress(event.currentTarget, event.target, press.id);
      }
    },
    onClickCapture: event => {
      if (!event.detail || consumed.current !== event.currentTarget) return;
      consumed.current = null;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}

/** 右键、触屏与键盘共用菜单定位，实际动作由作品所在页面提供。 */
export function useWorkContextMenu({ inModal = false }: { inModal?: boolean } = {}) {
  const [target, setTarget] = useState<Target | null>(null);
  const touchProps = useTouchContext();
  const open = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>, context: WorkContext, anchor = event.currentTarget) => {
    if (!context.operations.length) return;
    event.preventDefault(); event.stopPropagation();
    (anchor as HTMLElement & { _stopHover?: () => void })._stopHover?.();
    const rect = anchor.getBoundingClientRect();
    const pointer = 'clientX' in event && (event.clientX !== 0 || event.clientY !== 0);
    setTarget({ ...context, anchor, x: pointer ? event.clientX : rect.left + 16, y: pointer ? event.clientY : rect.top + 16 });
  };
  return {
    onContextMenu: open,
    touchProps,
    onKeyDown: (event: KeyboardEvent<HTMLElement>, context: WorkContext, anchor?: HTMLElement) => {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) open(event, context, anchor);
    },
    menu: target ? <WorkContextMenu key={`${target.key}:${target.x}:${target.y}`} target={target} inModal={inModal}
      close={() => setTarget(current => current === target ? null : current)} /> : null,
  };
}

export function useRowWorkContext<T>(findRow: (key: string) => T | undefined, operations?: (item: T) => WorkContextOperation[],
  options?: { inModal?: boolean }) {
  const menu = useWorkContextMenu(options);
  return {
    menu: menu.menu,
    touchProps: operations ? menu.touchProps : undefined,
    onContextMenu: operations ? (event: MouseEvent<HTMLElement>, item: T, key: string) =>
      menu.onContextMenu(event, { key, operations: operations(item) }) : undefined,
    onKeyDown: operations ? (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
      const row = (event.target as Element).closest<HTMLElement>('[data-work-context-row]');
      const key = row?.dataset.workContextRow;
      if (!row || !key || !event.currentTarget.contains(row)) return;
      const item = findRow(key);
      if (item) menu.onKeyDown(event, { key, operations: operations(item) }, row);
    } : undefined,
  };
}

function WorkContextMenu({ target, close, inModal }: { target: Target; close(): void; inModal: boolean }) {
  const trigger = useRef<HTMLSpanElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const textEdit = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { overlayProps } = useOverlay({ isOpen: true, isDismissable: true, shouldCloseOnBlur: true, onClose: close,
    shouldCloseOnInteractOutside: element => !element.closest('[data-copy-editor]') }, surface);
  // 固定坐标的菜单在文案编辑器获取焦点时保持打开，页面滚轮和触摸滚动仍可关闭。
  const { overlayProps: positionProps, placement } = useOverlayPosition({
    targetRef: trigger, overlayRef: surface, placement: 'bottom start', containerPadding: 8, onClose: null,
  });
  useEffect(() => {
    const scroll = (event: Event) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-work-context-menu]')) close();
    };
    window.addEventListener('wheel', scroll, { capture: true, passive: true });
    window.addEventListener('touchmove', scroll, { capture: true, passive: true });
    window.addEventListener('blur', close);
    return () => { window.removeEventListener('wheel', scroll, true); window.removeEventListener('touchmove', scroll, true); window.removeEventListener('blur', close) };
  }, [close]);
  const run = async (id: string) => {
    const operation = target.operations.find(operation => operation.id === id);
    if (busy || !operation || operation.disabled) return;
    setBusy(true); setError('');
    try { const result = operation.run(target.anchor); if (result) await result; close() }
    catch (cause) { setError(cause instanceof Error ? cause.message : t('catalog:mediaActions.failed')) }
    finally { setBusy(false) }
  };
  const regular = target.operations.filter(operation => !operation.danger);
  const destructive = target.operations.filter(operation => operation.danger);
  const renderItem = (operation: WorkContextOperation) => <ContextMenuItem key={operation.id} id={operation.id}
    textValue={operation.label} shouldCloseOnSelect={false} icon={operation.icon} variant={operation.danger ? 'danger' : 'default'}>
    {operation.label}
  </ContextMenuItem>;
  return <>
    <span ref={trigger} aria-hidden="true" className="pointer-events-none fixed left-(--context-menu-x) top-(--context-menu-y) size-px"
      style={{ '--context-menu-x': `${target.x}px`, '--context-menu-y': `${target.y}px` } as CSSProperties} />
    <Overlay>
      <div {...mergeProps(overlayProps, positionProps)} ref={surface} data-react-aria-top-layer={inModal || undefined}
        data-placement={placement} data-work-context-menu="" data-media-context-menu="" data-copy-choice-host=""
        className={cx(MENU_POPOVER_SURFACE, MENU_POPOVER_COMPACT, 'peach-react min-w-52 overscroll-contain')}
        onClick={event => event.stopPropagation()} onContextMenu={event => event.preventDefault()}>
      <div className="contents" onFocusCapture={event => {
        if ((event.target as HTMLElement).closest('[data-copy-inline]')) event.stopPropagation();
      }} onKeyDownCapture={event => { textEdit.current = event.altKey }}>
      <Menu aria-label={t('shell:dataTable.contextActions')} autoFocus="first" data-copy-interact=""
        onPointerDownCapture={event => { textEdit.current = event.altKey }}
        disabledKeys={target.operations.filter(operation => busy || operation.disabled).map(operation => operation.id)}
        className={MENU_ITEMS_CONTAINER} onAction={id => { if (!textEdit.current) void run(String(id)) }}>
        {regular.map(renderItem)}
        {regular.length > 0 && destructive.length > 0 && <ContextMenuSeparator />}
        {destructive.map(renderItem)}
      </Menu>
      </div>
      {error ? <p role="alert" className="px-2 pt-2 text-caption-1-regular text-text-error-primary">{error}</p> : null}
      </div>
    </Overlay>
  </>;
}
