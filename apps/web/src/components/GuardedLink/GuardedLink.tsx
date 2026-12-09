'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, MouseEvent } from 'react';
import { useFormLeaveGuard } from '@/hooks/useFormLeaveGuard';

type GuardedLinkProps = ComponentProps<typeof Link> & {
  isDirty: boolean;
  confirmMessage?: string;
};

export function GuardedLink({ isDirty, confirmMessage, href, onClick, ...rest }: GuardedLinkProps) {
  const { confirmLeave } = useFormLeaveGuard(isDirty, confirmMessage);
  const router = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (!confirmLeave()) {
      event.preventDefault();
      return;
    }
    if (rest.replace) {
      event.preventDefault();
      router.replace(typeof href === 'string' ? href : (href.pathname ?? '/'));
    }
  };

  return <Link href={href} onClick={handleClick} {...rest} />;
}
