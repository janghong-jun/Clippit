'use client';

import {
  fetchCategories,
  fetchLinkById,
  updateLink,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, Input } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { GuardedIconBack } from '@/components/GuardedIconBack/GuardedIconBack';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import { useFormLeaveGuard } from '@/hooks/useFormLeaveGuard';
import styles from '../categories/categories.module.scss';
import linkStyles from './links.module.scss';

type Props = {
  linkId: string;
};

export function LinkEditForm({ linkId }: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const saving = useAppSelector(s => s.links.saving);
  const categories = useAppSelector(s => s.categories.items);
  const link = useAppSelector(s => {
    for (const bucket of Object.values(s.links.byCategoryId)) {
      const found = bucket.find(l => l.id === linkId);
      if (found) return found;
    }
    return undefined;
  });

  const [title, setTitle] = useState('');
  const [memo, setMemo] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initial = link
    ? { title: link.title, memo: link.memo, categoryId: link.categoryId }
    : { title: '', memo: '', categoryId: '' };
  const isDirty =
    Boolean(link) &&
    (title !== initial.title || memo !== initial.memo || categoryId !== initial.categoryId);
  useFormLeaveGuard(isDirty);

  useEffect(() => {
    if (categories.length === 0) {
      void dispatch(fetchCategories());
    }
  }, [categories.length, dispatch]);

  useEffect(() => {
    const hydrate = (l: NonNullable<typeof link>) => {
      setTitle(l.title);
      setMemo(l.memo);
      setCategoryId(l.categoryId);
      setLoaded(true);
    };
    if (link) {
      hydrate(link);
      return;
    }
    void dispatch(fetchLinkById(linkId))
      .unwrap()
      .then(hydrate)
      .catch(() => {
        setError('링크를 불러오지 못했습니다.');
        setLoaded(true);
      });
  }, [dispatch, link, linkId]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('제목을 입력해 주세요.');
      return;
    }
    try {
      await dispatch(
        updateLink({
          id: linkId,
          title: title.trim(),
          memo: memo.trim(),
          categoryId,
        })
      ).unwrap();
      router.replace(`/link/${linkId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  if (!loaded) {
    return (
      <main id="main-content" className={styles.form} role="status">
        불러오는 중…
      </main>
    );
  }

  return (
    <main id="main-content" className={styles.form}>
      <ScreenHeader
        title="링크 수정"
        leading={<GuardedIconBack href={`/link/${linkId}`} label="링크 상세로" isDirty={isDirty} />}
      />

      <form className={linkStyles.form} onSubmit={onSubmit}>
        <Input
          name="title"
          label="제목"
          value={title}
          onChange={e => setTitle(e.target.value)}
          maxLength={200}
          required
        />
        <Input
          name="memo"
          label="메모"
          value={memo}
          onChange={e => setMemo(e.target.value)}
          maxLength={2000}
        />
        <label className={styles.label} htmlFor="categoryId">
          카테고리
        </label>
        <select
          id="categoryId"
          className={linkStyles.select}
          value={categoryId}
          onChange={e => setCategoryId(e.target.value)}
        >
          {categories.map(c => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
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
