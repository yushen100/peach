/* 带单位、可选开关与字段错误反馈的数值设置。
 *
 * 可选的那几项（悬停放大、相关推荐、搜索记录、关注自动更新）前面有一枚开关：关掉就是 0，
 * 数字框收起来；再打开时填回关掉前的那个数。那个数记在 `peach.number.<id>`，跟着这台浏览器走。
 * 手动输入在失焦或回车时提交，步进按钮和方向键立即提交。 */
import { useLayoutEffect, useRef, useState } from 'react';
import { RiAddLine, RiSubtractLine } from '@remixicon/react';
import { NumberField } from '@/components/base/number-field/number-field';
import { Switch } from '@/components/base/switch/switch';
import { Button } from '@/components/base/buttons/button';

import { boundedPreference } from '../../number-setting';
import {
  HOME_SHORTS_DEFAULT, HOME_SHORTS_MAX, HOME_SHORTS_MIN, NOTIFICATION_DEFAULTS, NOTIFICATION_LIMIT_MAX,
} from '../../appearance/settings';
import { t } from '../../i18n';

export type NumberUnit = 'items' | 'seconds' | 'videos' | 'entries' | 'minutes' | 'percent';
export interface NumberSpec { min: number; max: number; unit: NumberUnit; optional?: boolean; fallback: number }

/** 数字框后面的单位文字。 */
const UNIT_LABELS: Record<NumberUnit, string> = {
  items: t('settings:numberSetting.unitItems'), seconds: t('settings:numberSetting.unitSeconds'), videos: t('settings:numberSetting.unitVideos'),
  entries: t('settings:numberSetting.unitEntries'), minutes: t('settings:numberSetting.unitMinutes'),
  percent: t('settings:numberSetting.unitPercent'),
};

export const NUMBER_SPECS = {
  batchSizeSetting: { min: 1, max: 200, unit: 'items', fallback: 60 },
  hoverDelaySetting: { min: 1, max: 60, unit: 'seconds', optional: true, fallback: 5 },
  seekSecondsSetting: { min: 1, max: 300, unit: 'seconds', fallback: 10 },
  /* 上下限同 `player/gesture-settings.ts` 的归一化。 */
  swipeSecondsSetting: { min: 1, max: 60, unit: 'seconds', fallback: 15 },
  doubleTapPercentSetting: { min: 15, max: 45, unit: 'percent', fallback: 35 },
  resumeRestartSetting: { min: 1, max: 20, unit: 'percent', optional: true, fallback: 5 },
  relatedLimitSetting: { min: 1, max: 60, unit: 'items', optional: true, fallback: 20 },
  /* 上限跟 `/api/feeds/discoveries` 一致，服务端多于 100 也只回 100 部。 */
  feedLimitSetting: { min: 1, max: 100, unit: 'videos', fallback: 12 },
  searchHistoryLimitSetting: { min: 1, max: 50, unit: 'entries', optional: true, fallback: 10 },
  /* 关掉是 0：首页不插竖屏带，竖屏回主网格。上下限同 `appearance/settings.ts` 的归一化。 */
  homeShortsSetting: { min: HOME_SHORTS_MIN, max: HOME_SHORTS_MAX, unit: 'items', optional: true, fallback: HOME_SHORTS_DEFAULT },
  followScheduleSetting: { min: 15, max: 10080, unit: 'minutes', optional: true, fallback: 60 },
  notificationResume: { min: 1, max: NOTIFICATION_LIMIT_MAX, unit: 'items', optional: true, fallback: NOTIFICATION_DEFAULTS.resume },
  notificationRecommendation: { min: 1, max: NOTIFICATION_LIMIT_MAX, unit: 'items', optional: true, fallback: NOTIFICATION_DEFAULTS.recommendation },
  notificationFollow: { min: 1, max: NOTIFICATION_LIMIT_MAX, unit: 'items', optional: true, fallback: NOTIFICATION_DEFAULTS.follow },
  notificationTask: { min: 1, max: NOTIFICATION_LIMIT_MAX, unit: 'items', optional: true, fallback: NOTIFICATION_DEFAULTS.task },
} as const satisfies Record<string, NumberSpec>;

export type NumberSettingId = keyof typeof NUMBER_SPECS;

const storageKey = (id: string) => `peach.number.${id}`;

/** 以分钟计的间隔满一天时，单位旁边再说一遍是几天：「10080 分钟」读不出是一周。
 *  `unit` 是 `NumberUnit`；不满一天、不是整数或不是分钟的读数返回空串。 */
export function dayReading(value: number, unit: string): string {
  if (unit !== 'minutes' || !Number.isInteger(value) || value < 1440) return '';
  const days = value / 1440;
  return Number.isInteger(days) ? t('settings:numberSetting.days', { count: days }) : t('settings:numberSetting.aboutDays', { count: Math.round(days * 10) / 10 });
}

export function NumberSetting({ id, label, value, disabled = false, onApply }: {
  id: NumberSettingId; label: string;
  /** 当前值；null 表示还没取到（关注自动更新那一项），此时整块禁用、不改显示。 */
  value: number | null;
  disabled?: boolean;
  onApply(value: number): void;
}) {
  const spec: NumberSpec = NUMBER_SPECS[id];
  const { min, max, fallback } = spec;
  const unit = UNIT_LABELS[spec.unit];
  const optional = spec.optional === true;
  const remembered = useRef(0);
  if (!remembered.current) {
    remembered.current = boundedPreference(Number(localStorage.getItem(storageKey(id))), min, max,
      value && value > 0 ? value : fallback);
  }
  const [shown, setShown] = useState(value ?? 0);
  const initialNumber = value && value > 0 ? value : remembered.current;
  const [fieldValue, setFieldValue] = useState(initialNumber);
  const [draft, setDraft] = useState(initialNumber);
  const [error, setError] = useState(false);
  const valid = (next: number) => Number.isInteger(next) && next >= min && next <= max;
  const remember = (next: number) => {
    remembered.current = next;
    try { localStorage.setItem(storageKey(id), String(next)) } catch { /* 提交仍由设置的保存入口处理。 */ }
  };

  useLayoutEffect(() => {
    if (value === null) return;
    setShown(value);
    setError(false);
    if (value > 0) {
      setFieldValue(value);
      setDraft(value);
    }
  }, [value]);

  const commit = (next: number) => {
    setFieldValue(next);
    setDraft(next);
    setError(!valid(next));
    if (!valid(next) || next === shown) return;
    setShown(next);
    remember(next);
    onApply(next);
  };
  const toggle = (on: boolean) => {
    setError(false);
    if (on) {
      setShown(remembered.current);
      setFieldValue(remembered.current);
      setDraft(remembered.current);
      onApply(remembered.current);
    } else {
      if (valid(draft)) remember(draft);
      else if (valid(shown)) remember(shown);
      setShown(0);
      onApply(0);
    }
  };

  const blocked = disabled || value === null;
  const invalidDraft = !valid(draft);
  const days = dayReading(draft, spec.unit);
  const decrement = t('settings:numberSetting.decrement', { label });
  const increment = t('settings:numberSetting.increment', { label });
  return (
    <div data-number-setting="" className="peach-react flex flex-row-reverse items-center gap-2">
      {optional ? <Switch aria-label={t('settings:numberSetting.enableToggle', { label })}
        data-setting-switch="" isSelected={shown > 0} isDisabled={blocked} onChange={toggle} /> : null}
      <div data-number-fields="" hidden={optional && shown === 0}>
        <div className="flex items-center gap-1.5">
          <div className="flex w-27 items-center" onInput={event => {
            const input = event.target;
            if (!(input instanceof HTMLInputElement)) return;
            const next = input.value.trim() === '' ? NaN : Number(input.value);
            setDraft(next);
            if (valid(next)) setError(false);
          }} onKeyDownCapture={event => {
            if (invalidDraft && ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}>
            <NumberField size="small" aria-label={label} aria-describedby={`${id}-unit ${id}-error`}
              minValue={min} maxValue={max} step={1} commitBehavior="validate" validationBehavior="aria"
              formatOptions={{ useGrouping: false, numberingSystem: 'latn', maximumFractionDigits: 20 }}
              value={fieldValue} isRequired isInvalid={error} isDisabled={blocked} isWheelDisabled
              decrementAriaLabel={decrement} incrementAriaLabel={increment}
              hideSteppers={invalidDraft}
              onChange={commit} />
            {invalidDraft ? <div className="flex shrink-0 items-center gap-0.5">
              <Button disabled variant="ghost" size="xs" iconOnly leadingIcon={RiSubtractLine} aria-label={decrement} />
              <Button disabled variant="ghost" size="xs" iconOnly leadingIcon={RiAddLine} aria-label={increment} />
            </div> : null}
          </div>
          <span id={`${id}-unit`} className="whitespace-nowrap text-caption-1-regular text-text-secondary">
            {unit}{days ? ` · ${days}` : null}
          </span>
        </div>
        <span id={`${id}-error`} className="text-caption-1-regular text-text-error-primary" role="status" hidden={!error}>
          {error ? t('settings:numberSetting.rangeError', { min, max, unit }) : ''}
        </span>
      </div>
    </div>
  );
}
