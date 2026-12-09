'use client';

import { deleteCategory, fetchCategoryById, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button, PageHeader } from '@clippit/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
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

  const name = category?.name ?? '카테고리';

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
      <Link href={`/category/${categoryId}`} className={styles.navBack}>
        ← 돌아가기
      </Link>
      <PageHeader title="카테고리 삭제" />
      <p className={styles.deleteLead}>
        <strong>{name}</strong> 카테고리를 삭제하면 포함된 링크도 모두 삭제됩니다. 이 작업은 되돌릴
        수 없습니다.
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
        <Link href={`/category/${categoryId}`}>
          <Button type="button" variant="secondary">
            취소
          </Button>
        </Link>
      </div>
    </main>
  );
}
