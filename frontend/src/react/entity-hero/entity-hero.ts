/* 实体资料页顶上的资料卡与新作行（ADR-0031 第 10c 步）：数据形状与纯函数。
 *
 * `/api/entity` 由壳取，连同这一页的新作一起当 props 递进来；写操作都由壳做成 `actions`
 * 递进来，岛不自己拼请求。这里只把服务端下发的那份资料排成页面要画的几段：名字下面那一行、
 * 右边的资料表、外链、外部入口和同台艺人。 */
import { brandIcon, foldName, linkMarkUrl, officialLinkText } from '@peach/legacy/core';

import type { FeedNew } from '../feed-new/feed-new';
import type { PendingWorkItem } from '../components/pending-work';
import { t } from '../../i18n';
import { isPersonEntity } from '../../core/entity-links';
import { linkLabel } from '../../core/stored-values';
import type { ProfileEditValues } from './profile-editor-details';

/** 一条外链，形状同 `/api/entity` 的 `links[]`。 */
export interface HeroLink {
  link_id?: number | null;
  link_kind?: string;
  clickable?: boolean;
  gone?: boolean;
  retired_year?: number | string | null;
  label?: string;
  hostname?: string;
  url?: string;
}

/** 外部入口（`peach.entry_links`）：`pill` 排进外链那排最左，`mark` 另起一行印站点标识。 */
export interface HeroEntryLink {
  site: string;
  label: string;
  ordinal?: string;
  slot: string;
  mark?: string;
  url: string;
}

export interface HeroCostar {
  id: number;
  k: string;
  n?: number;
  rep?: number | null;
  has_image?: boolean;
  image_version?: string;
  has_avatar?: boolean;
  avatar_stand_in?: boolean;
  avatar_focus?: unknown;
}

/** 女优页头右侧的资料表（ADR-0069）。服务端只下发有值的项。 */
export interface HeroProfile {
  birth_date?: string;
  age?: number;
  height?: number;
  bust?: number;
  waist?: number;
  hip?: number;
  cup?: string;
  debut_date?: string;
  debut_title?: string;
  active?: { from?: string; to?: string; ongoing?: boolean };
  tags?: string[];
}

export interface HeroNameGroups {
  reading?: string;
  shown?: string[];
  total?: number;
  /** 固定的三组（现名、旧名义、其它）带 `label_code`；各渠道名义的 `label` 是资料站上的注记原文。 */
  groups?: { label?: string; label_code?: string; names: { name: string; reading?: string }[] }[];
}

/** 创作者名下的关注来源（ADR-0096）。`key` 是关注页的作者键，没绑来源时是空串；`held` 是
 *  关注里同名、等用户认是不是同一个人的那几组。 */
export interface HeroFollow {
  key: string;
  n: number;
  providers: string[];
  avatar: string;
  avatar_fallback: string;
  held: { key: string; name: string; providers: string[]; n: number; links: string[] }[];
}

/** `/api/entity` 里资料卡读到的那些字段。 */
export interface EntityHeroData {
  profile_edit?: ProfileEditValues;
  favorite?: boolean;
  /** 这位名下还在排队或正在跑的资料补全。 */
  pending_work?: PendingWorkItem[];
  company_profile?: Partial<Record<'legal_name' | 'founded' | 'launched' | 'country' | 'location' | 'operator' | 'parent' | 'group' | 'distributor', { value: string; source_url?: string; evidence?: string }>>;
  identity_labels?: string[];
  /** 与 `identity_labels` 一一对应的分类 id，按它取译文。 */
  identity_categories?: string[];
  external_refs?: { provider: string; external_kind: string; external_id: string }[];
  related_identities?: { id: number; kind: string; canonical_name: string; relation: string }[];
  id: number;
  canonical_name: string;
  aliases?: string[];
  display_aliases?: string[];
  name_display?: {
    choices: Record<'zh-CN' | 'ja', { value: string; label: string }[]>;
    groups: Record<'zh-CN' | 'ja', HeroNameGroups>;
  };
  user_aliases?: string[];
  asset_count: number;
  member_count?: number;
  labels?: unknown[];
  maker?: { name: string; id?: number } | null;
  agency?: { canonical_name: string; id?: number } | null;
  metadata?: { agency?: { name?: string } | null; user_profile_description?: string } | null;
  links?: HeroLink[];
  entry_links?: HeroEntryLink[];
  related_performers?: HeroCostar[];
  feed?: { following: boolean } | null;
  follow?: HeroFollow | null;
  profile?: HeroProfile | null;
  name_groups?: HeroNameGroups | null;
}

/** 写操作与站内跳转都归壳。 */
export interface EntityHeroActions {
  /** 站内跳转，走遗留路由的同一个入口。 */
  openEntity(kind: string, name: string): void;
  /** 打开贡献中文名的表单。 */
  contributeName?: () => void;
  /** 打开「合并重复档案」弹层。 */
  mergeDuplicate?: () => void;
  /** 确认后删除当前档案并返回名册。 */
  deleteProfile?: () => void;
  /** 订阅或取消订阅新作。失败时壳已发过失败回执，这里会收到抛出的错误。 */
  follow(on: boolean): Promise<void>;
  /** 刚订上：等服务端这一轮拉取跑完，再把新作那一行重取一遍。 */
  refreshFeedAfterCheck(): void;
  /** 新作卡上的「不想看」「标为已看过」。 */
  feedAction(id: number, action: string): Promise<void>;
  /** 换完头像：重进这一页，头像索引在服务端已经换过。 */
  avatarPicked(): void;
  /** 看这一位名下来源的更新：本人的切到这一页的在线视图，别的作者键去关注页只看那一位。 */
  openFollowAuthor(key: string): void;
  /** 「是同一个人」：把同名的那组关注作者绑到这位名下。失败时壳已发过失败回执。 */
  confirmFollowAuthor(key: string, name: string): Promise<void>;
}

/** 仍由遗留层拼的那几段 HTML 与接线。 */
export interface EntityHeroHelpers {
  /** 大位那张图（`entityFaceImg`）：取不到就是空串，首字母垫底。 */
  portraitImg(): string;
  /** 横滚行接上拖动与滚轮（`wireDrag`）。 */
  wireScroller(row: Element | null): void;
  /** 新作那一行：拖动、滚轮，按设置接自动滚动。 */
  wireFeedRow(row: Element | null): void;
  /** 操作回执（`actionReceipt`），给了 `undo` 就带一颗撤销键。 */
  receipt(message: string, options?: { undo?: () => Promise<void> }): void;
}

export interface EntityHeroProps {
  kind: string;
  /** 地址栏上的那个名字：首字母垫底取它，和骨架同一个字。 */
  name: string;
  entity: EntityHeroData;
  /** 这一页的新作（`feed-new/feed-new.ts` 取回来的条目与壳拼好的整行 HTML）。 */
  feedNew: FeedNew | null;
  feedError?: string;
  retryFeed?(): void;
  /** 壳在 `#index` 里留给新作那一行的 `section.feednew[data-feed-new]`。 */
  feedHost: HTMLElement | null;
  /** 这一页是不是 JAV 语境（`entityJavLayout`）。 */
  jav: boolean;
  actions: EntityHeroActions;
  helpers: EntityHeroHelpers;
}

export const FACT_TAGS_SHOWN = 4;

/** 公司页（厂牌、事务所）的门面是它自己的标识，方框；人是圆框，右下角有换头像的入口。 */
export const isCompany = (kind: string) => kind === 'studio' || kind === 'agency';

export const entityFeedTip = (on: boolean) => on
  ? t('catalog:entityHero.newReleasesOnTip')
  : t('catalog:entityHero.subscribeNewReleases');

/** 当前语言的可选艺名，统称只保留一项；值仍指向已登记的名称。 */
export function nameChoices(entity: EntityHeroData, language: 'zh-CN' | 'ja' = 'zh-CN'): { value: string; label: string }[] {
  if (entity.name_display) return entity.name_display.choices[language];
  return [entity.canonical_name, ...(entity.aliases || [])]
    .filter((option, index, all) => option && all.indexOf(option) === index)
    .map(value => ({ value, label: value }));
}

/** 事务所：有实体时给去处，只有 `metadata.agency` 时只写名字（那是采到的原文，还没有对应身份）。 */
export function agencyOf(entity: EntityHeroData): { name: string; linked: boolean; id?: number } | null {
  if (entity.agency) return { name: entity.agency.canonical_name, linked: true, id: entity.agency.id };
  const name = entity.metadata?.agency?.name || '';
  return name ? { name, linked: false } : null;
}

/** 女优页外链一律是纯图标，名字只在 title 和读屏文字里。链到她所属事务所的那条（NAX 的
 *  label 就是 `New Actor eXperience`）写「<事务所> 官方资料」：图标看不出那是她的官方档案页。 */
export function performerLinkName(link: HeroLink, agency: string): string {
  const text = officialLinkText(link, 'performer'), home = foldName(agency);
  const own = home && [link.label, text].map(foldName).some((said) => said && (home.includes(said) || said.includes(home)));
  return own ? t('catalog:entityFacts.agencyProfile', { agency }) : (text || linkLabel(link.label));
}

/** 链接前那枚圆标：常见社媒走雪碧图里的品牌字形，其余取服务端合成的站点圆标，取不到露出地球。 */
type BundledLinkMark = { brand: string } | { site: string };
export type LinkMark = BundledLinkMark | { globe: true };

const PROFILE_SITE_ICONS = [
  ['minnano-av', ['minnano-av.com']],
  ['javdb', ['javdb.com']],
  ['missav', ['missav.com', 'missav.ws']],
  ['github', ['github.com']],
] as const;

export function bundledProfileLinkMark(url: string): BundledLinkMark | null {
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) return null;
  const brand = brandIcon(url);
  if (brand) return { brand };
  const hostname = new URL(url).hostname.replace(/\.$/, '');
  const source = PROFILE_SITE_ICONS.find(([, domains]) =>
    domains.some(domain => hostname === domain || hostname.endsWith('.' + domain)))?.[0];
  return source ? { site: `/site-icon/${source}.png` } : null;
}

export type LinkView =
  | { type: 'icon'; url: string; title: string; mark: LinkMark }
  | { type: 'gone'; title: string }
  | { type: 'private'; label: string; sources?: string[] }
  | { type: 'url'; url: string; title: string; text: string; mark: LinkMark };

/** 外链那一排：外部入口里的 `pill` 排最前，其后是数据库里的链接。
 *
 *  社媒收成纯图标，公司页的官网保留名字；女优页连官网也是图标，右边多了一张资料表，名字那一栏
 *  放不下一排带字的按钮。已隐退女优的失效链接留在原位、不可点，也不取站点图标。 */
export function heroLinks(entity: EntityHeroData, kind: string): LinkView[] {
  const agency = agencyOf(entity)?.name || '';
  const pills: LinkView[] = (entity.entry_links || []).filter((x) => x.slot === 'pill')
    .map((x) => ({ type: 'icon', url: x.url, title: x.label, mark: { brand: x.mark || '' } }));
  const names = [entity.canonical_name, ...(entity.aliases || [])];
  const links = (entity.links || []).map((x): LinkView => {
    if (x.gone) {
      const why = x.retired_year ? t('catalog:entityFacts.retiredIn', { year: x.retired_year }) : t('catalog:entityFacts.linkDead');
      return { type: 'gone', title: `${performerLinkName(x, agency)} · ${why}` };
    }
    const url = x.url || '';
    if (!(x.clickable && /^https?:\/\//i.test(url))) return { type: 'private', label: linkLabel(x.label) || x.hostname || t('catalog:entityFacts.onFile') };
    const mark: LinkMark = bundledProfileLinkMark(url) ?? (x.link_id ? { site: linkMarkUrl(x) } : { globe: true });
    if (isPersonEntity(kind) && x.link_kind !== 'social') {
      return { type: 'icon', url, title: performerLinkName(x, agency), mark };
    }
    if (x.link_kind === 'social') {
      return { type: 'icon', url, title: linkLabel(x.label), mark };
    }
    return { type: 'url', url, title: linkLabel(x.label), text: officialLinkText(x, kind, names), mark };
  });
  return [...pills, ...foldPrivate(links)];
}

/** 不公开的来源点不开，只是「记过这么一处」：两处以上收成排在末尾的一枚「N 个不公开来源」，
 *  各处的名字进 title。夹在图标中间一处占一整行，会把一排图标外链切成好几段。 */
function foldPrivate(links: LinkView[]): LinkView[] {
  const hidden = links.filter((link): link is Extract<LinkView, { type: 'private' }> => link.type === 'private');
  if (hidden.length < 2) return links;
  return [
    ...links.filter((link) => link.type !== 'private'),
    { type: 'private', label: t('catalog:entityFacts.privateSources', { count: hidden.length }), sources: hidden.map((link) => link.label) },
  ];
}

/** 看片的那一行：站点自己的横向标识。 */
export const entryMarks = (entity: EntityHeroData) => (entity.entry_links || []).filter((x) => x.slot === 'mark');

export interface FactRow {
  glyph: string;
  label: string;
  /** 行内的几段：`num` 等宽数字，`sub` 次级字色。 */
  parts: { text: string; tone: 'num' | 'sub' | 'plain' }[];
  /** 出道片名常有四五十个字，单行截断，全名放在 title 里。 */
  clip?: string | undefined;
  tags?: string[] | undefined;
}

/** 公司资料每格表达独立事实；没有数据的格子不显示。 */
export function companyFactRows(profile: EntityHeroData['company_profile']): FactRow[] {
  const fields = [
    ['legal_name', t('catalog:entityFacts.companyName'), 'briefcase'], ['founded', t('catalog:entityFacts.founded'), 'calendar'],
    ['launched', t('catalog:entityFacts.launched'), 'flag'], ['country', t('catalog:entityFacts.country'), 'globe'],
    ['location', t('catalog:entityFacts.location'), 'globe'], ['operator', t('catalog:entityFacts.operator'), 'briefcase'], ['parent', t('catalog:entityFacts.parent'), 'briefcase'],
    ['group', t('catalog:entityFacts.group'), 'briefcase'], ['distributor', t('catalog:entityFacts.distributor'), 'film'],
  ] as const;
  return fields.flatMap(([key, label, glyph]) => profile?.[key]?.value?.trim()
    ? [{ label, glyph, parts: [{ text: profile[key]!.value, tone: 'plain' as const }] }]
    : []);
}

/** 资料表的五项：生日、身材、出道、生涯、标签。有哪项画哪项。仍在活跃的写「至今」。 */
export function factRows(p: HeroProfile | null | undefined): FactRow[] {
  if (!p) return [];
  const rows: FactRow[] = [];
  // 年龄由服务端按生日算、与生日成对下发；只拿到生日时那一行只写生日。
  if (p.birth_date) rows.push({ glyph: 'cake', label: t('catalog:entityFacts.birthday'), parts: [
    { text: p.birth_date, tone: 'num' },
    ...(Number.isFinite(p.age) ? [{ text: t('catalog:entityFacts.age', { age: p.age }), tone: 'sub' as const }] : [])] });
  const size = ([['T', p.height], ['B', p.bust], ['W', p.waist], ['H', p.hip]] as const)
    .filter(([, value]) => value).map(([letter, value]) => `${letter}${value}`).join(' · ');
  const cup = p.cup ? `${size ? '· ' : ''}${t('catalog:entityFacts.cup', { cup: p.cup })}` : '';
  if (size || cup) rows.push({ glyph: 'ruler', label: t('catalog:entityFacts.measurements'), parts: [
    ...(size ? [{ text: size, tone: 'num' as const }] : []), ...(cup ? [{ text: cup, tone: 'sub' as const }] : [])] });
  if (p.debut_date || p.debut_title) rows.push({ glyph: 'flag', label: t('catalog:entityFacts.debut'), clip: p.debut_title || undefined, parts: [
    ...(p.debut_date ? [{ text: p.debut_date, tone: 'num' as const }] : []),
    ...(p.debut_title ? [{ text: p.debut_title, tone: 'sub' as const }] : [])] });
  const active = p.active || {};
  if (active.from) rows.push({ glyph: 'calendar-range', label: t('catalog:entityFacts.career'), parts: [{
    text: active.ongoing ? t('catalog:entityFacts.careerOngoing', { from: active.from })
      : active.to ? `${active.from} – ${active.to}` : String(active.from), tone: 'num' }] });
  if ((p.tags || []).length) rows.push({ glyph: 'tags', label: t('catalog:shared.tags'), parts: [], tags: p.tags });
  return rows;
}

/** 公司页名字下面那一行先列几个别名，余下的收进「+N」。 */
export const COMPANY_ALIASES_SHOWN = 3;

/** 标签那一格只列前几个，余下的收进「+N」；只多出一个时直接列出来，「+1」和那一个标签一样宽。
 *  公司别名按 `COMPANY_ALIASES_SHOWN` 用同一条规则。 */
export function shownTags(tags: string[], limit = FACT_TAGS_SHOWN): { shown: string[]; rest: number } {
  const cut = tags.length > limit + 1 ? limit : tags.length;
  return { shown: tags.slice(0, cut), rest: tags.length - cut };
}

/** 名字下面那一行的别名：读音在最前，接着是前几个名义，余下的收进「+N」。 */
export function nameLine(groups: HeroNameGroups | null | undefined): { names: string[]; rest: number; total: number } | null {
  if (!groups) return null;
  const shown = groups.shown || [];
  const names = [groups.reading || '', ...shown].filter(Boolean);
  const rest = (groups.total || 0) - shown.length;
  return names.length || rest > 0 ? { names, rest, total: groups.total || 0 } : null;
}
