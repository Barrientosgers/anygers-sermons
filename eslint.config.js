import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  tseslint.configs.strict,
  { files: ['scripts/**', '*.config.{js,ts}'], languageOptions: { globals: globals.node } },
  prettier,
);
