'use client';

import type { Category, Link } from '@clippit/types';
import NextLink from 'next/link';
import { IconMemo, IconPlaylist } from '@/components/icons/Icons';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import styles from './LinkCard.module.scss';

type Props = {
  link: Link;
  category?: Category;
  variant?: 'grid' | 'list';
};

export function LinkCard({ link, variant = 'grid' }: Props) {
  const hasMemo = Boolean(link.memo.trim());
  const isPlaylist = link.linkType === 'playlist';

  if (variant === 'list') {
    return (
      <NextLink href={`/link/${link.id}`} className={styles.listRow}>
        <ThumbnailMedia
          src={link.thumbnailUrl}
          className={styles.listThumb}
          placeholderLabel={isPlaylist ? 'PL' : '—'}
        />
        <div className={styles.listBody}>
          <p className={styles.title}>{link.title}</p>
          <div className={styles.listIcons}>
            {isPlaylist ? (
              <span className={styles.indicator} role="img" aria-label="재생목록">
                <IconPlaylist width={16} height={16} />
              </span>
            ) : null}
            {hasMemo ? (
              <span className={styles.indicator} role="img" aria-label="메모 있음">
                <IconMemo width={16} height={16} />
              </span>
            ) : null}
          </div>
        </div>
      </NextLink>
    );
  }

  return (
    <NextLink href={`/link/${link.id}`} className={styles.card}>
      <div className={styles.thumbWrap}>
        <ThumbnailMedia
          src={link.thumbnailUrl}
          className={styles.thumbFill}
          placeholderLabel={isPlaylist ? '재생목록' : '영상'}
        />
        {(isPlaylist || hasMemo) && (
          <div className={styles.overlays}>
            {isPlaylist ? (
              <span className={styles.overlayChip} role="img" aria-label="재생목록">
                <IconPlaylist width={14} height={14} />
              </span>
            ) : null}
            {hasMemo ? (
              <span className={styles.overlayChip} role="img" aria-label="메모 있음">
                <IconMemo width={14} height={14} />
              </span>
            ) : null}
          </div>
        )}
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{link.title}</h3>
      </div>
    </NextLink>
  );
}
