'use client';

import { useState } from 'react';
import styles from './ThumbnailMedia.module.scss';

type ThumbnailMediaProps = {
  src: string | null | undefined;
  alt?: string;
  className?: string;
  aspectRatio?: string;
  placeholderLabel?: string;
};

export function ThumbnailMedia({
  src,
  alt = '',
  className = '',
  aspectRatio = '16 / 9',
  placeholderLabel = '영상',
}: ThumbnailMediaProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div className={[styles.wrap, className].filter(Boolean).join(' ')} style={{ aspectRatio }}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={styles.img}
          src={src!}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={styles.placeholder} aria-hidden>
          {placeholderLabel}
        </span>
      )}
    </div>
  );
}
