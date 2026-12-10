'use client';

import { LoadingOverlay } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Supabase Hosted OAuth용 — 카카오는 /auth/kakao/callback (Route Handler) */
export function AuthCallbackClient() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login?error=auth_callback_failed');
  }, [router]);

  return <LoadingOverlay fullscreen label="로그인 페이지로 이동 중" />;
}
