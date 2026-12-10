# Clippit — AI Agent 프로젝트 지침

## 개요

유튜브 링크를 카테고리별로 모으는 즐겨찾기 웹앱. 카카오 로그인 + Supabase 동기화.

- **모달 금지**: 추가·수정·삭제 확인은 전부 별도 라우트 페이지.
- **배포**: Vercel · Next.js 일반 빌드(정적 export 아님).
- **1차 범위**: 웹만 (Capacitor 없음).

## 기술 스택

- React 19, Next.js App Router, TypeScript strict
- Redux Toolkit · repository → thunk
- Supabase Auth(Kakao) + Postgres RLS
- 글로벌 SCSS(kebab-case 클래스), pnpm, Turborepo
- Vitest (`@clippit/core`)

## 비용

- Supabase 무료 티어(비활성 시 일시정지 가능 — README 명시)
- Vercel 무료 티어
- 자체 백엔드 서버 없음 (Route Handler `/api/oembed`, Edge Function `delete-account`만)

## 개발 원칙

1. TypeScript strict, `any` 지양.
2. UI에서 Supabase 직접 호출 금지 → `@clippit/storage` repository.
3. 스타일: CSS Modules 없음 — `apps/web/src/styles`·`packages/ui/src/styles` 글로벌 SCSS, kebab-case 클래스. SCSS 속성 순서: position → layout → box → typography → color → background → border → effects → transform/animation.
4. 한글 커밋 메시지.
5. 커밋 전 루트에서 `pnpm format:check` · `pnpm lint` 통과.

## 카카오 로그인

- **A안**: 카카오 비즈 앱, `profile_nickname`·`profile_image` 필수, `account_email`은 선택(스코프 요청 대비).
- Supabase Kakao 프로바이더는 `account_email` 스코프를 기본 요청함 → 동의 항목 미설정 시 KOE205.
- `pnpm smoke:kakao` 로 authorize scope 확인.

## 문서

- `docs/02-architecture-design.md` — 라우트·가드
- `docs/03-schema-playlist.md` — link_type 설계