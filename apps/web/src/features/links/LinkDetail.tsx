'use client';

import { fetchCategoryById, fetchLinkById, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button } from '@clippit/ui';
import Link from 'next/link';
import { useEffect } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { IconEdit, IconExternal, IconTrash } from '@/components/icons/Icons';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import headerStyles from '@/components/ScreenHeader/ScreenHeader.module.scss';
import page from '@/styles/page.module.scss';
import styles from './linkDetail.module.scss';

type Props = {
  linkId: string;
};

export function LinkDetail({ linkId }: Props) {
  const dispatch = useAppDispatch();
  const link = useAppSelector(s => {
    for (const bucket of Object.values(s.links.byCategoryId)) {
      const found = bucket.find(l => l.id === linkId);
      if (found) return found;
    }
    return undefined;
  });

  const category = useAppSelector(s =>
    link ? s.categories.items.find(c => c.id === link.categoryId) : undefined
  );

  useEffect(() => {
    if (link) return;
    void dispatch(fetchLinkById(linkId));
  }, [dispatch, link, linkId]);

  useEffect(() => {
    if (!link || category) return;
    void dispatch(fetchCategoryById(link.categoryId));
  }, [category, dispatch, link]);

  if (!link) {
    return (
      <main id="main-content" className={page.page} role="status">
        불러오는 중…
      </main>
    );
  }

  return (
    <main id="main-content" className={page.page}>
      <ScreenHeader
        title={link.title}
        actions={
          <>
            <AppIconLink href={`/link/${linkId}/edit`} label="링크 수정">
              <IconEdit width={22} height={22} />
            </AppIconLink>
            <span className={headerStyles.dangerGap} aria-hidden />
            <AppIconLink href={`/link/${linkId}/delete`} label="링크 삭제" variant="danger">
              <IconTrash width={22} height={22} />
            </AppIconLink>
          </>
        }
      />

      <article className={styles.article}>
        <div className={styles.media}>
          <ThumbnailMedia
            src={link.thumbnailUrl}
            className={styles.thumbFill}
            placeholderLabel={link.linkType === 'playlist' ? '재생목록' : '영상'}
          />
        </div>
        <div className={styles.body}>
          {category ? (
            <Link href={`/category/${category.id}`} className={styles.categoryBadge}>
              {category.name}
            </Link>
          ) : null}
          <a
            className={styles.primaryAction}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button type="button">
              유튜브에서 열기
              <IconExternal width={18} height={18} aria-hidden />
            </Button>
          </a>
          <section className={styles.memoBlock} aria-labelledby="memo-heading">
            <h2 id="memo-heading" className={styles.memoTitle}>
              메모
            </h2>
            {link.memo ? <p className={styles.memo}>{link.memo}</p> : null}
          </section>
        </div>
      </article>
    </main>
  );
}
