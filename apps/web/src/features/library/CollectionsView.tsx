'use client';

import {
  fetchAllLinks,
  fetchCategories,
  fetchDashboardStats,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, EmptyState } from '@clippit/ui';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CategoryTilePreview } from '@/components/CategoryTilePreview/CategoryTilePreview';
import { LibraryPage } from '@/components/LibraryPage/LibraryPage';
import { LoadingHost } from '@/components/LoadingHost/LoadingHost';
import { IconFolder, IconReorder } from '@/components/icons/Icons';

export function CollectionsView() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(s => s.categories.items);
  const catStatus = useAppSelector(s => s.categories.listStatus);
  const dashStatus = useAppSelector(s => s.dashboard.status);
  const thumbnailsByCategory = useAppSelector(s => s.dashboard.thumbnailsByCategory);
  const linkCounts = useAppSelector(s => s.dashboard.linkCountsByCategory);
  const linksByCategory = useAppSelector(s => s.links.byCategoryId);
  const linksStatus = useAppSelector(s => s.links.allLinksStatus);
  const [query, setQuery] = useState('');

  const loading = catStatus === 'loading' || linksStatus === 'loading';

  useEffect(() => {
    if (catStatus === 'idle') void dispatch(fetchCategories());
    if (dashStatus === 'idle') void dispatch(fetchDashboardStats());
    void dispatch(fetchAllLinks());
  }, [catStatus, dashStatus, dispatch]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(c => c.name.toLowerCase().includes(q));
  }, [categories, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ...linkCounts };
    for (const cat of categories) {
      if (map[cat.id] === undefined) {
        map[cat.id] = linksByCategory[cat.id]?.length ?? 0;
      }
    }
    return map;
  }, [categories, linkCounts, linksByCategory]);

  return (
    <LibraryPage
      title="컬렉션"
      lead={
        !loading ? (
          <p className="page-frame__lead-stat" aria-live="polite">
            {categories.length}개
          </p>
        ) : null
      }
      actions={
        categories.length > 0 ? (
          <Link href="/categories/order" className="page-header__inline-action">
            <IconReorder width={18} height={18} aria-hidden />
            순서 변경
          </Link>
        ) : null
      }
      search={{ value: query, onChange: setQuery, placeholder: '컬렉션 이름 검색' }}
    >
      <LoadingHost loading={loading} minHeight={false}>
        {!loading && categories.length === 0 ? (
          <EmptyState
            title="컬렉션이 없습니다"
            icon={<IconFolder width={32} height={32} aria-hidden />}
            action={
              <Link href="/category/new">
                <Button type="button" fullWidth>
                  컬렉션 만들기
                </Button>
              </Link>
            }
          />
        ) : null}

        {!loading && categories.length > 0 && filtered.length === 0 ? (
          <EmptyState title="검색 결과가 없습니다" />
        ) : null}

        {filtered.length > 0 ? (
          <ul className="collection-board-grid">
            {filtered.map(cat => {
              const thumbs = thumbnailsByCategory[cat.id] ?? [];
              const fromLinks = linksByCategory[cat.id]?.slice(0, 4).map(l => l.thumbnailUrl) ?? [];
              const merged = thumbs.length > 0 ? thumbs : fromLinks;
              return (
                <li key={cat.id}>
                  <Link href={`/category/${cat.id}`} className="collection-board-grid__link">
                    <CategoryTilePreview
                      name={cat.name}
                      color={cat.color}
                      thumbnails={merged}
                      count={counts[cat.id] ?? 0}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
      </LoadingHost>
    </LibraryPage>
  );
}
