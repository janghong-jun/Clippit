'use client';

import { useAppSelector } from '@clippit/store';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ContextFab } from '@/components/ContextFab/ContextFab';
import { IconFolder, IconHome, IconSettings } from '@/components/icons/Icons';
import styles from './AppShell.module.scss';

const NAV = [
  { href: '/', label: '홈', icon: IconHome, match: (p: string) => p === '/' },
  {
    href: '/categories',
    label: '목록',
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

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const displayName = useAppSelector(s => s.auth.displayName);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="주요 메뉴">
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden>
            C
          </span>
          <p className={styles.brandText}>Clippit</p>
        </div>
        <nav className={styles.nav}>
          {NAV.map(item => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[styles.navLink, active ? styles.navLinkActive : ''].join(' ')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon />
                {item.label}
              </Link>
            );
          })}
        </nav>
        {displayName ? (
          <p className={styles.brandSub} style={{ padding: '0 0.4rem' }}>
            {displayName}
          </p>
        ) : null}
      </aside>

      <div className={styles.main}>
        <div className={styles.content}>{children}</div>
      </div>

      <ContextFab />

      <nav className={styles.bottomNav} aria-label="하단 메뉴">
        {NAV.map(item => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[styles.bottomLink, active ? styles.bottomLinkActive : ''].join(' ')}
              aria-current={active ? 'page' : undefined}
            >
              <Icon width={22} height={22} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
