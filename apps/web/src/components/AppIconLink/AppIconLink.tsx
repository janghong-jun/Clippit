import { iconButtonStyles } from '@clippit/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';

type AppIconLinkProps = {
  href: string;
  label: string;
  variant?: 'ghost' | 'danger';
  className?: string;
  children: ReactNode;
};

export function AppIconLink({
  href,
  label,
  variant = 'ghost',
  className,
  children,
}: AppIconLinkProps) {
  const styles = iconButtonStyles;
  return (
    <Link
      href={href}
      className={[styles.iconButton, styles[variant], className].filter(Boolean).join(' ')}
      aria-label={label}
      title={label}
    >
      {children}
      <span className={styles.tooltip} role="tooltip">
        {label}
      </span>
    </Link>
  );
}
