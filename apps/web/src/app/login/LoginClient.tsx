'use client';

import { safeReturnTo } from '@clippit/core';
import { Button } from '@clippit/ui';
import { useAppSelector } from '@clippit/store';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import styles from './login.module.scss';

const LOGIN_ERRORS: Record<string, string> = {
  auth_state:
    '로그인 요청이 만료되었거나 위조되었습니다. 같은 주소(NEXT_PUBLIC_APP_URL)로 접속해 다시 시도해 주세요.',
  auth_token: '카카오 인증 코드 교환에 실패했습니다. 설정을 확인해 주세요.',
  auth_id_token: '카카오 ID 토큰 검증에 실패했습니다. OpenID Connect 설정을 확인해 주세요.',
  auth_kakao_email_unverified:
    '카카오 이메일 확인 정책 때문에 로그인이 막혔습니다. Supabase → Authentication → Providers → Kakao에서 「Allow users without an email」을 켜고, Providers → Email에서 「Confirm email」을 끄세요(개발). Authentication → Users에 남은 테스트 계정이 있으면 삭제한 뒤 다시 시도해 주세요.',
  auth_session_audience:
    'Supabase Kakao Client ID가 .env의 KAKAO_CLIENT_ID(REST API 키)와 일치하지 않습니다.',
  auth_session_provider: 'Supabase에서 Kakao 프로바이더가 꺼져 있거나 설정이 잘못되었습니다.',
  auth_session:
    'Supabase 세션 생성에 실패했습니다. Dashboard 설정을 확인한 뒤 dev 서버 터미널 로그를 확인해 주세요.',
  auth_kakao_denied: '카카오 로그인이 취소되었습니다.',
  auth_kakao_missing_code: '카카오 로그인 응답이 올바르지 않습니다.',
  auth_callback_failed: '이전 로그인 방식은 사용하지 않습니다. 다시 시도해 주세요.',
  auth_kakao_not_configured:
    '카카오 로그인 환경변수(KAKAO_CLIENT_ID, KAKAO_CLIENT_SECRET)가 없습니다. .env.local 설정 후 dev 서버를 재시작하세요.',
};

export function LoginClient() {
  const status = useAppSelector(s => s.auth.status);
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get('returnTo'));
  const errorKey = searchParams.get('error');
  const error = errorKey ? (LOGIN_ERRORS[errorKey] ?? '로그인에 실패했습니다.') : null;

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(returnTo);
    }
  }, [status, router, returnTo]);

  const kakaoStartHref = `/api/auth/kakao?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <main id="main-content" className={styles.wrap}>
      <div className={styles.card}>
        <span className={styles.mark} aria-hidden>
          C
        </span>
        <h1 className={styles.title}>Clippit</h1>
        <p className={styles.lead}>
          유튜브 영상을 스크랩하고, 카테고리별로 깔끔하게 정리하세요.
          <br />
          카카오로 로그인하면 기기 간 동기화됩니다.
        </p>
        <a className={styles.kakaoLink} href={kakaoStartHref}>
          <Button type="button" className={styles.kakao}>
            카카오로 시작하기
          </Button>
        </a>
        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </main>
  );
}
