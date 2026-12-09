import { buildKakaoAuthorizeUrl, kakaoOidcAuthorizeNonce, safeReturnTo } from '@clippit/core';
import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import {
  getKakaoOidcCredentials,
  kakaoCallbackRedirectUri,
  redirectOAuthStartIfOriginMismatch,
  resolveAppOrigin,
} from '@/lib/auth/kakaoOidcServer';
import { KAKAO_COOKIE, oauthCookieOptions } from '@/lib/auth/kakaoOidcCookies';

export async function GET(request: NextRequest) {
  const credentials = getKakaoOidcCredentials();
  if (!credentials) {
    return NextResponse.redirect(new URL('/login?error=auth_kakao_not_configured', request.url));
  }

  const returnTo = safeReturnTo(request.nextUrl.searchParams.get('returnTo'));
  const mismatch = redirectOAuthStartIfOriginMismatch(request, returnTo);
  if (mismatch) {
    return mismatch;
  }

  const appOrigin = resolveAppOrigin(request.nextUrl.origin);
  const redirectUri = kakaoCallbackRedirectUri(appOrigin);
  const state = randomBytes(16).toString('hex');
  const plainNonce = randomBytes(16).toString('hex');
  const authorizeNonce = kakaoOidcAuthorizeNonce(plainNonce);

  const authorizeUrl = buildKakaoAuthorizeUrl({
    clientId: credentials.clientId,
    redirectUri,
    state,
    nonce: authorizeNonce,
  });

  const response = NextResponse.redirect(authorizeUrl);
  const cookieBase = oauthCookieOptions();
  response.cookies.set(KAKAO_COOKIE.state, state, cookieBase);
  response.cookies.set(KAKAO_COOKIE.nonce, plainNonce, cookieBase);
  response.cookies.set(KAKAO_COOKIE.returnTo, returnTo, cookieBase);
  return response;
}
