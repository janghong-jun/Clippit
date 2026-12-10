import { Suspense } from 'react';
import { LoadingFallback } from '@/components/LoadingFallback';
import { AuthCallbackClient } from './AuthCallbackClient';

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<LoadingFallback label="로그인 처리 중" />}>
      <AuthCallbackClient />
    </Suspense>
  );
}
