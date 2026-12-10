'use client';

import {
  createLink,
  fetchCategories,
  fetchCategoryById,
  fetchDashboardStats,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, Input, Select } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { AppCtaNavLink, AppCtaSubmit } from '@/components/AppCtaFooter/AppCtaFooter';
import { FormLayout } from '@/components/FormLayout/FormLayout';
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout';
import { GuardedIconBack } from '@/components/GuardedIconBack/GuardedIconBack';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import { useFormLeaveGuard } from '@/hooks/useFormLeaveGuard';
import { buildLinkDraftFromUrl, buildLinkPreviewFromUrl, type LinkPreview } from './fetchOEmbed';

type Props = {
  /** 카테고리 상세에서 들어올 때 고정 */
  lockedCategoryId?: string;
};

function needsManualTitle(preview: LinkPreview, title: string): boolean {
  if (preview.linkType === 'playlist') return true;
  return !title.trim() || title.trim() === '제목 없음';
}

export function LinkNewForm({ lockedCategoryId }: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const saving = useAppSelector(s => s.links.saving);
  const categories = useAppSelector(s => s.categories.items);
  const catListStatus = useAppSelector(s => s.categories.listStatus);
  const lockedCategory = useAppSelector(s =>
    s.categories.items.find(c => c.id === lockedCategoryId)
  );

  const [categoryId, setCategoryId] = useState(lockedCategoryId ?? '');
  const [url, setUrl] = useState('');
  const [memo, setMemo] = useState('');
  const [title, setTitle] = useState('');
  const [preview, setPreview] = useState<LinkPreview | null>(null);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);

  const pickCategory = !lockedCategoryId;

  const isDirty = Boolean(url.trim() || memo.trim() || preview || title.trim());
  useFormLeaveGuard(isDirty);

  useEffect(() => {
    if (pickCategory && catListStatus === 'idle') {
      void dispatch(fetchCategories());
    }
  }, [catListStatus, dispatch, pickCategory]);

  useEffect(() => {
    if (!lockedCategoryId) return;
    if (lockedCategory) return;
    void dispatch(fetchCategoryById(lockedCategoryId));
  }, [dispatch, lockedCategory, lockedCategoryId]);

  useEffect(() => {
    if (lockedCategoryId) {
      setCategoryId(lockedCategoryId);
      return;
    }
    if (categoryId) return;
    if (categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId, lockedCategoryId]);

  const backHref = lockedCategoryId ? `/category/${lockedCategoryId}` : '/categories';
  const backLabel = lockedCategory
    ? `${lockedCategory.name}으로 돌아가기`
    : pickCategory
      ? '목록으로 돌아가기'
      : '카테고리로 돌아가기';

  const applyPreview = (next: LinkPreview, resolvedTitle: string, notice: string | null) => {
    setPreview(next);
    setTitle(resolvedTitle);
    setPreviewNotice(notice);
  };

  const onPreview = async () => {
    setError(null);
    setPreviewing(true);
    try {
      const next = await buildLinkPreviewFromUrl(url);
      const manual = needsManualTitle(next, next.title);
      applyPreview(next, manual ? '' : next.title, manual ? '제목을 입력해 주세요.' : null);
    } catch (err) {
      const draft = buildLinkDraftFromUrl(url);
      if (!draft) {
        setPreview(null);
        setPreviewNotice(null);
        setTitle('');
        setError(err instanceof Error ? err.message : '미리보기에 실패했습니다.');
        return;
      }
      applyPreview(
        draft,
        '',
        '제목을 가져오지 못했습니다. 썸네일은 기본 이미지를 사용합니다. 제목을 입력해 주세요.'
      );
    } finally {
      setPreviewing(false);
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!categoryId) {
      setError('카테고리를 선택해 주세요.');
      return;
    }

    let data = preview;
    if (!data) {
      try {
        const next = await buildLinkPreviewFromUrl(url);
        data = next;
        setPreview(next);
        if (!needsManualTitle(next, next.title)) {
          setTitle(next.title);
        }
      } catch {
        const draft = buildLinkDraftFromUrl(url);
        if (!draft) {
          setError('유튜브 URL을 확인해 주세요.');
          return;
        }
        data = draft;
        setPreview(draft);
      }
    }

    const finalTitle = title.trim() || data.title.trim();
    if (!finalTitle || finalTitle === '제목 없음') {
      setError('제목을 입력해 주세요.');
      return;
    }

    try {
      const link = await dispatch(
        createLink({
          categoryId,
          linkType: data.linkType,
          videoId: data.videoId,
          playlistId: data.playlistId,
          url: data.url,
          title: finalTitle.slice(0, 200),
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

  const showTitleField = Boolean(preview);
  const waitingCategories = pickCategory && catListStatus === 'loading';
  const noCategories = pickCategory && catListStatus === 'succeeded' && categories.length === 0;
  const busy = waitingCategories || previewing || saving;
  const busyLabel = saving ? '저장 중' : previewing ? '미리보기 불러오는 중' : '불러오는 중';
  const showForm = !noCategories && !waitingCategories;

  const leading = <GuardedIconBack href={backHref} label={backLabel} isDirty={isDirty} />;

  const fields = showForm ? (
    <>
      {pickCategory ? (
        <Select
          id="categoryId"
          name="categoryId"
          label="카테고리"
          value={categoryId}
          onChange={e => setCategoryId(e.target.value)}
          required
        >
          {categories.length === 0 ? (
            <option value="">카테고리 없음</option>
          ) : (
            categories.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))
          )}
        </Select>
      ) : null}

      <div className="links-url-row">
        <Input
          name="url"
          label="유튜브 URL"
          value={url}
          onChange={e => {
            setUrl(e.target.value);
            setPreview(null);
            setPreviewNotice(null);
            setTitle('');
            setError(null);
          }}
          placeholder="https://www.youtube.com/watch?v=..."
          autoComplete="off"
          required
        />
        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={previewing || !url.trim()}
          onClick={() => void onPreview()}
        >
          미리보기 불러오기
        </Button>
      </div>

      {preview ? (
        <div className="links-preview-card">
          <ThumbnailMedia
            src={preview.thumbnailUrl}
            className="links-preview-thumb"
            placeholderLabel={preview.linkType === 'playlist' ? '재생목록' : '미리보기'}
            aspectRatio="16 / 9"
          />
          {previewNotice ? (
            <p className="links-preview-notice" role="status">
              {previewNotice}
            </p>
          ) : null}
        </div>
      ) : null}

      {showTitleField ? (
        <Input
          name="title"
          label="제목"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={preview?.linkType === 'playlist' ? '예: 운동 재생목록' : '영상 제목'}
          maxLength={200}
          required
        />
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
        <p className="links-error" role="alert">
          {error}
        </p>
      ) : null}
    </>
  ) : null;

  if (!showForm) {
    return (
      <ScreenLayout
        title="영상 추가"
        leading={leading}
        loading={busy}
        loadingLabel={busyLabel}
        footer={
          noCategories ? (
            <AppCtaNavLink href="/category/new">컬렉션 만들기</AppCtaNavLink>
          ) : undefined
        }
      >
        {noCategories ? (
          <p className="links-error">컬렉션이 없습니다. 컬렉션을 만든 뒤 영상을 추가해 주세요.</p>
        ) : null}
      </ScreenLayout>
    );
  }

  return (
    <FormLayout
      title="영상 추가"
      leading={leading}
      onSubmit={onSubmit}
      loading={busy}
      loadingLabel={busyLabel}
      footer={
        <AppCtaSubmit disabled={!categoryId} pending={saving}>
          저장
        </AppCtaSubmit>
      }
    >
      {fields}
    </FormLayout>
  );
}
