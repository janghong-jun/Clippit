'use client';

import { fetchAllLinks, fetchCategories, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button, EmptyState } from '@clippit/ui';
import Link from 'next/link';
import { useEffect } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { IconFolder, IconGrip } from '@/components/icons/Icons';
import { LoadingHost } from '@/components/LoadingHost/LoadingHost';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import { LibraryLinkRow } from './LibraryLinkRow';

export function LibraryListView() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(s => s.categories.items);
  const catStatus = useAppSelector(s => s.categories.listStatus);
  const catError = useAppSelector(s => s.categories.listError);
  const linksByCategory = useAppSelector(s => s.links.byCategoryId);
  const linksStatus = useAppSelector(s => s.links.allLinksStatus);
  const linksError = useAppSelector(s => s.links.allLinksError);

  const loading = catStatus === 'loading' || linksStatus === 'loading';
  const bootstrapped = catStatus !== 'idle' && linksStatus !== 'idle';

  useEffect(() => {
    if (catStatus === 'idle') void dispatch(fetchCategories());
    void dispatch(fetchAllLinks());
  }, [catStatus, dispatch]);

  const hasCategories = categories.length > 0;
  const totalLinks = categories.reduce(
    (sum, cat) => sum + (linksByCategory[cat.id]?.length ?? 0),
    0
  );

  return (
    <main id="main-content" className="page page--loading">
      <ScreenHeader
        title="목록"
        actions={
          hasCategories ? (
            <AppIconLink href="/categories/order" label="카테고리 순서 변경">
              <IconGrip width={22} height={22} />
            </AppIconLink>
          ) : null
        }
      />

      <LoadingHost loading={loading} minHeight={false}>
        {catError ? (
          <p className="page__error" role="alert">
            {catError}{' '}
            <button type="button" onClick={() => void dispatch(fetchCategories())}>
              다시 시도
            </button>
          </p>
        ) : null}

        {linksError ? (
          <p className="page__error" role="alert">
            {linksError}{' '}
            <button type="button" onClick={() => void dispatch(fetchAllLinks())}>
              다시 시도
            </button>
          </p>
        ) : null}

        {bootstrapped && !loading && !hasCategories ? (
          <EmptyState
            title="카테고리가 없습니다"
            icon={<IconFolder width={32} height={32} aria-hidden />}
            action={
              <Link href="/category/new">
                <Button type="button" fullWidth>
                  카테고리 만들기
                </Button>
              </Link>
            }
          />
        ) : null}

        {bootstrapped && !loading && hasCategories && totalLinks === 0 ? (
          <EmptyState
            title="저장한 링크가 없습니다"
            description="카테고리를 만든 뒤 유튜브 링크를 추가해 보세요."
            action={
              <Link href="/link/new">
                <Button type="button" fullWidth>
                  링크 추가
                </Button>
              </Link>
            }
          />
        ) : null}

        {bootstrapped && !loading && hasCategories && totalLinks > 0 ? (
          <div className="categories-library">
            {categories.map(category => {
              const links = linksByCategory[category.id] ?? [];
              if (links.length === 0) return null;

              return (
                <section
                  key={category.id}
                  className="categories-library-section"
                  aria-label={category.name}
                >
                  <Link
                    className="categories-library-category-head"
                    href={`/category/${category.id}`}
                  >
                    <span
                      className="categories-swatch"
                      style={{ backgroundColor: category.color }}
                      aria-hidden
                    />
                    <h2 className="categories-library-category-name">{category.name}</h2>
                  </Link>
                  <ul className="categories-library-list">
                    {links.map(link => (
                      <LibraryLinkRow key={link.id} link={link} />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        ) : null}
      </LoadingHost>
    </main>
  );
}
