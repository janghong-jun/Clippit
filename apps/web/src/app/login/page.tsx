import { Suspense } from 'react';
import { LoginClient } from './LoginClient';

export default function LoginPage() {
  return (
    <Suspense fallback={<main role="status">불러오는 중…</main>}>
      <LoginClient />
    </Suspense>
  );
}
