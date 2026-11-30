import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Heading, Radio, RadioGroup } from 'react-aria-components';
import { RiArrowRightLine, RiCloseLine, RiRestartLine, RiSettings3Line } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { LinkButton } from '@/components/base/buttons/link-button';
import { Input } from '@/components/base/input/input';
import { Select, SelectItem } from '@/components/base/select/select';
import { Switch } from '@/components/base/switch/switch';
import { Textarea } from '@/components/base/textarea/textarea';
import { cx } from '@/utils/cx';
import { INTERFACE_LANGUAGES, interfaceLanguage, t } from '../../i18n';
import { ModalFrame } from '../components/modal-frame';
import { AssistantAvatar, AssistantMascot } from './assistant-mascot';
import { AVATAR_COLORS, AVATAR_EXPRESSIONS, AVATAR_SHAPES, DEFAULT_ASSISTANT_AVATAR, isDefaultAssistantAvatar, type AssistantProfile } from './assistant-profile';
import { assistantCopy } from './assistant-workspace';

const namespace = 'catalog.libraryAssistant.profile.';
const copy = (key: string) => assistantCopy('profile.' + key);
const heading = () => assistantCopy('agentSettings');
const group = 'rounded-2xl bg-background-secondary-default';

export function AssistantSettings({ profile, update, disabled, canConfigure }: {
  profile: AssistantProfile; update(change: Partial<AssistantProfile>): void;
  disabled: boolean; canConfigure: boolean;
}) {
  const [open, setOpen] = useState(false);
  const languages = new Intl.DisplayNames([interfaceLanguage], { type: 'language' });
  return <>
    <Button type="button" variant="secondary" iconOnly size="small" leadingIcon={RiSettings3Line}
      data-ai-button="round" aria-label={heading()} title={heading()} aria-haspopup="dialog" disabled={disabled}
      onClick={() => setOpen(true)} />
    <ModalFrame width="form" side="right" isOpen={open} onOpenChange={setOpen} fitVisualViewport
      surfaceData={{ 'data-ai-agent-settings': '' }}>
      <header className="sticky top-0 z-10 flex items-center justify-center bg-background-full px-14 py-4">
        <Heading slot="title" className="m-0 text-headline-semibold text-text-primary"
          data-copy-key="catalog.libraryAssistant.agentSettings">{heading()}</Heading>
        <Button type="button" iconOnly size="small" variant="secondary" leadingIcon={RiCloseLine}
          className="absolute end-4" data-ai-button="round" aria-label={t('catalog:shared.close')} onClick={() => setOpen(false)} />
      </header>
      <div className="flex min-w-0 flex-col gap-4 px-4 pb-6">
        <AvatarEditor profile={profile} update={update} />
        <div className={group} data-ai-profile-fields="">
          <ProfileRow field="name">
            <Input size="small" className="w-full" aria-label={copy('name')} placeholder={assistantCopy('help.assistant')}
              value={profile.name} onChange={name => update({ name })} maxLength={40} />
          </ProfileRow>
          <ProfileRow field="tag">
            <Input size="small" className="w-full" aria-label={copy('tag')} value={profile.tag}
              onChange={tag => update({ tag })} maxLength={40} />
          </ProfileRow>
          <ProfileRow field="description">
            <Textarea size="small" className="w-full"
              aria-label={copy('description')} value={profile.description}
              onChange={description => update({ description })} maxLength={240} rows={2} resize="none" />
          </ProfileRow>
        </div>
        <div className={group}>
          <ProfileRow field="language">
            <Select size="sm" aria-label={copy('language')} selectedKey={profile.language}
              onSelectionChange={key => { if (key === 'auto' || INTERFACE_LANGUAGES.includes(key as typeof INTERFACE_LANGUAGES[number])) {
                update({ language: key as AssistantProfile['language'] });
              } }}>
              <SelectItem id="auto">{copy('auto')}</SelectItem>
              {INTERFACE_LANGUAGES.map(id => <SelectItem key={id} id={id}>{languages.of(id) ?? id}</SelectItem>)}
            </Select>
          </ProfileRow>
          <ProfileRow field="notifications" description="notifyHint">
            <Switch size="sm" isSelected={profile.notify} aria-label={copy('notifications')}
              onChange={notify => update({ notify })} />
          </ProfileRow>
        </div>
        {canConfigure ? <LinkButton href="/settings/ai#ai-prompts" size="small" trailingIcon={RiArrowRightLine}
          className="min-h-8 self-start" data-copy-interact="">
          <span data-copy-key="settings.aiLibrary.prompts.title">{t('settings:aiLibrary.prompts.title')}</span>
        </LinkButton> : null}
      </div>
    </ModalFrame>
  </>;
}

function ProfileRow({ field, description, children }: { field: string; description?: string; children: ReactNode }) {
  return <div data-ai-profile-row={field} className="relative flex min-w-0 items-start justify-between gap-3 p-3">
    <div className="flex min-w-0 flex-col justify-center self-stretch">
      <span data-copy-key={namespace + field} className="text-body-regular text-text-primary">{copy(field)}</span>
      {description ? <span data-copy-key={namespace + description} className="text-caption-1-regular text-text-secondary">
        {copy(description)}
      </span> : null}
    </div>
    <div data-ai-profile-control="" className={cx('flex min-w-0 justify-end [&>*]:min-w-0', description ? 'shrink-0' : 'basis-2/3')}>{children}</div>
  </div>;
}

const avatarChoice = 'flex cursor-pointer items-center justify-center rounded-xl outline-none'
  + ' hover:bg-background-primary-hover data-selected:bg-background-primary-hover'
  + ' data-selected:ring-1 data-selected:ring-border-button-default data-focus-visible:ring-2 data-focus-visible:ring-border-focus-ring';

const expressionRadius = 29;
const shapeRadius = 50;
const wheelPixelsPerOption = 144;
const orbitSize = { expression: AVATAR_EXPRESSIONS.length, shape: AVATAR_SHAPES.length };
const wrap = (value: number, count: number) => (value % count + count) % count;

function AvatarEditor({ profile, update }: {
  profile: AssistantProfile; update(change: Partial<AssistantProfile>): void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(() => ({ expression: 0, shape: AVATAR_SHAPES.indexOf(profile.shape) }));
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let gesture: { ring: keyof typeof orbitSize | undefined; x: number; y: number; time: number } | undefined;
    const rotate = (event: WheelEvent) => {
      if (event.ctrlKey || !event.cancelable) return;
      const { left, top, width } = element.getBoundingClientRect();
      const x = (event.clientX - left) * 100 / width - 50;
      const y = (event.clientY - top) * 100 / width - 40;
      const radius = Math.hypot(x, y);
      const hit = Math.abs(radius - expressionRadius) <= 8 ? 'expression'
        : y >= 15 && Math.abs(radius - shapeRadius) <= 9 ? 'shape' : undefined;
      // The drawer can move under a stationary pointer during native scrolling.
      const continuing = gesture && event.timeStamp - gesture.time < 160
        && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 6;
      const ring = continuing ? gesture?.ring : hit;
      gesture = { ring, x: event.clientX, y: event.clientY, time: event.timeStamp };
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!ring || !delta) return;
      event.preventDefault();
      const pixels = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? delta * 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? delta * width : delta;
      setRotation(current => ({
        ...current,
        [ring]: wrap(current[ring] + pixels / wheelPixelsPerOption, orbitSize[ring]),
      }));
    };
    element.addEventListener('wheel', rotate, { passive: false });
    return () => element.removeEventListener('wheel', rotate);
  }, []);
  return <div className="flex min-w-0 flex-col items-center gap-2">
    <div ref={stage} data-ai-avatar-stage="">
      <AssistantMascot look={profile} large label={assistantCopy('playMascot')} />
      <RadioGroup data-ai-avatar-expressions="" aria-label={copy('expression')} value={profile.expression}
        onChange={expression => update({ expression: expression as AssistantProfile['expression'] })}>
        {AVATAR_EXPRESSIONS.map((expression, index) => {
          const angle = (index + rotation.expression) * 2 * Math.PI / orbitSize.expression - Math.PI / 2;
          const name = copy('expressions.' + expression);
          return <Radio key={expression} value={expression} aria-label={name}
            style={{ '--avatar-x': (50 + expressionRadius * Math.cos(angle)) + 'cqw',
              '--avatar-y': (40 + expressionRadius * Math.sin(angle)) + 'cqw' } as CSSProperties} data-ai-avatar-expression=""
            className={cx(avatarChoice, 'rounded-full')}>
            <span className="size-full" title={name}>
              <AssistantAvatar look={{ ...profile, shape: 'orb', expression }} />
            </span>
          </Radio>;
        })}
      </RadioGroup>
      <AvatarShapeRing profile={profile} update={update} center={rotation.shape}
        setCenter={shape => setRotation(current => ({ ...current, shape }))} />
    </div>
    <RadioGroup aria-label={copy('color')} orientation="horizontal" value={profile.color}
      onChange={color => update({ color: color as AssistantProfile['color'] })}
      className="flex max-w-full flex-wrap justify-center gap-0.5 rounded-full bg-background-primary-default p-1.5">
      {AVATAR_COLORS.map(color => {
        const name = copy('colors.' + color);
        return <Radio key={color} value={color} aria-label={name} className={cx(avatarChoice, 'size-7 rounded-full')}>
          <span data-ai-avatar-swatch="" data-ai-avatar-color={color} title={name} className="size-6 rounded-full" />
        </Radio>;
      })}
    </RadioGroup>
    {!isDefaultAssistantAvatar(profile) ? <Button type="button" size="xs" variant="ghost" leadingIcon={RiRestartLine}
      data-ai-button="footer" data-copy-interact="" onClick={event => {
        if (event.altKey) return;
        update(DEFAULT_ASSISTANT_AVATAR);
        setRotation({ expression: 0, shape: AVATAR_SHAPES.indexOf(DEFAULT_ASSISTANT_AVATAR.shape) });
      }}>
      <span data-copy-key={namespace + 'resetAvatar'}>{copy('resetAvatar')}</span>
    </Button> : null}
  </div>;
}

function AvatarShapeRing({ profile, update, center, setCenter }: {
  profile: AssistantProfile; update(change: Partial<AssistantProfile>): void;
  center: number; setCenter(center: number): void;
}) {
  const count = orbitSize.shape;
  return <RadioGroup data-ai-avatar-shapes="" aria-label={copy('shape')} orientation="horizontal"
    value={profile.shape} onChange={value => {
      const shape = value as AssistantProfile['shape'];
      setCenter(AVATAR_SHAPES.indexOf(shape));
      update({ shape });
    }}>
    {AVATAR_SHAPES.map((shape, index) => {
      const slot = wrap(index - center + count / 2, count) - count / 2;
      const angle = Math.PI / 2 - slot * Math.PI / 9;
      const opacity = Math.min(1, Math.max(0, 3.8 - Math.abs(slot)));
      const name = copy('shapes.' + shape);
      return <Radio key={shape} value={shape} aria-label={name}
        data-ai-avatar-shape="" data-off-arc={opacity === 0 || undefined}
        onFocus={() => { if (opacity === 0) setCenter(index); }}
        style={{ '--avatar-x': (50 + shapeRadius * Math.cos(angle)) + 'cqw',
          '--avatar-y': (40 + shapeRadius * Math.sin(angle)) + 'cqw', '--avatar-opacity': opacity } as CSSProperties} className={avatarChoice}>
        <span className="size-full p-0.5" title={name}>
          <AssistantAvatar look={{ ...profile, shape }} showExpression={false} />
        </span>
      </Radio>;
    })}
  </RadioGroup>;
}
