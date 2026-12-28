// TypeScript files, with type information. typescript-eslint's strict and stylistic type-checked sets replace the
// 11.x `recommended` + `stylistic` (untyped) sets; type information is what lets rules like no-floating-promises,
// no-unnecessary-condition and no-deprecated work.
//
// The parser finds each file's tsconfig through the project service. A repo with several tsconfigs, or files no
// tsconfig includes, sets `languageOptions.parserOptions.projectService` / `tsconfigRootDir` in its own config.
import tseslint from 'typescript-eslint'
import { importX } from 'eslint-plugin-import-x'
import { TS_FILES } from '../files.js'
import { scope, withPluginsEverywhere } from '../utils.js'

export default withPluginsEverywhere('fs/typescript', [
  ...scope([...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked], { files: TS_FILES }),
  { ...importX.flatConfigs.typescript, name: 'fs/typescript/import', files: TS_FILES },
  {
    name: 'fs/typescript/parser',
    files: TS_FILES,
    languageOptions: { parserOptions: { projectService: true, warnOnUnsupportedTypeScriptVersion: false } },
  },
  {
    name: 'fs/typescript/rules',
    files: TS_FILES,
    rules: {
      // TypeScript checks these itself, better and faster than the import plugin.
      'import-x/default': 'off',
      'import-x/named': 'off',
      'import-x/namespace': 'off',
      'import-x/no-named-as-default-member': 'off',
      'import-x/no-unresolved': 'off',
      'consistent-return': 'off', // noImplicitReturns covers it
      'default-case': 'off', // switch-exhaustiveness-check below knows the union

      // Core rules that typescript-eslint extends with type awareness.
      'default-param-last': 'off',
      '@typescript-eslint/default-param-last': 'error',
      'dot-notation': 'off',
      '@typescript-eslint/dot-notation': 'error',
      'no-loop-func': 'off',
      '@typescript-eslint/no-loop-func': 'error',
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      'no-use-before-define': 'off',
      '@typescript-eslint/no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'after-used',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],

      // Kept from 11.x.
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true, allowHigherOrderFunctions: true },
      ],

      // New in 12.0.
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-exports': ['error', { fixMixedExportsWithInlineTypeSpecifier: true }],
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        // Like default-case for switches over plain strings and numbers; unions need every member instead.
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true },
      ],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-unnecessary-type-parameters': 'off', // flags common, readable generic helpers
    },
  },
])
