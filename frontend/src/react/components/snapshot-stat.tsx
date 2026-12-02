import { TemplateCopyProvider } from '@/components/foundations/template-copy/template-copy';
import { t } from '../../i18n';
import type { ReactNode } from 'react';
import { StatCards, type StatTone } from '@/components/application/dashboard/stat-cards';
import type { Glyph } from './sprite-glyph';

const tones: StatTone[] = ['blue', 'purple', 'emerald', 'orange'];

/** 这些指标表示一次扫描或当前汇总；底部展示数据来源和范围。 */
export function SnapshotStat({ label, icon, figure, meta = '', hint, accent = 0, children }: {
  label: string; icon: Glyph; figure: string; meta?: string; hint?: string; accent?: number; children?: ReactNode;
}) {
  return <div data-snapshot-stat="" data-has-caption={Boolean(meta) || undefined}>
    <TemplateCopyProvider translate={text => text === `About ${label}` ? t('shell:snapshotStat.about', { label }) : text}>
      <StatCards variant="footer" columns={1} className="inline-grid h-full min-w-0"
        stats={[{ icon, label, value: figure, caption: meta, hint, tone: tones[accent % tones.length], delta: '', deltaColor: 'neutral' }]} />
    </TemplateCopyProvider>
    {children}
  </div>;
}
