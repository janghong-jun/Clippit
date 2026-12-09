'use client';

import { useAppSelector } from '@clippit/store';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { type ReactNode, useEffect, useSyncExternalStore } from 'react';
import styles from './AuthGuard.module.scss';

function AuthGuardFallback() {
  return (
    <div className={styles.skeleton} role="status" aria-live="polite">
      불러오는 중…
    </div>
  );
}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const isClient = useIsClient();
  const status = useAppSelector(s => s.auth.status);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!isClient || status !== 'anonymous') return;
    const query = searchParams.toString();
    const returnTo = query ? `${pathname}?${query}` : pathname;
    router.replace(`/login?returnTo=${encodeURIComponent(returnTo)}`);
  }, [isClient, status, pathname, router, searchParams]);

  if (!isClient || status !== 'authenticated') {
    return <AuthGuardFallback />;
  }

  return children;
}
