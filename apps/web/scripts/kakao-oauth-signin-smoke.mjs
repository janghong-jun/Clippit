/**
 * signInWithOAuth(skipBrowserRedirect) 실측 — apps/web에서 실행
 * pnpm --filter web exec node --env-file=../../.env.local scripts/kakao-oauth-signin-smoke.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const path = resolve(process.cwd(), '../../.env.local');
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
  console.error(
    JSON.stringify(
      {
        ok: false,
        step: 'signInWithOAuth',
        error: error?.message ?? 'no url',
      },
      null,
      2
    )
  );
  process.exit(1);
}

/** @param {string} startUrl */
async function followToKakao(startUrl) {
  let current = startUrl;
  for (let i = 0; i < 12; i++) {
    if (/kauth\.kakao\.com\/oauth\/authorize/i.test(current)) {
      return { type: 'kakao_authorize', url: current };
    }
    const res = await fetch(current, { redirect: 'manual' });
    const body = await res.text().catch(() => '');
    if (/KOE205|동의\s*항목을\s*포함/.test(body)) {
      return { type: 'koe205', status: res.status, url: current, bodySnippet: body.slice(0, 1000) };
    }
    if (res.status >= 400) {
      return {
        type: 'http_error',
        status: res.status,
        url: current,
        bodySnippet: body.slice(0, 500),
      };
    }
    const loc = res.headers.get('location');
    if (!loc) {
      return {
        type: /KOE205/.test(body) ? 'koe205' : 'stopped',
        status: res.status,
        url: current,
        bodySnippet: body.slice(0, 500),
      };
    }
    current = new URL(loc, current).toString();
  }
  return { type: 'redirect_limit', url: current };
}

const chain = await followToKakao(data.url);

const report = {
  ok: chain.type === 'kakao_authorize',
  method: 'signInWithOAuth(skipBrowserRedirect:true)',
  supabaseAuthorizeUrl: data.url,
  chain,
};

if (chain.type === 'kakao_authorize') {
  const u = new URL(chain.url);
  const scopes = (u.searchParams.get('scope') ?? '').split(/[\s,]+/).filter(Boolean);
  report.scopes = scopes;
  report.accountEmailRequested = scopes.includes('account_email');
}

console.log(JSON.stringify(report, null, 2));

if (chain.type === 'koe205') process.exit(3);
if (chain.type !== 'kakao_authorize') process.exit(4);
process.exit(0);
