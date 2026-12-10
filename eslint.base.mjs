import eslint from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export const sharedIgnores = [
  '**/node_modules/**',
  '**/dist/**',
  '**/.turbo/**',
  '**/.next/**',
  '**/coverage/**',
  '**/out/**',
  '**/build/**',
];

/**
 * TypeScript 패키지용 flat config
 * @param {string} tsconfigRootDir — `tsconfig.json` 이 있는 패키지 루트
 * @param {{ react?: boolean }} [options]
 * @returns {import('eslint').Linter.Config[]}
 */
export function createClippitTsLintConfig(tsconfigRootDir, options = {}) {
  const { react = false } = options;

  /** @type {import('eslint').Linter.Config[]} */
  const config = [
    { ignores: sharedIgnores },
    eslint.configs.recommended,
    ...tseslint.configs.recommended,
    {
      files: ['**/*.{ts,tsx}'],
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir,
        },
      },
    },
  ];

  if (react) {
    config.push({
      files: ['**/*.{ts,tsx}'],
      plugins: {
        'react-hooks': reactHooks,
      },
      rules: {
        ...reactHooks.configs.recommended.rules,
        'react-hooks/set-state-in-effect': 'warn',
      },
    });
  }

  config.push(eslintConfigPrettier);
  return config;
}

/** 루트 `scripts/*.mjs` 등 순수 JS */
export function createClippitNodeScriptsConfig() {
  return [
    { ignores: sharedIgnores },
    eslint.configs.recommended,
    {
      files: ['scripts/**/*.{js,mjs,cjs}'],
      languageOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        globals: globals.node,
      },
    },
    eslintConfigPrettier,
  ];
}
