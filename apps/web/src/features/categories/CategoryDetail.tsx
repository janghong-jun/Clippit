'use client';

import { fetchCategoryById, useAppDispatch, useAppSelector } from '@clippit/store';
import { CategoryLinkList } from '@/features/links/CategoryLinkList';
import { Button, PageHeader } from '@clippit/ui';
import Link from 'next/link';
import { useEffect } from 'react';
import styles from './categories.module.scss';

type Props = {
  categoryId: string;
};

export function CategoryDetail({ categoryId }: Props) {
  const dispatch = useAppDispatch();
  const category = useAppSelector(s => s.categories.items.find(c => c.id === categoryId));

  useEffect(() => {
    if (category) return;
    void dispatch(fetchCategoryById(categoryId));
  }, [category, categoryId, dispatch]);

  if (!category) {
    return (
      <main id="main-content" className={styles.wrap} role="status">
        불러오는 중…
      </main>
    );
  }

  return (
    <main id="main-content" className={styles.wrap}>
      <Link href="/" className={styles.navBack}>
        ← 카테고리 목록
      </Link>
      <PageHeader
        title={category.name}
        description="이 카테고리에 저장된 유튜브 링크입니다."
        action={
          <span
            className={styles.swatch}
            style={{ backgroundColor: category.color, width: '1.25rem', height: '1.25rem' }}
            aria-hidden
          />
        }
      />
      <div className={styles.detailActions}>
        <Link href={`/category/${categoryId}/link/new`}>
          <Button type="button">링크 추가</Button>
        </Link>
        <Link href={`/category/${categoryId}/edit`}>
          <Button type="button" variant="secondary">
            수정
          </Button>
        </Link>
        <Link href={`/category/${categoryId}/delete`}>
          <Button type="button" variant="danger">
            삭제
          </Button>
        </Link>
      </div>
      <CategoryLinkList categoryId={categoryId} />
    </main>
  );
}
