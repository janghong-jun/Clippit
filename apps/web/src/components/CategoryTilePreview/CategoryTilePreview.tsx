'use client';

import { CategoryMosaic } from '@/components/CategoryMosaic/CategoryMosaic';
import { contrastTextOnHex } from '@/lib/contrastText';

const PLACEHOLDER_NAME = '컬렉션 이름';

type Props = {
  name: string;
  color: string;
  thumbnails?: string[];
  count?: number;
};

export function CategoryTilePreview({ name, color, thumbnails = [], count = 0 }: Props) {
  const trimmed = name.trim();
  const displayName = trimmed.length > 0 ? trimmed : PLACEHOLDER_NAME;
  const isPlaceholder = trimmed.length === 0;
  const nameBarText = contrastTextOnHex(color);

  return (
    <div className="category-tile" aria-hidden>
      <CategoryMosaic
        thumbnails={thumbnails}
        accentColor={color}
        maxTiles={4}
        className="category-tile__mosaic"
      />
      <div
        className="category-tile__name-bar"
        style={{ backgroundColor: color, color: nameBarText }}
      >
        <p
          className={[
            'category-tile__name',
            isPlaceholder ? 'category-tile__name--placeholder' : '',
          ].join(' ')}
        >
          {displayName}
        </p>
        <span className="category-tile__count" style={{ color: nameBarText }}>
          {count}
        </span>
      </div>
    </div>
  );
}
