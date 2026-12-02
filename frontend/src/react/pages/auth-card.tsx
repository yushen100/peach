import { cx } from '@/utils/cx';
/* 登录、首启与设备授权共用 BoardUI Auth Card 的标题、说明和表单分组。 */
import type { ReactNode } from 'react';

export function AuthCard({ title, lede, busy = false, compact = false, children }: {
  title: ReactNode;
  lede?: ReactNode;
  busy?: boolean;
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <main className="flex justify-center px-6 py-12 max-sm:px-4 max-sm:py-6">
      <section aria-labelledby="auth-card-title" aria-busy={busy || undefined}
        className={cx('flex w-full flex-col gap-6 rounded-3xl border border-border-button-default bg-background-secondary-default p-6 shadow-xs sm:p-8',
          compact ? 'max-w-100' : 'max-w-140')}>
        <header className="flex flex-col items-start gap-2">
          <img src="/peach-logo-128.png" srcSet="/peach-logo-64.png 64w, /peach-logo-128.png 128w" sizes="40px"
            alt="" width={40} height={40} decoding="async" className="mb-2 size-10 rounded-xl" />
          <h1 id="auth-card-title" className="text-title-2-medium text-text-primary">{title}</h1>
          {lede ? <p className="whitespace-pre-line text-body-2-regular text-text-secondary wrap-anywhere">{lede}</p> : null}
        </header>
        {children}
      </section>
    </main>
  );
}

/** 卡里的一组：上面一条分隔线，24px 留白。第一组紧跟卡头，不画线。 */
export function CardGroup({ first = false, labelledBy, children }: {
  first?: boolean;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy}
      className={first ? 'flex flex-col gap-4' : 'flex flex-col gap-4 border-t border-separator-border pt-6'}>
      {children}
    </section>
  );
}

/** 一级分组的标题。 */
export function GroupTitle({ id, children }: { id?: string; children: ReactNode }) {
  return <h2 id={id} className="text-body-semibold text-text-primary">{children}</h2>;
}
