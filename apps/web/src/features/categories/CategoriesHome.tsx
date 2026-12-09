'use client';

import {
  fetchCategories,
  reorderCategories,
  setCategoryOrderOptimistic,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, EmptyState, PageHeader } from '@clippit/ui';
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
import styles from './categories.module.scss';
import { SortableCategoryRow } from './SortableCategoryRow';

export function CategoriesHome() {
  const dispatch = useAppDispatch();
  const { items, listStatus, listError, saving } = useAppSelector(s => s.categories);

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
    <main id="main-content" className={styles.wrap}>
      <PageHeader
        title="카테고리"
        description="유튜브 즐겨찾기를 모아둘 카테고리입니다. 끌어서 순서를 바꿀 수 있습니다."
        action={
          <div className={styles.toolbar}>
            <Link href="/category/new">
              <Button type="button">추가</Button>
            </Link>
            <Link href="/settings">
              <Button type="button" variant="secondary">
                설정
              </Button>
            </Link>
          </div>
        }
      />

      {listStatus === 'loading' ? <p role="status">불러오는 중…</p> : null}
      {listError ? (
        <p className={styles.error} role="alert">
          {listError}{' '}
          <button type="button" onClick={() => void dispatch(fetchCategories())}>
            다시 시도
          </button>
        </p>
      ) : null}

      {listStatus === 'succeeded' && items.length === 0 ? (
        <EmptyState
          title="카테고리가 없습니다"
          description="첫 카테고리를 만들어 링크를 정리해 보세요."
          action={
            <Link href="/category/new">
              <Button type="button">카테고리 추가</Button>
            </Link>
          }
        />
      ) : null}

      {items.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <ul className={styles.list} aria-busy={saving}>
              {items.map(category => (
                <SortableCategoryRow key={category.id} category={category} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : null}
    </main>
  );
}
