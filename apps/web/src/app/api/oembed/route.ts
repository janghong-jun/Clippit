import { buildOEmbedUpstreamUrl, parseYouTubeInput } from '@clippit/core';
import { NextResponse } from 'next/server';
import { checkOembedRateLimit } from '@/lib/oembedRateLimit';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  if (!checkOembedRateLimit(user.id)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get('url');
  if (!rawUrl) {
    return NextResponse.json({ error: 'missing_url' }, { status: 400 });
  }

  const parsed = parseYouTubeInput(rawUrl);
  if (!parsed || parsed.linkType !== 'video' || !parsed.videoId) {
    return NextResponse.json({ error: 'invalid_youtube_url' }, { status: 400 });
  }

  const watchUrl = `https://www.youtube.com/watch?v=${parsed.videoId}`;
  const upstream = buildOEmbedUpstreamUrl(watchUrl);

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(upstream, {
      method: 'GET',
      redirect: 'error',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return NextResponse.json({ error: 'upstream_failed' }, { status: 502 });
  }

  if (!upstreamRes.ok) {
    return NextResponse.json({ error: 'upstream_not_found' }, { status: upstreamRes.status });
  }

  const payload: unknown = await upstreamRes.json();
  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'private, max-age=60',
    },
  });
}
