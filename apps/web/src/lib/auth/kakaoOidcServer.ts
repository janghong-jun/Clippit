import { validateKakaoIdTokenClaims, type KakaoTokenResponse } from '@clippit/core';

export function resolveAppOrigin(requestOrigin: string): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, '');
  if (fromEnv) {
    try {
      return new URL(fromEnv).origin;
    } catch {
      return requestOrigin;
    }
  }
  return requestOrigin;
}

export function kakaoCallbackRedirectUri(appOrigin: string): string {
  return `${appOrigin.replace(/\/$/, '')}/auth/kakao/callback`;
}

export function getKakaoOidcCredentials() {
  const clientId = process.env.KAKAO_CLIENT_ID?.trim();
  const clientSecret = process.env.KAKAO_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

/** 로그인 시작: 다른 포트면 state 쿠키 origin 과 맞추기 위해 APP_URL 로 이동 */
export function redirectOAuthStartIfOriginMismatch(
  request: Request,
  returnTo: string
): Response | null {
  const canonicalOrigin = resolveAppOrigin(new URL(request.url).origin);
  const currentOrigin = new URL(request.url).origin;
  if (currentOrigin === canonicalOrigin) return null;

  const target = new URL('/api/auth/kakao', canonicalOrigin);
  target.searchParams.set('returnTo', returnTo);
  return Response.redirect(target.toString());
}

/** 콜백: code/state 쿼리를 유지한 채 APP_URL 로 이동 (쿠키는 시작 origin 에만 있음) */
export function redirectOAuthCallbackIfOriginMismatch(request: Request): Response | null {
  const url = new URL(request.url);
  const canonicalOrigin = resolveAppOrigin(url.origin);
  if (url.origin === canonicalOrigin) return null;

  const target = new URL(url.pathname + url.search, canonicalOrigin);
  return Response.redirect(target.toString());
}

export async function exchangeKakaoAuthorizationCode(
  code: string,
  redirectUri: string
): Promise<
  | { ok: true; idToken: string; accessToken?: string }
  | { ok: false; reason: 'config' | 'http' | 'no_id_token'; detail?: string }
> {
  const credentials = getKakaoOidcCredentials();
  if (!credentials) return { ok: false, reason: 'config' };

  let response: Response;
  try {
    response = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
        redirect_uri: redirectUri,
        code,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    return {
      ok: false,
      reason: 'http',
      detail: err instanceof Error ? err.message : 'fetch failed',
    };
  }

  const text = await response.text();
  if (!response.ok) {
    return { ok: false, reason: 'http', detail: text.slice(0, 300) };
  }

  let json: KakaoTokenResponse;
  try {
    json = JSON.parse(text) as KakaoTokenResponse;
  } catch {
    return { ok: false, reason: 'http', detail: 'invalid_json' };
  }

  if (!json.id_token) {
    return {
      ok: false,
      reason: 'no_id_token',
      detail: 'OpenID Connect 활성화 및 scope에 openid 포함 여부 확인',
    };
  }

  return {
    ok: true,
    idToken: json.id_token,
    accessToken: json.access_token,
  };
}

/** Supabase signInWithIdToken 실패 메시지 → 로그인 페이지 error 쿼리 키 */
export function mapSignInWithIdTokenErrorCode(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes('unverified email')) {
    return 'auth_kakao_email_unverified';
  }
  if (normalized.includes('unacceptable audience')) {
    return 'auth_session_audience';
  }
  if (normalized.includes('not enabled') || normalized.includes('provider')) {
    return 'auth_session_provider';
  }
  return 'auth_session';
}

export function verifyIdTokenBeforeSupabase(
  idToken: string,
  nonce: string
): ReturnType<typeof validateKakaoIdTokenClaims> {
  const credentials = getKakaoOidcCredentials();
  if (!credentials) return { ok: false, reason: 'malformed' };
  return validateKakaoIdTokenClaims(idToken, {
    clientId: credentials.clientId,
    nonce,
  });
}
