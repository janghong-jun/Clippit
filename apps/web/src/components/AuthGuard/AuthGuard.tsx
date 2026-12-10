'use client';

import { useAppSelector } from '@clippit/store';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { LoadingOverlay } from '@clippit/ui';
import { type ReactNode, useEffect, useSyncExternalStore } from 'react';

function AuthGuardFallback() {
  return <LoadingOverlay fullscreen />;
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
