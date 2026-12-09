'use client';

import { iconButtonStyles } from '@clippit/ui';
import { IconBack } from '@/components/icons/Icons';
import { GuardedLink } from '@/components/GuardedLink/GuardedLink';

type GuardedIconBackProps = {
  href: string;
  label: string;
  isDirty: boolean;
};

export function GuardedIconBack({ href, label, isDirty }: GuardedIconBackProps) {
  const styles = iconButtonStyles;
  return (
    <GuardedLink
      href={href}
      isDirty={isDirty}
      className={[styles.iconButton, styles.ghost].join(' ')}
      aria-label={label}
      title={label}
    >
      <IconBack width={22} height={22} />
      <span className={styles.tooltip} role="tooltip">
        {label}
      </span>
    </GuardedLink>
  );
}
