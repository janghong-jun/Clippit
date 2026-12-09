# 카카오 OAuth 스모크 테스트 보고

> **실측 전 추정**(KOE205·비즈 앱): 아래 「정적 분석」만 해당. 라이브 결과는 [`05-kakao-auth-step0-report.md`](./05-kakao-auth-step0-report.md)를 따릅니다.

## 실행 일시

3단계 셋업 시점 · 이후 `.env.local` 구성 후 재실측

## 1) 정적 분석 (Supabase Auth `kakao.go` master)

요청 스코프(하드코딩):

- `account_email`
- `profile_image`
- `profile_nickname`

출처: https://github.com/supabase/auth/blob/master/internal/api/provider/kakao.go

## 2) 라이브 체인 테스트

| 항목 | 결과 |
|------|------|
| `pnpm smoke:kakao` / `node scripts/kakao-oauth-smoke.mjs` | **중단** — `NEXT_PUBLIC_SUPABASE_URL` 없음 |
| 카카오 authorize에 3스코프 전달 시 (임의 client_id) | HTTP 302 → 로그인 페이지 (스코프 문자열 URL에 포함 확인) |

## 3) KOE205 판정

| 조건 | 예상 |
|------|------|
| **비즈 앱 아님** + `account_email` 동의 항목 미설정 | **KOE205 가능성 높음** (인가 전 단계에서 거절) |
| **A안 비즈 앱** + `profile_nickname`·`profile_image` 필수 + `account_email` **선택 동의 활성화** | 정상 인가 가능 (이메일 미제공 사용자는 Supabase **Allow users without an email** 필요) |
| `account_email`을 아예 콘솔에 켜지 않은 비즈 앱 | **KOE205** (스코프 요청과 불일치) |

## 4) 우회안 (A안 실패 시)

1. 카카오 콘솔에서 `account_email` **선택 동의** 활성화 (비즈 앱 필수) — 수집·UI에 “이메일은 계정 식별에 사용하지 않음” 명시.
2. Supabase Dashboard → Kakao → **Allow users without an email** ON.
3. Hosted Auth의 `account_email` 강제 요청 이슈가 남으면: [supabase/auth#2579](https://github.com/supabase/auth/pull/2579) 반영 버전 확인 또는 Supabase 지원/이슈 트래킹.

## 5) 재실행 방법

```powershell
Copy-Item .env.example .env.local
# .env.local 값 입력 후
pnpm smoke:kakao
```

성공 시 출력 JSON의 `kakao.scopes` 배열을 README/AGENTS에 기록.