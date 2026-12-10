'use client';

import type { Category, Link } from '@clippit/types';
import { ActionMenu, type ActionMenuEntry } from '@clippit/ui';
import NextLink from 'next/link';
import { useMemo } from 'react';
import { IconMemo, IconPlaylist } from '@/components/icons/Icons';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import { formatLinkDate } from '@/lib/formatLinkDate';

type Props = {
  link: Link;
  category?: Category;
  variant?: 'grid' | 'list';
  showMeta?: boolean;
  showMenu?: boolean;
  hideCollectionInMeta?: boolean;
};

export function LinkCard({
  link,
  category,
  variant = 'grid',
  showMeta = true,
  showMenu = true,
  hideCollectionInMeta = false,
}: Props) {
  const hasMemo = Boolean(link.memo.trim());
  const isPlaylist = link.linkType === 'playlist';

  const menuItems = useMemo<ActionMenuEntry[]>(
    () => [
      { id: 'open', label: '상세 보기', href: `/link/${link.id}` },
      { id: 'edit', label: '수정', href: `/link/${link.id}/edit` },
      { id: 'delete', label: '삭제', href: `/link/${link.id}/delete`, variant: 'danger' },
    ],
    [link.id]
  );

  const typeLabel = isPlaylist ? '재생목록' : 'YouTube';

  if (variant === 'list') {
    return (
      <div className="link-card link-card--list">
        <NextLink href={`/link/${link.id}`} className="link-card__list-row">
          <div className="link-card__list-thumb-wrap">
            <ThumbnailMedia
              src={link.thumbnailUrl}
              className="link-card__list-thumb"
              placeholderLabel={isPlaylist ? 'PL' : '—'}
            />
          </div>
          <div className="link-card__list-body">
            <p className="link-card__title">{link.title}</p>
            {showMeta ? (
              <p className="link-card__meta">
                {!hideCollectionInMeta && category ? <span>{category.name}</span> : null}
                {!hideCollectionInMeta && category ? <span aria-hidden> · </span> : null}
                <span>{formatLinkDate(link.createdAt)}</span>
              </p>
            ) : null}
            <div className="link-card__list-icons">
              {isPlaylist ? (
                <span className="link-card__indicator" role="img" aria-label="재생목록">
                  <IconPlaylist width={16} height={16} />
                </span>
              ) : null}
              {hasMemo ? (
                <span className="link-card__memo-badge">
                  <IconMemo width={14} height={14} aria-hidden />
                  <span>메모</span>
                </span>
              ) : null}
            </div>
          </div>
        </NextLink>
        {showMenu ? (
          <div className="link-card__menu">
            <ActionMenu triggerLabel={`${link.title} 더보기`} items={menuItems} />
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <article className="link-card">
      <NextLink href={`/link/${link.id}`} className="link-card__thumb-link" tabIndex={-1}>
        <div className="link-card__thumb-wrap">
          <ThumbnailMedia
            src={link.thumbnailUrl}
            className="link-card__thumb-fill"
            placeholderLabel={isPlaylist ? '재생목록' : '영상'}
          />
          {(isPlaylist || hasMemo) && (
            <div className="link-card__overlays">
              {isPlaylist ? (
                <span className="link-card__overlay-chip" role="img" aria-label="재생목록">
                  <IconPlaylist width={14} height={14} />
                </span>
              ) : null}
              {hasMemo ? (
                <span className="link-card__memo-badge link-card__memo-badge--on-thumb">
                  <IconMemo width={14} height={14} aria-hidden />
                  <span>메모</span>
                </span>
              ) : null}
            </div>
          )}
        </div>
      </NextLink>
      <div className="link-card__footer">
        <NextLink href={`/link/${link.id}`} className="link-card__title-link">
          <h3 className="link-card__title">{link.title}</h3>
        </NextLink>
        {showMeta ? (
          <p className="link-card__meta">
            <span className="link-card__meta-type">{typeLabel}</span>
            {!hideCollectionInMeta && category ? (
              <>
                <span aria-hidden> · </span>
                <span>{category.name}</span>
              </>
            ) : null}
            <span aria-hidden> · </span>
            <time dateTime={link.createdAt}>{formatLinkDate(link.createdAt)}</time>
          </p>
        ) : null}
        {showMenu ? (
          <div className="link-card__menu">
            <ActionMenu triggerLabel={`${link.title} 더보기`} items={menuItems} />
          </div>
        ) : null}
      </div>
    </article>
  );
}
