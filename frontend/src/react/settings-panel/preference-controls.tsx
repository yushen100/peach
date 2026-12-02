import { useLayoutEffect, useState } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Slider } from '@/components/base/slider/slider';
import { Icon } from './icon';
import type { Choice } from './settings-panel-api';

export function PreferenceSegments({ id, label, options, value, iconOnly, onChoose }: {
  id: string; label: string; options: readonly Choice[]; value: string; iconOnly?: boolean; onChoose(value: string): void;
}) {
  return <div id={id} className="peach-react"><SegmentedControl aria-label={label} selectedKeys={[value]}
    onSelectionChange={keys => { const [next] = keys; if (typeof next === 'string') onChoose(next) }}>
    {options.map(([key, name, icon]) => <SegmentedControlItem key={key} id={key} aria-label={name}
      data-preference-choice={key}><span className="inline-flex items-center gap-1.5">
      {icon ? <span className="inline-flex size-4 shrink-0 [&>svg]:size-full" title={iconOnly ? name : undefined}><Icon name={icon} /></span> : null}
      {!iconOnly || !icon ? name : null}
    </span></SegmentedControlItem>)}
  </SegmentedControl></div>;
}

export function GlowSlider({ field, label, max, value, hidden, onStep, onSettle }: {
  field: string; label: string; max: number; value: number; hidden: boolean;
  onStep(value: number): void; onSettle(value: number): void;
}) {
  const [preview, setPreview] = useState(value);
  useLayoutEffect(() => { setPreview(value) }, [value]);
  return <div data-glow-field={field} className="peach-react" hidden={hidden}>
    <span data-glow-field-label="">{label}</span>
    {/* 拉到两端时滑块的数值气泡居中压在滑块上，留出半个气泡宽，免得越出面板。 */}
    <div className="min-w-0 flex-1 px-5">
      <Slider data-glow-dial={field} aria-label={label} thumbLabel={label} value={preview}
        minValue={0} maxValue={max} step={1} formatOptions={{ style: 'unit', unit: 'percent' }}
        onChange={next => { setPreview(next); onStep(next) }} onChangeEnd={onSettle} />
    </div>
  </div>;
}
