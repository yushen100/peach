import { RiCloseLine } from '@remixicon/react';
import './settings-dialog-close.css';

/** BoardUI Settings Modal 的紧凑关闭键。 */
export function SettingsDialogClose({ label, id, onPress }: { label: string; id?: string; onPress(): void }) {
  return <button type="button" id={id} data-settings-dialog-close="" aria-label={label} onClick={onPress}
    className="relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-background-tertiary-default p-0 text-foreground-icon-secondary outline-none transition-colors duration-150 hover:bg-background-tertiary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring">
    <RiCloseLine className="size-4" aria-hidden />
  </button>;
}
