import type { Metadata } from 'next';
import { AuthProvider } from '@/providers/AuthProvider';
import { StoreProvider } from '@/providers/StoreProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import './globals.scss';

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
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          본문 바로가기
        </a>
        <ThemeProvider>
          <StoreProvider>
            <AuthProvider>
              <div className="app-root">{children}</div>
            </AuthProvider>
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
