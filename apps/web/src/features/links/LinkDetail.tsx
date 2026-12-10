'use client';

import type { Link } from '@clippit/types';
import { fetchCategoryById, fetchLinkById, useAppDispatch, useAppSelector } from '@clippit/store';
import { AppCtaExternalLink } from '@/components/AppCtaFooter/AppCtaFooter';
import { LoadingOverlay } from '@clippit/ui';
import NextLink from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppIconLink } from '@/components/AppIconLink/AppIconLink';
import { IconBack, IconEdit, IconExternal, IconPlay, IconTrash } from '@/components/icons/Icons';
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout';
import { ThumbnailMedia } from '@/components/ThumbnailMedia/ThumbnailMedia';
import { formatLinkDate } from '@/lib/formatLinkDate';
import { youtubeEmbedSrc } from '@/lib/youtubeEmbed';

type LinkDetailMediaProps = {
  link: Link;
  embedSrc: string | null;
  embedSrcAutoplay: string | null;
};

function LinkDetailMedia({ link, embedSrc, embedSrcAutoplay }: LinkDetailMediaProps) {
  const [playing, setPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frame = iframeRef.current;
    return () => {
      if (frame) {
        frame.src = 'about:blank';
      }
    };
  }, []);

  return (
    <div className="link-detail__media">
      {playing && embedSrcAutoplay ? (
        <iframe
          ref={iframeRef}
          className="link-detail__player-frame"
          src={embedSrcAutoplay}
          title={link.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : embedSrc ? (
        <button
          type="button"
          className="link-detail__media-button"
          onClick={() => setPlaying(true)}
          aria-label={`${link.title} 재생`}
        >
          <ThumbnailMedia
            src={link.thumbnailUrl}
            className="link-detail__thumb-fill"
            placeholderLabel={link.linkType === 'playlist' ? '재생목록' : '영상'}
          />
          <span className="link-detail__play-overlay" aria-hidden>
            <IconPlay width={28} height={28} />
          </span>
        </button>
      ) : (
        <ThumbnailMedia
          src={link.thumbnailUrl}
          className="link-detail__thumb-fill"
          placeholderLabel={link.linkType === 'playlist' ? '재생목록' : '영상'}
        />
      )}
    </div>
  );
}

type Props = {
  linkId: string;
};

export function LinkDetail({ linkId }: Props) {
  const dispatch = useAppDispatch();

  const link = useAppSelector(s => {
    for (const bucket of Object.values(s.links.byCategoryId)) {
      const found = bucket.find(l => l.id === linkId);
      if (found) return found;
    }
    return undefined;
  });

  const category = useAppSelector(s =>
    link ? s.categories.items.find(c => c.id === link.categoryId) : undefined
  );

  const embedSrc = useMemo(() => (link ? youtubeEmbedSrc(link) : null), [link]);
  const embedSrcAutoplay = useMemo(
    () => (link ? youtubeEmbedSrc(link, { autoplay: true }) : null),
    [link]
  );

  useEffect(() => {
    if (link) return;
    void dispatch(fetchLinkById(linkId));
  }, [dispatch, link, linkId]);

  useEffect(() => {
    if (!link || category) return;
    void dispatch(fetchCategoryById(link.categoryId));
  }, [category, dispatch, link]);

  if (!link) {
    return <LoadingOverlay fullscreen />;
  }

  const categoryEyebrow = category ? (
    <NextLink href={`/category/${category.id}`} className="link-detail__category-line">
      <span
        className="link-detail__category-dot"
        style={{ backgroundColor: category.color }}
        aria-hidden
      />
      {category.name}
    </NextLink>
  ) : null;

  return (
    <ScreenLayout
      eyebrow={categoryEyebrow}
      title={link.title}
      leading={
        <AppIconLink href={`/category/${link.categoryId}`} label="컬렉션으로">
          <IconBack width={22} height={22} />
        </AppIconLink>
      }
      headerActions={
        <>
          <AppIconLink href={`/link/${linkId}/edit`} label="링크 수정">
            <IconEdit width={22} height={22} />
          </AppIconLink>
          <AppIconLink href={`/link/${linkId}/delete`} label="링크 삭제" variant="danger">
            <IconTrash width={22} height={22} />
          </AppIconLink>
        </>
      }
      footer={
        <AppCtaExternalLink href={link.url}>
          유튜브에서 열기
          <IconExternal width={18} height={18} aria-hidden />
        </AppCtaExternalLink>
      }
    >
      <article className="link-detail__article">
        <LinkDetailMedia
          key={link.id}
          link={link}
          embedSrc={embedSrc}
          embedSrcAutoplay={embedSrcAutoplay}
        />

        <div className="link-detail__details">
          <p className="link-detail__meta">
            <span>{link.linkType === 'playlist' ? '재생목록' : 'YouTube'}</span>
            <span aria-hidden> · </span>
            <time dateTime={link.createdAt}>저장 {formatLinkDate(link.createdAt)}</time>
          </p>
          {link.memo.trim() ? (
            <section className="link-detail__memo-block" aria-labelledby="link-memo-heading">
              <h2 id="link-memo-heading" className="link-detail__field-label">
                메모
              </h2>
              <p className="link-detail__memo">{link.memo}</p>
            </section>
          ) : null}
        </div>
      </article>
    </ScreenLayout>
  );
}
