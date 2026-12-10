const ALLOWED_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'music.youtube.com',
]);

export function isAllowedYouTubeHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (ALLOWED_HOSTS.has(host)) return true;
  return host.endsWith('.youtube.com');
}

export type ParsedYouTube = {
  linkType: 'video' | 'playlist';
  videoId: string | null;
  playlistId: string | null;
  canonicalUrl: string;
};

export function parseYouTubeInput(raw: string): ParsedYouTube | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (!isAllowedYouTubeHost(url.hostname)) return null;

  let videoId: string | null = null;
  const playlistId: string | null = url.searchParams.get('list');

  if (url.hostname === 'youtu.be') {
    videoId = url.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (url.pathname.startsWith('/shorts/')) {
    videoId = url.pathname.split('/')[2] ?? null;
  } else if (url.pathname.startsWith('/embed/')) {
    videoId = url.pathname.split('/')[2] ?? null;
  } else {
    videoId = url.searchParams.get('v');
  }

  if (playlistId && !videoId) {
    return {
      linkType: 'playlist',
      videoId: null,
      playlistId,
      canonicalUrl: `https://www.youtube.com/playlist?list=${playlistId}`,
    };
  }

  if (videoId) {
    return {
      linkType: 'video',
      videoId,
      playlistId: null,
      canonicalUrl: playlistId
        ? `https://www.youtube.com/watch?v=${videoId}&list=${playlistId}`
        : `https://www.youtube.com/watch?v=${videoId}`,
    };
  }

  return null;
}

export function defaultThumbnail(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function buildOEmbedUpstreamUrl(canonicalWatchUrl: string): string {
  const endpoint = new URL('https://www.youtube.com/oembed');
  endpoint.searchParams.set('format', 'json');
  endpoint.searchParams.set('url', canonicalWatchUrl);
  return endpoint.toString();
}
