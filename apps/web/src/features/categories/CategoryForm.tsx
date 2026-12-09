'use client';

import {
  CATEGORY_COLOR_PRESETS,
  normalizeCategoryName,
  validateCategoryInput,
} from '@clippit/core';
import {
  createCategory,
  fetchCategoryById,
  updateCategory,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button } from '@clippit/ui';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { CategoryTilePreview } from '@/components/CategoryTilePreview/CategoryTilePreview';
import { FormLayout } from '@/components/FormLayout/FormLayout';
import { GuardedIconBack } from '@/components/GuardedIconBack/GuardedIconBack';
import { IconTrash } from '@/components/icons/Icons';
import { useFormLeaveGuard } from '@/hooks/useFormLeaveGuard';
import { CategoryColorField } from './CategoryColorField';
import formStyles from './categoryForm.module.scss';

const NAME_MAX = 20;

type Mode = 'create' | 'edit';

type Props = {
  mode: Mode;
  categoryId?: string;
};

export function CategoryForm({ mode, categoryId }: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const saving = useAppSelector(s => s.categories.saving);
  const categories = useAppSelector(s => s.categories.items);
  const linkCountsByCategory = useAppSelector(s => s.dashboard.linkCountsByCategory);
  const thumbnailsByCategory = useAppSelector(s => s.dashboard.thumbnailsByCategory);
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

  const backHref = mode === 'edit' && categoryId ? `/category/${categoryId}` : '/categories';
  const backLabel = mode === 'edit' ? '카테고리 상세로' : '카테고리 목록으로';

  const previewThumbs =
    mode === 'edit' && categoryId ? (thumbnailsByCategory[categoryId] ?? []) : [];

  const previewCount = mode === 'edit' && categoryId ? (linkCountsByCategory[categoryId] ?? 0) : 0;

  const normalized = normalizeCategoryName(name);
  const duplicate = useMemo(() => {
    if (!normalized) return false;
    const lower = normalized.toLowerCase();
    return categories.some(c => c.id !== categoryId && c.name.trim().toLowerCase() === lower);
  }, [categories, categoryId, normalized]);

  const parsed = validateCategoryInput({ name, color });
  const canSave = parsed.ok && !duplicate && !saving;

  useEffect(() => {
    if (mode !== 'edit' || !categoryId) return;
    if (existing) {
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
    if (!parsed.ok) {
      setError(parsed.message);
      return;
    }
    if (duplicate) {
      setError('같은 이름의 카테고리가 이미 있습니다.');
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
      <main id="main-content" role="status">
        불러오는 중…
      </main>
    );
  }

  const title = mode === 'create' ? '카테고리 추가' : '수정';
  const nameLength = name.trim().length;

  return (
    <FormLayout
      title={title}
      leading={<GuardedIconBack href={backHref} label={backLabel} isDirty={isDirty} />}
      headerActions={
        mode === 'edit' && categoryId ? (
          <AppIconLink
            href={`/category/${categoryId}/delete`}
            label="카테고리 삭제"
            variant="danger"
          >
            <IconTrash width={22} height={22} />
          </AppIconLink>
        ) : null
      }
      onSubmit={onSubmit}
      footer={
        <Button type="submit" disabled={!canSave}>
          {saving ? '저장 중…' : '저장'}
        </Button>
      }
    >
      <CategoryTilePreview
        name={name}
        color={color}
        thumbnails={previewThumbs}
        count={previewCount}
      />

      <div className={formStyles.nameField}>
        <label className={formStyles.nameLabel} htmlFor="category-name">
          카테고리 이름
        </label>
        <input
          id="category-name"
          name="name"
          className={formStyles.nameInput}
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="카테고리 이름"
          maxLength={NAME_MAX}
          autoComplete="off"
          aria-invalid={duplicate || (nameLength > 0 && !parsed.ok)}
        />
        <p className={formStyles.nameMeta} aria-live="polite">
          {nameLength}/{NAME_MAX}
        </p>
      </div>

      <CategoryColorField value={color} onChange={setColor} />

      {duplicate ? (
        <p className={formStyles.error} role="alert">
          같은 이름의 카테고리가 이미 있습니다.
        </p>
      ) : null}
      {error ? (
        <p className={formStyles.error} role="alert">
          {error}
        </p>
      ) : null}
    </FormLayout>
  );
}
