'use client';

import {
  fetchLinksByCategory,
  reorderLinks,
  setLinkOrderOptimistic,
  useAppDispatch,
  useAppSelector,
} from '@clippit/store';
import { Button, EmptyState, IconButton, Input } from '@clippit/ui';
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
import { useEffect, useMemo, useState } from 'react';
import { LinkCard } from '@/components/LinkCard/LinkCard';
import linkCard from '@/components/LinkCard/LinkCard.module.scss';
import { IconGrid, IconList, IconPlus } from '@/components/icons/Icons';
import styles from './links.module.scss';
import { SortableLinkRow } from './SortableLinkRow';

type ViewMode = 'grid' | 'list';

type Props = {
  categoryId: string;
};

export function CategoryLinkList({ categoryId }: Props) {
  const dispatch = useAppDispatch();
  const links = useAppSelector(s => s.links.byCategoryId[categoryId] ?? []);
  const listStatus = useAppSelector(s => s.links.listStatus[categoryId] ?? 'idle');
  const listError = useAppSelector(s => s.links.listError[categoryId]);
  const saving = useAppSelector(s => s.links.saving);

  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return links;
    return links.filter(l => l.title.toLowerCase().includes(q) || l.memo.toLowerCase().includes(q));
  }, [links, query]);

  const ids = useMemo(() => filtered.map(l => l.id), [filtered]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (listStatus !== 'idle') return;
    void dispatch(fetchLinksByCategory(categoryId));
  }, [categoryId, dispatch, listStatus]);

  const onDragEnd = (event: DragEndEvent) => {
    if (view !== 'list') return;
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
        icon={<IconPlus width={32} height={32} aria-hidden />}
        action={
          <Link href={`/category/${categoryId}/link/new`}>
            <Button type="button">링크 추가</Button>
          </Link>
        }
      />
    );
  }

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            name="q"
            label="제목·메모 검색"
            hideLabel
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="제목·메모 검색"
            autoComplete="off"
          />
        </div>
        <div className={styles.viewToggle} role="group" aria-label="보기 방식">
          <IconButton
            label="그리드 보기"
            aria-pressed={view === 'grid'}
            className={[styles.viewBtn, view === 'grid' ? styles.viewBtnActive : ''].join(' ')}
            onClick={() => setView('grid')}
          >
            <IconGrid />
          </IconButton>
          <IconButton
            label="리스트 보기"
            aria-pressed={view === 'list'}
            className={[styles.viewBtn, view === 'list' ? styles.viewBtnActive : ''].join(' ')}
            onClick={() => setView('list')}
          >
            <IconList />
          </IconButton>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="검색 결과 없음" />
      ) : view === 'grid' ? (
        <div className={linkCard.grid}>
          {filtered.map(link => (
            <LinkCard key={link.id} link={link} variant="grid" />
          ))}
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <ul className={styles.list} aria-busy={saving}>
              {filtered.map(link => (
                <SortableLinkRow key={link.id} link={link} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </>
  );
}
