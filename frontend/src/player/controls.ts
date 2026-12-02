/* 挂在 Video.js 控制条上的 Peach 控件：设置菜单（氛围模式、播放速度、清晰度）、影院模式键、
 * 控制条排版与形变图标、拖动预览、Media Session、转圈与外挂字幕，外加舞台的氛围光采样。
 *
 * 控件样式取自 YouTube delhi-modern（player 9470c977），每一块的出处写在它自己的函数上。 */
import { api, esc, fmtClock, icon, realDuration } from '@peach/legacy/core';

import { playerHost } from './host';
import { detailPlayer, resizeSoon } from './registry';
import { PLAYER_PANEL_EVENT } from './stats';
import type { PlayerItem, SourceQuality, VjsPlayer } from './types';
import { SubtitleControls, languageName, subtitleIcon } from './subtitles';
import { createSeekPreview } from './seek-preview';
import { mountPlayerRotation } from './rotation';
import { inNativePip, mountPlayerPipControl } from './pip';
import { mountPlaybackRate, playerMemory, qualityPixels as resolution, setAdaptiveQuality } from './memory';
import { AFTER_PLAYBACK_CHOICES, AFTER_PLAYBACK_ICONS, afterPlaybackLabel, type AfterPlayback } from './after-playback';
import { t } from '../i18n';

type TooltipSync = (label?: string, aria?: string) => void;

/** 控制条上每个按钮的悬停提示都从这里出：文案 + 快捷键徽标，样式取自 YouTube delhi-modern。
 *  原生 title 与状态提示共用同一个同步入口。 */
export function playerControlTooltip(button: Element | null | undefined, label: string, shortcut = ''): TooltipSync {
  if (!button) return () => {};
  let tip = button.querySelector<HTMLElement>(':scope>.vjs-peach-tooltip');
  if (!tip) {
    tip = document.createElement('span'); tip.className = 'vjs-peach-tooltip'; tip.setAttribute('role', 'tooltip');
    tip.innerHTML = '<span class="vjs-peach-tooltip-text"></span><kbd hidden></kbd>';
    button.append(tip);
  }
  const text = tip.querySelector('.vjs-peach-tooltip-text')!, key = tip.querySelector('kbd')!;
  if (shortcut) button.setAttribute('aria-keyshortcuts', shortcut);
  const sync: TooltipSync = (nextLabel = label, aria = '') => {
    text.textContent = nextLabel; key.textContent = shortcut; key.hidden = !shortcut;
    button.setAttribute('aria-label', aria || nextLabel); button.removeAttribute('title');
  };
  sync(); return sync;
}

/** 快捷键复用按钮自己的点击路径：全屏、画中画、静音各有兜底逻辑挂在按钮上，在键盘分支里
 *  再实现一遍就会和按钮走岔。小窗里的播放器不在媒体框里，按 Video.js 自己的壳找控件条。 */
export function clickPlayerControl(video: Element | null, selector: string): void {
  video?.closest('.video-js')?.querySelector<HTMLElement>(`.vjs-control-bar ${selector}`)?.click();
}

export function applyAmbientMode(enabled: boolean, save = true): void {
  const host = playerHost(), settings = host.settings();
  settings.ambientMode = !!enabled; if (save) host.saveSettings();
  host.stage()?.toggleAttribute('data-ambient', settings.ambientMode);
  document.dispatchEvent(new CustomEvent('peachambientchange', { detail: { enabled: settings.ambientMode } }));
}

const theaterSyncs = new WeakMap<Element, TooltipSync>();

function syncPlayerTheaterButton(button: Element | null | undefined): void {
  if (!button) return;
  const theater = playerHost().settings().theaterMode;
  button.setAttribute('aria-pressed', String(theater));
  button.querySelector('use')?.setAttribute('href', theater ? '#i-theater-exit' : '#i-theater-enter');
  theaterSyncs.get(button)?.(theater ? t('catalog:playerControls.defaultView') : t('catalog:playerControls.theaterMode'));
}

export function applyTheaterMode(enabled: boolean, save = true): void {
  const host = playerHost(), settings = host.settings();
  settings.theaterMode = !!enabled; if (save) host.saveSettings();
  const stage = host.stage(); stage?.toggleAttribute('data-theater', settings.theaterMode);
  syncPlayerTheaterButton(stage?.querySelector('[data-player-theater]'));
  resizeSoon(detailPlayer());
}

/** 氛围光：按画面平均色给舞台写 `--video-glow`。
 *
 *  取样有两条入口：播放中跟着帧回调走，`start` 则立刻取一帧。暂停的画面同样是一帧可画的图，
 *  只跟着帧回调走的话，暂停时关掉氛围模式就再也开不回来——关掉抹掉了光，而帧回调只在有新
 *  画面时才来。每条采样链带一个 run 号：暂停或页面隐藏时排队的那个回调可能永远不来，用一个
 *  「已排队」布尔判重会被它永久锁死；换成 run 号后旧回调醒来直接退出，链上永远只有一条在跑。 */
export function mountPlayerAmbient(video: HTMLVideoElement): () => void {
  const stage = playerHost().stage(), canvas = stage?.querySelector<HTMLCanvasElement>('[data-ambient-canvas]');
  if (!stage || !canvas) return () => {};
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return () => {};
  let stopped = false, last = 0, run = 0;
  let glow: number[] | null = null;
  const clear = () => { glow = null; ctx.clearRect(0, 0, canvas.width, canvas.height); stage.style.removeProperty('--video-glow') };
  const sample = () => {
    if (video.readyState < 2) return;
    try {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data; let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < px.length; i += 16) { r += px[i]!; g += px[i + 1]!; b += px[i + 2]!; n++ }
      if (n) {
        const next = [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
        // 平均色的微小抖动保持稳定，继承色只在可见变化时刷新整座详情。
        if (!glow || next.some((value, index) => Math.abs(value - glow![index]!) >= 6)) {
          glow = next; stage.style.setProperty('--video-glow', `rgb(${next.join(' ')})`);
        }
      }
    } catch { /* 跨源画面取不到像素 */ }
  };
  const queue = (id: number) => {
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback((now) => paint(id, now));
    else requestAnimationFrame((now) => paint(id, now));
  };
  const paint = (id: number, now: number) => {
    if (stopped || id !== run) return;
    if (!playerHost().settings().ambientMode) { clear(); return }
    if (video.paused) return;
    if (!document.hidden && now - last > 480) { last = now; sample() }
    queue(id);
  };
  const start = () => { if (stopped || !playerHost().settings().ambientMode) return; sample(); if (!video.paused) queue(++run) };
  const onChange = (event: Event) => {
    const enabled = !!(event as CustomEvent<{ enabled: boolean }>).detail.enabled;
    stage.toggleAttribute('data-ambient', enabled);
    if (enabled) start(); else { run++; clear() }
  };
  document.addEventListener('peachambientchange', onChange);
  video.addEventListener('play', start); video.addEventListener('loadeddata', start); start();
  return () => {
    stopped = true; run++; document.removeEventListener('peachambientchange', onChange);
    video.removeEventListener('play', start); video.removeEventListener('loadeddata', start); clear();
  };
}

/** 设置菜单：氛围模式、播放速度、清晰度。返回的函数换掉来源清晰度表。
 *
 *  `sourceQualities` 是来源自己给的清晰度表（[{height,label}]，从高到低）。rule34video 把每档
 *  写成独立字段，videojs 的 qualityLevels 看不到它们——那套只认 HLS/DASH 的自适应轨道，而这里
 *  是四个各自独立的 mp4。所以由调用方查好再传进来。
 *
 *  `fallbackSize` 是账本记的宽高，视频还没读到尺寸时按它的短边写档位：竖屏 1080×1920 是 1080p。 */
export function mountPlayerQualityControl(
  player: VjsPlayer, video: HTMLVideoElement, fallbackSize: { width?: unknown; height?: unknown } = {}, initialSourceQualities: SourceQuality[] | null = null,
  playbackEndControl = false,
): ((next: SourceQuality[] | null) => void) | undefined {
  const controlBar = player.el().querySelector<HTMLElement>('.vjs-control-bar');
  if (!controlBar || controlBar.querySelector('[data-player-quality]')) return undefined;
  const root = document.createElement('div');
  root.className = 'vjs-peach-settings vjs-control'; root.dataset.playerQuality = '';
  root.innerHTML = `<button type="button" class="vjs-peach-settings-toggle" aria-label="${t('catalog:playerQuality.playerSettings')}" aria-expanded="false">
    ${icon('settings')}<span data-player-quality-badge hidden></span></button>
    <div class="vjs-peach-settings-menu" role="menu" aria-label="${t('catalog:playerQuality.playerSettings')}" aria-hidden="true" inert></div>`;
  const fullscreen = controlBar.querySelector('.vjs-fullscreen-control');
  controlBar.insertBefore(root, fullscreen || null);
  const toggle = root.querySelector('button')!, badge = root.querySelector<HTMLElement>('[data-player-quality-badge]')!;
  playerControlTooltip(toggle, t('catalog:playerQuality.settings'));
  const menu = root.querySelector<HTMLElement>('.vjs-peach-settings-menu')!;
  const rotation = mountPlayerRotation(player, video);
  const rememberRate = mountPlaybackRate(player, video);
  const memory = playerMemory(player);
  let subtitleControls: SubtitleControls | undefined;
  const levels = typeof player.qualityLevels === 'function' ? player.qualityLevels() : null;
  let sourceQualities = initialSourceQualities;
  let selectedQuality = 'auto';
  let preferredPixels: number | undefined, qualityTouched = false;
  interface Row { key: string; label: string; pixels: number }
  const rows = (): Row[] => {
    const result: Row[] = [];
    if (levels?.length) {
      if (levels.length > 1) result.push({ key: 'auto', label: t('catalog:playerQuality.auto'), pixels: 0 });
      for (let index = 0; index < levels.length; index++) {
        const level = levels[index]!;
        const pixels = resolution(level.width, level.height)
          || (levels.length === 1 ? resolution(video.videoWidth, video.videoHeight) : 0);
        result.push({ key: String(index), label: pixels ? `${pixels}p` : (levels.length === 1 ? t('catalog:playerQuality.current') : t('catalog:playerQuality.stream', { number: index + 1 })), pixels });
      }
      return result;
    }
    if (sourceQualities?.length) {
      const choices = sourceQualities.map((quality) => ({ key: `h${quality.height}`, label: quality.label || `${quality.height}p`, pixels: quality.height }));
      return choices.length > 1 ? [{ key: 'auto', label: t('catalog:playerQuality.auto'), pixels: 0 }, ...choices] : choices;
    }
    const pixels = resolution(video.videoWidth, video.videoHeight) || resolution(fallbackSize.width, fallbackSize.height);
    return [{ key: 'original', label: pixels ? `${pixels}p` : t('catalog:playerQuality.original'), pixels }];
  };
  const qualityRows = () => {
    const options = rows();
    const active = options.find((option) => option.key === selectedQuality) || options[0]!;
    const playing = levels?.[levels.selectedIndex ?? -1];
    const activePixels = active.key === 'auto'
      ? resolution(playing?.width, playing?.height) || resolution(video.videoWidth, video.videoHeight)
      : active.pixels;
    badge.textContent = activePixels >= 2160 ? '4K' : activePixels >= 720 ? 'HD' : ''; badge.hidden = !badge.textContent;
    return { options, active };
  };
  const isOpen = () => menu.getAttribute('aria-hidden') !== 'true';
  const setOpen = (open: boolean) => {
    menu.setAttribute('aria-hidden', String(!open)); toggle.setAttribute('aria-expanded', String(open));
    menu.inert = !open;
    if (!open) subtitleControls?.hide();
    if (open) document.dispatchEvent(new CustomEvent(PLAYER_PANEL_EVENT, { detail: 'settings' }));
  };
  const close = () => setOpen(false);
  const closeSettingsForOtherPanel = (event: Event) => { if ((event as CustomEvent<string>).detail !== 'settings') close() };
  document.addEventListener(PLAYER_PANEL_EVENT, closeSettingsForOtherPanel);
  const panelTiming = { duration: 180, easing: 'cubic-bezier(.2,0,0,1)' };
  const activePanel = () => menu.querySelector<HTMLElement>('.vjs-peach-panel:not(.vjs-peach-panel-leaving)');
  let finishPanelTransition: (() => void) | undefined;
  let mainPanelScroll = 0;
  const renderPanel = (html: string, direction: number): HTMLElement => {
    const current = activePanel();
    const from = menu.getBoundingClientRect().height;
    const fromStyle = current && getComputedStyle(current);
    const leavingFrame = { opacity: fromStyle?.opacity ?? '1', transform: fromStyle?.transform ?? 'none' };
    const scroll = current?.scrollTop ?? 0;
    if (direction > 0 && current?.querySelector('[data-player-ambient]')) mainPanelScroll = scroll;
    finishPanelTransition?.();
    const next = document.createElement('div'); next.className = 'vjs-peach-panel'; next.innerHTML = html;
    if (current?.contains(document.activeElement)) queueMicrotask(() => {
      if (!isOpen() || activePanel() !== next || next.contains(document.activeElement)) return;
      (next.querySelector<HTMLElement>('[aria-checked="true"]') ?? next.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
    });
    if (!current || !direction || !isOpen() || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      menu.replaceChildren(next);
      if (!direction && isOpen()) next.scrollTop = scroll;
      return next;
    }
    const animations: Animation[] = [];
    const finish = () => {
      if (finishPanelTransition !== finish) return;
      animations.forEach(animation => animation.cancel());
      current.remove();
      menu.classList.remove('vjs-peach-popup-animating');
      finishPanelTransition = undefined;
    };
    finishPanelTransition = finish;
    current.classList.add('vjs-peach-panel-leaving'); current.inert = true; current.setAttribute('aria-hidden', 'true');
    menu.append(next);
    menu.classList.add('vjs-peach-popup-animating');
    // 倍速读数、字幕状态等在调用方填好后测量。滚动和限高属于各自的面板。
    queueMicrotask(() => {
      if (finishPanelTransition !== finish) return;
      const to = next.getBoundingClientRect().height;
      const slide = direction * 14;
      if (from !== to) animations.push(menu.animate([{ height: `${from}px` }, { height: `${to}px` }], panelTiming));
      animations.push(current.animate([leavingFrame, { opacity: 0, transform: `translateX(${-slide}px)` }], panelTiming));
      animations.push(next.animate([{ opacity: 0, transform: `translateX(${slide}px)` }, { opacity: 1, transform: 'none' }], panelTiming));
      void Promise.allSettled(animations.map(animation => animation.finished)).then(finish);
    });
    return next;
  };
  const button = (panel: HTMLElement, selector: string) => panel.querySelector<HTMLElement>(selector)!;
  /** 菜单此刻摆的是哪一面；轨道与尺寸变化只就地改这一面（`refreshPanel`）。 */
  let view: 'main' | 'speed' | 'quality' | 'subtitles' | 'rotation' | 'playback-end' = 'main';
  const host = playerHost();
  let afterPlayback = host.settings().afterPlayback ?? 'next';
  const applyPlaybackEnd = (mode: AfterPlayback) => {
    afterPlayback = mode;
    video.loop = mode === 'repeat-one';
  };
  if (playbackEndControl) applyPlaybackEnd(afterPlayback);
  const showMain = (direction = 0) => {
    const previous = view;
    view = 'main';
    const { active } = qualityRows(), speed = rememberRate.current();
    const panel = renderPanel(`<div class="vjs-peach-panel-menu"><button type="button" class="vjs-peach-menu-row" role="menuitemcheckbox" data-player-ambient aria-checked="${playerHost().settings().ambientMode}">
      ${icon('player-ambient')}<span>${t('catalog:playerQuality.ambientMode')}</span><i class="vjs-peach-switch" aria-hidden="true"></i></button>
      <button type="button" class="vjs-peach-menu-row" role="menuitem" data-player-speed>${icon('player-speed')}<span>${t('catalog:playerQuality.speed')}</span><b>${speed === 1 ? t('catalog:playerQuality.normalSpeed') : `${speed}×`}</b>${icon('player-menu-next')}</button>
      ${playbackEndControl ? `<button type="button" class="vjs-peach-menu-row" role="menuitem" data-player-playback-end>
        ${icon('repeat', 'vjs-peach-menu-line-icon')}<span>${esc(t('settings:playbackEnd.title'))}</span><b>${esc(afterPlaybackLabel(afterPlayback))}</b>${icon('player-menu-next')}</button>` : ''}
      <button type="button" class="vjs-peach-menu-row" role="menuitem" data-player-subtitles><span class="vjs-peach-menu-cc" aria-hidden="true">${subtitleIcon()}</span><span>${t('catalog:playerControls.subtitles')}</span><b>${esc(subtitleControls?.label() || t('catalog:subtitles.off'))}</b>${icon('player-menu-next')}</button>
      <button type="button" class="vjs-peach-menu-row" role="menuitem" data-player-rotation>${icon('rotate-cw', 'vjs-peach-menu-line-icon')}<span>${t('catalog:playerQuality.rotation')}</span><b>${rotation.angle()}°</b>${icon('player-menu-next')}</button>
      <button type="button" class="vjs-peach-menu-row" role="menuitem" data-player-quality-view>${icon('player-quality')}<span>${t('catalog:playerQuality.quality')}</span><b>${esc(active.label)}</b>${icon('player-menu-next')}</button>
      <div data-player-memory-error hidden><p class="vjs-peach-subtitle-status" role="status"></p><button type="button" class="vjs-peach-menu-row" data-player-memory-retry>${t('catalog:playerQuality.retryMemorySave')}</button></div></div>`, direction);
    button(panel, '[data-player-ambient]').onclick = () => { applyAmbientMode(!playerHost().settings().ambientMode); showMain() };
    button(panel, '[data-player-speed]').onclick = () => showSpeed();
    if (playbackEndControl) button(panel, '[data-player-playback-end]').onclick = () => showPlaybackEnd();
    button(panel, '[data-player-subtitles]').onclick = () => subtitleControls?.show();
    button(panel, '[data-player-quality-view]').onclick = () => showQuality();
    button(panel, '[data-player-rotation]').onclick = () => showRotation();
    button(panel, '[data-player-memory-retry]').onclick = () => { void memory.retry() };
    syncMemoryError();
    if (direction < 0 && previous !== 'main') {
      panel.scrollTop = mainPanelScroll;
      const selector = previous === 'quality' ? '[data-player-quality-view]' : `[data-player-${previous}]`;
      button(panel, selector).focus({ preventScroll: true });
    }
  };
  const syncMemoryError = () => {
    const message = menu.querySelector<HTMLElement>('[data-player-memory-error]');
    if (!message) return;
    message.hidden = !memory.error;
    message.querySelector('p')!.textContent = memory.error;
  };
  const showPlaybackEnd = (direction = 1) => {
    view = 'playback-end';
    const panel = renderPanel(`<div class="vjs-peach-panel-header"><button type="button" class="vjs-peach-menu-back" data-player-menu-back aria-label="${esc(t('catalog:playerQuality.backMenu'))}">${icon('player-menu-back')}</button><strong>${esc(t('settings:playbackEnd.title'))}</strong></div>
      <div class="vjs-peach-panel-menu">${AFTER_PLAYBACK_CHOICES.map(mode =>
        `<button type="button" class="vjs-peach-menu-option" role="menuitemradio" data-player-playback-end-option="${mode}" aria-checked="${mode === afterPlayback}">
          ${icon(AFTER_PLAYBACK_ICONS[mode], 'vjs-peach-option-icon')}<span class="vjs-peach-option-label">${esc(afterPlaybackLabel(mode))}</span><span class="vjs-peach-option-check">${mode === afterPlayback ? icon('player-option-check') : ''}</span>
        </button>`).join('')}</div>`, direction);
    button(panel, '[data-player-menu-back]').onclick = () => showMain(-1);
    panel.querySelectorAll<HTMLElement>('[data-player-playback-end-option]').forEach((option, index) => {
      option.onclick = () => {
        const mode = AFTER_PLAYBACK_CHOICES[index]!;
        host.settings().afterPlayback = mode;
        applyPlaybackEnd(mode);
        host.saveSettings();
        showMain(-1);
      };
    });
  };
  const unsubscribeSettings = playbackEndControl ? host.subscribeSettings?.(() => {
    const mode = host.settings().afterPlayback ?? 'next';
    if (mode === afterPlayback) return;
    applyPlaybackEnd(mode);
    if (isOpen() && view === 'playback-end') showPlaybackEnd(0);
    if (isOpen() && view === 'main') {
      const label = menu.querySelector('[data-player-playback-end] b');
      if (label) label.textContent = afterPlaybackLabel(mode);
    }
  }) : undefined;
  const showRotation = () => {
    view = 'rotation';
    const panel = renderPanel(`<div class="vjs-peach-panel-header"><button type="button" class="vjs-peach-menu-back" data-player-menu-back aria-label="${t('catalog:playerQuality.backMenu')}">${icon('player-menu-back')}</button><strong>${t('catalog:playerQuality.rotation')}</strong></div><div class="vjs-peach-panel-menu">${[0, 90, 180, 270].map(angle =>
      `<button type="button" class="vjs-peach-menu-option" role="menuitemradio" data-player-rotation-option="${angle}" aria-checked="${angle === rotation.angle()}"><span class="vjs-peach-option-check">${angle === rotation.angle() ? icon('player-option-check') : ''}</span><span class="vjs-peach-option-label">${angle === 0 ? t('catalog:playerQuality.originalOrientation', { angle }) : `${angle}°`}</span></button>`).join('')}</div>`, 1);
    button(panel, '[data-player-menu-back]').onclick = () => showMain(-1);
    panel.querySelectorAll<HTMLElement>('[data-player-rotation-option]').forEach(option => {
      option.onclick = () => { rotation.set(Number(option.dataset.playerRotationOption)); showMain(-1) };
    });
  };
  /* 播放速度面板照 YouTube delhi-modern（player 9470c977 的 base.js）：滑条两端取播放器
     支持的最低与最高倍速，步进 0.05，加减键各动 0.05 并按两位小数收敛，读数写成 1.00x。
     预设胶囊点了就地生效，面板不退回上一级。第五格 3.0 在上游是 Premium 专属，本机装的
     Peach 没有会员分级这回事，那一格照上游留着，只是不画角标；滑条上限跟着抬到 3，
     不然点 3.0 会被收敛回 2。 */
  const SPEED_MIN = .25, SPEED_MAX = 3, SPEED_STEP = .05, SPEED_PRESETS = [1, 1.25, 1.5, 2, 3];
  const speedLabel = (speed: number) => Number.isInteger(speed) ? speed.toFixed(1) : String(speed);
  const showSpeed = (direction = 1) => {
    view = 'speed';
    const min = SPEED_MIN, max = SPEED_MAX;
    const clampSpeed = (value: number) => Math.min(max, Math.max(min, Number(value.toFixed(2))));
    const panel = renderPanel(`<div class="vjs-peach-panel-header"><button type="button" class="vjs-peach-menu-back" data-player-menu-back aria-label="${t('catalog:playerQuality.backMenu')}">${icon('player-menu-back')}</button><strong>${t('catalog:playerQuality.speed')}</strong></div>
      <div class="vjs-peach-speed-panel"><div class="vjs-peach-speed-display"><output data-player-speed-display></output></div>
      <div class="vjs-peach-speed-slider"><button type="button" class="vjs-peach-speed-button" data-player-speed-step="-1" aria-label="${t('catalog:playerQuality.speedDown', { step: SPEED_STEP })}">${icon('minus')}</button>
      <input type="range" class="vjs-peach-speed-range" data-player-speed-range min="${min}" max="${max}" step="${SPEED_STEP}" aria-label="${t('catalog:playerQuality.speed')}">
      <button type="button" class="vjs-peach-speed-button" data-player-speed-step="1" aria-label="${t('catalog:playerQuality.speedUp', { step: SPEED_STEP })}">${icon('plus')}</button></div>
      <div class="vjs-peach-speed-chips">${SPEED_PRESETS.map((speed) =>
        `<span class="vjs-peach-speed-preset"><button type="button" class="vjs-peach-speed-button" data-player-speed-option="${speed}" aria-pressed="false">${speedLabel(speed)}</button>${speed === 1 ? `<span class="vjs-peach-speed-preset-label">${t('catalog:playerQuality.normalSpeed')}</span>` : ''}</span>`).join('')}</div></div>`, direction);
    const display = panel.querySelector<HTMLOutputElement>('[data-player-speed-display]')!;
    const range = panel.querySelector<HTMLInputElement>('[data-player-speed-range]')!;
    // player.playbackRate() 读的是 ratechange 之后才写的缓存，面板自己记住这一次的倍速。
    let rate = clampSpeed(rememberRate.current());
    const syncSpeed = () => {
      display.textContent = `${rate.toFixed(2)}x`; range.value = String(rate);
      range.style.setProperty('--peach-speed-percent', `${(rate - min) / (max - min) * 100}%`);
      panel.querySelectorAll<HTMLElement>('[data-player-speed-option]').forEach((option) =>
        option.setAttribute('aria-pressed', String(Number(option.dataset.playerSpeedOption) === rate)));
    };
    const setSpeed = (value: number) => { rate = clampSpeed(value); rememberRate.set(rate); syncSpeed() };
    button(panel, '[data-player-menu-back]').onclick = () => showMain(-1);
    range.oninput = () => setSpeed(Number(range.value));
    panel.querySelectorAll<HTMLElement>('[data-player-speed-step]').forEach((step) => {
      step.onclick = () => setSpeed(rate + Number(step.dataset.playerSpeedStep) * SPEED_STEP);
    });
    panel.querySelectorAll<HTMLElement>('[data-player-speed-option]').forEach((option) => {
      option.onclick = () => setSpeed(Number(option.dataset.playerSpeedOption));
    });
    syncSpeed();
  };
  /** 清晰度各档随面板一起绘制，轨道变化时也复用这一列。 */
  const qualityOptionsHtml = () => {
    const { options, active } = qualityRows();
    return options.map((option) =>
      `<button type="button" class="vjs-peach-menu-option" role="menuitemradio" data-player-quality-option="${esc(option.key)}" aria-checked="${option.key === active.key}"><span class="vjs-peach-option-check">${option.key === active.key ? icon('player-option-check') : ''}</span><span class="vjs-peach-option-label">${esc(option.label)}</span></button>`).join('');
  };
  const applyQuality = (key: string) => {
    selectedQuality = key;
    if (levels?.length) {
      setAdaptiveQuality(levels, key === 'auto' ? -1 : Number(key));
      return;
    }
    if (!sourceQualities?.length || (key !== 'auto' && !key.startsWith('h'))) return;
    const src = player.currentSrc() || video.getAttribute('src');
    if (!src) return;
    const next = new URL(src, location.origin);
    const height = key === 'auto' ? null : key.slice(1);
    if (next.searchParams.get('quality') === height) return;
    if (height) next.searchParams.set('quality', height); else next.searchParams.delete('quality');
    // 独立 MP4 档位换源时，载入后接回同一时间点和播放状态。
    const at = player.currentTime() || 0, wasPlaying = !player.paused();
    player.one('loadedmetadata', () => {
      if (at > 0) player.currentTime(at);
      if (wasPlaying) player.play()?.catch(() => {});
    });
    player.src({ src: next.pathname + next.search, type: 'video/mp4' });
  };
  const restoreQuality = () => {
    if (preferredPixels === undefined || (!levels?.length && !sourceQualities?.length)) return;
    const choices = rows().filter(row => row.pixels === preferredPixels);
    const choice = choices.find(row => row.key === selectedQuality) ?? choices[0];
    if (choice) applyQuality(choice.key);
  };
  /** 轨道增减或自动档换轨时原地重画这一列，焦点留在同一档上。 */
  const fillQualityOptions = (list: HTMLElement) => {
    const focused = list.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.playerQualityOption : undefined;
    list.innerHTML = qualityOptionsHtml();
    bindQualityOptions(list);
    if (focused !== undefined) {
      const options = [...list.querySelectorAll<HTMLElement>('[data-player-quality-option]')];
      (options.find(option => option.dataset.playerQualityOption === focused) ??
        options.find(option => option.getAttribute('aria-checked') === 'true') ?? options[0])?.focus({ preventScroll: true });
    }
  };
  const bindQualityOptions = (list: HTMLElement) => {
    list.querySelectorAll<HTMLElement>('[data-player-quality-option]').forEach((option) => {
      option.onclick = () => {
        const choice = rows().find(row => row.key === option.dataset.playerQualityOption);
        if (!choice) return;
        qualityTouched = true;
        applyQuality(choice.key);
        if (choice.key === 'auto' || choice.pixels > 0) {
          preferredPixels = choice.pixels;
          void memory.save({ quality_pixels: choice.pixels }).catch(() => {});
        } else {
          preferredPixels = undefined;
        }
        showMain(-1);
      };
    });
  };
  const showQuality = (direction = 1) => {
    view = 'quality';
    const panel = renderPanel(`<div class="vjs-peach-panel-header"><button type="button" class="vjs-peach-menu-back" data-player-menu-back aria-label="${t('catalog:playerQuality.backMenu')}">${icon('player-menu-back')}</button><strong>${t('catalog:playerQuality.quality')}</strong></div><div class="vjs-peach-panel-menu">${qualityOptionsHtml()}</div>`, direction);
    button(panel, '[data-player-menu-back]').onclick = () => showMain(-1);
    bindQualityOptions(button(panel, '.vjs-peach-panel-menu'));
  };
  /* HLS 自动码率起播时轨道陆续登记、码率随网速换档，视频尺寸也跟着变：这些事件只更新角标和
     正在看的那一面。退回主菜单的话，正在清晰度面板里挑档的人会被一次换轨踢出去。 */
  const refreshPanel = () => {
    restoreQuality();
    if (!isOpen()) { qualityRows(); return }
    const panel = activePanel();
    if (view === 'quality' && panel) { fillQualityOptions(button(panel, '.vjs-peach-panel-menu')); return }
    const { active } = qualityRows();
    const label = view === 'main' ? panel?.querySelector('[data-player-quality-view] b') : null;
    if (label) label.textContent = active.label;
    const angle = view === 'main' ? panel?.querySelector('[data-player-rotation] b') : null;
    const speed = view === 'main' ? panel?.querySelector('[data-player-speed] b') : null;
    if (angle) angle.textContent = `${rotation.angle()}°`;
    if (speed) speed.textContent = rememberRate.current() === 1 ? t('catalog:playerQuality.normalSpeed') : `${rememberRate.current()}×`;
  };
  toggle.onclick = (event) => {
    event.stopPropagation();
    const open = !isOpen();
    if (open) showMain();
    setOpen(open);
    if (open && event.detail === 0) menu.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  };
  const keepsMenuOpen = (target: Node): boolean =>
    root.contains(target) || (target instanceof Element && Boolean(
      target.closest('[data-copy-editor],[data-copy-choice]') ||
      (root.closest('[data-player-guide]') && target.closest('.peach-guide-popover')),
    ));
  const outside = (event: Event) => {
    const target = event.target;
    if (target instanceof Element && !target.closest('[data-peach-feedback]') && !keepsMenuOpen(target)) close();
  };
  document.addEventListener('pointerdown', outside);
  root.addEventListener('focusout', (event) => {
    if (isOpen() && event.relatedTarget instanceof Node && !keepsMenuOpen(event.relatedTarget)) close();
  });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) { event.preventDefault(); event.stopPropagation(); close(); toggle.focus() }
    if (['ArrowDown', 'ArrowUp'].includes(event.key) && isOpen() && !(event.target instanceof HTMLInputElement)) {
      event.preventDefault();
      const buttons = [...menu.querySelectorAll<HTMLElement>('button:not([disabled]),input,a[href]')].filter(node => node.offsetParent !== null && !node.closest('[inert]'));
      const current = buttons.indexOf(document.activeElement as HTMLElement);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const start = current < 0 ? (step > 0 ? -1 : 0) : current;
      buttons[(start + step + buttons.length) % buttons.length]?.focus();
    }
  });
  video.addEventListener('loadedmetadata', refreshPanel);
  video.addEventListener('resize', refreshPanel);
  video.addEventListener('ratechange', refreshPanel);
  levels?.on?.(['addqualitylevel', 'removequalitylevel', 'change'], refreshPanel);
  const unsubscribeMemory = memory.subscribe(() => { syncMemoryError(); refreshPanel() });
  memory.restore(saved => {
    if (qualityTouched || saved.quality_pixels === undefined) return;
    preferredPixels = saved.quality_pixels;
    refreshPanel();
  });
  player.on('dispose', () => {
    unsubscribeSettings?.();
    unsubscribeMemory();
    video.removeEventListener('loadedmetadata', refreshPanel);
    video.removeEventListener('resize', refreshPanel);
    video.removeEventListener('ratechange', refreshPanel);
    finishPanelTransition?.();
    document.removeEventListener('pointerdown', outside);
    document.removeEventListener(PLAYER_PANEL_EVENT, closeSettingsForOtherPanel);
  });
  subtitleControls = new SubtitleControls(player, video, {
    render: renderPanel, open: () => { view = 'subtitles'; setOpen(true) }, close,
    back: () => { subtitleControls?.hide(); showMain(-1) },
  });
  qualityRows();
  mountPlayerTheaterControl(player, root);
  mountPlayerChromeLayout(player);
  return (next) => { sourceQualities = next?.length ? next : null; refreshPanel() };
}

function mountPlayerTheaterControl(player: VjsPlayer, settingsRoot: Element): void {
  const controlBar = player.el().querySelector<HTMLElement>('.vjs-control-bar');
  if (!controlBar || controlBar.querySelector('[data-player-theater]')) return;
  const theater = playerHost().settings().theaterMode;
  const root = document.createElement('div'); root.className = 'vjs-peach-theater vjs-control';
  root.innerHTML = `<button type="button" data-player-theater aria-pressed="${theater}">${icon(theater ? 'theater-exit' : 'theater-enter')}</button>`;
  controlBar.insertBefore(root, settingsRoot.nextSibling);
  const theaterButton = root.querySelector('button')!;
  theaterSyncs.set(theaterButton, playerControlTooltip(theaterButton, t('catalog:playerControls.theaterMode'), 'T'));
  syncPlayerTheaterButton(theaterButton);
  theaterButton.onclick = (event) => { event.stopPropagation(); applyTheaterMode(!playerHost().settings().theaterMode) };
}

function mountPlayerChromeLayout(player: VjsPlayer): void {
  const controlBar = player.el().querySelector<HTMLElement>('.vjs-control-bar');
  if (!controlBar || controlBar.querySelector('.vjs-peach-right-controls')) return;
  const play = controlBar.querySelector<HTMLElement>(':scope>.vjs-play-control');
  if (play && !play.querySelector(':scope>.vjs-peach-hover')) play.insertAdjacentHTML('beforeend', '<span class="vjs-peach-hover" aria-hidden="true"></span>');
  const explicitIcon = (button: HTMLElement | null, name: string) => {
    if (!button) return null;
    button.dataset.peachExplicitIcon = '';
    button.insertAdjacentHTML('beforeend', icon(name, 'vjs-peach-control-icon'));
    return button.querySelector(':scope>.vjs-peach-control-icon use');
  };
  /* 播放键和静音键的图标要自己形变，不能整块换掉：`<use>` 克隆出来的是影子树，里面的
     `d` 改不动，也挂不上过渡。所以这两个键把 sprite 里的 <path> 搬进自己的 svg，图标怎么变
     由 CSS 说。照 YouTube delhi-modern（player 9470c977 的 base.js）：播放↔暂停是同一条
     路径逐个数字插值 200ms（上游 `eST` 把 `d` 拆成数字与分隔符再逐位插值），音量的两道弧
     各自缩放 250ms（上游 `jjc`：内弧绕 (18,12)、外弧绕 (22,12)），两处曲线都是 `qn3`
     也就是 cubic-bezier(.4,0,.2,1)。 */
  const morphIcon = (button: HTMLElement | null | undefined, name: string) => {
    if (!button) return null;
    const symbol = document.getElementById(`i-${name}`); if (!symbol) return null;
    button.dataset.peachExplicitIcon = '';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', symbol.getAttribute('viewBox') || '');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'vjs-peach-control-icon vjs-peach-morph-icon');
    svg.innerHTML = symbol.innerHTML; button.append(svg); return svg;
  };
  const spritePaths = (name: string) => [...(document.getElementById(`i-${name}`)?.querySelectorAll('path') || [])];
  const playIcon = morphIcon(play, 'player-play'), playPath = playIcon?.querySelector('path');
  const playD = spritePaths('player-play')[0]?.getAttribute('d') || '', pauseD = spritePaths('player-pause')[0]?.getAttribute('d') || '';
  const syncPlayTooltip = playerControlTooltip(play, t('catalog:shared.play'), 'K');
  /* WebKit（Safari 与 iOS 上的所有浏览器）不认 CSS 的 `d` 属性，写进 style 等于没写，图标
     停在播放那一枚。那边直接改路径属性：没有插值，瞬间切换。 */
  const cssPathD = CSS.supports('d', 'path("M0 0")');
  const syncPlayIcon = () => {
    const paused = player.paused() || player.ended(), d = paused ? playD : pauseD;
    if (playPath) { if (cssPathD) playPath.style.setProperty('d', `path("${d}")`); else playPath.setAttribute('d', d) }
    syncPlayTooltip(paused ? t('catalog:shared.play') : t('catalog:shared.pause'));
  };
  player.on(['play', 'pause', 'ended'], syncPlayIcon); syncPlayIcon();
  const volume = controlBar.querySelector<HTMLElement>(':scope>.vjs-volume-panel');
  const mute = volume?.querySelector<HTMLElement>(':scope>.vjs-mute-control'), muteIcon = morphIcon(mute, 'player-volume');
  /* 静音那张图标搬进同一个 svg：挖空的喇叭和叉号跟实心喇叭、两道弧共处一处，弧缩完了
     它们才一起顶上，靠 opacity 换而不是换整块 svg。 */
  if (muteIcon) spritePaths('player-volume-muted').forEach((path) => muteIcon.append(path.cloneNode(true)));
  const syncMuteTooltip = playerControlTooltip(mute, t('catalog:playerControls.mute'), 'M');
  /* 外弧跟音量走：上游 `setVolume` 里超过 50 才给 1，否则 0，静音时两道弧一起收掉。 */
  const syncVolumeIcon = () => {
    const silent = player.muted() || player.volume() === 0;
    if (muteIcon) { muteIcon.dataset.silent = String(silent); muteIcon.dataset.loud = String(!silent && player.volume() > .5) }
    syncMuteTooltip(silent ? t('catalog:playerControls.unmute') : t('catalog:playerControls.mute'));
  };
  player.on('volumechange', syncVolumeIcon); syncVolumeIcon();
  /* 中心提示照 YouTube delhi-modern（player 9470c977 的 www-player.css 与 base.js）：一块
     78px 的毛玻璃圆闪一下当前动作的图标，1s 走完 0→1.33→1 的缩放淡出。捕获阶段读的是
     切换之前的状态，闪出来的正好是这一次做的事：暂停中点播放键闪播放。键盘快捷键走的
     也是同一个按钮的点击路径，所以键盘不用另挂一处。
     画面中心只允许有这一块提示圆：整个播放器里凡是能切换播放的入口——控制条的播放键、
     静音键、点画面本身——都汇到这个 flashBezel 上。同一块画面上再挂第二个 78px 圆，
     两边各按自己的时机取状态，点一下就会一个闪播放一个闪暂停，叠在一起看不清哪个才是
     刚做的事。 */
  const bezel = document.createElement('div');
  bezel.className = 'vjs-peach-bezel'; bezel.setAttribute('role', 'status'); bezel.hidden = true;
  bezel.innerHTML = `<span class="vjs-peach-bezel-icon">${icon('player-play')}</span>`;
  const bezelUse = bezel.querySelector('use'); let bezelTimer: ReturnType<typeof setTimeout> | null = null;
  const flashBezel = (name: string, label: string) => {
    bezelUse?.setAttribute('href', `#i-${name}`); bezel.setAttribute('aria-label', label);
    bezel.hidden = false; bezel.classList.remove('vjs-peach-bezel-run');
    void bezel.offsetWidth; bezel.classList.add('vjs-peach-bezel-run');
    if (bezelTimer) clearTimeout(bezelTimer);
    bezelTimer = setTimeout(() => { bezel.hidden = true; bezel.classList.remove('vjs-peach-bezel-run') }, 1000);
  };
  controlBar.parentElement!.insertBefore(bezel, controlBar);
  player.el().addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target.closest('.vjs-mute-control')) {
      const silent = player.muted() || player.volume() === 0;
      flashBezel(silent ? 'player-volume' : 'player-volume-muted', silent ? t('catalog:playerControls.unmute') : t('catalog:playerControls.mute'));
    } else if (target.closest('.vjs-play-control,.vjs-tech,.vjs-poster')) {
      const paused = player.paused() || player.ended();
      flashBezel(paused ? 'player-play' : 'player-pause', paused ? t('catalog:shared.play') : t('catalog:shared.pause'));
    }
  }, true);
  player.on('dispose', () => { if (bezelTimer) clearTimeout(bezelTimer) });
  const time = document.createElement('button'); let remaining = false;
  time.type = 'button'; time.className = 'vjs-peach-time vjs-control'; time.dataset.playerTime = '';
  time.innerHTML = '<span class="vjs-peach-time-text"></span>';
  const timeText = time.querySelector('.vjs-peach-time-text')!;
  const syncTimeTooltip = playerControlTooltip(time, t('catalog:playerControls.showRemaining'));
  const syncTime = () => {
    const current = Math.max(0, Number(player.currentTime()) || 0), duration = Math.max(0, Number(player.duration()) || 0);
    const left = fmtClock(Math.max(0, duration - current));
    timeText.textContent = `${remaining ? `-${left}` : fmtClock(current)} / ${fmtClock(duration)}`;
    time.dataset.remaining = String(remaining);
    syncTimeTooltip(remaining ? t('catalog:playerControls.showElapsed') : t('catalog:playerControls.showRemaining'), remaining
      ? t('catalog:playerControls.remainingTooltip', { remaining: left, duration: fmtClock(duration) })
      : t('catalog:playerControls.elapsedTooltip', { elapsed: fmtClock(current), duration: fmtClock(duration) }));
  };
  time.onclick = (event) => { event.stopPropagation(); remaining = !remaining; syncTime() };
  player.on(['timeupdate', 'durationchange', 'loadedmetadata'], syncTime); syncTime();
  if (volume) volume.insertAdjacentElement('afterend', time); else controlBar.append(time);
  let pip = controlBar.querySelector<HTMLElement>(':scope>.vjs-picture-in-picture-control');
  playerControlTooltip(controlBar.querySelector('.vjs-subtitles-control>button'), t('catalog:playerControls.subtitles'));
  const host = playerHost();
  const togglePip = host.stage()?.contains(player.el()) ? host.togglePictureInPicture : undefined;
  if (pip && togglePip) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = pip.className;
    button.addEventListener('click', togglePip);
    pip.replaceWith(button);
    pip = button;
    const label = playerControlTooltip(button, t('catalog:playerControls.pictureInPicture'), 'I');
    const video = player.el().querySelector<HTMLVideoElement>('video.vjs-tech');
    const sync = () => {
      const native = inNativePip(video);
      button.setAttribute('aria-pressed', String(native));
      label(native ? t('catalog:playerPip.exit') : t('catalog:playerControls.pictureInPicture'));
    };
    const events = ['enterpictureinpicture', 'leavepictureinpicture', 'webkitpresentationmodechanged'];
    events.forEach(event => video?.addEventListener(event, sync));
    player.on('dispose', () => events.forEach(event => video?.removeEventListener(event, sync)));
    sync();
  } else {
    const pipLabel = playerControlTooltip(pip, t('catalog:playerControls.pictureInPicture'));
    mountPlayerPipControl(player, pip, pipLabel, message => host.toast(message, { warn: true }));
  }
  explicitIcon(pip, 'player-pip');
  const fullscreen = controlBar.querySelector<HTMLElement>(':scope>.vjs-fullscreen-control');
  const fullscreenUse = explicitIcon(fullscreen, 'player-fullscreen-enter');
  const syncFullscreenTooltip = playerControlTooltip(fullscreen, t('catalog:playerControls.fullScreen'), 'F');
  /* CSS 的 `.vjs-fullscreen` 只能覆盖 Video.js 已经同步状态类的路径。实际浏览器还可能
     走 full-window 回退，或者先触发 fullscreenchange、下一帧才完成 class 更新。把播放器
     自己的 `isFullscreen()` 结果登记到 DOM，画面填充不再依赖某一个实现细节类名。 */
  const syncFullscreenState = () => {
    const active = !!player.isFullscreen();
    player.el().toggleAttribute('data-peach-fullscreen', active);
    fullscreenUse?.setAttribute('href', active ? '#i-player-fullscreen-exit' : '#i-player-fullscreen-enter');
    syncFullscreenTooltip(active ? t('catalog:playerControls.exitFullScreen') : t('catalog:playerControls.fullScreen'));
    resizeSoon(player);
  };
  player.on(['fullscreenchange', 'enterFullWindow', 'exitFullWindow'], syncFullscreenState);
  syncFullscreenState();
  const controls = [
    pip,
    controlBar.querySelector<HTMLElement>(':scope>.vjs-subtitles-control'),
    controlBar.querySelector<HTMLElement>(':scope>.vjs-peach-settings'),
    controlBar.querySelector<HTMLElement>(':scope>.vjs-peach-theater'),
    fullscreen,
  ].filter((control): control is HTMLElement => !!control);
  if (!controls.length) return;
  const group = document.createElement('div'); group.className = 'vjs-peach-right-controls'; group.setAttribute('aria-label', t('catalog:playerControls.viewControls'));
  controlBar.insertBefore(group, controls[0]!);
  controls.forEach((control) => {
    control.insertAdjacentHTML('beforeend', '<span class="vjs-peach-hover" aria-hidden="true"></span>');
    group.append(control);
  });
  /* 窄屏折叠照 YouTube 的判据来：base.js 9470c977 里播放器宽度 `v.width<528` 打开
     ytp-xsmall-width-mode，右侧收成「设置 + 展开」，点开才铺开其余按钮。判据必须是播放器
     自己的宽度，不是视口——同一个视口下影院模式和普通视图的播放器宽度差一大截。 */
  const expand = document.createElement('div'); expand.className = 'vjs-peach-expand vjs-control';
  /* 高亮层要挂在 `.vjs-control` 这一层：亮起来的规则是 `>.vjs-peach-hover`，塞进
     button 里就差一层，展开键成了这排唯一没有 hover 的按钮。位置在这排左端——
     这排整体右对齐，展开时新按钮从它右边长出来，箭头指左才对得上要发生的事。箭头用
     `i-player-expand`：菜单行那个 `>` 是 24 视框、一个单位粗的细线，铺到 32px 只有 1.3px 粗；
     上游展开键自带一个 32 视框、两个单位粗的箭头，同样 32px 渲染就是 2px。 */
  expand.innerHTML = `<button type="button" data-player-expand aria-expanded="false">${icon('player-expand')}</button><span class="vjs-peach-hover" aria-hidden="true"></span>`;
  group.prepend(expand);
  const expandButton = expand.querySelector('button')!;
  const syncExpandTooltip = playerControlTooltip(expandButton, t('catalog:playerControls.expandControls'));
  const setExpanded = (open: boolean) => {
    player.el().classList.toggle('vjs-peach-right-expanded', open);
    expandButton.setAttribute('aria-expanded', String(open)); syncExpandTooltip(open ? t('catalog:playerControls.collapseControls') : t('catalog:playerControls.expandControls'));
  };
  expandButton.onclick = (event) => { event.stopPropagation(); setExpanded(!player.el().classList.contains('vjs-peach-right-expanded')) };
  const syncWidthMode = () => {
    const box = player.el(), narrow = box.clientWidth < 528;
    /* 设置面板要按播放器高度收顶，而它的定位祖先只有 36px 高，百分比取不到播放器。 */
    box.style.setProperty('--peach-player-h', `${box.clientHeight}px`);
    box.classList.toggle('vjs-peach-xsmall', narrow);
    if (!narrow) setExpanded(false);
  };
  const widthObserver = new ResizeObserver(syncWidthMode); widthObserver.observe(player.el());
  player.on('dispose', () => widthObserver.disconnect());
  setExpanded(false); syncWidthMode();
}

/** 进度条上的拖动预览：时间与那一秒的画面，取图与夹边见 `seek-preview.ts`。
 *
 *  有可用图时鼠标悬停显示；触屏按住拖动时显示、松手收起。没有可用图时不显示浮层。 */
export function mountPlayerSeekPreview(player: VjsPlayer, item: PlayerItem | null, options: { thumbnail?: boolean } = {}): void {
  const progress = player.el().querySelector<HTMLElement>('.vjs-control-bar .vjs-progress-control');
  if (!progress || progress.querySelector('[data-player-seek-preview]')) return;
  const preview = createSeekPreview(progress, item, options);
  const move = (event: PointerEvent) => {
    const duration = realDuration(player.duration()) || realDuration(item?.duration);
    if (!duration) return;
    const rect = progress.getBoundingClientRect();
    preview.prime();
    preview.show((event.clientX - rect.left) / rect.width, duration);
  };
  const hide = () => preview.hide();
  const lift = (event: PointerEvent) => { if (event.pointerType !== 'mouse') preview.hide() };
  const listeners: [string, (event: PointerEvent) => void][] = [
    ['pointerdown', move], ['pointermove', move], ['pointerleave', hide], ['pointerup', lift], ['pointercancel', hide],
  ];
  for (const [type, listener] of listeners) progress.addEventListener(type, listener as EventListener);
  player.on('dispose', () => {
    for (const [type, listener] of listeners) progress.removeEventListener(type, listener as EventListener);
    preview.dispose();
  });
}

/** 画中画那个窗口由浏览器画，站内控制条一颗键都递不进去。Media Session 的动作处理器是唯一的
 *  入口：登记 `seekbackward` 和 `seekforward` 之后，Chrome 才在那个窗口里画出快退和快进两颗，
 *  步长用设置里那个秒数；`setPositionState` 让它自己那条进度条知道现在放到哪，`seekto` 让拖它
 *  真的生效。不登记时那里只有播放、暂停和关闭三颗。站内的小窗是另一件事，那三颗键在小窗自己身上。 */
export function mountPlayerMediaSession(player: VjsPlayer, item: PlayerItem): void {
  const session = navigator.mediaSession;
  if (!session || typeof session.setActionHandler !== 'function') return;
  const total = () => realDuration(player.duration()) || realDuration(item.duration) || 0;
  const seekTo = (seconds: number) => {
    const duration = total();
    player.currentTime(Math.max(0, duration ? Math.min(duration, seconds) : seconds));
  };
  const step = () => Math.max(1, Number(playerHost().settings().seekSeconds) || 10);
  const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
    ['play', () => { void player.play() }],
    ['pause', () => player.pause()],
    ['seekbackward', (details) => seekTo(player.currentTime() - (details?.seekOffset || step()))],
    ['seekforward', (details) => seekTo(player.currentTime() + (details?.seekOffset || step()))],
    ['seekto', (details) => { if (typeof details?.seekTime === 'number') seekTo(details.seekTime) }],
  ];
  const registered: MediaSessionAction[] = [];
  for (const [action, handler] of handlers) {
    /* 浏览器不认的动作会抛，认得的照常登记：整块 try 会让一个不认识的动作带走后面
       全部处理器，小窗于是又回到只有播放暂停。 */
    try { session.setActionHandler(action, handler); registered.push(action) } catch { /* 不认的动作 */ }
  }
  const syncPosition = () => {
    const duration = total(), position = Math.max(0, Number(player.currentTime()) || 0);
    if (typeof session.setPositionState !== 'function') return;
    /* 时长不可用或者进度跑在时长前面时不报：`setPositionState` 对这两种入参直接抛，
       而 `timeupdate` 每秒都来，抛一次就是每秒一条错误。 */
    if (!duration || position > duration) return;
    try {
      session.setPositionState({ duration, position, playbackRate: Math.max(.001, Number(player.playbackRate()) || 1) });
    } catch { /* 浏览器拒收 */ }
  };
  player.on(['timeupdate', 'durationchange', 'ratechange', 'seeked', 'loadedmetadata'], syncPosition);
  syncPosition();
  player.on('dispose', () => {
    registered.forEach((action) => { try { session.setActionHandler(action, null) } catch { /* 已撤 */ } });
    try { session.setPositionState?.() } catch { /* 已撤 */ }
  });
}

/** 加载提示复用 YouTube e937390a 的 `FsY`：四段嵌套元素与四段动画。 */
/** 播放器缓冲那一圈（`player.css` 的 `vjs-peach-spinner-*`）。沉浸页等媒体加载用同一份，媒体等待只有这一种转圈。 */
export const PLAYER_SPINNER_HTML = '<span class="vjs-peach-spinner-container"><span class="vjs-peach-spinner-rotator"><span class="vjs-peach-spinner-left"><span class="vjs-peach-spinner-circle"></span></span><span class="vjs-peach-spinner-right"><span class="vjs-peach-spinner-circle"></span></span></span></span>';

export function mountPlayerSpinner(player: VjsPlayer): void {
  const spinner = player.el().querySelector('.vjs-loading-spinner');
  if (!spinner || spinner.querySelector('.vjs-peach-spinner-container')) return;
  spinner.innerHTML = PLAYER_SPINNER_HTML;
}

/** 本机资产的外挂字幕。服务端已经把 srt/ass/ssa 换成 WebVTT，这里只把它挂成 text track。
 *  认出语言的轨道按语言码显示界面语言的语言名；`label` 是服务端的中文兜底或文件名多出来的那一段。
 *  一律不设 default：自动打开某一条等于替用户选了语言，而同一部片常有简体、繁体、日语三条。
 *  Peach 字幕菜单只在有轨的时候出现；轨道挂在原生 video 上，随同一枚元素保留。 */
export function mountPlayerSubtitles(player: VjsPlayer, assetId: number): void {
  (api(`/api/assets/${assetId}/subtitles`) as Promise<{ subtitles?: { id: string; legacy_id?: string | null; playable?: boolean; src: string; language?: string; label: string }[] } | null>)
    .then((payload) => {
      if (!player || player.isDisposed()) return;
      (payload?.subtitles || []).filter((track) => track.playable).forEach((track) => {
        player.addRemoteTextTrack({ id: track.id, kind: 'subtitles', src: track.src, srclang: track.language || '',
          label: track.language ? languageName(track.language) : track.label, default: false,
          ...(track.legacy_id ? { legacyId: track.legacy_id } : {}) }, true);
      });
    }).catch(() => {});
}
