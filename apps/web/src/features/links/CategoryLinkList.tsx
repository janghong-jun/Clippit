'use client';

import {
  fetchLinksByCategory,
  reorderLinks,
  setLinkOrderOptimistic,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { EmptyState } from '@clippit/ui';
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
import styles from './links.module.scss';
import { SortableLinkRow } from './SortableLinkRow';

type Props = {
  categoryId: string;
};

export function CategoryLinkList({ categoryId }: Props) {
  const dispatch = useAppDispatch();
  const links = useAppSelector(s => s.links.byCategoryId[categoryId] ?? []);
  const listStatus = useAppSelector(s => s.links.listStatus[categoryId] ?? 'idle');
  const listError = useAppSelector(s => s.links.listError[categoryId]);
  const saving = useAppSelector(s => s.links.saving);

  const ids = useMemo(() => links.map(l => l.id), [links]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (listStatus !== 'idle') return;
    void dispatch(fetchLinksByCategory(categoryId));
  }, [categoryId, dispatch, listStatus]);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    const nextIds = arrayMove(ids, oldIndex, newIndex);
    dispatch(setLinkOrderOptimistic({ categoryId, orderedIds: nextIds }));
    void dispatch(reorderLinks({ categoryId, orderedIds: nextIds }));
  };

  if (listStatus === 'loading') {
    return <p role="status">링크 불러오는 중…</p>;
  }

  if (listError) {
    return (
      <p className={styles.error} role="alert">
        {listError}{' '}
        <button type="button" onClick={() => void dispatch(fetchLinksByCategory(categoryId))}>
          다시 시도
        </button>
      </p>
    );
  }

  if (links.length === 0) {
    return (
      <EmptyState
        title="링크가 없습니다"
        description="유튜브 URL을 추가해 보세요."
        action={<Link href={`/category/${categoryId}/link/new`}>링크 추가</Link>}
      />
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className={styles.list} aria-busy={saving}>
          {links.map(link => (
            <SortableLinkRow key={link.id} link={link} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
