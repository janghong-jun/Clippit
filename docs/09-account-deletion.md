# 회원 탈퇴

## 구조

| 구분 | 경로·역할 |
|------|-----------|
| UI | `/settings/delete` — 확인 문구 `탈퇴합니다` 입력 후 탈퇴 CTA |
| 클라이언트 | `@clippit/storage` `AuthRepository.deleteAccount()` → Edge Function 호출 |
| 서버 | `supabase/functions/delete-account` — JWT 검증 후 `auth.admin.deleteUser` (service role) |

`SUPABASE_SERVICE_ROLE_KEY`는 Supabase 프로젝트 secrets에만 둡니다. Vercel·브라우저에 넣지 않습니다.

## 데이터

`auth.users` 삭제 시 `categories`·`links`의 `user_id` FK가 `ON DELETE CASCADE`이므로 앱 데이터는 함께 삭제됩니다. 별도 스토리지 버킷은 1차 스키마에 없습니다.

## 카카오 unlink

1차는 **Supabase Auth 사용자 삭제만** 수행합니다. 카카오 연결 해제(unlink) REST API는 호출하지 않습니다.

- **미호출**: 구현 단순, OIDC id_token에 카카오 access token이 항상 있는 구조가 아님
- **호출 시**: 탈퇴 전 카카오 admin 키·사용자 토큰 확보 필요, 실패 시 UX 분기 추가

## Edge Function 배포

```bash
supabase functions deploy delete-account
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...
# SUPABASE_URL, SUPABASE_ANON_KEY는 함수 런타임에 기본 제공되나, 배포 환경 문서에 맞게 secrets 확인
```

## 수동 검증

1. 로그인 후 **설정 → 회원 탈퇴**
2. 문구 없이 CTA 비활성 확인
3. `탈퇴합니다` 입력 후 탈퇴 → `/login` 이동, 재로그인 시 새 사용자로 동작
4. (함수 미배포 시) 오류 메시지 표시 확인
5. (선택) Supabase Table Editor에서 해당 `user_id`의 categories/links 삭제 확인