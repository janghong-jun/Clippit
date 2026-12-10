/**
 * Next.js 클라이언트 번들(.next/static)에 서버 전용 비밀이 포함되지 않았는지 검사합니다.
 * 사용: pnpm build 후 `pnpm check:client-secrets`
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const webRoot = join(import.meta.dirname, '..', 'apps', 'web');
const staticDir = join(webRoot, '.next', 'static');

/** 환경 변수 *이름*만 UI 문구에 있을 수 있으므로, 번들 인라인·process.env 참조 위주로 검사 */
const FORBIDDEN_PATTERNS = [
  { label: 'process.env.KAKAO_CLIENT_SECRET', re: /process\.env\.KAKAO_CLIENT_SECRET\b/ },
  {
    label: 'process.env.SUPABASE_SERVICE_ROLE_KEY',
    re: /process\.env\.SUPABASE_SERVICE_ROLE_KEY\b/,
  },
  { label: 'SUPABASE_SERVICE_ROLE_KEY literal', re: /SUPABASE_SERVICE_ROLE_KEY/ },
  {
    label: 'service_role in JWT payload',
    re: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+[\s\S]{0,200}service_role/i,
  },
];

const WARN_PATTERNS = [
  {
    label: 'KAKAO_CLIENT_SECRET (문구만 — 실제 값은 별도 확인)',
    re: /KAKAO_CLIENT_SECRET/,
  },
];

function walkFiles(dir, acc = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return acc;
  }
  for (const name of entries) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkFiles(full, acc);
    else if (/\.(js|json|txt|map)$/i.test(name)) acc.push(full);
  }
  return acc;
}

function main() {
  const files = walkFiles(staticDir);
  if (files.length === 0) {
    console.error('apps/web/.next/static 이 없습니다. 먼저 루트에서 `pnpm build`를 실행하세요.');
    process.exit(1);
  }

  const hits = [];
  const warnings = [];
  for (const file of files) {
    let text;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const { label, re } of FORBIDDEN_PATTERNS) {
      if (re.test(text)) {
        hits.push({ file, label });
      }
    }
    for (const { label, re } of WARN_PATTERNS) {
      if (re.test(text)) {
        warnings.push({ file, label });
      }
    }
  }

  console.log(`검사 파일 수: ${files.length} (.next/static)`);
  if (warnings.length > 0) {
    console.log(
      `참고: 환경 변수 이름이 UI 오류 문구에 포함된 파일 ${warnings.length}건 (비밀 값 아님).`
    );
  }
  if (hits.length === 0) {
    console.log('OK — 클라이언트 정적 산출물에서 서버 비밀 인라인·process.env 참조가 없습니다.');
    process.exit(0);
  }

  console.error('FAIL — 다음 파일에서 금지 패턴이 발견되었습니다:');
  for (const hit of hits) {
    console.error(`  - [${hit.label}] ${hit.file.replace(webRoot, 'apps/web')}`);
  }
  process.exit(1);
}

main();
