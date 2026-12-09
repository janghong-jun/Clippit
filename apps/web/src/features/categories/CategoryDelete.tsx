'use client';

import { deleteCategory, fetchCategoryById, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { IconBack } from '@/components/icons/Icons';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import styles from './categories.module.scss';

type Props = {
  categoryId: string;
};

export function CategoryDelete({ categoryId }: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const category = useAppSelector(s => s.categories.items.find(c => c.id === categoryId));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (category) return;
    void dispatch(fetchCategoryById(categoryId));
  }, [category, categoryId, dispatch]);

  const name = category?.name ?? '이 카테고리';

  const onDelete = async () => {
    setPending(true);
    setError(null);
    try {
      await dispatch(deleteCategory(categoryId)).unwrap();
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : '삭제에 실패했습니다.');
      setPending(false);
    }
  };

  return (
    <main id="main-content" className={styles.form}>
      <ScreenHeader
        title="카테고리 삭제"
        leading={
          <AppIconLink href={`/category/${categoryId}`} label="카테고리 상세로">
            <IconBack width={22} height={22} />
          </AppIconLink>
        }
      />
      <p className={styles.deleteLead}>
        <strong>{name}</strong>와 포함된 <strong>모든 링크</strong>가 삭제됩니다. 되돌릴 수
        없습니다.
      </p>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button type="button" variant="danger" disabled={pending} onClick={() => void onDelete()}>
          {pending ? '삭제 중…' : '삭제'}
        </Button>
      </div>
    </main>
  );
}
