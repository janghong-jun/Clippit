'use client';

import { deleteLink, fetchLinkById, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button, PageHeader } from '@clippit/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from '../categories/categories.module.scss';
import linkStyles from './links.module.scss';

type Props = {
  linkId: string;
};

export function LinkDelete({ linkId }: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const link = useAppSelector(s => {
    for (const bucket of Object.values(s.links.byCategoryId)) {
      const found = bucket.find(l => l.id === linkId);
      if (found) return found;
    }
    return undefined;
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (link) return;
    void dispatch(fetchLinkById(linkId));
  }, [dispatch, link, linkId]);

  const onDelete = async () => {
    if (!link) return;
    setPending(true);
    setError(null);
    try {
      await dispatch(deleteLink(linkId)).unwrap();
      router.replace(`/category/${link.categoryId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '삭제에 실패했습니다.');
      setPending(false);
    }
  };

  return (
    <main id="main-content" className={styles.form}>
      <Link href={`/link/${linkId}`} className={styles.navBack}>
        ← 돌아가기
      </Link>
      <PageHeader title="링크 삭제" />
      <p className={styles.deleteLead}>
        <strong>{link?.title ?? '링크'}</strong>를 삭제합니다. 되돌릴 수 없습니다.
      </p>
      {error ? (
        <p className={linkStyles.error} role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button
          type="button"
          variant="danger"
          disabled={pending || !link}
          onClick={() => void onDelete()}
        >
          {pending ? '삭제 중…' : '삭제'}
        </Button>
        <Link href={`/link/${linkId}`}>
          <Button type="button" variant="secondary">
            취소
          </Button>
        </Link>
      </div>
    </main>
  );
}
