import type { Link } from '@clippit/types';

type EmbedOptions = {
  autoplay?: boolean;
};

function withParams(base: string, params: Record<string, string>): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

/** 인앱 전체 화면 embed URL (video / playlist) */
export function youtubeEmbedSrc(link: Link, options?: EmbedOptions): string | null {
  const extra: Record<string, string> = {};
  if (options?.autoplay) {
    extra.autoplay = '1';
  }

  if (link.linkType === 'playlist' && link.playlistId) {
    const base = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(link.playlistId)}`;
    return Object.keys(extra).length > 0 ? withParams(base, extra) : base;
  }
  if (link.videoId) {
    const path = `https://www.youtube.com/embed/${encodeURIComponent(link.videoId)}`;
    const params: Record<string, string> = { ...extra };
    if (link.playlistId) {
      params.list = link.playlistId;
    }
    return Object.keys(params).length > 0 ? withParams(path, params) : path;
  }
  return null;
}
