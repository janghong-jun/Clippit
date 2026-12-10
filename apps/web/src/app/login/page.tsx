import { Suspense } from 'react';
import { LoadingFallback } from '@/components/LoadingFallback';
import { LoginClient } from './LoginClient';

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <LoginClient />
    </Suspense>
  );
}
