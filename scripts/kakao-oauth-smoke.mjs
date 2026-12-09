/**
 * Supabase Kakao OAuth 스모크 테스트
 * - /auth/v1/authorize 리다이렉트 체인에서 카카오 authorize URL의 scope 파라미터를 추출합니다.
 *
 * 사용: 루트 .env.local에 NEXT_PUBLIC_SUPABASE_URL, 선택 NEXT_PUBLIC_APP_URL
 * 실행: node --env-file=.env.local scripts/kakao-oauth-smoke.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

function loadEnvLocal() {
  const path = resolve(process.cwd(), '.env.local');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const redirectTo = `${appUrl}/auth/callback`;

if (!supabaseUrl) {
  console.error(
    '[smoke] NEXT_PUBLIC_SUPABASE_URL 이 없습니다. .env.local 을 만든 뒤 다시 실행하세요.'
  );
  process.exit(2);
}

const authorizeUrl = new URL(`${supabaseUrl}/auth/v1/authorize`);
authorizeUrl.searchParams.set('provider', 'kakao');
authorizeUrl.searchParams.set('redirect_to', redirectTo);

/** @param {string} url @param {number} depth */
async function follow(url, depth = 0) {
  if (depth > 8) throw new Error('리다이렉트 깊이 초과');
  const res = await fetch(url, { method: 'GET', redirect: 'manual' });
  const location = res.headers.get('location');
  const bodyText = res.status >= 400 ? await res.text().catch(() => '') : '';

  return {
    status: res.status,
    location,
    bodySnippet: bodyText.slice(0, 500),
    url,
  };
}

function analyzeKakaoUrl(kakaoUrlString) {
  const u = new URL(kakaoUrlString);
  const scope = u.searchParams.get('scope') ?? '(없음)';
  const scopes = scope === '(없음)' ? [] : scope.split(/[\s,]+/).filter(Boolean);
  const needsAccountEmail = scopes.includes('account_email');
  return { host: u.host, path: u.pathname, scope, scopes, needsAccountEmail };
}

function detectKoe205(body) {
  if (!body) return false;
  return /KOE205|동의\s*항목/i.test(body);
}

console.log('[smoke] Supabase authorize URL:', authorizeUrl.toString());

const first = await follow(authorizeUrl.toString());
console.log('[smoke] 1차 응답:', first.status, first.location ?? '(본문)', first.bodySnippet || '');

let kakaoAuthorize = null;
let cursor = first;

for (let i = 0; i < 8 && cursor.location; i++) {
  const nextUrl = new URL(cursor.location, cursor.url).toString();
  if (/kauth\.kakao\.com\/oauth\/authorize/i.test(nextUrl)) {
    kakaoAuthorize = nextUrl;
    break;
  }
  cursor = await follow(nextUrl, i + 1);
  console.log(`[smoke] 리다이렉트 ${i + 2}:`, cursor.status, cursor.location?.slice(0, 120) ?? '');
}

const result = {
  supabaseUrl,
  redirectTo,
  reachedKakaoAuthorize: Boolean(kakaoAuthorize),
  kakao: kakaoAuthorize ? analyzeKakaoUrl(kakaoAuthorize) : null,
  koe205Risk:
    'Supabase Auth kakao 프로바이더가 account_email 스코프를 기본 요청합니다. 카카오 앱에 account_email 동의 항목이 없으면 KOE205 가능성이 높습니다.',
  liveKoe205Detected: detectKoe205(first.bodySnippet) || detectKoe205(cursor.bodySnippet),
};

console.log('\n[smoke] 결과 JSON:\n', JSON.stringify(result, null, 2));

if (!kakaoAuthorize) {
  console.warn(
    '[smoke] 카카오 authorize URL까지 도달하지 못했습니다. Supabase Dashboard에서 Kakao Provider가 켜져 있는지 확인하세요.'
  );
  process.exit(1);
}

if (result.kakao?.needsAccountEmail) {
  console.warn(
    '[smoke] scope에 account_email 포함 → 비즈 앱에서 account_email 동의 항목(최소 선택 동의) 설정 필요 (A안).'
  );
}

process.exit(0);
