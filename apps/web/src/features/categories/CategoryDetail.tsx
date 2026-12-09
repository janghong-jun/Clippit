'use client';

import { fetchCategoryById, useAppDispatch, useAppSelector } from '@clippit/store';
import { useEffect } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { IconBack, IconEdit, IconPlus, IconTrash } from '@/components/icons/Icons';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import headerStyles from '@/components/ScreenHeader/ScreenHeader.module.scss';
import { CategoryLinkList } from '@/features/links/CategoryLinkList';
import page from '@/styles/page.module.scss';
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
      <main id="main-content" className={page.page} role="status">
        불러오는 중…
      </main>
    );
  }

  return (
    <main id="main-content" className={page.page}>
      <ScreenHeader
        title={
          <span className={styles.titleWithDot}>
            <span className={styles.titleDot} style={{ background: category.color }} aria-hidden />
            {category.name}
          </span>
        }
        leading={
          <AppIconLink href="/categories" label="카테고리 목록으로">
            <IconBack width={22} height={22} />
          </AppIconLink>
        }
        actions={
          <>
            <AppIconLink href={`/category/${categoryId}/link/new`} label="링크 추가">
              <IconPlus width={22} height={22} />
            </AppIconLink>
            <AppIconLink href={`/category/${categoryId}/edit`} label="카테고리 수정">
              <IconEdit width={22} height={22} />
            </AppIconLink>
            <span className={headerStyles.dangerGap} aria-hidden />
            <AppIconLink
              href={`/category/${categoryId}/delete`}
              label="카테고리 삭제"
              variant="danger"
            >
              <IconTrash width={22} height={22} />
            </AppIconLink>
          </>
        }
      />
      <CategoryLinkList categoryId={categoryId} />
    </main>
  );
}
