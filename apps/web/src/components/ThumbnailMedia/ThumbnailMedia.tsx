'use client';

import { useState } from 'react';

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

  const ratioStyle = aspectRatio ? ({ aspectRatio } as const) : undefined;

  return (
    <div
      className={['thumbnail', !aspectRatio ? 'thumbnail--fill' : '', className]
        .filter(Boolean)
        .join(' ')}
      style={ratioStyle}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="thumbnail__img"
          src={src!}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="thumbnail__placeholder" aria-hidden>
          {placeholderLabel}
        </span>
      )}
    </div>
  );
}
