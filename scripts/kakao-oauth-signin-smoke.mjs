/**
 * signInWithOAuth(skipBrowserRedirect)로 실제 클라이언트와 동일한 URL을 생성해 스코프를 확인합니다.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';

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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');

if (!url || !anonKey) {
  console.error('NEXT_PUBLIC_SUPABASE_URL / ANON_KEY required');
  process.exit(2);
}

const supabase = createClient(url, anonKey);
const redirectTo = `${appUrl}/auth/callback`;

const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'kakao',
  options: { redirectTo, skipBrowserRedirect: true },
});

if (error || !data?.url) {
  console.error('signInWithOAuth failed', error?.message ?? 'no url');
  process.exit(1);
}

/** @param {string} startUrl */
async function findKakaoAuthorize(startUrl) {
  let current = startUrl;
  for (let i = 0; i < 10; i++) {
    if (/kauth\.kakao\.com\/oauth\/authorize/i.test(current)) {
      return current;
    }
    const res = await fetch(current, { redirect: 'manual' });
    const body = await res.text().catch(() => '');
    if (/KOE205|동의\s*항목을\s*포함/.test(body)) {
      return { koe205: true, body: body.slice(0, 800), status: res.status, url: current };
    }
    const loc = res.headers.get('location');
    if (!loc) {
      return {
        koe205: /KOE205/.test(body),
        body: body.slice(0, 800),
        status: res.status,
        url: current,
      };
    }
    current = new URL(loc, current).toString();
  }
  return null;
}

const kakaoResult = await findKakaoAuthorize(data.url);

const report = {
  method: 'signInWithOAuth(skipBrowserRedirect:true)',
  supabaseAuthorizeUrl: data.url,
  kakaoResult:
    typeof kakaoResult === 'string'
      ? {
          authorizeUrl: kakaoResult,
          scopes: (() => {
            const u = new URL(kakaoResult);
            const scope = u.searchParams.get('scope') ?? '';
            return scope.split(/[\s,]+/).filter(Boolean);
          })(),
        }
      : kakaoResult,
};

console.log(JSON.stringify(report, null, 2));

if (typeof kakaoResult === 'string') {
  const scopes = report.kakaoResult.scopes;
  if (scopes.includes('account_email')) {
    console.warn('[smoke] account_email 스코프 포함 (실측)');
  }
}

if (typeof kakaoResult === 'object' && kakaoResult?.koe205) {
  console.warn('[smoke] 응답 본문에서 KOE205 패턴 감지');
  process.exit(3);
}

process.exit(0);
