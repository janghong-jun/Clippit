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
import { useEffect, useMemo } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { IconBack, IconFolder } from '@/components/icons/Icons';
import { LoadingHost } from '@/components/LoadingHost/LoadingHost';
import { PageFrame } from '@/components/PageFrame/PageFrame';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { SortableCategoryRow } from './SortableCategoryRow';

export function CategoryOrderView() {
  const dispatch = useAppDispatch();
  const { items, listStatus, listError, saving } = useAppSelector(s => s.categories);

  const ids = useMemo(() => items.map(c => c.id), [items]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (listStatus === 'idle') void dispatch(fetchCategories());
  }, [dispatch, listStatus]);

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
    <PageFrame className="page page--loading">
      <PageHeader
        variant="toolbar"
        title="컬렉션 순서"
        leading={
          <AppIconLink href="/categories" label="목록으로">
            <IconBack width={22} height={22} />
          </AppIconLink>
        }
      />

      <p className="categories-order-hint">드래그해서 컬렉션 순서를 바꿀 수 있습니다.</p>

      <LoadingHost
        loading={listStatus === 'loading' || saving}
        label={saving ? '저장 중' : undefined}
        minHeight={false}
      >
        {listError ? (
          <p className="page__error" role="alert">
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
                <Button type="button" fullWidth>
                  카테고리 만들기
                </Button>
              </Link>
            }
          />
        ) : null}

        {items.length > 0 ? (
          <div className="page__panel">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                <ul className="categories-list">
                  {items.map(category => (
                    <SortableCategoryRow key={category.id} category={category} />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          </div>
        ) : null}
      </LoadingHost>
    </PageFrame>
  );
}
