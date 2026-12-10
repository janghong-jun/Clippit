'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { useAppSelector } from '@clippit/store';
import { IconPlus } from '@/components/icons/Icons';

export function ContextFab() {
  const pathname = usePathname();
  const categories = useAppSelector(s => s.categories.items);

  const config = useMemo(() => {
    if (pathname === '/' || pathname === '/videos') {
      const href = categories.length === 0 ? '/category/new' : '/link/new';
      return { href, label: '영상 추가' };
    }
    if (pathname === '/categories') {
      return { href: '/category/new', label: '컬렉션 만들기' };
    }
    if (/^\/category\/[^/]+$/.test(pathname)) {
      return null;
    }
    return null;
  }, [categories, pathname]);

  if (!config) return null;

  return (
    <Link href={config.href} className="context-fab" aria-label={config.label}>
      <IconPlus width={26} height={26} />
    </Link>
  );
}
