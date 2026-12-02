/* 设置面板（常驻组件 `settings-panel`，`settings-panel.tsx`）与壳之间的接缝。
 *
 * 界面偏好只有一份：壳在启动时归一化好的 `appSettings`，经 `createSettingsStore` 递进来
 * （`frontend/src/settings-store.ts`）。面板读 `store.value`、原地改字段、`store.save()` 落盘，
 * 再用 `changed(effect)` 告诉壳这一下要跟着做什么——重画网格、重取目录、换主题，这些都还是壳的事；
 * 侧栏顺序不经它，侧栏自己订阅这一份 store。跟数据库走的那几项（侧栏顺序、合集开关、首次采集范围、头像刷新、搜索记录
 * 条数）由面板经 `/api/settings` 写，成功后同样落进这一份对象。 */
import type { InterfaceLanguage, InterfaceLanguageChoice } from '../../i18n';
import type { NameLanguage } from '../../core/entity-names';
import type { AfterPlayback, HomeGlow } from '@peach/appearance';
import type { PictureInPictureMode } from '../../player/pip';
import type { NotificationLimits } from '../../appearance/settings';
import type { TopToolbarPreferences } from '../../appearance/top-toolbar';

import type { SettingsStore } from '../../settings-store';
import type { SidebarFilterPreferences } from '../../sidebar-filters';
import type { Shortcut } from '../../keyboard-shortcut';
import type { SyncedSettings } from './settings-data';

/** 面板读写的那几项；对象本身还有别的字段，面板不碰。 */
export interface PanelSettings {
  theme: string;
  localAppearance: boolean;
  uiSounds: boolean;
  homeGlow: HomeGlow;
  /** 预设格选一档时连强调色一起换（`@peach/appearance` 的 `chooseGlowPreset`）。 */
  accent: string;
  sidebarOrder: string[];
  sidebarFilters?: SidebarFilterPreferences;
  batchSize: number;
  defaultSort: string;
  defaultSortDirection: string;
  groupCollapse: boolean;
  javImage: string;
  performerNameLanguage: NameLanguage;
  interfaceLanguage: InterfaceLanguageChoice;
  systemLanguage: InterfaceLanguage | null;
  feedAutoScroll: boolean;
  feedNewRows: boolean;
  homeShortsLimit: number;
  homeTiers: boolean;
  homePreviewOnly: boolean;
  containHomeScroll: boolean;
  completionPrompt: boolean;
  searchRecommendations: boolean;
  ingestNotices: boolean;
  ingestToasts: boolean;
  browserNotices: boolean;
  notificationLimits: NotificationLimits;
  showFeedbackButton: boolean;
  topToolbar: TopToolbarPreferences;
  feedLimit: number;
  feedHideGroupCompilations: boolean;
  feedHideSoloCompilations: boolean;
  feedHideExcerpts: boolean;
  hoverDelaySeconds: number;
  hoverPreview: boolean;
  touchGestures: boolean;
  holdRate: number;
  swipeSeconds: number;
  doubleTapPercent: number;
  autoFullscreen: boolean;
  detailAutoplay: boolean;
  playbackLoudness: boolean;
  autoChineseSubtitles: boolean;
  afterPlayback: AfterPlayback;
  resumeRestartPercent: number;
  miniplayer: boolean;
  pictureInPictureMode: PictureInPictureMode;
  seekSeconds: number;
  relatedLimit: number;
  searchHistoryLimit: number;
  followInitialDays: number;
  avatarRefreshDays: number;
  faviconRefreshDays: number;
}

/** 改完一项之后壳要跟着做的事，一项一个名字；落盘已经由面板做过。 */
export type SettingsEffect =
  | 'theme' | 'uiSounds'
  /** 拖光晕拉条的每一步：只排一帧重画侧栏那一层，不碰根。 */
  | 'glowFrame'
  /** 光晕的开关、颜色、恢复默认与松手：侧栏那一层、其余玻璃面和侧栏配色钮一起对齐。 */
  | 'glow'
  | 'batchSize' | 'defaultSort' | 'sortDirection' | 'hoverDelay' | 'hoverPreview' | 'seekSeconds'
  | 'groupCollapse' | 'feedAutoScroll' | 'feedLimit' | 'feedCompilations' | 'miniplayer' | 'javImage'
  | 'searchHistoryLimit' | 'performerNameLanguage'
  /** 首页那几块的显隐：新作那一行、竖屏带（连同主网格排不排除竖屏）、两排头像。 */
  | 'feedNewRows' | 'homeShorts' | 'homeTiers' | 'homePreviewOnly'
  | 'containHomeScroll'
  | 'searchRecommendations';

/** `[值, 显示名, 字形]`，与壳里各张选项表同形。 */
export type Choice = readonly [value: string, label: string, icon?: string];

export interface SettingsPanelHost {
  selectSection?(section: string): void;
  closed?(): void;
  store: SettingsStore<PanelSettings>;
  changed(effect: SettingsEffect): void;
  sound(name: 'whoosh' | 'toggle-on'): void;
  /** 侧栏能放的全部入口，`[键, 名称, 字形]`；首页那一项的键是空串。 */
  navCatalog: readonly Choice[];
  themeOptions: readonly Choice[];
  videoLayouts: readonly Choice[];
  followInitialRanges: readonly Choice[];
  /** 视频封面默认大小跟着当前页走（首页与 JAV 各存一份），读写都归壳。 */
  videoLayout(): string;
  setVideoLayout(layout: string): boolean | void;
  /** SFW 与增加对比度各有自己的键，不在 `appSettings` 里；改完壳调 `store.notify()`。 */
  censored(): boolean;
  setCensored(on: boolean): void;
  /** SFW 开关键，存本机不同步；传 null 恢复默认。改完壳调 `store.notify()`。 */
  sfwShortcut(): Shortcut;
  setSfwShortcut(shortcut: Shortcut | null): void;
  highContrast(): boolean;
  setHighContrast(on: boolean): void;
  receipt(message: string): void;
  failure(message: string, error: unknown): void;
  /** 数据库上的那份与本地缓存对账（壳里的 `applySyncedSettings`），启动时壳自己也走这一条。 */
  syncRemote(remote: SyncedSettings): void;
  openConfiguration(): void;
  /** 面板第一次进 DOM：左栏那块玻璃要挂上折射贴图。 */
  attached(panel: HTMLElement): void;
  /** 这台设备能不能改配置（`/healthz` 的 `configurable`）；取不到时是 null。 */
  configurable(): Promise<boolean | null>;
}

export interface SettingsPanelApi {
  /** 打开面板；`section` 给分区名（「外观与导航」「浏览与播放」…）时直接落到那一页。 */
  open(section?: string): void;
  close(notify?: boolean): void;
  isOpen(): boolean;
  /** 已经打开时把某一块滚进视野（配色弹层的「详细设置」落到光晕参数）。 */
  reveal(selector: string): void;
}

export type SettingsSaveResult = 'saved' | 'local' | 'failed';
export type SettingsSaveFeedback = () => (result: SettingsSaveResult) => void;

export type SettingsEditorHost = SettingsPanelHost & {
  saveLocal(write?: () => boolean | void): boolean;
  feedback: SettingsSaveFeedback;
};
