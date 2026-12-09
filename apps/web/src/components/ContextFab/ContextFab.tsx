'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { useAppSelector } from '@clippit/store';
import { IconPlus } from '@/components/icons/Icons';
import styles from './ContextFab.module.scss';

export function ContextFab() {
  const pathname = usePathname();
  const categories = useAppSelector(s => s.categories.items);

  const config = useMemo(() => {
    if (pathname === '/') {
      const href =
        categories.length === 0 ? '/category/new' : `/category/${categories[0].id}/link/new`;
      return { href, label: '빠른 스크랩 추가' };
    }
    if (pathname === '/categories') {
      return { href: '/category/new', label: '카테고리 추가' };
    }
    const detail = pathname.match(/^\/category\/([^/]+)$/);
    if (detail) {
      return { href: `/category/${detail[1]}/link/new`, label: '이 카테고리에 링크 추가' };
    }
    return null;
  }, [categories, pathname]);

  if (!config) return null;

  return (
    <Link href={config.href} className={styles.fab} aria-label={config.label}>
      <IconPlus width={26} height={26} />
    </Link>
  );
}
