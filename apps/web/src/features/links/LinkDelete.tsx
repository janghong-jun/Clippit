'use client';

import { deleteLink, fetchLinkById, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { IconBack } from '@/components/icons/Icons';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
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
      <ScreenHeader
        title="링크 삭제"
        leading={
          <AppIconLink href={`/link/${linkId}`} label="링크 상세로">
            <IconBack width={22} height={22} />
          </AppIconLink>
        }
      />
      {link ? (
        <ThumbnailMedia
          src={link.thumbnailUrl}
          className={linkStyles.previewThumb}
          placeholderLabel="영상"
        />
      ) : null}
      <p className={styles.deleteLead}>
        <strong>{link?.title ?? '이 링크'}</strong>를 삭제합니다. 되돌릴 수 없습니다.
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
      </div>
    </main>
  );
}
