'use client';

import type { CSSProperties } from 'react';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import styles from './CategoryMosaic.module.scss';

type CategoryMosaicProps = {
  thumbnails: string[];
  accentColor: string;
  /** 홈 타일 2~4, 목록 행 1~2 */
  maxTiles?: number;
  className?: string;
};

export function CategoryMosaic({
  thumbnails,
  accentColor,
  maxTiles = 4,
  className = '',
}: CategoryMosaicProps) {
  const tiles = thumbnails.slice(0, maxTiles);
  const count = Math.max(tiles.length, 1);
  const layoutClass =
    count >= 4
      ? styles.layout4
      : count === 3
        ? styles.layout3
        : count === 2
          ? styles.layout2
          : styles.layout1;

  return (
    <div
      className={[styles.root, layoutClass, className].filter(Boolean).join(' ')}
      style={{ '--mosaic-accent': accentColor } as CSSProperties}
      aria-hidden
    >
      {tiles.length > 0 ? (
        tiles.map((src, index) => (
          <ThumbnailMedia
            key={`${src}-${index}`}
            src={src}
            className={styles.tile}
            aspectRatio="16 / 9"
          />
        ))
      ) : (
        <div className={styles.empty} />
      )}
    </div>
  );
}
