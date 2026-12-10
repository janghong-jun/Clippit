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
import { LinkCard } from '@/components/LinkCard/LinkCard';
import { LoadingHost } from '@/components/LoadingHost/LoadingHost';
import { IconPlus } from '@/components/icons/Icons';
import { filterLinksByQuery, flattenLinksByRecent } from '@/lib/flatLinks';

export function DashboardView() {
  const dispatch = useAppDispatch();
  const displayName = useAppSelector(s => s.auth.displayName);
  const categories = useAppSelector(s => s.categories.items);
  const catStatus = useAppSelector(s => s.categories.listStatus);
  const linksByCategory = useAppSelector(s => s.links.byCategoryId);
  const linksStatus = useAppSelector(s => s.links.allLinksStatus);
  const { totalLinks, linkCountsByCategory, recentLinks, thumbnailsByCategory, status } =
    useAppSelector(s => s.dashboard);
  const [query, setQuery] = useState('');

  const isBootstrapping =
    status === 'loading' || catStatus === 'loading' || linksStatus === 'loading';
  const isLibraryEmpty = !isBootstrapping && categories.length === 0 && recentLinks.length === 0;

  useEffect(() => {
    if (catStatus === 'idle') void dispatch(fetchCategories());
    if (status === 'idle') void dispatch(fetchDashboardStats());
    void dispatch(fetchAllLinks());
  }, [catStatus, dispatch, status]);

  const allLinks = useMemo(
    () => flattenLinksByRecent(categories, linksByCategory),
    [categories, linksByCategory]
  );
  const searchHits = useMemo(() => filterLinksByQuery(allLinks, query), [allLinks, query]);

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(c => c.name.toLowerCase().includes(q));
  }, [categories, query]);

  const title = displayName ? `${displayName}님의 라이브러리` : '내 영상 라이브러리';
  const searching = query.trim().length > 0;

  return (
    <LibraryPage
      title={title}
      lead={
        !isLibraryEmpty ? (
          <p className="page-frame__lead-stat" aria-live="polite">
            영상 {status === 'loading' ? '—' : totalLinks}개 · 컬렉션 {categories.length}개
          </p>
        ) : null
      }
      search={{ value: query, onChange: setQuery }}
    >
      <LoadingHost loading={isBootstrapping} minHeight={false}>
        {isLibraryEmpty ? (
          <EmptyState
            title="나만의 영상 컬렉션을 시작해 보세요"
            description="춤, 패션, 운동처럼 주제별 컬렉션을 만든 뒤 유튜브 영상을 모아 두세요."
            icon={<IconPlus width={32} height={32} aria-hidden />}
            action={
              <Link href="/category/new">
                <Button type="button" fullWidth>
                  첫 컬렉션 만들기
                </Button>
              </Link>
            }
          />
        ) : null}

        {searching ? (
          <section className="library-section" aria-label="검색 결과">
            <div className="library-section__head">
              <h2 className="library-section__title">검색 결과</h2>
              <span className="library-section__count">{searchHits.length}개</span>
            </div>
            {searchHits.length === 0 ? (
              <EmptyState title="검색 결과가 없습니다" />
            ) : (
              <ul className="link-masonry">
                {searchHits.map(link => (
                  <li key={link.id} className="link-masonry__item">
                    <LinkCard link={link} category={link.category} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {!isLibraryEmpty && !searching && recentLinks.length > 0 ? (
          <section aria-labelledby="recent-heading">
            <div className="library-section__head">
              <h2 id="recent-heading" className="library-section__title">
                최근 추가
              </h2>
              <Link className="library-section__more" href="/videos">
                전체 보기
              </Link>
            </div>
            <ul className="link-masonry link-masonry--home">
              {recentLinks.slice(0, 12).map(link => {
                const category = categories.find(c => c.id === link.categoryId);
                return (
                  <li key={link.id} className="link-masonry__item">
                    <LinkCard link={link} category={category} />
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {!isLibraryEmpty && !searching ? (
          <section aria-labelledby="collections-heading">
            <div className="library-section__head">
              <h2 id="collections-heading" className="library-section__title">
                내 컬렉션
              </h2>
              <Link className="library-section__more" href="/categories">
                모두 보기
              </Link>
            </div>
            {filteredCategories.length === 0 ? (
              <EmptyState title="컬렉션이 없습니다" />
            ) : (
              <ul className="collection-board-grid collection-board-grid--home">
                {filteredCategories.map(cat => {
                  const count =
                    linkCountsByCategory[cat.id] ?? linksByCategory[cat.id]?.length ?? 0;
                  const thumbs = thumbnailsByCategory[cat.id] ?? [];
                  return (
                    <li key={cat.id}>
                      <Link href={`/category/${cat.id}`} className="collection-board-grid__link">
                        <CategoryTilePreview
                          name={cat.name}
                          color={cat.color}
                          thumbnails={thumbs}
                          count={count}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : null}
      </LoadingHost>
    </LibraryPage>
  );
}
