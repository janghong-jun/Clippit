'use client';

import type { Category } from '@clippit/types';
import { fetchLinksByCategory, useAppDispatch, useAppSelector } from '@clippit/store';
import { Button, EmptyState, IconButton, Input } from '@clippit/ui';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LoadingHost } from '@/components/LoadingHost/LoadingHost';
import { LinkCard } from '@/components/LinkCard/LinkCard';
import { IconGrid, IconList, IconPlus } from '@/components/icons/Icons';

type ViewMode = 'grid' | 'list';

type Props = {
  categoryId: string;
  category?: Category;
  /** 컬렉션 상세: 카드에 컬렉션명 중복 표시 안 함 */
  inCollection?: boolean;
};

export function CategoryLinkList({ categoryId, category, inCollection = false }: Props) {
  const dispatch = useAppDispatch();
  const links = useAppSelector(s => s.links.byCategoryId[categoryId] ?? []);
  const listStatus = useAppSelector(s => s.links.listStatus[categoryId] ?? 'idle');
  const listError = useAppSelector(s => s.links.listError[categoryId]);

  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return links;
    return links.filter(l => l.title.toLowerCase().includes(q) || l.memo.toLowerCase().includes(q));
  }, [links, query]);

  useEffect(() => {
    if (listStatus !== 'idle') return;
    void dispatch(fetchLinksByCategory(categoryId));
  }, [categoryId, dispatch, listStatus]);

  if (listStatus === 'loading') {
    return <LoadingHost loading label="영상 불러오는 중" />;
  }

  if (listError) {
    return (
      <p className="links-error" role="alert">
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
        title="아직 영상이 없습니다"
        description="이 컬렉션에 유튜브 링크를 추가해 보세요."
        icon={<IconPlus width={32} height={32} aria-hidden />}
        action={
          <Link href={`/category/${categoryId}/link/new`}>
            <Button type="button" fullWidth>
              영상 추가
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <>
      <div className="links-toolbar">
        <div className="links-search">
          <Input
            name="q"
            label="제목·메모 검색"
            hideLabel
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="이 컬렉션에서 검색"
            autoComplete="off"
          />
        </div>
        <div className="links-view-toggle" role="group" aria-label="보기 방식">
          <IconButton
            label="그리드 보기"
            aria-pressed={view === 'grid'}
            className={['links-view-btn', view === 'grid' ? 'links-view-btn--active' : ''].join(
              ' '
            )}
            onClick={() => setView('grid')}
          >
            <IconGrid />
          </IconButton>
          <IconButton
            label="리스트 보기"
            aria-pressed={view === 'list'}
            className={['links-view-btn', view === 'list' ? 'links-view-btn--active' : ''].join(
              ' '
            )}
            onClick={() => setView('list')}
          >
            <IconList />
          </IconButton>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="검색 결과 없음" />
      ) : view === 'grid' ? (
        <ul className="link-masonry">
          {filtered.map(link => (
            <li key={link.id} className="link-masonry__item">
              <LinkCard
                link={link}
                category={category}
                variant="grid"
                hideCollectionInMeta={inCollection}
              />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="link-card-list">
          {filtered.map(link => (
            <li key={link.id} className="link-card-list__item">
              <LinkCard
                link={link}
                category={category}
                variant="list"
                hideCollectionInMeta={inCollection}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
