# 0단계 카카오 OAuth 실측 보고

> **상태**: 2026-03-10 실측. KOE205·`account_email` 스코프는 **카카오 Provider 미활성**으로 인해 **미확인** 항목이 있습니다.

## 실측 방법

| 스크립트 | 명령 |
|----------|------|
| Authorize HTTP 체인 | `pnpm smoke:kakao` |
| `signInWithOAuth` URL | `cd apps/web && node --env-file=../../.env.local scripts/kakao-oauth-signin-smoke.mjs` |

프로젝트: `.env.local`의 `NEXT_PUBLIC_SUPABASE_URL` 기준.

## 실측 결과

### 1) `signInWithOAuth` (skipBrowserRedirect)

| 항목 | 결과 |
|------|------|
| Supabase authorize URL 생성 | **성공** (`provider=kakao`) |
| 카카오 authorize URL 도달 | **실패** |
| HTTP 응답 | `400 validation_failed` |
| 메시지 | `Unsupported provider: provider is not enabled` |

→ **Dashboard에서 Kakao Provider가 꺼져 있어**, 카카오로 리다이렉트되기 전에 중단됨.

### 2) `account_email` 스코프 포함 여부 (실측)

| 항목 | 결과 |
|------|------|
| 카카오 authorize URL의 `scope` 파라미터 | **미확인** (위 400으로 체인 중단) |

### 3) 비즈 앱 아님 + KOE205

| 항목 | 결과 |
|------|------|
| 실제 카카오 인가 화면/에러 KOE205 | **미확인** (카카오까지 미도달) |
| 응답 본문 KOE205 패턴 | **없음** (Supabase 400만 수신) |

### 4) 소스 코드 (실측 아님 · 참고)

Supabase Auth `kakao.go` (master) 기본 스코프: `account_email`, `profile_image`, `profile_nickname`  
→ Hosted `signInWithOAuth` 경로가 동일하다면 `account_email` 요청 가능성은 있으나, **본 프로젝트에서의 실측은 아님**.

## 0단계 판정 (요청 기준)

- 요청: 「문제가 없으면 OIDC 변경하지 않음」
- 현재: **문제 있음/없음을 실측으로 확정하지 못함** (Provider 미설정). KOE205 **확인됨**도 **부정됨**도 아님.

## OIDC 전환(1단계) 진행 조건

아래 **A 또는 B** 후 재실측 권장:

**A. Hosted OAuth 실측 완료**

1. Supabase → Authentication → Providers → **Kakao ON** (REST API Key, Client Secret)
2. Redirect URLs에 `http://localhost:3000/auth/callback` 등록
3. 카카오 Developers: 비즈 앱 **아닌** 상태에서 `profile_nickname`, `profile_image`만 설정 (`account_email` off)
4. `apps/web/scripts/kakao-oauth-signin-smoke.mjs` 재실행
5. `scopes`에 `account_email` 포함 여부 및 브라우저 KOE205 여부 기록

**B. OIDC를 바로 채택 (실측 생략 시)**

- 사용자가 0단계 미확인 상태에서도 OIDC 구현을 **명시 승인**할 때만 1단계 착수.

## 1단계 구현 시 `signInWithIdToken` (문서·이슈 기준, 본 프로젝트 실측 미완)

| 항목 | 상태 |
|------|------|
| 카카오 OIDC (`openid profile_nickname profile_image`) 비즈 앱 없이 동작 | **미확인** (카카오 앱·OIDC 활성화 필요) |
| `aud` = REST API Key 와 Supabase Kakao Client ID 일치 | 문서상 필요 (**미확인**) |
| `nonce` | 카카오 id_token에 nonce 있으면 `signInWithIdToken`에 nonce 전달 + SHA-256 검증 (auth `token_oidc.go`) — **미확인** |

## 카카오 콘솔 · Supabase 체크리스트 (OIDC용 초안)

### 카카오 Developers

- [ ] 카카오 로그인 사용 ON
- [ ] **OpenID Connect 활성화** ON
- [ ] 동의: `profile_nickname`, `profile_image` (필수 권장)
- [ ] Redirect URI: `https://<도메인>/auth/kakao/callback` (구현 예정 경로)
- [ ] REST API Key → `KAKAO_CLIENT_ID` (또는 서버 env)
- [ ] Client Secret 활성화 → `KAKAO_CLIENT_SECRET` (서버만)

### Supabase

- [ ] Authentication → Kakao: REST API Key 등록 (`signInWithIdToken` audience 검증)
- [ ] Site URL / Redirect URLs (앱 콜백 경로)
- [ ] **Allow users without an email** ON (이메일 미수집 시)

### Vercel / `.env`

- [ ] `KAKAO_CLIENT_ID`, `KAKAO_CLIENT_SECRET` — **서버 전용**, `NEXT_PUBLIC_*` 금지
- [ ] `NEXT_PUBLIC_SUPABASE_*`, `NEXT_PUBLIC_APP_URL`