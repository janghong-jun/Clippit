'use client';

import { deleteCategory, fetchCategoryById, useAppDispatch, useAppSelector } from '@clippit/store';
import { AppCtaDangerAction } from '@/components/AppCtaFooter/AppCtaFooter';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { ConfirmDeletePanel } from '@/components/ConfirmDeletePanel/ConfirmDeletePanel';
import { IconBack } from '@/components/icons/Icons';
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout';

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

  const name = category?.name ?? '이 컬렉션';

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
    <ScreenLayout
      title="컬렉션 삭제"
      leading={
        <AppIconLink href={`/category/${categoryId}`} label="컬렉션 상세로">
          <IconBack width={22} height={22} />
        </AppIconLink>
      }
      loading={pending}
      loadingLabel="삭제 중"
      footer={
        <AppCtaDangerAction pending={pending} onClick={() => void onDelete()}>
          삭제
        </AppCtaDangerAction>
      }
    >
      <ConfirmDeletePanel
        itemTitle={name}
        lead={
          <>
            이 컬렉션과 포함된 <strong>모든 영상</strong>이 삭제됩니다. 되돌릴 수 없습니다.
          </>
        }
        error={
          error ? (
            <p className="categories-error" role="alert">
              {error}
            </p>
          ) : null
        }
      />
    </ScreenLayout>
  );
}
