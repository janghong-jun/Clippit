'use client';

import { CategoryMosaic } from '@/components/CategoryMosaic/CategoryMosaic';
import { contrastTextOnHex } from '@/lib/contrastText';
import styles from './CategoryTilePreview.module.scss';

const PLACEHOLDER_NAME = '카테고리 이름';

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
    <div className={styles.card} aria-hidden>
      <CategoryMosaic
        thumbnails={thumbnails}
        accentColor={color}
        maxTiles={4}
        className={styles.mosaic}
      />
      <div className={styles.nameBar} style={{ backgroundColor: color, color: nameBarText }}>
        <p className={[styles.name, isPlaceholder ? styles.namePlaceholder : ''].join(' ')}>
          {displayName}
        </p>
        <span className={styles.count} style={{ color: nameBarText }}>
          {count}
        </span>
      </div>
    </div>
  );
}
