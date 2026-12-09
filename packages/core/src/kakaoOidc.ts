import { createHash } from 'node:crypto';

export const KAKAO_OIDC_SCOPES = ['openid', 'profile_nickname', 'profile_image'] as const;

export function buildKakaoAuthorizeUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
  nonce: string;
}): string {
  const url = new URL('https://kauth.kakao.com/oauth/authorize');
  url.searchParams.set('client_id', params.clientId);
  url.searchParams.set('redirect_uri', params.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', KAKAO_OIDC_SCOPES.join(' '));
  url.searchParams.set('state', params.state);
  url.searchParams.set('nonce', params.nonce);
  return url.toString();
}

export function decodeJwtPayload(idToken: string): Record<string, unknown> | null {
  const parts = idToken.split('.');
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = Buffer.from(padded, 'base64').toString('utf8');
    const payload: unknown = JSON.parse(json);
    return payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function idTokenAudienceMatches(
  payload: Record<string, unknown>,
  clientId: string
): boolean {
  const aud = payload.aud;
  if (typeof aud === 'string') return aud === clientId;
  if (Array.isArray(aud)) return aud.some(item => item === clientId);
  return false;
}

function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/** authorize 요청용 — id_token nonce·Supabase signInWithIdToken 과 맞추려면 평문 대신 이 값을 전달 */
export function kakaoOidcAuthorizeNonce(plainNonce: string): string {
  return sha256Hex(plainNonce);
}

/** signInWithIdToken 호출 전 1차 검사 (서명 검증은 Supabase가 수행) */
export function validateKakaoIdTokenClaims(
  idToken: string,
  options: { clientId: string; nonce: string }
): { ok: true } | { ok: false; reason: 'malformed' | 'audience' | 'nonce' } {
  const payload = decodeJwtPayload(idToken);
  if (!payload) return { ok: false, reason: 'malformed' };
  if (!idTokenAudienceMatches(payload, options.clientId)) {
    return { ok: false, reason: 'audience' };
  }
  const tokenNonce = payload.nonce;
  if (typeof tokenNonce === 'string' && tokenNonce.length > 0) {
    const hash = sha256Hex(options.nonce);
    if (tokenNonce !== hash) {
      return { ok: false, reason: 'nonce' };
    }
  }
  return { ok: true };
}

export type KakaoTokenResponse = {
  id_token?: string;
  access_token?: string;
  token_type?: string;
  refresh_token?: string;
  expires_in?: number;
};
