import { Suspense, type ReactNode } from 'react';
import { AuthGuard } from '@/components/AuthGuard/AuthGuard';
import { PageTransition } from '@/components/PageTransition/PageTransition';
import { CategoriesHydrator } from '@/features/categories/CategoriesHydrator';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main id="main-content" role="status">
          불러오는 중…
        </main>
      }
    >
      <AuthGuard>
        <CategoriesHydrator>
          <PageTransition>{children}</PageTransition>
        </CategoriesHydrator>
      </AuthGuard>
    </Suspense>
  );
}
