import type { ReactNode } from 'react';

export type PageHeaderVariant = 'library' | 'toolbar' | 'panel';

export type PageHeaderProps = {
  title: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  /** panel: 커버·모자이크 등 */
  media?: ReactNode;
  /** panel: 모바일 하단 CTA (AppCtaBar inline 권장) */
  footer?: ReactNode;
  variant?: PageHeaderVariant;
  className?: string;
};

function resolveVariant(
  variant: PageHeaderVariant | undefined,
  leading: ReactNode | undefined,
  media: ReactNode | undefined
): PageHeaderVariant {
  if (variant) return variant;
  if (media) return 'panel';
  if (leading) return 'toolbar';
  return 'library';
}

export function PageHeader({
  title,
  leading,
  actions,
  eyebrow,
  subtitle,
  media,
  footer,
  variant,
  className,
}: PageHeaderProps) {
  const resolvedVariant = resolveVariant(variant, leading, media);
  const rootClass = ['page-header', className].filter(Boolean).join(' ');

  if (resolvedVariant === 'panel') {
    return (
      <header className={rootClass} data-variant="panel">
        <div className="page-header__panel-main">
          {leading ? <div className="page-header__leading">{leading}</div> : null}
          <div className="page-header__titles">
            <h1 className="page-header__title">{title}</h1>
            {subtitle ? <div className="page-header__subtitle">{subtitle}</div> : null}
          </div>
          {actions ? (
            <div className="page-header__actions" role="group" aria-label="화면 작업">
              {actions}
            </div>
          ) : null}
        </div>
        {footer}
      </header>
    );
  }

  return (
    <header className={rootClass} data-variant={resolvedVariant}>
      {leading ? <div className="page-header__leading">{leading}</div> : null}
      <div className="page-header__titles">
        {eyebrow ? <div className="page-header__eyebrow">{eyebrow}</div> : null}
        <h1 className="page-header__title">{title}</h1>
        {subtitle ? <div className="page-header__subtitle">{subtitle}</div> : null}
      </div>
      {actions ? (
        <div className="page-header__actions" role="group" aria-label="화면 작업">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
