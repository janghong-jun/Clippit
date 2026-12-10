'use client';

import type { CSSProperties } from 'react';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';

type CategoryMosaicProps = {
  thumbnails: string[];
  accentColor: string;
  /** 홈 타일 2~4, 목록 행 1~2 */
  maxTiles?: number;
  /** row: 목록 행용 고정 높이, 썸네일 비율 깨짐 방지 */
  density?: 'tile' | 'row';
  className?: string;
};

export function CategoryMosaic({
  thumbnails,
  accentColor,
  maxTiles = 4,
  density = 'tile',
  className = '',
}: CategoryMosaicProps) {
  const tiles = thumbnails.slice(0, maxTiles);
  const isRow = density === 'row';
  const count = Math.max(tiles.length, 1);
  const layoutClass = isRow
    ? 'category-mosaic--row-density'
    : count >= 4
      ? 'category-mosaic--layout-4'
      : count === 3
        ? 'category-mosaic--layout-3'
        : count === 2
          ? 'category-mosaic--layout-2'
          : 'category-mosaic--layout-1';

  return (
    <div
      className={['category-mosaic', layoutClass, className].filter(Boolean).join(' ')}
      style={{ '--mosaic-accent': accentColor } as CSSProperties}
      aria-hidden
    >
      {tiles.length > 0 ? (
        tiles.map((src, index) => (
          <ThumbnailMedia
            key={`${src}-${index}`}
            src={src}
            className="category-mosaic__tile"
            aspectRatio={isRow ? undefined : '16 / 9'}
            placeholderLabel="—"
          />
        ))
      ) : (
        <div className="category-mosaic__empty" />
      )}
    </div>
  );
}
