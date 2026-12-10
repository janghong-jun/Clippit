'use client';

import { deleteLink, fetchLinkById, useAppDispatch, useAppSelector } from '@clippit/store';
import { AppCtaDangerAction } from '@/components/AppCtaFooter/AppCtaFooter';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { ConfirmDeletePanel } from '@/components/ConfirmDeletePanel/ConfirmDeletePanel';
import { IconBack } from '@/components/icons/Icons';
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';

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
    <ScreenLayout
      title="영상 삭제"
      leading={
        <AppIconLink href={`/link/${linkId}`} label="영상 상세로">
          <IconBack width={22} height={22} />
        </AppIconLink>
      }
      loading={pending}
      loadingLabel="삭제 중"
      footer={
        <AppCtaDangerAction disabled={!link} pending={pending} onClick={() => void onDelete()}>
          삭제
        </AppCtaDangerAction>
      }
    >
      <ConfirmDeletePanel
        preview={
          link ? (
            <ThumbnailMedia
              src={link.thumbnailUrl}
              className="links-preview-thumb"
              placeholderLabel="영상"
              aspectRatio="16 / 9"
            />
          ) : null
        }
        itemTitle={link?.title}
        lead="이 영상을 삭제합니다. 되돌릴 수 없습니다."
        error={
          error ? (
            <p className="links-error" role="alert">
              {error}
            </p>
          ) : null
        }
      />
    </ScreenLayout>
  );
}
