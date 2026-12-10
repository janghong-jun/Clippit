import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
  {
    rules: {
      /** 포털·링크 전환 등에서 허용되는 패턴이 있어 경고로 완화 */
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
  eslintConfigPrettier,
]);

export default eslintConfig;
