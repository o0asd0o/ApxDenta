import { defineConfig } from 'oxlint';

export default defineConfig({
  ignorePatterns: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.next/**',
    '**/.turbo/**',
    'apps/webapp/src/routeTree.gen.ts',
    'apps/patient-portal/src/routeTree.gen.ts',
    'tools/oxlint/anti-slop/**',
    'tools/oxlint/apxdenta/**',
  ],
  jsPlugins: [
    { name: 'anti-slop', specifier: './tools/oxlint/anti-slop/index.ts' },
    { name: 'apxdenta', specifier: './tools/oxlint/apxdenta/index.ts' },
  ],
  categories: {
    correctness: 'error',
    nursery: 'off',
    pedantic: 'off',
    perf: 'off',
    restriction: 'off',
    style: 'off',
    suspicious: 'off',
  },
  rules: {
    'eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        ignoreRestSiblings: true,
      },
    ],
    'react/exhaustive-deps': 'error',
    'react/no-array-index-key': 'error',
    'jsx-a11y/alt-text': 'error',
    'anti-slop/no-array-filter-map': 'error',
    'anti-slop/no-reduce-accumulator-copy': 'error',
    'anti-slop/no-chained-type-assertions': 'error',
    'anti-slop/no-conditional-empty-object-spread': 'error',
    'anti-slop/no-known-value-widening': 'error',
    'anti-slop/no-module-mocking': 'error',
    'anti-slop/no-object-parameters': 'error',
    'anti-slop/no-reflect-apply': 'error',
    'anti-slop/no-reflect-get': 'error',
    'anti-slop/no-runtime-typeof': 'error',
    'anti-slop/no-shape-in-symbol-names': 'error',
    'anti-slop/no-unknown-parameters': 'error',
    'anti-slop/no-unknown-returns': 'error',
    'anti-slop/no-unknown-type-aliases': 'error',
    'anti-slop/no-unsafe-dictionary-type': 'error',
    'anti-slop/no-widen-then-assert': 'error',
    'anti-slop/require-readable-spacing': 'error',
    'apxdenta/component-definition-format': [
      'error',
      { exportStyle: 'default', libraryPathPrefixes: ['packages/ui/'] },
    ],
    'apxdenta/max-component-lines': ['error', { maxLines: 200 }],
    'apxdenta/no-comments': 'error',
    'apxdenta/one-component-per-file': 'error',
  },
  overrides: [
    {
      files: ['packages/ui/src/**/*.tsx'],
      rules: {
        'apxdenta/one-component-per-file': 'off',
      },
    },
    {
      files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
      rules: {
        'apxdenta/max-component-lines': 'off',
        'apxdenta/one-component-per-file': 'off',
        'apxdenta/component-definition-format': 'off',
      },
    },
  ],
});
