import { cx } from '@/utils/cx';
import { SpinnerGlyph } from '@/components/base/spinner/spinner';

export function ActionSpinner({ className }: { className?: string }) {
  return <span data-action-spinner="" aria-hidden className={cx('inline-flex shrink-0 items-center justify-center', className)}>
    <SpinnerGlyph size="sm" />
  </span>;
}
