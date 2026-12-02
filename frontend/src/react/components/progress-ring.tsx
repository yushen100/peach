import { ProgressCircle } from '@/components/base/progress/progress';

export function ProgressRing({ label, value, max = 100, size = 'inline' }:
  { label: string; value: number; max?: number; size?: 'inline' | 'lead' }) {
  const total = max > 0 ? max : 1;
  const done = Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), total);
  return <ProgressCircle aria-label={label} data-size={size} value={done} maxValue={total}
    size={size === 'inline' ? 'sm' : 'lg'} className={size === 'inline' ? 'size-(--icon-inline)' : 'size-(--icon-lead)'} />;
}
