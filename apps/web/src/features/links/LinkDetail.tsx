'use client';

import { fetchLinkById, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button, PageHeader } from '@clippit/ui';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import styles from '../categories/categories.module.scss';
import linkStyles from './links.module.scss';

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

  const backHref = useMemo(() => (link ? `/category/${link.categoryId}` : '/'), [link]);

  useEffect(() => {
    if (link) return;
    void dispatch(fetchLinkById(linkId));
  }, [dispatch, link, linkId]);

  if (!link) {
    return (
      <main id="main-content" className={linkStyles.wrap} role="status">
        불러오는 중…
      </main>
    );
  }

  return (
    <main id="main-content" className={linkStyles.wrap}>
      <Link href={backHref} className={styles.navBack}>
        ← {category?.name ?? '카테고리'}
      </Link>
      <PageHeader
        title={link.title}
        description={link.linkType === 'playlist' ? '재생목록' : '영상'}
      />
      {link.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={linkStyles.thumb}
          src={link.thumbnailUrl}
          alt=""
          style={{ width: '100%', height: 'auto', maxHeight: '12rem' }}
        />
      ) : null}
      {link.memo ? <p className={linkStyles.memo}>{link.memo}</p> : null}
      <a className={linkStyles.external} href={link.url} target="_blank" rel="noopener noreferrer">
        YouTube에서 열기
      </a>
      <div className={styles.detailActions}>
        <Link href={`/link/${linkId}/edit`}>
          <Button type="button" variant="secondary">
            수정
          </Button>
        </Link>
        <Link href={`/link/${linkId}/delete`}>
          <Button type="button" variant="danger">
            삭제
          </Button>
        </Link>
      </div>
    </main>
  );
}
