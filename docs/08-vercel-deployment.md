# Vercel 배포 가이드

Clippit은 pnpm + Turborepo 모노레포이며, 배포 대상 앱은 `apps/web`(Next.js 16)입니다.

## 1. Root Directory (권장)

| 항목 | 값 |
|------|-----|
| **Root Directory** | `apps/web` |
| **Framework Preset** | Next.js |
| **Node.js** | 20.x (저장소 `.nvmrc` = `20`) |

모노레포 워크스페이스 패키지(`@clippit/*`)를 링크하려면 **설치·빌드를 저장소 루트에서** 실행해야 합니다.

| 설정 | 권장 명령 |
|------|-----------|
| Install Command | `cd ../.. && pnpm install` |
| Build Command | `cd ../.. && pnpm turbo run build --filter=web` |
| Output Directory | *(비움 — Next.js 기본값 `.next`)* |

### 대안: 저장소 루트를 Root로 두는 경우

| 설정 | 값 |
|------|-----|
| Root Directory | *(비움, 저장소 루트)* |
| Install Command | `pnpm install` |
| Build Command | `pnpm turbo run build --filter=web` |
| Output Directory | `apps/web/.next` |

Vercel 프로젝트 설정에서 **Include files outside the Root Directory** 옵션이 켜져 있어야 `packages/*`가 빌드에 포함됩니다 (`apps/web` Root 방식에서 필수).

## 2. 로컬과 동일한 빌드

```bash
pnpm install
pnpm turbo run build --filter=web
```

루트 `package.json`의 `build`는 `turbo run build`로 전 패키지를 빌드합니다. Vercel에서는 `--filter=web`으로 web 앱과 의존 패키지만 빌드하는 것이 일반적입니다.

## 3. 환경 변수

로컬은 루트 `.env.local`을 `pnpm dev` 시 `scripts/sync-web-env.mjs`가 `apps/web/.env.local`로 복사합니다. Vercel에는 **동일 키**를 대시보드에 등록합니다 (`apps/web` Root여도 변수 이름은 동일).

### 클라이언트에 노출 (`NEXT_PUBLIC_*`)

| 변수 | 용도 |
|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon(public) 키 — RLS 전제 |
| `NEXT_PUBLIC_APP_URL` | 사이트 공개 URL (카카오 redirect·OIDC `redirect_uri` 기준). Production / Preview 각각 설정 |

Preview 배포 URL을 카카오·Supabase Redirect URLs에 추가해야 Preview에서 로그인이 동작할 수 있습니다.

### 서버 전용 (번들·브라우저에 노출 금지)

| 변수 | 용도 |
|------|------|
| `KAKAO_CLIENT_ID` | 카카오 REST API 키 (Supabase Kakao Provider Client ID와 동일 권장) |
| `KAKAO_CLIENT_SECRET` | 카카오 로그인 Client Secret |

Route Handler: `/api/auth/kakao`, `/auth/kakao/callback`, `/api/oembed` 등에서만 사용됩니다.

### Vercel에 넣지 않는 값

| 변수 | 위치 |
|------|------|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Edge Function `delete-account` **secrets만** (`supabase secrets set`) |

웹 앱·Vercel 환경 변수에 service role을 넣으면 안 됩니다.

## 4. Supabase Auth URL (프로덕션)

- **Site URL**: `NEXT_PUBLIC_APP_URL` 프로덕션 값
- **Redirect URLs**: `https://<도메인>/auth/callback`, (OIDC) `https://<도메인>/auth/kakao/callback`, 로컬·Preview URL 필요 시 추가

## 5. 배포 후 점검

```bash
pnpm build
pnpm check:client-secrets
```

클라이언트 정적 번들에 `KAKAO_CLIENT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY` 등이 없어야 합니다.