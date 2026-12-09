'use client';

import {
  createLink,
  fetchCategoryById,
  fetchDashboardStats,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, IconButton, Input } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { GuardedIconBack } from '@/components/GuardedIconBack/GuardedIconBack';
import { IconRefresh } from '@/components/icons/Icons';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import { useFormLeaveGuard } from '@/hooks/useFormLeaveGuard';
import styles from '../categories/categories.module.scss';
import linkStyles from './links.module.scss';
import { buildLinkPreviewFromUrl, type LinkPreview } from './fetchOEmbed';

type Props = {
  categoryId: string;
};

export function LinkNewForm({ categoryId }: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const saving = useAppSelector(s => s.links.saving);
  const category = useAppSelector(s => s.categories.items.find(c => c.id === categoryId));

  const [url, setUrl] = useState('');
  const [memo, setMemo] = useState('');
  const [preview, setPreview] = useState<LinkPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);

  const isDirty = Boolean(url.trim() || memo.trim() || preview);
  useFormLeaveGuard(isDirty);

  useEffect(() => {
    if (category) return;
    void dispatch(fetchCategoryById(categoryId));
  }, [category, categoryId, dispatch]);

  const onPreview = async () => {
    setError(null);
    setPreviewing(true);
    try {
      const next = await buildLinkPreviewFromUrl(url);
      setPreview(next);
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : '미리보기에 실패했습니다.');
    } finally {
      setPreviewing(false);
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    let data = preview;
    if (!data) {
      try {
        data = await buildLinkPreviewFromUrl(url);
        setPreview(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '저장에 실패했습니다.');
        return;
      }
    }

    try {
      const link = await dispatch(
        createLink({
          categoryId,
          linkType: data.linkType,
          videoId: data.videoId,
          playlistId: data.playlistId,
          url: data.url,
          title: data.title,
          thumbnailUrl: data.thumbnailUrl,
          memo: memo.trim(),
        })
      ).unwrap();
      void dispatch(fetchDashboardStats());
      router.replace(`/link/${link.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  return (
    <main id="main-content" className={styles.form}>
      <ScreenHeader
        title="링크 추가"
        leading={
          <GuardedIconBack
            href={`/category/${categoryId}`}
            label={category ? `${category.name}으로 돌아가기` : '카테고리로 돌아가기'}
            isDirty={isDirty}
          />
        }
      />

      <form className={linkStyles.form} onSubmit={onSubmit}>
        <div className={linkStyles.urlRow}>
          <Input
            name="url"
            label="유튜브 URL"
            value={url}
            onChange={e => {
              setUrl(e.target.value);
              setPreview(null);
            }}
            placeholder="https://www.youtube.com/watch?v=..."
            autoComplete="off"
            required
          />
          <IconButton
            label="미리보기 불러오기"
            disabled={previewing || !url.trim()}
            onClick={() => void onPreview()}
          >
            <IconRefresh width={20} height={20} />
          </IconButton>
        </div>

        {preview ? (
          <div className={linkStyles.previewCard}>
            <ThumbnailMedia
              src={preview.thumbnailUrl}
              className={linkStyles.thumb}
              placeholderLabel="미리보기"
            />
            <div className={linkStyles.previewMeta}>
              <p className={linkStyles.previewTitle}>{preview.title}</p>
            </div>
          </div>
        ) : null}

        <Input
          name="memo"
          label="메모"
          value={memo}
          onChange={e => setMemo(e.target.value)}
          placeholder="선택"
          maxLength={2000}
        />

        {error ? (
          <p className={linkStyles.error} role="alert">
            {error}
          </p>
        ) : null}

        <div className={styles.actions}>
          <Button type="submit" disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </Button>
        </div>
      </form>
    </main>
  );
}
