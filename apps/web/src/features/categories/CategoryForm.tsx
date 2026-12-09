'use client';

import { CATEGORY_COLOR_PRESETS, validateCategoryInput } from '@clippit/core';
import {
  createCategory,
  fetchCategoryById,
  updateCategory,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, Input, PageHeader } from '@clippit/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { GuardedLink } from '@/components/GuardedLink/GuardedLink';
import { useFormLeaveGuard } from '@/hooks/useFormLeaveGuard';
import styles from './categories.module.scss';

type Mode = 'create' | 'edit';

type Props = {
  mode: Mode;
  categoryId?: string;
};

export function CategoryForm({ mode, categoryId }: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const saving = useAppSelector(s => s.categories.saving);
  const existing = useAppSelector(s =>
    categoryId ? s.categories.items.find(c => c.id === categoryId) : undefined
  );

  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(CATEGORY_COLOR_PRESETS[0]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(mode === 'create');

  const initialName = mode === 'edit' ? (existing?.name ?? '') : '';
  const initialColor = mode === 'edit' ? (existing?.color ?? CATEGORY_COLOR_PRESETS[0]) : '';
  const isDirty = name !== initialName || color !== initialColor;

  useFormLeaveGuard(isDirty);

  useEffect(() => {
    if (mode !== 'edit' || !categoryId) return;
    if (existing) {
      // store에 이미 있으면 편집 폼만 채움
      queueMicrotask(() => {
        setName(existing.name);
        setColor(existing.color);
        setLoaded(true);
      });
      return;
    }
    void dispatch(fetchCategoryById(categoryId))
      .unwrap()
      .then(cat => {
        setName(cat.name);
        setColor(cat.color);
        setLoaded(true);
      })
      .catch(() => {
        setError('카테고리를 불러오지 못했습니다.');
        setLoaded(true);
      });
  }, [categoryId, dispatch, existing, mode]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const parsed = validateCategoryInput({ name, color });
    if (!parsed.ok) {
      setError(parsed.message);
      return;
    }

    try {
      if (mode === 'create') {
        const cat = await dispatch(
          createCategory({ name: parsed.name, color: parsed.color })
        ).unwrap();
        router.replace(`/category/${cat.id}`);
        return;
      }
      if (!categoryId) return;
      await dispatch(
        updateCategory({ id: categoryId, name: parsed.name, color: parsed.color })
      ).unwrap();
      router.replace(`/category/${categoryId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  if (mode === 'edit' && !loaded) {
    return (
      <main id="main-content" className={styles.form} role="status">
        불러오는 중…
      </main>
    );
  }

  return (
    <main id="main-content" className={styles.form}>
      <GuardedLink
        href={mode === 'edit' && categoryId ? `/category/${categoryId}` : '/'}
        isDirty={isDirty}
        className={styles.navBack}
      >
        ← 돌아가기
      </GuardedLink>
      <PageHeader title={mode === 'create' ? '카테고리 추가' : '카테고리 수정'} />

      <form onSubmit={onSubmit}>
        <Input
          name="name"
          label="이름"
          value={name}
          onChange={e => setName(e.target.value)}
          maxLength={50}
          autoComplete="off"
          required
        />

        <fieldset>
          <legend className={styles.label}>색상</legend>
          <div className={styles.colors}>
            {CATEGORY_COLOR_PRESETS.map(preset => (
              <button
                key={preset}
                type="button"
                className={[styles.colorBtn, color === preset ? styles.colorBtnSelected : ''].join(
                  ' '
                )}
                style={{ backgroundColor: preset }}
                aria-label={`색상 ${preset}`}
                aria-pressed={color === preset}
                onClick={() => setColor(preset)}
              />
            ))}
          </div>
        </fieldset>

        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}

        <div className={styles.actions}>
          <Button type="submit" disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </Button>
          <Link href={mode === 'edit' && categoryId ? `/category/${categoryId}` : '/'}>
            <Button type="button" variant="secondary">
              취소
            </Button>
          </Link>
        </div>
      </form>
    </main>
  );
}
