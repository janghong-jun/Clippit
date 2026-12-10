'use client';

import { fetchAllLinks, fetchCategories, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button, EmptyState } from '@clippit/ui';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LibraryPage } from '@/components/LibraryPage/LibraryPage';
import { LinkCard } from '@/components/LinkCard/LinkCard';
import { LoadingHost } from '@/components/LoadingHost/LoadingHost';
import { IconPlus } from '@/components/icons/Icons';
import { filterLinksByQuery, flattenLinksByRecent } from '@/lib/flatLinks';

export function AllVideosView() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(s => s.categories.items);
  const catStatus = useAppSelector(s => s.categories.listStatus);
  const linksByCategory = useAppSelector(s => s.links.byCategoryId);
  const linksStatus = useAppSelector(s => s.links.allLinksStatus);
  const [query, setQuery] = useState('');

  const loading = catStatus === 'loading' || linksStatus === 'loading';
  const bootstrapped = catStatus !== 'idle' && linksStatus !== 'idle';

  useEffect(() => {
    if (catStatus === 'idle') void dispatch(fetchCategories());
    void dispatch(fetchAllLinks());
  }, [catStatus, dispatch]);

  const allLinks = useMemo(
    () => flattenLinksByRecent(categories, linksByCategory),
    [categories, linksByCategory]
  );
  const filtered = useMemo(() => filterLinksByQuery(allLinks, query), [allLinks, query]);

  return (
    <LibraryPage
      title="전체 영상"
      lead={
        bootstrapped && !loading ? (
          <p className="page-frame__lead-stat" aria-live="polite">
            {allLinks.length}개
          </p>
        ) : null
      }
      search={{ value: query, onChange: setQuery, placeholder: '제목·메모·컬렉션 검색' }}
    >
      <LoadingHost loading={loading} minHeight={false}>
        {bootstrapped && !loading && allLinks.length === 0 ? (
          <EmptyState
            title="저장한 영상이 없습니다"
            description="컬렉션을 만든 뒤 유튜브 링크를 추가해 보세요."
            icon={<IconPlus width={32} height={32} aria-hidden />}
            action={
              <Link href="/link/new">
                <Button type="button" fullWidth>
                  영상 추가
                </Button>
              </Link>
            }
          />
        ) : null}

        {bootstrapped && !loading && allLinks.length > 0 && filtered.length === 0 ? (
          <EmptyState title="검색 결과가 없습니다" />
        ) : null}

        {filtered.length > 0 ? (
          <ul className="link-masonry">
            {filtered.map(link => (
              <li key={link.id} className="link-masonry__item">
                <LinkCard link={link} category={link.category} variant="grid" />
              </li>
            ))}
          </ul>
        ) : null}
      </LoadingHost>
    </LibraryPage>
  );
}
