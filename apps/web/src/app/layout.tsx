import type { Metadata } from 'next';
import { StoreProvider } from '@/providers/StoreProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Clippit — 유튜브 즐겨찾기',
  description: '카테고리별로 유튜브 링크를 모아두는 즐겨찾기',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <a href="#main-content" className="skip-link">
          본문 바로가기
        </a>
        <StoreProvider>
          <AuthProvider>
            <div className="app-shell">{children}</div>
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
