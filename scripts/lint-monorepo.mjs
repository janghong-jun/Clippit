/**
 * Turbo가 워크스페이스마다 pnpm을 재호출할 때 버전 불일치가 나는 환경 대비.
 * 루트에서 eslint만 순차 실행한다.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');

const workspaces = [
  'packages/types',
  'packages/core',
  'packages/storage',
  'packages/store',
  'packages/ui',
  'apps/web',
];

for (const dir of workspaces) {
  const cwd = path.join(root, dir);
  const label = path.relative(root, cwd).replaceAll('\\', '/');
  process.stdout.write(`\n› eslint ${label}\n`);

  const result = spawnSync(process.execPath, [eslint, '.'], {
    cwd,
    stdio: 'inherit',
    shell: false,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const scriptsResult = spawnSync(process.execPath, [eslint, 'scripts'], {
  cwd: root,
  stdio: 'inherit',
  shell: false,
});

process.exit(scriptsResult.status ?? 1);
