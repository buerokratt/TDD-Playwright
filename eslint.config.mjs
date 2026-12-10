import tseslint from 'typescript-eslint';
// import playwright from 'eslint-plugin-playwright';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import unusedImports from 'eslint-plugin-unused-imports';
import perfectionist from 'eslint-plugin-perfectionist';
import globals from 'globals';

export default [
  { ignores: ['**/*.js', 'node_modules/**', 'playwright-report/**', 'test-results/**'] },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.node } },
    plugins: { 'unused-imports': unusedImports, perfectionist },
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'interface', format: ['PascalCase'] },
        { selector: 'typeAlias', format: ['PascalCase'] },
      ],
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'perfectionist/sort-imports': [
        'error',
        {
          type: 'alphabetical',
          order: 'asc',
          ignoreCase: true,
          newlinesBetween: 1,
          internalPattern: ['^@(auth|setup|page-objects|utils)/'],
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
        },
      ],
      'perfectionist/sort-exports': ['error', { type: 'alphabetical', order: 'asc', ignoreCase: true }],
    },
  },
  // {
  //   files: ['**/*.ts'],
  //   ...playwright.configs['flat/recommended'],
  //   rules: {
  //     ...playwright.configs['flat/recommended'].rules,
  //     'playwright/expect-expect': 'off',
  //     'playwright/no-action-timeout': 'error',
  //     'playwright/no-commented-out-tests': 'warn',
  //     'playwright/no-conditional-expect': 'off',
  //     'playwright/no-conditional-in-test': 'off',
  //     'playwright/no-duplicate-slow': 'off',
  //     'playwright/no-export': 'error',
  //     'playwright/no-focused-test': 'off',
  //     'playwright/no-force-option': 'off',
  //     'playwright/no-magic-timeouts': 'error',
  //     'playwright/no-raw-locators': 'error',
  //     'playwright/no-test-return-statement': 'error',
  //     'playwright/no-wait-for-navigation': 'off',
  //     'playwright/no-wait-for-selector': 'off',
  //     'playwright/no-wait-for-timeout': 'off',
  //     'playwright/prefer-comparison-matcher': 'warn',
  //     'playwright/prefer-ending-with-an-expect': 'warn',
  //     'playwright/prefer-equality-matcher': 'warn',
  //     'playwright/prefer-native-locators': 'warn',
  //     'playwright/prefer-to-be': 'warn',
  //     'playwright/prefer-to-contain': 'warn',
  //     'playwright/require-annotation-reason': 'error',
  //     'playwright/require-tags': 'error',
  //     'playwright/require-to-pass-timeout': 'error',
  //     'playwright/require-to-throw-message': 'error',
  //     'playwright/valid-test-tags': [
  //       'error',
  //       {
  //         allowedTags: [
  //           '@CONVERSATIONS',
  //           '@ANALYTICS',
  //           '@SERVICES',
  //           '@ADMINISTRATION',
  //           '@WIDGET',
  //           '@SMOKE',
  //           '@VISIBILITY',
  //           '@FUNCTIONAL',
  //           '@FLOW',
  //         ],
  //       },
  //     ],
  //   },
  // },
  prettierRecommended,
];
