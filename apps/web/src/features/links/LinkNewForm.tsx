'use client';

import { createLink, fetchCategoryById, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button, Input, PageHeader } from '@clippit/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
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
      router.replace(`/link/${link.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  return (
    <main id="main-content" className={styles.form}>
      <Link href={`/category/${categoryId}`} className={styles.navBack}>
        ← {category?.name ?? '카테고리'}
      </Link>
      <PageHeader title="링크 추가" description="유튜브 영상·재생목록 URL을 붙여넣으세요." />

      <form className={linkStyles.form} onSubmit={onSubmit}>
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
        <Button
          type="button"
          variant="secondary"
          disabled={previewing || !url.trim()}
          onClick={() => void onPreview()}
        >
          {previewing ? '확인 중…' : '미리보기'}
        </Button>

        {preview ? (
          <div className={linkStyles.previewCard}>
            {preview.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className={linkStyles.thumb} src={preview.thumbnailUrl} alt="" />
            ) : (
              <span className={[linkStyles.thumb, linkStyles.thumbPlaceholder].join(' ')}>
                LIST
              </span>
            )}
            <div className={linkStyles.previewMeta}>
              <p className={linkStyles.previewTitle}>{preview.title}</p>
              <p className={linkStyles.memo}>{preview.url}</p>
            </div>
          </div>
        ) : null}

        <Input
          name="memo"
          label="메모 (선택)"
          value={memo}
          onChange={e => setMemo(e.target.value)}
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
