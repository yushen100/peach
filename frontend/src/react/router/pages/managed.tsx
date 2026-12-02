/* 管理区十一页与 `/resource-sync` 的页面元素：页面组按匹配挂上它们，挂上就打开那一页（ADR-0031「管理区页面由
 * 路由树按匹配打开」）。
 *
 * 初次进入时铺目标页骨架。目标首屏在下一帧前就绪时直接展示，仍在取数时展示目标页骨架。
 * 首帧 props 从地址、偏好与壳的状态算，由 `openManagedRoute` 取齐首屏并提交。
 *
 * 按页面打开序号挂 key：没人认领的历史变化一次就是打开一次，同一路径再打开就重挂重取；认领的写地址（复核页换分类、
 * 关注管理换页签）代次不变，不重开。详情压在上面时页面组还匹配这一页：key 停在压上来之前那一次，页面不拆；经背景
 * 匹配挂上的（后退落到压在这一页上的详情）先不打开，详情撤下时按那一刻的代次挂 key 打开。
 *
 * 卸载时这一页还画在 `#stats` 里、壳也没藏起它，才收起；资料页、首页压过来时壳只藏起 `#stats`，页面照旧活着，
 * 等下一次认领表面才收。收起排进微任务：卸载发生在路由根同步提交的那一次里。 */
import { useContext, useEffect, useRef, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router';

import { appSettingsStore } from '@peach/appearance';
import { followManageParams } from '../../follow-manage/manage-route';
import {
  canonicalPath, isOverlayPath, managedEntry, openManagedRoute, peachHistory,
  configurationSection, isSettingsSectionPath, sectionTitle, updateManagedRoute,
} from '@peach/history';
import { api, isAbort } from '@peach/legacy/core';
import { noteHtml } from '@peach/legacy/ui';
import {
  cameFromSetup, configurationRequestedSection, pageOpens, state, subscribeShell, writeShell,
} from '@peach/shell';

import { pageNavigationReady, settlePageNavigation } from '../../../history/page-navigation';
import { managementSkeletonHtml, paintManagementPlaceholder } from '../../../management-placeholder';
import { isReviewCategory, reviewQueueOf } from '../../review/review';
import { javLibraryPath, javTab } from '../../jav/jav';
import { ShellActionsContext, useOpenEpoch } from '../router';
import type { ManagedOpenProps, ManagedPath, ShellActions } from '../shell-actions';
import { t } from '../../../i18n';
import { serverLabel } from '../../../core/server-text';

/** 一次打开的存活状态：元素卸掉就不再画、不再滚动、不再写地址。 */
interface Run {
  live: boolean;
  /** 画上之后那一页的代次；还在取首屏时是 0。 */
  revision: number;
  /** 这一次的读请求（`/healthz`），卸掉时中止。 */
  controller: AbortController;
}

/** 本机的写入状态（`/healthz`）。 */
interface Runtime {
  ledger_read_only?: boolean;
  ledger_read_only_message?: string;
  /** 同一句的 code 与参数，按界面语言显示；缺译文时用 `ledger_read_only_message` 原文。 */
  ledger_read_only_message_code?: string | null;
  ledger_read_only_message_params?: Record<string, unknown> | null;
  ledger_writer_origin?: string;
}

const readStarted = () => pageOpens > 0;
/** 壳开始路由没有（`pageOpens` 大于 0）。 */
const useRoutingStarted = (): boolean => useSyncExternalStore(subscribeShell, readStarted);

const followLayout = (): string => (appSettingsStore().value.followLayout === 'table' ? 'table' : 'default');
const search = (): URLSearchParams => new URLSearchParams(window.location.search);

/** 只读态：中止了回 null，照只能浏览以外的缺省处理。 */
function readRuntime(run: Run): Promise<Runtime | null> {
  return (api('/healthz', { signal: run.controller.signal }) as Promise<Runtime>)
    .catch((error: unknown) => { if (isAbort(error)) return null; throw error });
}

function writerProps(runtime: Runtime | null, path: string) {
  return {
    readOnly: !!runtime?.ledger_read_only,
    readOnlyMessage: serverLabel(runtime?.ledger_read_only_message_code ?? '', runtime?.ledger_read_only_message ?? '',
      runtime?.ledger_read_only_message_params) || t('shell:managedPage.readOnly'),
    writerUrl: runtime?.ledger_writer_origin ? new URL(path, runtime.ledger_writer_origin).href : '',
  };
}

/** 这一次打开交给页面的值，从地址、偏好与壳的状态算。等 `/healthz` 期间走开了回 null。 */
async function openProps(path: ManagedPath, run: Run): Promise<object | null> {
  if (path === '/jav') {
    const runtime = await readRuntime(run);
    if (!run.live) return null;
    return { tab: javTab(search().get('tab')), readOnly: !!runtime?.ledger_read_only } satisfies ManagedOpenProps['/jav'];
  }
  if (path === '/stats') return { search: window.location.search } satisfies ManagedOpenProps['/stats'];
  if (path === '/taste') {
    const onboarding = cameFromSetup;
    writeShell({ cameFromSetup: false });
    return { onboarding } satisfies ManagedOpenProps['/taste'];
  }
  if (isSettingsSectionPath(path)) {
    if (window.location.hash === '#peachProxy') writeShell({ configurationRequestedSection: 'network' });
    const section = sectionTitle(search().get('section') || configurationRequestedSection || configurationSection(path));
    return (section ? { section } : {}) satisfies ManagedOpenProps['/settings/library'];
  }
  if (path === '/review') {
    const category = search().get('category') || '';
    const runtime = await readRuntime(run);
    if (!run.live) return null;
    return { category: isReviewCategory(category) ? category : '', queue: reviewQueueOf(search().get('queue')),
      ...writerProps(runtime, '/review') } satisfies ManagedOpenProps['/review'];
  }
  if (path === '/data-cleanup/resource-sync') {
    const runtime = await readRuntime(run);
    return run.live ? { writeAccess: writerProps(runtime, path) } satisfies ManagedOpenProps[typeof path] : null;
  }
  if (path === '/subscriptions') {
    const route = followManageParams('?' + search().toString());
    const runtime = await readRuntime(run);
    if (!run.live) return null;
    const preferences = appSettingsStore().value;
    return {
      ...route, pageSize: Number(preferences.followPageSize) || 20, layout: followLayout(), ...writerProps(runtime, '/subscriptions'),
    } satisfies ManagedOpenProps['/subscriptions'];
  }
  return {};
}

async function openPage(path: ManagedPath, actions: ShellActions, run: Run): Promise<void> {
  const seq = peachHistory.navigation.seq;
  const isCurrent = () => run.live && peachHistory.navigation.seq === seq;
  if (path === '/jav' && javTab(search().get('tab')) === 'library') {
    peachHistory.replace(javLibraryPath(window.location.search)); return;
  }
  if (path === '/subscriptions' && search().get('tab') === 'wants') {
    peachHistory.replace('/jav?tab=wants'); return;
  }
  if (path === '/subscriptions' && search().get('tab') === 'tags') {
    peachHistory.replace(canonicalPath(window.location.href)); return;
  }
  if (path === '/subscriptions' && search().get('tab') === 'source') {
    peachHistory.replace('/settings/subscriptions'); return;
  }
  const stats = document.getElementById('stats');
  if (!stats) return;
  const claim = () => actions.surfaceChanged('management', path);
  const showPending = (container: HTMLElement) => {
    paintManagementPlaceholder(container, managementSkeletonHtml(path, {
      followLayout: followLayout(), followSort: search().get('sort') || '', followDir: search().get('dir') || '',
      followTab: search().get('tab') || '',
    }));
    void pageNavigationReady(isCurrent, container, { pending: true });
  };
  claim();
  const frame = requestAnimationFrame(() => {
    if (isCurrent()) showPending(stats);
  });
  if (path === '/taste') {
    writeShell({
      state: {
        ...state, creator: '', studio: '', tag: '', tag_match: 'all', len: '', dur_min: '', dur_max: '', orient: '',
        region: '', state: '', q: '', jav: '',
      },
    });
    actions.clearSearch();
  }
  let opened: boolean;
  try {
    const props = await openProps(path, run);
    if (!props || !isCurrent()) return;
    opened = await openManagedRoute(path, props, { container: stats, isCurrent });
  } catch (error) {
    if (!isCurrent()) return;
    stats.innerHTML = noteHtml(error, { variant: 'error', actionLabel: t('catalog:shared.retryNow') });
    stats.querySelector('button')?.addEventListener('click', () => {
      if (isCurrent()) void openPage(path, actions, run);
    }, { once: true });
    void pageNavigationReady(isCurrent);
    return;
  } finally {
    cancelAnimationFrame(frame);
  }
  if (opened) run.revision = managedEntry(stats)?.revision ?? 0;
  /* 配置页选中的页签只交给画上的那一次：没画上（取数途中走开了）就留给下一次打开。 */
  if (isSettingsSectionPath(path) && opened) writeShell({ configurationRequestedSection: '' });
  if (opened && isCurrent()) {
    const { hash } = window.location;
    if (path === '/settings/library' && hash === '#libraryProcessing') {
      queueMicrotask(() => { if (isCurrent()) peachHistory.replace('/data-cleanup#libraryProcessing', null) });
    } else {
      void pageNavigationReady(isCurrent);
    }
  }
}

/** 管理区一页的元素。 */
export function ManagedMatch({ path }: { path: ManagedPath }) {
  const epoch = useOpenEpoch();
  // 每次导航都重渲染一次：详情撤下的那一次认领写地址不领代次，也要看得见。
  useLocation();
  const covered = isOverlayPath(peachHistory.navigation.location.pathname);
  const opening = useRef<number | null>(covered ? null : epoch);
  const wasCovered = useRef(covered);
  // 已打开的背景页在详情撤下时保留代次；深链下的背景等待首次打开。
  if (!covered && (!wasCovered.current || opening.current === null)) opening.current = epoch;
  wasCovered.current = covered;
  // 路径也进 key：认领的写地址从一页换到另一页（配置页改写到数据管理页）时代次不变，页面组在同一个位置换了路由。
  const group = isSettingsSectionPath(path) ? '/settings/configuration' : path;
  const key = `${group} ${opening.current ?? 'covered'}`;
  // 没重开的那几次（详情撤下露出这一页、页内改写地址）没有新首屏要等，导航时的锚定由这里放开；重开的由 `openPage` 放开。
  const { seq } = peachHistory.navigation;
  const settled = useRef({ key, seq });
  useEffect(() => {
    const previous = settled.current;
    settled.current = { key, seq };
    if (!covered && previous.key === key && previous.seq !== seq) settlePageNavigation();
  }, [key, seq, covered]);
  return <ManagedPage key={key} path={path} covered={opening.current === null} />;
}

function ManagedPage({ path, covered }: { path: ManagedPath; covered: boolean }) {
  const actions = useContext(ShellActionsContext);
  const started = useRoutingStarted();
  const run = useRef<Run | null>(null);
  useEffect(() => {
    if (isSettingsSectionPath(path)) {
      updateManagedRoute(document.getElementById('stats'), { section: configurationSection(path) });
    }
  }, [path]);
  useEffect(() => {
    if (covered || !actions || !started || run.current) return;
    const current: Run = { live: true, revision: 0, controller: new AbortController() };
    run.current = current;
    queueMicrotask(() => { if (current.live) void openPage(path, actions, current) });
    // 每次挂上只打开一次：壳开始路由那一刻，或挂上时已经开始了。
  }, [started]);
  useEffect(() => () => {
    const current = run.current;
    if (!current) return;
    current.live = false;
    current.controller.abort();
  }, []);
  return null;
}

/** 资源同步的旧直达地址转到二级页，不增加历史条目。 */
export function ResourceSyncRedirect() {
  const started = useRoutingStarted();
  const done = useRef(false);
  useEffect(() => {
    if (!started || done.current || isOverlayPath(peachHistory.navigation.location.pathname)) return undefined;
    done.current = true;
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      peachHistory.replace('/data-cleanup/resource-sync');
    });
    return () => { live = false };
  }, [started]);
  return null;
}
