/**
 * Next.js는 apps/web 기준으로만 .env* 를 로드합니다.
 * 레포 루트 .env.local → apps/web/.env.local 동기화 (cwd 무관)
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(repoRoot, '.env.local');
const dest = resolve(repoRoot, 'apps/web/.env.local');

if (!existsSync(src)) {
  if (existsSync(dest)) {
    console.log('[sync-web-env] 루트 .env.local 없음 — 기존 apps/web/.env.local 사용');
    process.exit(0);
  }
  console.warn('[sync-web-env] 루트 .env.local 이 없습니다. .env.example 을 참고해 만드세요.');
  process.exit(0);
}

mkdirSync(dirname(dest), { recursive: true });
copyFileSync(src, dest);
console.log('[sync-web-env] apps/web/.env.local 동기화 완료');
