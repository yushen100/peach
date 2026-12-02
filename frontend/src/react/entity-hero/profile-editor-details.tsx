import { randomId } from '../../core/random-id';
import { Button } from '@/components/base/buttons/button';
import { IconButton } from '@/components/base/buttons/icon-button';
import { Input } from '@/components/base/input/input';
import { Textarea } from '@/components/base/textarea/textarea';
import { Disclosure } from '../settings/section';
import { MarkImage, SiteMark } from '../components/site-mark';
import { spriteGlyph } from '../components/sprite-glyph';
import { t } from '../../i18n';
import { bundledProfileLinkMark } from './entity-hero';

type Link = { label: string; url: string };
export interface ProfileEditValues {
  revision: string;
  fields: Record<string, string | number | string[] | null>;
  links: Record<string, Link>;
}

export const profileText = (value: ProfileEditValues['fields'][string] | undefined) =>
  Array.isArray(value) ? value.join('\n') : String(value ?? '');

const people = ['kana', 'romaji', 'birth_date', 'height_cm', 'bust_cm', 'waist_cm', 'hip_cm', 'cup', 'blood_type',
  'birthplace', 'hobbies', 'debut_year', 'active_until', 'debut_date', 'debut_title', 'blog_url', 'site_url', 'tags'];
const company = ['legal_name', 'founded', 'launched', 'country', 'location', 'operator', 'parent', 'group', 'distributor'];
const msg = (key: string) => t(`catalog:profileEditor.${key}`);
const localLabel = (key: string) => <span data-copy-key={`catalog.profileEditor.${key}`}>{msg(key)}</span>;
const Trash = spriteGlyph('trash');
const panel = 'min-w-0 rounded-xl bg-background-secondary-default px-3 py-2.5';

function LinkMark({ url, originalUrl, identity }: { url: string; originalUrl?: string; identity: string }) {
  const bundled = bundledProfileLinkMark(url);
  if (bundled) {
    if ('brand' in bundled) {
      const Brand = spriteGlyph(bundled.brand);
      return <Brand className="size-(--icon-inline) rounded-sm" />;
    }
    return <MarkImage src={bundled.site} />;
  }
  if (url !== originalUrl || !/^https?:\/\//i.test(url) || !URL.canParse(url)) return <MarkImage src="" />;
  const hostname = new URL(url).hostname;
  const linkId = identity.startsWith('link:') ? Number(identity.slice(5)) : 0;
  return linkId ? <SiteMark linkId={linkId} /> : <SiteMark domain={hostname} />;
}

export function ProfileEditorDetails({ kind, values, originalLinks, disabled, onField, onLink, onRemove }: {
  kind: string; values: ProfileEditValues; originalLinks: ProfileEditValues['links']; disabled: boolean;
  onField(field: string, value: string): void; onLink(key: string, value: Link): void; onRemove(key: string): void;
}) {
  const fields = kind === 'performer' || kind === 'creator' ? people : kind === 'studio' || kind === 'agency' ? company : [];
  const links = Object.entries(values.links);
  return <>
    {fields.length ? <div data-profile-source-fields="" className={panel}>
      <Disclosure trailing summary={localLabel('sourceDetails')}>
      <div className="flex min-w-0 flex-wrap gap-3">
        {fields.map(field => field === 'tags'
          ? <div key={field} className="w-full"><Textarea label={localLabel(`fields.${field}`)}
            value={profileText(values.fields[field])} isDisabled={disabled} onChange={value => onField(field, value)} /></div>
          : <div key={field} data-profile-source-field="" className="min-w-0 basis-full sm:grow">
            <Input label={localLabel(`fields.${field}`)} value={profileText(values.fields[field])}
              isDisabled={disabled} onChange={value => onField(field, value)} />
          </div>)}
      </div>
      </Disclosure>
    </div> : null}
    {kind !== 'tag' ? <div data-profile-links="" className={panel}>
      <Disclosure trailing summary={localLabel('links')}>
      <div className="flex min-w-0 flex-col gap-2">
        {links.map(([key, link]) => <div key={key} data-profile-link="" className="flex min-w-0 items-center gap-2 rounded-lg bg-background-primary-default p-2">
          <span data-profile-link-mark="" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background-tertiary-default">
            <LinkMark url={link.url} originalUrl={originalLinks[key]?.url} identity={key} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
            <div className="min-w-0 sm:flex-1"><Input aria-label={msg('linkName')} placeholder={msg('linkName')} value={link.label} isDisabled={disabled}
              onChange={label => onLink(key, { ...link, label })} /></div>
            <div className="min-w-0 sm:flex-2"><Input aria-label={msg('linkAddress')} placeholder={msg('linkAddress')} value={link.url} isDisabled={disabled}
              onChange={url => onLink(key, { ...link, url })} /></div>
          </div>
          <IconButton icon={Trash} size="small" aria-label={msg('removeLink')} title={msg('removeLink')}
            disabled={disabled || !link.url && !key.startsWith('user:')} onClick={() => onRemove(key)} />
        </div>)}
        <Button data-copy-interact="" variant="secondary" size="small" className="self-start" disabled={disabled}
          onClick={() => onLink(`user:${randomId()}`, { label: '', url: '' })}>{localLabel('addLink')}</Button>
      </div>
      </Disclosure>
    </div> : null}
  </>;
}
