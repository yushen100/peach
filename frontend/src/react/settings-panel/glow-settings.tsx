/* 侧栏光晕的参数使用 BoardUI Slider，颜色行点开后在下方显示色板。
 * 取证见 docs/reference-snapshots/feralui-studio-boardui-accent-measured.md。
 *
 * 预设色块在这一屏和侧栏底部那张配色卡上是同一组色块、同一份写入（`GlowPresetGrid`），两处读的都是
 * 壳那一份 store，点哪一边另一边当场对齐。当前档名、预设色块和五条参数同属「配色」这一组。
 *
 * 「玻璃原色」那一档没有三枚光晕：那一层整个算作 0，面上漂的是每块玻璃自带的两团反光。强度、
 * 颗粒、柔化、大小和三枚颜色于是全都管不着任何东西，这一档把它们收起来，换一句说明颜色由明暗
 * 主题给。漂移速度不收——自带那两团也在漂。「恢复默认」同样不收，任何一档下都要能一步回到出厂那一套。 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from '@/components/base/buttons/button';

import { closeAnchoredMenu, wireAnchoredMenu } from '@peach/legacy/ui';
import {
  GLOW_SPOT_LABELS, GLOW_SWATCH_FAMILIES, GLOW_SWATCHES, HOME_GLOW_SPOTS, glowColor, glowPresetName, isNativeGlass,
  normalizeHomeGlow, type HomeGlow,
} from '@peach/appearance';

import { GlowPresetGrid } from '../components/glow-preset-grid';
import { useOverlayScrollbar } from '../components/overlay-scrollbar';
import type { SettingsEditorHost } from './settings-panel-api';
import { Icon } from './icon';
import { GlowSlider } from './preference-controls';
import { t } from '../../i18n';

type Field = 'strength' | 'noise' | 'speed' | 'soften' | 'size';
type Spot = 'spot1' | 'spot2' | 'spot3';

const FIELDS: readonly [Field, string, number][] = [
  ['strength', t('settings:sidebarGlow.strength'), 100], ['noise', t('settings:sidebarGlow.grain'), 60], ['speed', t('settings:sidebarGlow.driftSpeed'), 300], ['soften', t('settings:sidebarGlow.softness'), 100], ['size', t('settings:sidebarGlow.size'), 100],
];


function StopRow({ host, spot, index, glow }: { host: SettingsEditorHost; spot: Spot; index: number; glow: HomeGlow }) {
  const label = GLOW_SPOT_LABELS[index];
  const row = useRef<HTMLDivElement | null>(null);
  const toggle = useRef<HTMLButtonElement | null>(null);
  const pop = useRef<HTMLDivElement | null>(null);
  const palette = useOverlayScrollbar<HTMLDivElement>();
  const [family, setFamily] = useState('all');
  /* 弹层左右贴齐这一行：宽度不跟着行走的话，一张比行窄的色板看不出是从哪一行开出来的。
     这条要排在 wireAnchoredMenu 之前，它按当前宽度算左缘。 */
  useLayoutEffect(() => {
    const [mount, button, menu] = [row.current, toggle.current, pop.current];
    if (!mount || !button || !menu) return;
    button.addEventListener('click', () => { menu.style.width = `${button.offsetWidth}px` });
    wireAnchoredMenu(mount, button, menu);
  }, []);
  const color = glow[spot].color;
  const pick = (hex: string) => {
    const current = host.store.value.homeGlow;
    current[spot].color = glowColor(hex, current[spot].color);
    current.preset = 'custom';
    host.saveLocal();
    host.changed('glow');
    closeAnchoredMenu();
    toggle.current?.focus();
  };
  return (
    <div data-glow-stop={spot} ref={row}>
      <button type="button" data-glow-stop-toggle="" aria-haspopup="dialog" aria-expanded="false" ref={toggle}>
        <span aria-hidden="true" data-glow-stop-dot="" style={{ '--glow-swatch': color } as CSSProperties} />
        <span data-glow-stop-text=""><b>{label}</b><small className="mono" data-glow-stop-hex="">{color}</small></span>
        <Icon name="chevron-down" />
      </button>
      <div className="popmenu" data-glow-stop-pop="" popover="manual" hidden ref={pop}>
        <div data-glow-pills="" role="group" aria-label={t('settings:sidebarGlow.colorFamilies')}>
          {GLOW_SWATCH_FAMILIES.map(([key, name]) => (
            <button type="button" key={key} data-glow-pill={key} aria-pressed={key === family}
              onClick={() => setFamily(key)}>{name}</button>
          ))}
        </div>
        <div data-glow-palette-frame="">
        <div ref={palette} data-glow-palette="" role="radiogroup" aria-label={t('settings:sidebarGlow.spotColor', { label })}>
          {GLOW_SWATCHES.map(([swatchFamily, name, hex]) => (
            <button type="button" key={hex} role="radio" aria-checked={hex === color} data-glow-swatch={hex}
              data-glow-family={swatchFamily} style={{ '--glow-swatch': hex } as CSSProperties}
              title={name} aria-label={name} hidden={family !== 'all' && swatchFamily !== family}
              onClick={() => pick(hex)} />
          ))}
        </div>
        </div>
      </div>
    </div>
  );
}

export function GlowSettings({ host }: { host: SettingsEditorHost }) {
  const glow = host.store.value.homeGlow;
  const native = isNativeGlass(glow.preset);
  return (
    <div data-glow-setting="" hidden={!glow.on}>
      <section data-glow-group="" aria-labelledby="sidebarGlowPaletteTitle">
        <h5 data-settings-subheading="" id="sidebarGlowPaletteTitle" data-copy-key="settings.sidebarGlow.palette">{t('settings:sidebarGlow.palette')}</h5>
        <div data-setting-card="" data-glow-card="">
        <p data-glow-current="">{t('settings:sidebarGlow.currentPalette')}<b data-glow-preset-name="">{glowPresetName(glow.preset)}</b></p>
        <GlowPresetGrid store={{ ...host.store, save: host.saveLocal }} label={t('settings:sidebarGlow.palette')} />
        <p data-glow-native-note="" hidden={!native}>{t('settings:sidebarGlow.nativeGlassNote')}</p>
        <div data-glow-fields="">
          {/* 拖动中只改参数、只排一帧重画；落盘留给松手那一下。其余玻璃面跟着走的只有速度，
              而它那两枚变量只能写在根上，所以拖动期间只有侧栏那一层在变，松手才铺到整页。 */}
          {FIELDS.map(([field, label, max]) => (
            <GlowSlider key={field} field={field} label={label} max={max} value={glow[field]} hidden={native && field !== 'speed'}
              onStep={(value) => { host.store.value.homeGlow[field] = value; host.changed('glowFrame') }}
              onSettle={() => { host.saveLocal(); if (field === 'speed') host.changed('glow') }} />
          ))}
        </div>
        <div data-glow-actions="" className="peach-react">
          <Button variant="secondary" size="small" data-glow-reset="" data-copy-interact=""
            onClick={() => { host.store.value.homeGlow = normalizeHomeGlow(null); host.saveLocal(); host.changed('glow') }}>{t('settings:shared.reset')}</Button>
        </div>
        </div>
      </section>
      <section data-glow-group="" data-glow-colours="" aria-labelledby="sidebarGlowColorsTitle" hidden={native}>
        <h5 data-settings-subheading="" id="sidebarGlowColorsTitle" data-copy-key="settings.sidebarGlow.customColors">{t('settings:sidebarGlow.customColors')}</h5>
        <div data-setting-card="" data-glow-colour-card=""><div data-glow-stops="">
          {HOME_GLOW_SPOTS.map((spot, index) => <StopRow key={spot} host={host} spot={spot as Spot} index={index} glow={glow} />)}
        </div></div>
      </section>
    </div>
  );
}
