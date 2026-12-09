'use client';

import {
  fetchCategories,
  reorderCategories,
  setCategoryOrderOptimistic,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, EmptyState } from '@clippit/ui';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import Link from 'next/link';
import { useMemo } from 'react';
import { IconFolder } from '@/components/icons/Icons';
import { ScreenHeader } from '@/components/ScreenHeader/ScreenHeader';
import page from '@/styles/page.module.scss';
import styles from './categories.module.scss';
import { SortableCategoryRow } from './SortableCategoryRow';

export function CategoriesHome() {
  const dispatch = useAppDispatch();
  const { items, listStatus, listError, saving } = useAppSelector(s => s.categories);
  const thumbnailsByCategory = useAppSelector(s => s.dashboard.thumbnailsByCategory);

  const ids = useMemo(() => items.map(c => c.id), [items]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    const nextIds = arrayMove(ids, oldIndex, newIndex);
    dispatch(setCategoryOrderOptimistic(nextIds));
    void dispatch(reorderCategories(nextIds));
  };

  return (
    <main id="main-content" className={page.page}>
      <ScreenHeader title="카테고리" />

      {listStatus === 'loading' ? <p role="status">불러오는 중…</p> : null}
      {listError ? (
        <p className={page.error} role="alert">
          {listError}{' '}
          <button type="button" onClick={() => void dispatch(fetchCategories())}>
            다시 시도
          </button>
        </p>
      ) : null}

      {listStatus === 'succeeded' && items.length === 0 ? (
        <EmptyState
          title="카테고리가 없습니다"
          icon={<IconFolder width={32} height={32} aria-hidden />}
          action={
            <Link href="/category/new">
              <Button type="button">카테고리 만들기</Button>
            </Link>
          }
        />
      ) : null}

      {items.length > 0 ? (
        <div className={page.panel}>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
              <ul className={styles.list} aria-busy={saving}>
                {items.map(category => (
                  <SortableCategoryRow
                    key={category.id}
                    category={category}
                    thumbnails={thumbnailsByCategory[category.id] ?? []}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        </div>
      ) : null}
    </main>
  );
}
