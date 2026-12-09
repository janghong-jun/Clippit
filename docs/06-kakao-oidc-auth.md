# 카카오 OIDC 직접 인증

## 흐름

1. `/api/auth/kakao?returnTo=/...` — `state`, `nonce`, `returnTo` httpOnly 쿠키 저장 → 카카오 authorize
2. `/auth/kakao/callback` — state 검증 → code → token (`id_token`) → audience/nonce 1차 검증 → `signInWithIdToken`
3. `AuthProvider` — 기존과 동일하게 세션 구독

## 스코프

`openid profile_nickname profile_image` (**account_email 없음**)

## 기존 흐름과 충돌

| 항목 | 상태 |
|------|------|
| `signInWithOAuth({ provider: 'kakao' })` | **제거** (KOE205) |
| 클라이언트 `/auth/callback` | Hosted OAuth용 **미사용** → `/login?error=auth_callback_failed` |
| Supabase Dashboard Kakao Provider | `signInWithIdToken`의 **aud** 검증용 REST API Key 유지 권장 |
| `AuthGuard` / `AuthProvider` | **변경 없음** |

## 카카오 Developers

- [ ] **제품 설정 → 카카오 로그인 → 일반** → 카카오 로그인 **사용 ON**
- [ ] 같은 화면(또는 **OpenID Connect** 메뉴) → **OpenID Connect 활성화 ON**  
  - 이걸 켜야 `openid` scope 요청 가능. 끄면 **「설정하지 않은 동의 항목: openid」** 발생.
  - `openid`는 [동의항목] 목록에 따로 없음 — OIDC 스위치로 허용됨.
- [ ] **Redirect URI**: `{NEXT_PUBLIC_APP_URL}/auth/kakao/callback` (예: `http://localhost:3000/auth/kakao/callback`)
- [ ] **동의항목**: `profile_nickname`, `profile_image` (필수 또는 선택 동의 설정)

## Supabase

- [ ] Authentication → **Providers** → **Kakao** ON, REST API Key = `KAKAO_CLIENT_ID`, Client Secret = 카카오 로그인용 시크릿
- [ ] 같은 화면 **Allow users without an email** **ON** (`account_email` 미수집 시 필수)
- [ ] Authentication → **Providers** → **Email** → **Confirm email** **OFF** (개발·OIDC만 쓸 때 권장 — 켜 두면 미확인 사용자로 세션 거부 가능)
- [ ] Site URL / Redirect URLs (앱 URL)
- [ ] 로그인 실패 후 **Authentication → Users** 에 미확인 테스트 계정이 남으면 **삭제** 후 재시도

### 자주 보는 오류

| 터미널 / Supabase 메시지 | 조치 |
|--------------------------|------|
| `Unverified email with kakao` | 위 Allow without email ON + Confirm email OFF + 기존 Users 정리 |
| `Unacceptable audience` | Kakao Client ID = REST API 키 일치 |

## 환경변수

| 변수 | 노출 |
|------|------|
| `KAKAO_CLIENT_ID` | 서버만 |
| `KAKAO_CLIENT_SECRET` | 서버만 |
| `NEXT_PUBLIC_*` | 클라이언트 |

## audience / nonce

- **audience**: `validateKakaoIdTokenClaims` → `signInWithIdToken` (Supabase 재검증)
- **nonce**: 쿠키에는 **평문** 저장 → authorize URL에는 `kakaoOidcAuthorizeNonce(평문)`(SHA-256 hex) 전달 → id_token `nonce`와 일치 → `signInWithIdToken({ nonce: 평문 })` (Supabase가 평문을 다시 SHA-256 해시해 비교)