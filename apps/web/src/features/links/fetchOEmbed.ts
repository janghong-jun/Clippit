import { defaultThumbnail, parseYouTubeInput } from '@clippit/core';

export type LinkPreview = {
  linkType: 'video' | 'playlist';
  videoId: string | null;
  playlistId: string | null;
  url: string;
  title: string;
  thumbnailUrl: string;
};

type OEmbedPayload = {
  title?: string;
  thumbnail_url?: string;
};

export function buildLinkDraftFromUrl(rawUrl: string): LinkPreview | null {
  const parsed = parseYouTubeInput(rawUrl);
  if (!parsed) return null;

  if (parsed.linkType === 'playlist' && parsed.playlistId) {
    return {
      linkType: 'playlist',
      videoId: null,
      playlistId: parsed.playlistId,
      url: parsed.canonicalUrl,
      title: '',
      thumbnailUrl: '',
    };
  }

  if (!parsed.videoId) return null;

  return {
    linkType: 'video',
    videoId: parsed.videoId,
    playlistId: null,
    url: parsed.canonicalUrl,
    title: '',
    thumbnailUrl: defaultThumbnail(parsed.videoId),
  };
}

export async function buildLinkPreviewFromUrl(rawUrl: string): Promise<LinkPreview> {
  const parsed = parseYouTubeInput(rawUrl);
  if (!parsed) {
    throw new Error('유튜브 영상·재생목록 URL만 추가할 수 있습니다.');
  }

  if (parsed.linkType === 'playlist' && parsed.playlistId) {
    return {
      linkType: 'playlist',
      videoId: null,
      playlistId: parsed.playlistId,
      url: parsed.canonicalUrl,
      title: '유튜브 재생목록',
      thumbnailUrl: '',
    };
  }

  if (!parsed.videoId) {
    throw new Error('영상 ID를 확인할 수 없습니다.');
  }

  const res = await fetch(`/api/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}`);
  if (res.status === 429) {
    throw new Error('잠시 후 다시 시도해 주세요. (요청 한도)');
  }
  if (!res.ok) {
    throw new Error('영상 정보를 가져오지 못했습니다. URL을 확인해 주세요.');
  }

  const json = (await res.json()) as OEmbedPayload;
  return {
    linkType: 'video',
    videoId: parsed.videoId,
    playlistId: null,
    url: parsed.canonicalUrl,
    title: (json.title ?? '제목 없음').slice(0, 200),
    thumbnailUrl: (json.thumbnail_url ?? defaultThumbnail(parsed.videoId)).slice(0, 2048),
  };
}
