'use client';

import type { Category } from '@clippit/types';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { CategoryMosaic } from '@/components/CategoryMosaic/CategoryMosaic';
import { IconBack, IconEdit, IconPlus, IconTrash } from '@/components/icons/Icons';
import { PageHeader } from '@/components/PageHeader/PageHeader';

type Props = {
  category: Category;
  categoryId: string;
  linkCount: number;
  thumbnails: string[];
};

export function CollectionDetailHeader({ category, categoryId, linkCount, thumbnails }: Props) {
  return (
    <PageHeader
      variant="panel"
      leading={
        <AppIconLink href="/categories" label="컬렉션 목록으로">
          <IconBack width={22} height={22} />
        </AppIconLink>
      }
      media={<CategoryMosaic thumbnails={thumbnails} accentColor={category.color} maxTiles={4} />}
      title={category.name}
      subtitle={
        <>
          <span
            className="page-header__meta-dot"
            style={{ backgroundColor: category.color }}
            aria-hidden
          />
          {linkCount}개 영상
        </>
      }
      actions={
        <>
          <AppIconLink href={`/category/${categoryId}/link/new`} label="영상 추가">
            <IconPlus width={22} height={22} />
          </AppIconLink>
          <AppIconLink href={`/category/${categoryId}/edit`} label="컬렉션 수정">
            <IconEdit width={22} height={22} />
          </AppIconLink>
          <AppIconLink href={`/category/${categoryId}/delete`} label="컬렉션 삭제" variant="danger">
            <IconTrash width={22} height={22} />
          </AppIconLink>
        </>
      }
    />
  );
}
