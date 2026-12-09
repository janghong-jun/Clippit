'use client';

import {
  fetchCategories,
  fetchDashboardStats,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, EmptyState } from '@clippit/ui';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { CategoryTilePreview } from '@/components/CategoryTilePreview/CategoryTilePreview';
import { IconFolder, IconLayers, IconPlus } from '@/components/icons/Icons';
import { LinkCard } from '@/components/LinkCard/LinkCard';
import linkCardStyles from '@/components/LinkCard/LinkCard.module.scss';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import page from '@/styles/page.module.scss';
import dash from './dashboard.module.scss';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function DashboardView() {
  const dispatch = useAppDispatch();
  const displayName = useAppSelector(s => s.auth.displayName);
  const categories = useAppSelector(s => s.categories.items);
  const catStatus = useAppSelector(s => s.categories.listStatus);
  const { totalLinks, linkCountsByCategory, recentLinks, thumbnailsByCategory, status } =
    useAppSelector(s => s.dashboard);

  const quickScrapHref = useMemo(() => {
    if (categories.length === 0) return '/category/new';
    return `/category/${categories[0].id}/link/new`;
  }, [categories]);

  const weekLinks = useMemo(() => {
    const since = Date.now() - WEEK_MS;
    return recentLinks.filter(l => new Date(l.createdAt).getTime() >= since).slice(0, 12);
  }, [recentLinks]);

  useEffect(() => {
    if (catStatus === 'idle') void dispatch(fetchCategories());
    if (status === 'idle') void dispatch(fetchDashboardStats());
  }, [catStatus, dispatch, status]);

  const title = displayName ? `${displayName}님` : '내 라이브러리';

  return (
    <main id="main-content" className={page.page}>
      <header className={dash.header}>
        <h1 className={page.heroTitle}>{title}</h1>
      </header>

      <section className={dash.statsRow} aria-label="요약">
        <div className={dash.statCompact}>
          <IconLayers width={22} height={22} aria-hidden />
          <p className={dash.statCompactValue} aria-label={`전체 스크랩 ${totalLinks}개`}>
            {status === 'loading' ? '—' : totalLinks}
          </p>
        </div>
        <div className={dash.statCompact}>
          <IconFolder width={22} height={22} aria-hidden />
          <p className={dash.statCompactValue} aria-label={`카테고리 ${categories.length}개`}>
            {categories.length}
          </p>
        </div>
        {weekLinks.length > 0 ? (
          <div className={dash.weekStrip} aria-label="최근 7일 스크랩">
            {weekLinks.map(link => (
              <Link key={link.id} href={`/link/${link.id}`} className={dash.weekItem}>
                <ThumbnailMedia
                  src={link.thumbnailUrl}
                  placeholderLabel={link.linkType === 'playlist' ? 'PL' : '—'}
                  aspectRatio="16 / 9"
                />
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <section aria-labelledby="recent-heading">
        <div className={page.sectionHead}>
          <h2 id="recent-heading" className={page.sectionTitle}>
            최근 추가
          </h2>
        </div>
        {recentLinks.length === 0 ? (
          <EmptyState
            title="아직 스크랩이 없습니다"
            icon={<IconPlus width={32} height={32} aria-hidden />}
            action={
              <Link href={quickScrapHref}>
                <Button type="button">첫 스크랩 추가</Button>
              </Link>
            }
          />
        ) : (
          <div className={linkCardStyles.grid}>
            {recentLinks.slice(0, 8).map(link => (
              <LinkCard key={link.id} link={link} variant="grid" />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="categories-heading">
        <div className={page.sectionHead}>
          <h2 id="categories-heading" className={page.sectionTitle}>
            카테고리
          </h2>
          <Link href="/categories" className={dash.manageLink}>
            목록 관리
          </Link>
        </div>
        {categories.length === 0 ? (
          <EmptyState
            title="카테고리를 만들어 주세요"
            icon={<IconFolder width={32} height={32} aria-hidden />}
            action={
              <Link href="/category/new">
                <Button type="button">카테고리 만들기</Button>
              </Link>
            }
          />
        ) : (
          <ul className={dash.categoryGrid}>
            {categories.map(cat => {
              const count = linkCountsByCategory[cat.id] ?? 0;
              const thumbs = thumbnailsByCategory[cat.id] ?? [];
              return (
                <li key={cat.id}>
                  <Link href={`/category/${cat.id}`} className={dash.categoryCardLink}>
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
    </main>
  );
}
