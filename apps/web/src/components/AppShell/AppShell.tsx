'use client';

import { useAppSelector } from '@clippit/store';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { APP_FIXED_CTA_PORTAL_ID } from '@/components/app-cta-portal';
import { ContextFab } from '@/components/ContextFab/ContextFab';
import { IconFolder, IconHome, IconLayers, IconSettings } from '@/components/icons/Icons';

const NAV = [
  { href: '/', label: '라이브러리', icon: IconHome, match: (p: string) => p === '/' },
  {
    href: '/videos',
    label: '전체 영상',
    icon: IconLayers,
    match: (p: string) => p === '/videos',
  },
  {
    href: '/categories',
    label: '컬렉션',
    icon: IconFolder,
    match: (p: string) => p.startsWith('/categories') || p.startsWith('/category'),
  },
  {
    href: '/settings',
    label: '설정',
    icon: IconSettings,
    match: (p: string) => p.startsWith('/settings'),
  },
] as const;

/** 하단 고정 CTA(ScreenLayout) — FAB 없이 탭 위만 확보 */
function usesFooterCtaShell(pathname: string): boolean {
  if (pathname === '/category/new') return true;
  if (/^\/link\/[^/]+(\/(edit|delete))?$/.test(pathname)) return true;
  if (/^\/category\/[^/]+\/(edit|delete|link\/new)$/.test(pathname)) return true;
  if (pathname === '/settings/delete') return true;
  return false;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const displayName = useAppSelector(s => s.auth.displayName);
  const inFooterCtaShell = usesFooterCtaShell(pathname);

  return (
    <div
      className={['app-shell', inFooterCtaShell ? 'app-shell--form' : ''].filter(Boolean).join(' ')}
    >
      <aside className="app-shell__sidebar" aria-label="라이브러리 메뉴">
        <div className="app-shell__brand">
          <span className="app-shell__brand-mark" aria-hidden>
            C
          </span>
          <div>
            <p className="app-shell__brand-text">Clippit</p>
            <p className="app-shell__brand-tag">영상 컬렉션</p>
          </div>
        </div>
        <nav className="app-shell__nav">
          {NAV.map(item => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'app-shell__nav-link',
                  active ? 'app-shell__nav-link--active' : '',
                ].join(' ')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon width={20} height={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        {displayName ? <p className="app-shell__brand-sub">{displayName}</p> : null}
      </aside>

      <div className="app-shell__main">
        <div className="app-shell__content">{children}</div>
        <div id={APP_FIXED_CTA_PORTAL_ID} className="app-shell__cta-portal" />
      </div>

      <ContextFab />

      {inFooterCtaShell ? null : (
        <nav className="app-shell__bottom-nav" aria-label="하단 메뉴">
          {NAV.map(item => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'app-shell__bottom-link',
                  active ? 'app-shell__bottom-link--active' : '',
                ].join(' ')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon width={22} height={22} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
