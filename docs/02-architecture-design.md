# Clippit 2단계 설계 문서

> 승인 기준: 폴더 구조, 라우트·가드, DB/RLS, 카카오·Supabase 체크리스트, Repository 초안  
> 배포: Vercel · Next.js 일반 빌드(`output: 'export'` 없음) · 1차 웹만(Capacitor 없음)

---

## 1. 최종 폴더 구조

```text
clippit/
├── apps/
│   └── web/                          # Next.js App Router
│       ├── src/
│       │   ├── app/                  # 라우트(페이지 단위, 모달 없음)
│       │   │   ├── layout.tsx
│       │   │   ├── globals.css
│       │   │   ├── login/
│       │   │   ├── auth/callback/
│       │   │   ├── (protected)/      # 인증 필수 Route Group
│       │   │   │   ├── layout.tsx    # AuthGuard + PageTransition
│       │   │   │   ├── page.tsx      # 홈(카테고리 목록)
│       │   │   │   ├── settings/
│       │   │   │   ├── category/
│       │   │   │   │   ├── new/
│       │   │   │   │   └── [id]/
│       │   │   │   │       ├── page.tsx
│       │   │   │   │       ├── edit/
│       │   │   │   │       ├── delete/
│       │   │   │   │       └── link/new/
│       │   │   │   └── link/[id]/
│       │   │   │       ├── page.tsx
│       │   │   │       ├── edit/
│       │   │   │       └── delete/
│       │   │   ├── api/
│       │   │   │   └── oembed/
│       │   │   │       └── route.ts  # CORS 실패 시 프록시(화이트리스트)
│       │   │   └── not-found.tsx
│       │   ├── components/           # PascalCase/동일이름.tsx + .module.scss
│       │   ├── hooks/
│       │   ├── lib/                  # supabase browser client, analytics 등
│       │   ├── providers/            # StoreProvider, AuthProvider
│       │   └── styles/
│       │       ├── variables.scss
│       │       └── mixins.scss
│       ├── public/
│       ├── next.config.ts
│       ├── eslint.config.mjs
│       ├── tsconfig.json
│       └── package.json
├── packages/
│   ├── types/
│   │   └── src/                      # Category, Link, DTO, DB row types
│   ├── core/
│   │   └── src/                      # youtube parse/validate, oEmbed URL 빌드
│   ├── store/
│   │   └── src/
│       │       ├── slices/           # auth, categories, links, ui(toast)
│       │       └── thunks/           # repository 호출
│   ├── storage/
│   │   └── src/
│       │       ├── repositories/     # 인터페이스 구현(Supabase)
│       │       └── supabase/         # client factory(서버/클라이언트 분리)
│   └── ui/
│       └── src/                      # Button, Input, Card, PageHeader, EmptyState …
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql    # 스키마 + RLS(단일 마이그레이션 초안)
├── docs/
│   ├── 02-architecture-design.md     # 본 문서
│   └── (추후) kakao-supabase-setup.md
├── .github/workflows/                # CI: format, lint, type-check, test, build
├── AGENTS.md
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
├── .prettierrc
├── .env.example
└── README.md
```

### 네이밍·컨벤션 (RoutineChallenger 승계)

| 항목 | 규칙 |
|------|------|
| 패키지 스코프 | `@clippit/types`, `@clippit/core`, … |
| 컴포넌트 | `ComponentName/ComponentName.tsx` + `ComponentName.module.scss` |
| 경로 alias | `@/*` → `apps/web/src/*` |
| SCSS | CSS Modules + `variables.scss` 토큰, AGENTS.md 속성 순서 |
| 커밋 | 한글, 루트에서 `pnpm format:check` 후 커밋 |

---

## 2. 라우트 맵

### 2-1. 경로 목록

| 라우트 | 화면 | 인증 | 비고 |
|--------|------|------|------|
| `/login` | 카카오 로그인 | 불필요 | 이미 로그인 시 `/`로 replace |
| `/auth/callback` | OAuth 콜백 | 불필요 | code 교환 후 `/` 또는 `returnTo` |
| `/` | 홈 · 카테고리 목록 | **필수** | DnD 정렬 |
| `/category/new` | 카테고리 추가 | **필수** | 폼 이탈 가드 |
| `/category/[id]` | 카테고리 상세 · 링크 목록 | **필수** | |
| `/category/[id]/edit` | 카테고리 수정 | **필수** | 폼 이탈 가드 |
| `/category/[id]/delete` | 카테고리 삭제 확인 | **필수** | CASCADE 안내 |
| `/category/[id]/link/new` | 링크 추가 | **필수** | oEmbed / 폼 이탈 가드 |
| `/link/[id]` | 링크 상세 | **필수** | 유튜브 열기 |
| `/link/[id]/edit` | 링크 수정 | **필수** | 폼 이탈 가드 |
| `/link/[id]/delete` | 링크 삭제 확인 | **필수** | |
| `/settings` | 설정 | **필수** | 로그아웃 · 회원 탈퇴 |
| `GET /api/oembed` | oEmbed 프록시 | **필수** | 세션 쿠키 또는 Bearer; 미인증 401 |

동적 세그먼트 `[id]`는 UUID(v4). 존재하지 않거나 타인 데이터면 `not-found` 또는 홈으로 안전 리다이렉트.

### 2-2. 라우트 가드 정책

```mermaid
flowchart TD
  A[요청] --> B{공개 라우트?}
  B -->|/login, /auth/callback| C[렌더]
  B -->|그 외| D{Supabase 세션?}
  D -->|없음| E["/login?returnTo=현재경로"]
  D -->|있음| F{/login 접근?}
  F -->|예| G["/ 로 replace"]
  F -->|아니오| H[protected layout 렌더]
  H --> I[데이터 fetch 시 RLS + 404 처리]
```

**구현 위치**

- `apps/web/src/app/(protected)/layout.tsx`: 클라이언트 `AuthGuard` — `supabase.auth.getSession()` + `onAuthStateChange` 구독.
- 초기 로딩: 전체 화면 스켈레톤(모달 없음).
- 서버: 민감 데이터는 클라이언트에서 Supabase 직접 조회(RLS). Route Handler(`/api/oembed`)만 서버에서 세션 검증(`createServerClient` + cookies).

**`/auth/callback`**

1. URL의 `code`로 `exchangeCodeForSession` (PKCE, `@supabase/ssr` 권장).
2. 성공 시 `returnTo` 쿼리(화이트리스트: 앱 내부 경로만, 오픈 리다이렉트 방지) 또는 `/`.
3. 실패 시 `/login?error=auth_callback_failed` + 토스트 메시지 키.

### 2-3. 폼 이탈 가드 (모달 대신 confirm **페이지**가 아닌 브라우저/라우터 확인)

모달은 사용하지 않는다. **입력 중 이탈**만 다음으로 처리한다.

| 트리거 | 동작 |
|--------|------|
| `beforeunload` | `dirty === true`일 때 브라우저 기본 확인 |
| 앱 내 `<Link>` / `router.push` | `useFormLeaveGuard({ isDirty })` — `window.confirm` (접근성: `role="alertdialog"` 커스텀 UI는 **별도 라우트** `/…/leave`로도 확장 가능, 1차는 native confirm) |
| 뒤로가기 | 동일 `isDirty` 검사 (`popstate` 전 `history.pushState` 패턴 또는 Next `useEffect` + confirm) |
| 제출 성공 | `isDirty` false 후 `router.back()` 또는 목록으로 `replace` |

**예외**: 삭제·확인 전용 페이지(`/…/delete`)는 읽기 전용이므로 이탈 가드 없음.

### 2-4. 페이지 전환 애니메이션

| 항목 | 정책 |
|------|------|
| 기본 | `(protected)/layout` 래퍼에 `data-page-transition` + CSS `animation` (fade + translateX 8px, ~200ms) |
| reduced motion | `@media (prefers-reduced-motion: reduce)` 에서 `animation: none`, `transition: none` |
| 점진적 | 지원 시 `@view-transition-name` / View Transitions API 검토(2차), 1차는 CSS only |
| 포커스 | 전환 후 `main`의 `h1` 또는 `PageHeader` 제목에 programmatic focus (`tabIndex={-1}`) |

---

## 3. Supabase 스키마 SQL

```sql
-- supabase/migrations/001_initial_schema.sql

-- 확장(필요 시)
-- create extension if not exists "pgcrypto";

-- categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 50),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index categories_user_id_sort_idx
  on public.categories (user_id, sort_order);

-- links
create table public.links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  video_id text not null check (char_length(video_id) between 6 and 20),
  url text not null check (char_length(url) <= 2048),
  title text not null default '' check (char_length(title) <= 200),
  thumbnail_url text not null default '' check (char_length(thumbnail_url) <= 2048),
  memo text not null default '' check (char_length(memo) <= 2000),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint links_category_video_unique unique (category_id, video_id)
);

create index links_user_id_idx on public.links (user_id);
create index links_category_id_sort_idx on public.links (category_id, sort_order);

-- updated_at 자동 갱신
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create trigger links_set_updated_at
  before update on public.links
  for each row execute function public.set_updated_at();

-- 회원 탈퇴: auth.users 삭제 시 categories/links는 user_id CASCADE로 삭제됨
-- 카테고리 삭제: links.category_id ON DELETE CASCADE
```

**정책 요약**

- 카테고리 삭제 → 하위 링크 DB CASCADE 삭제(UI에서 확인 페이지로 명시).
- 같은 카테고리 내 동일 `video_id` 중복 불가(`links_category_video_unique`).
- `user_id`는 INSERT 시 애플리케이션에서 `auth.uid()`와 일치하도록 강제(RLS + 트리거 옵션은 3단계에서 선택).

---

## 4. RLS 정책 SQL

```sql
alter table public.categories enable row level security;
alter table public.links enable row level security;

-- categories
create policy "categories_select_own"
  on public.categories for select
  using (user_id = auth.uid());

create policy "categories_insert_own"
  on public.categories for insert
  with check (user_id = auth.uid());

create policy "categories_update_own"
  on public.categories for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "categories_delete_own"
  on public.categories for delete
  using (user_id = auth.uid());

-- links
create policy "links_select_own"
  on public.links for select
  using (user_id = auth.uid());

create policy "links_insert_own"
  on public.links for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid()
    )
  );

create policy "links_update_own"
  on public.links for update
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid()
    )
  );

create policy "links_delete_own"
  on public.links for delete
  using (user_id = auth.uid());
```

**회원 탈퇴**

- 클라이언트: `supabase.auth.signOut()` 후 `supabase.rpc('delete_user')` 또는 Dashboard Admin API는 사용하지 않음.
- 권장: Edge Function `delete-account`(service role로 `auth.admin.deleteUser`) — 무료 티어, 자체 서버 없음.  
  3단계에서 Edge Function SQL/코드 추가. DB 행은 `auth.users` CASCADE로 정리.

---

## 5. 카카오 + Supabase 설정 체크리스트

### 5-1. 닉네임/프로필만으로 로그인 가능 여부 (조사 결과)

| 구분 | 내용 |
|------|------|
| Clippit 요구 | 이메일 수집 불필요(`auth.uid()`로 데이터 격리) |
| 카카오 동의 | `profile_nickname`, `profile_image`는 일반 앱에서 설정 가능 |
| `account_email` | **비즈 앱**에서만 동의 항목 설정 가능 |
| Supabase Kakao 프로바이더 | 기본적으로 `account_email`, `profile_image`, `profile_nickname` 스코프 요청([supabase/auth#2574](https://github.com/supabase/auth/issues/2574)) |
| 문서 | `account_email` 생략 + **Allow users without an email** 안내 ([공식 가이드](https://supabase.com/docs/guides/auth/social-sign-in/auth-kakao)) |
| 알려진 이슈 | **Allow users without an email**을 켜도 프로바이더가 `account_email`을 요청하면 비즈 앱이 아닌 경우 **KOE205** 발생 가능. 수정 PR [auth#2579](https://github.com/supabase/auth/pull/2579)은 미머지 상태(2026년 3월 기준 문서 작성 시점) |

**권장 대안 (우선순위)**

1. **A. 비즈 앱 전환(개인 개발자 가능)**  
   - 카카오: `profile_nickname`, `profile_image` **필수 동의** 설정.  
   - `account_email`은 **선택 동의** 또는 미사용(비즈 전환 후에도 이메일 필수는 Clippit에 불필요).  
   - Supabase: Kakao 활성화, **Allow users without an email** ON.  
   - 3단계 OAuth 연동 시 실제 `signInWithOAuth` 스모크 테스트로 KOE205 여부 확인.

2. **B. 이메일 스코프 이슈 지속 시**  
   - Supabase 프로젝트 Auth 버전/이슈 트래커 확인 후 `account_email` 미요청 빌드 반영 여부 점검.  
   - 당장 막히면 카카오 앱에서 `account_email` **선택 동의** 활성화(비즈 앱 필요)하되, UI·개인정보처리방침에 “이메일 미수집” 명시.

3. **C. (비권장) 이메일 필수 수집**  
   - 비즈 앱 + 추가 기능 심사. Clippit 기능상 불필요하므로 A/B 우선.

**표시 이름**: `user.user_metadata`의 `nickname` / `name`, 아바타는 `avatar_url` 또는 `profile_image` 매핑(연동 테스트 후 필드명 문서화).

### 5-2. 카카오 Developers

- [ ] 앱 생성 · **카카오 로그인** 사용 ON  
- [ ] **플랫폼** · Web · 사이트 도메인: `http://localhost:3000`, Vercel 프로덕션 URL  
- [ ] **Redirect URI**: Supabase Callback URL만 등록  
  `https://<project-ref>.supabase.co/auth/v1/callback`  
- [ ] **동의 항목**: `profile_nickname`, `profile_image` (필수) · `account_email`은 A안에 따라 선택/미사용  
- [ ] **REST API 키** → Supabase Client ID  
- [ ] **카카오 로그인 Client Secret** 활성화 → Supabase Client Secret  
- [ ] (비즈 앱) 사업자/개인 비즈 정보 입력

### 5-3. Supabase Dashboard

- [ ] 프로젝트 생성(무료) · **비활성 시 일시정지** README 명시  
- [ ] Authentication → Providers → **Kakao** ON, Client ID/Secret  
- [ ] **Allow users without an email** ON (이메일 미사용 시)  
- [ ] Authentication → URL Configuration  
  - Site URL: Vercel 프로덕션 URL  
  - Redirect URLs: `http://localhost:3000/auth/callback`, `https://<vercel>/auth/callback`  
- [ ] SQL Editor 또는 CLI로 `001_initial_schema.sql` + RLS 적용  
- [ ] (탈퇴) Edge Function `delete-account` 배포 — 3~4단계

### 5-4. Vercel

- [ ] Git 연동 · Root: `apps/web` 또는 모노레포 루트 + `turbo` 빌드  
- [ ] Environment: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
- [ ] Preview/Production 동일 변수 · Kakao Redirect에 Preview URL 필요 시 Supabase Redirect URLs 추가

### 5-5. oEmbed 실측 · 프록시

- [ ] 3단계에서 브라우저 `fetch('https://www.youtube.com/oembed?...')` 실측  
  - YouTube oEmbed는 일반적으로 `Origin` 에코로 CORS 허용([참고](https://www.oembedproviders.com/oembed-providers/youtube/)).  
  - 실패 시 클라이언트가 `/api/oembed?url=...` 호출.  
- [ ] Route Handler 규칙:  
  - 로그인 세션 필수  
  - `url` 파싱 후 hostname 화이트리스트: `youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`  
  - `videoId` 추출 가능한 URL만 upstream `https://www.youtube.com/oembed?format=json&url=` 로 전달  
  - 응답 JSON만 반환, 타임아웃·크기 제한

---

## 6. Repository 인터페이스 초안

위치: `packages/storage/src/repositories/types.ts` (구현: `supabase/*Repository.ts`)

### 6-1. 공통

```ts
export type RepositoryResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: RepositoryError };

export type RepositoryError = {
  code: 'NOT_FOUND' | 'CONFLICT' | 'VALIDATION' | 'UNAUTHORIZED' | 'NETWORK' | 'UNKNOWN';
  message: string;
};
```

### 6-2. `AuthRepository`

```ts
export interface AuthRepository {
  getSession(): Promise<RepositoryResult<AppSession | null>>;
  signInWithKakao(options?: { redirectTo?: string }): Promise<RepositoryResult<void>>;
  signOut(): Promise<RepositoryResult<void>>;
  /** Edge Function 호출 + 로컬 세션 종료 */
  deleteAccount(): Promise<RepositoryResult<void>>;
  onAuthStateChange(
    callback: (session: AppSession | null) => void,
  ): () => void;
}

export type AppSession = {
  userId: string;
  displayName: string | null;
  avatarUrl: string | null;
};
```

### 6-3. `CategoryRepository`

```ts
export interface CategoryRepository {
  listByUser(): Promise<RepositoryResult<Category[]>>;
  getById(id: string): Promise<RepositoryResult<Category>>;
  create(input: { name: string; color: string }): Promise<RepositoryResult<Category>>;
  update(id: string, input: { name?: string; color?: string }): Promise<RepositoryResult<Category>>;
  delete(id: string): Promise<RepositoryResult<void>>;
  /** 전체 sort_order 일괄 갱신 (DnD 완료 시) */
  reorder(orderedIds: string[]): Promise<RepositoryResult<Category[]>>;
}
```

### 6-4. `LinkRepository`

```ts
export interface LinkRepository {
  listByCategory(categoryId: string): Promise<RepositoryResult<Link[]>>;
  getById(id: string): Promise<RepositoryResult<Link>>;
  create(input: CreateLinkInput): Promise<RepositoryResult<Link>>;
  update(id: string, input: UpdateLinkInput): Promise<RepositoryResult<Link>>;
  delete(id: string): Promise<RepositoryResult<void>>;
  /** 카테고리 간 이동 + sort_order */
  move(linkId: string, targetCategoryId: string, sortOrder?: number): Promise<RepositoryResult<Link>>;
  reorder(categoryId: string, orderedIds: string[]): Promise<RepositoryResult<Link[]>>;
  /** (선택) 제목·메모 검색 */
  search?(query: string, categoryId?: string): Promise<RepositoryResult<Link[]>>;
}

export type CreateLinkInput = {
  categoryId: string;
  videoId: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  memo?: string;
};

export type UpdateLinkInput = {
  categoryId?: string;
  url?: string;
  videoId?: string;
  title?: string;
  thumbnailUrl?: string;
  memo?: string;
};
```

### 6-5. RTK 연동 (thunk 매핑)

| Thunk | Repository |
|-------|------------|
| `authThunks.initSession` | `AuthRepository.getSession` + subscribe |
| `authThunks.signInWithKakao` | `AuthRepository.signInWithKakao` |
| `authThunks.signOut` | `AuthRepository.signOut` |
| `authThunks.deleteAccount` | `AuthRepository.deleteAccount` |
| `categoriesThunks.fetchAll` | `CategoryRepository.listByUser` |
| `categoriesThunks.create/update/delete/reorder` | 동명 메서드 |
| `linksThunks.fetchByCategory` | `LinkRepository.listByCategory` |
| `linksThunks.create/update/delete/move/reorder` | 동명 메서드 |

UI는 `@clippit/store`의 hook만 사용하고, Supabase 클라이언트는 `storage` 패키지 내부에서만 접근.

### 6-6. `packages/core` (Repository 외)

- `parseYouTubeInput(url: string): { videoId, canonicalUrl } | null`
- `isAllowedYouTubeHost(hostname: string): boolean`
- `buildOEmbedClientUrl(canonicalUrl: string): string`
- `defaultThumbnail(videoId: string): string`

---

## 7. 3단계 진입 조건

- 본 문서 승인  
- Supabase 프로젝트·카카오 앱은 병행 생성 가능(로컬은 `.env.local`)

승인 후: pnpm/turbo 스캐폴딩, `AGENTS.md`, 공통 UI 골격, `AuthGuard`, 빈 라우트 페이지 생성.