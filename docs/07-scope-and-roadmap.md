# 1차 범위 · 로드맵

> 웹만 · 모달 없음(확인·입력은 전용 라우트) · Vercel + Supabase 무료 티어

## 1. 요구서 대비 1차에서 **의도적으로 빼 둔 것**

| 항목 | 1차 처리 | 대체·비고 |
|------|----------|-----------|
| **태그** | DB 필드 없음, UI 없음 | 메모(`links.memo`)만 사용 |
| **채널명** | DB·oEmbed 채널 저장 없음 | 제목·썸네일(oEmbed)만 |
| **최근 본 영상** | DB·로컬 기록 없음 | 시청 이력 기능 없음 |
| **전역 스크랩 목록** | `/links` 같은 전용 라우트 없음 | `/` 대시보드 **최근 추가** + `/category/[id]` |
| **회원 탈퇴** | `/settings/delete` + Edge Function 연동 | 함수 **배포·secrets**는 운영 체크리스트 (`docs/09-account-deletion.md`) |

이 목록은 **미구현 버그가 아니라 스코프 결정**이다. 2차에서 스키마·라우트를 추가할 때 `docs/03-schema-playlist.md` 등과 함께 검토한다.

## 2. 현재까지 구현된 1차 코어

- **인증**: 카카오 OIDC 직접 연동 → Supabase `signInWithIdToken` (`docs/06-kakao-oidc-auth.md`)
- **데이터**: 카테고리·링크 CRUD, DnD 정렬, RLS (`001_initial_schema.sql`)
- **링크**: 영상·재생목록 URL 파싱(`link_type`), oEmbed 미리보기, `/api/oembed` 프록시
- **화면**: 대시보드 `/`, 카테고리 `/categories` + 상세, 링크 상세·수정·삭제, 설정(프로필·테마·로그아웃)
- **UX**: AppShell(사이드바·하단 탭), 라이트/다크/시스템 테마, 폼 이탈 가드(`useFormLeaveGuard`)

## 3. 앞으로 남은 작업 (권장 순서)

### 3-1. 출시 마감 (P0)

1. **저장소 정리** — UI·rem·OIDC 이후 변경분 커밋·푸시
2. **Supabase 프로덕션** — `001_initial_schema.sql` 적용, Auth URL·Kakao 리다이렉트 프로덕션 도메인 반영
3. **Vercel 배포** — `docs/08-vercel-deployment.md`, `NEXT_PUBLIC_*` + `KAKAO_*` (`.env.example`)
4. **회원 탈퇴 연동**
   - Edge Function `delete-account` 배포·시크릿 설정
   - 라우트 `/settings/delete` (확인 페이지, 모달 아님)
   - `@clippit/storage`에서 함수 호출 → 성공 시 로그아웃·`/login`
5. **CI** — `.github/workflows`에 `format:check`, lint, type-check, test, build (설계 문서 5절 체크리스트)
6. **README** — 로컬 실행, Supabase **비활성 시 일시정지**, 카카오 스모크(`pnpm smoke:kakao`)

### 3-2. 품질·문서 정합 (P1)

- `docs/02-architecture-design.md` 라우트 표: `/` = 대시보드, `/categories` = 목록 (설계 초안과 차이 반영)
- oEmbed CORS 실측: 클라이언트 직접 호출 vs `/api/oembed` 폴백 문서화
- 삭제·에러 시 토스트 등 **UI 피드백** (`store` `ui` 슬라이스는 설계에만 있을 수 있음 — 필요 시 최소 구현)
- 접근성·메타(og:title, favicon) 점검

### 3-3. 2차 후보 (요구 확장 시)

- 태그·채널 메타·최근 본 영상 → **마이그레이션 + UI**
- 전역 검색/스크랩 피드 페이지
- 카카오 외 로그인, 데이터 내보내기
- Capacitor 네이티브 (AGENTS: 1차 제외)

## 4. 운영 시 유의

- Supabase 무료 프로젝트는 장기 비활성 시 일시정지될 수 있음 — README에 명시
- `SUPABASE_SERVICE_ROLE_KEY`는 Edge Function secrets만. Vercel·클라이언트에 넣지 않음