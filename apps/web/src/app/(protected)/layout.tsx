import { Suspense, type ReactNode } from 'react';
import { AppShell } from '@/components/AppShell/AppShell';
import { AuthGuard } from '@/components/AuthGuard/AuthGuard';
import { LoadingFallback } from '@/components/LoadingFallback';
import { PageTransition } from '@/components/PageTransition/PageTransition';
import { CategoriesHydrator } from '@/features/categories/CategoriesHydrator';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <AuthGuard>
        <CategoriesHydrator>
          <AppShell>
            <PageTransition>{children}</PageTransition>
          </AppShell>
        </CategoriesHydrator>
      </AuthGuard>
    </Suspense>
  );
}
