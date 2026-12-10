'use client';

import { fetchCategoryById, useAppDispatch, useAppSelector } from '@clippit/store';
import { useEffect } from 'react';
import { PageFrame } from '@/components/PageFrame/PageFrame';
import { CollectionDetailHeader } from '@/features/categories/CollectionDetailHeader';
import { CategoryLinkList } from '@/features/links/CategoryLinkList';
import { LoadingOverlay } from '@clippit/ui';

type Props = {
  categoryId: string;
};

export function CategoryDetail({ categoryId }: Props) {
  const dispatch = useAppDispatch();
  const category = useAppSelector(s => s.categories.items.find(c => c.id === categoryId));
  const links = useAppSelector(s => s.links.byCategoryId[categoryId] ?? []);

  useEffect(() => {
    if (category) return;
    void dispatch(fetchCategoryById(categoryId));
  }, [category, categoryId, dispatch]);

  if (!category) {
    return <LoadingOverlay fullscreen />;
  }

  const thumbs = links.slice(0, 4).map(l => l.thumbnailUrl);

  return (
    <PageFrame className="collection-page">
      <CollectionDetailHeader
        category={category}
        categoryId={categoryId}
        linkCount={links.length}
        thumbnails={thumbs}
      />

      <section className="collection-page__videos" aria-label={`${category.name} 영상`}>
        <CategoryLinkList categoryId={categoryId} category={category} inCollection />
      </section>
    </PageFrame>
  );
}
