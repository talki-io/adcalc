import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * 分层依赖规则：每一层只能引用排在它左边的层。
 *   types → config → domain → services → store → features → app
 * shared 只能引用 types 与 config，可以被 services 及其右侧的层使用。
 */
const layer = (name, forbidden, { react = true } = {}) => ({
  files: [`src/${name}/**/*.{ts,tsx}`],
  ignores: ['**/*.test.{ts,tsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: forbidden.map((target) => `@/${target}/**`),
            message: `${name} 层不能依赖该模块，见 docs/architecture.md`,
          },
          ...(react
            ? []
            : [{ group: ['react', 'react-dom'], message: `${name} 层不能依赖 React` }]),
        ],
      },
    ],
  },
});

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['src/features/**/*Page.tsx', 'src/app/App.tsx'],
    ...reactRefresh.configs.vite(),
  },
  layer('types', ['config', 'domain', 'services', 'store', 'shared', 'features', 'app'], {
    react: false,
  }),
  layer('config', ['domain', 'services', 'store', 'shared', 'features', 'app'], { react: false }),
  layer('domain', ['services', 'store', 'shared', 'features', 'app'], { react: false }),
  layer('shared', ['domain', 'services', 'store', 'features', 'app']),
  layer('services', ['store', 'features', 'app'], { react: false }),
  layer('store', ['features', 'app']),
  // 模块之间不互相引用，模块内部使用相对路径
  layer('features', ['features', 'app']),
  prettier,
);
