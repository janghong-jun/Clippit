import { Suspense } from 'react';
import { AuthCallbackClient } from './AuthCallbackClient';

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<main role="status">로그인 처리 중…</main>}>
      <AuthCallbackClient />
    </Suspense>
  );
}
