import { safeReturnTo } from '@clippit/core';
import { NextResponse, type NextRequest } from 'next/server';
import { clearKakaoOauthCookies, KAKAO_COOKIE } from '@/lib/auth/kakaoOidcCookies';
import {
  exchangeKakaoAuthorizationCode,
  kakaoCallbackRedirectUri,
  redirectOAuthCallbackIfOriginMismatch,
  resolveAppOrigin,
  mapSignInWithIdTokenErrorCode,
  verifyIdTokenBeforeSupabase,
} from '@/lib/auth/kakaoOidcServer';
import { createSupabaseRouteHandlerClient } from '@/lib/supabase/routeHandlerClient';

function loginRedirect(request: NextRequest, error: string) {
  const url = new URL('/login', request.url);
  url.searchParams.set('error', error);
  const response = NextResponse.redirect(url);
  clearKakaoOauthCookies().forEach(c => response.cookies.set(c.name, c.value, c.options));
  return response;
}

export async function GET(request: NextRequest) {
  const mismatch = redirectOAuthCallbackIfOriginMismatch(request);
  if (mismatch) {
    return mismatch;
  }

  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const kakaoError = searchParams.get('error');

  if (kakaoError) {
    return loginRedirect(request, 'auth_kakao_denied');
  }

  if (!code || !state) {
    return loginRedirect(request, 'auth_kakao_missing_code');
  }

  const expectedState = request.cookies.get(KAKAO_COOKIE.state)?.value;
  const nonce = request.cookies.get(KAKAO_COOKIE.nonce)?.value;
  const returnTo = safeReturnTo(request.cookies.get(KAKAO_COOKIE.returnTo)?.value);

  if (!expectedState || !nonce || expectedState !== state) {
    return loginRedirect(request, 'auth_state');
  }

  const redirectUri = kakaoCallbackRedirectUri(resolveAppOrigin(request.nextUrl.origin));
  const tokenResult = await exchangeKakaoAuthorizationCode(code, redirectUri);
  if (!tokenResult.ok) {
    const errorCode = tokenResult.reason === 'no_id_token' ? 'auth_id_token' : 'auth_token';
    return loginRedirect(request, errorCode);
  }

  const claims = verifyIdTokenBeforeSupabase(tokenResult.idToken, nonce);
  if (!claims.ok) {
    return loginRedirect(request, 'auth_id_token');
  }

  const destination = new URL(returnTo, request.url);
  const response = NextResponse.redirect(destination);

  const supabase = createSupabaseRouteHandlerClient(request, response);
  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'kakao',
    token: tokenResult.idToken,
    access_token: tokenResult.accessToken,
    nonce,
  });

  if (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[kakao/callback] signInWithIdToken:', error.message);
    }
    return loginRedirect(request, mapSignInWithIdTokenErrorCode(error.message));
  }

  clearKakaoOauthCookies().forEach(c => response.cookies.set(c.name, c.value, c.options));
  return response;
}
