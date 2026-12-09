export const KAKAO_COOKIE = {
  state: 'clippit_kakao_state',
  nonce: 'clippit_kakao_nonce',
  returnTo: 'clippit_kakao_return_to',
} as const;

const MAX_AGE_SEC = 600;

type CookieOpts = {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  path?: string;
  maxAge?: number;
};

export function oauthCookieOptions(): CookieOpts {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SEC,
  };
}

export function clearKakaoOauthCookies(): { name: string; value: string; options: CookieOpts }[] {
  const base = { ...oauthCookieOptions(), maxAge: 0 };
  return [
    { name: KAKAO_COOKIE.state, value: '', options: base },
    { name: KAKAO_COOKIE.nonce, value: '', options: base },
    { name: KAKAO_COOKIE.returnTo, value: '', options: base },
  ];
}
