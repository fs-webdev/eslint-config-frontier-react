// RULES.md says why each rule is set.
import type { Linter } from 'eslint'
import js from '@eslint/js'
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import { importX } from 'eslint-plugin-import-x'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import { CODE_FILES, DEFAULT_IGNORES, DEV_FILES } from '../files.ts'
import { withPluginsEverywhere } from '../utils.ts'

/**
 * The syntax `no-restricted-syntax` bans in every file. Exported so a layer that adds its own selectors keeps these:
 * setting the rule again replaces its options.
 */
export const restrictedSyntax = [
  { selector: 'ForInStatement', message: 'Use Object.keys/values/entries instead of for...in.' },
  { selector: 'LabeledStatement', message: 'Labels are a form of GOTO; restructure the loop instead.' },
  { selector: 'WithStatement', message: '`with` is disallowed in strict mode.' },
]

/**
 * Number.isNaN and Number.isFinite don't coerce their argument first.
 */
export const restrictedGlobals = [
  { name: 'isNaN', message: 'Use Number.isNaN instead.' },
  { name: 'isFinite', message: 'Use Number.isFinite instead.' },
]

const bestPractice: Linter.RulesRecord = {
  'array-callback-return': ['error', { allowImplicit: true }],
  'block-scoped-var': 'error',
  'default-case': ['error', { commentPattern: '^no default$' }],
  'default-case-last': 'error',
  'default-param-last': 'error',
  'dot-notation': 'error',
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  'grouped-accessor-pairs': 'error',
  'guard-for-in': 'error',
  'max-classes-per-file': ['error', 1],
  'no-alert': 'warn',
  'no-caller': 'error',
  'no-constructor-return': 'error',
  'no-else-return': ['error', { allowElseIf: false }],
  'no-eval': 'error',
  'no-extend-native': 'error',
  'no-extra-bind': 'error',
  'no-extra-label': 'error',
  'no-implied-eval': 'error',
  'no-iterator': 'error',
  'no-labels': 'error',
  'no-lone-blocks': 'error',
  'no-loop-func': 'error',
  'no-multi-str': 'error',
  'no-new': 'error',
  'no-new-func': 'error',
  'no-new-wrappers': 'error',
  'no-object-constructor': 'error',
  'no-octal-escape': 'error',
  'no-proto': 'error',
  'no-restricted-globals': ['error', ...restrictedGlobals],
  'no-return-assign': ['error', 'always'],
  'no-script-url': 'error',
  'no-self-compare': 'error',
  'no-sequences': 'error',
  'no-throw-literal': 'error',
  'no-useless-concat': 'error',
  'no-useless-return': 'error',
  'no-void': ['error', { allowAsStatement: true }], // `void promise` marks a promise we chose not to await
  'prefer-promise-reject-errors': ['error', { allowEmptyReject: true }],
  'prefer-regex-literals': ['error', { disallowRedundantWrapping: true }],
  radix: 'error',
  'vars-on-top': 'error',
  yoda: 'error',
}

const possibleErrors: Linter.RulesRecord = {
  'no-await-in-loop': 'error',
  'no-console': ['warn', { allow: ['error', 'trace', 'time'] }],
  'no-promise-executor-return': 'error',
  'no-template-curly-in-string': 'error',
  'no-unreachable-loop': 'error',
  'no-warning-comments': ['warn', { terms: ['FIXME', 'TODO', 'HACK'], location: 'anywhere' }],
}

const style: Linter.RulesRecord = {
  'func-names': ['warn', 'as-needed'],
  'new-cap': ['error', { newIsCap: true, capIsNew: false }],
  'no-bitwise': 'error',
  'no-lonely-if': 'error',
  'no-multi-assign': 'error',
  'no-nested-ternary': 'error',
  'no-restricted-syntax': ['error', ...restrictedSyntax],
  'no-unneeded-ternary': ['error', { defaultAssignment: false }],
  'one-var': ['error', 'never'],
  'operator-assignment': ['error', 'always'],
  'prefer-exponentiation-operator': 'error',
  'prefer-object-spread': 'error',
}

const variablesAndEs6: Linter.RulesRecord = {
  'no-label-var': 'error',
  'no-shadow': 'error',
  'no-undef-init': 'error',
  'no-unused-vars': [
    'error',
    {
      args: 'all',
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      caughtErrorsIgnorePattern: '^_',
      ignoreRestSiblings: true,
    },
  ],
  'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
  'no-useless-assignment': 'error',
  'no-useless-computed-key': 'error',
  'no-useless-constructor': 'error',
  'no-useless-rename': 'error',
  'no-var': 'error',
  'object-shorthand': ['error', 'always', { avoidQuotes: true, ignoreConstructors: false }],
  'prefer-const': ['error', { destructuring: 'all', ignoreReadBeforeAssign: true }],
  'prefer-numeric-literals': 'error',
  'prefer-rest-params': 'error',
  'prefer-spread': 'error',
  'prefer-template': 'error',
  'symbol-description': 'error',
}

const imports: Linter.RulesRecord = {
  'import-x/no-named-as-default': 'off',
  'import-x/no-named-as-default-member': 'off',
  'import-x/named': 'off',
  'import-x/namespace': 'off',
  'import-x/export': 'off',
  'import-x/first': 'error',
  'import-x/newline-after-import': 'error',
  'import-x/no-absolute-path': 'error',
  'import-x/no-amd': 'error',
  'import-x/no-cycle': ['error', { ignoreExternal: true }],
  'import-x/no-dynamic-require': 'error',
  // Type-only imports are erased from the build, so an app or service may take them from devDependencies.
  'import-x/no-extraneous-dependencies': ['error', { devDependencies: DEV_FILES, includeTypes: false }],
  'import-x/no-import-module-exports': 'error',
  'import-x/no-mutable-exports': 'error',
  'import-x/no-named-default': 'error',
  'import-x/no-relative-packages': 'error',
  'import-x/no-self-import': 'error',
  'import-x/no-useless-path-segments': ['error', { commonjs: true }],
  'import-x/no-webpack-loader-syntax': 'error',
  'import-x/order': ['error', { groups: [['builtin', 'external', 'internal']] }],
}

/**
 * The environment-agnostic base every other layer builds on: ESLint's recommended rules, the extra bug-catching rules
 * in RULES.md, import hygiene, and eslint-comments. Formatting rules are absent on purpose; Prettier owns formatting.
 */
const baseConfig: Linter.Config[] = withPluginsEverywhere('fs/base', [
  { name: 'fs/base/ignores', ignores: DEFAULT_IGNORES },
  {
    name: 'fs/base/language',
    files: CODE_FILES,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
  { ...js.configs.recommended, name: 'fs/base/eslint-recommended', files: CODE_FILES },
  { ...importX.flatConfigs.recommended, name: 'fs/base/import-recommended', files: CODE_FILES },
  {
    name: 'fs/base/import-resolver',
    files: CODE_FILES,
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver({ alwaysTryTypes: true })],
    },
  },
  { ...comments.recommended, name: 'fs/base/eslint-comments', files: CODE_FILES },
  {
    name: 'fs/base/rules',
    files: CODE_FILES,
    rules: {
      ...bestPractice,
      ...possibleErrors,
      ...style,
      ...variablesAndEs6,
      ...imports,
      // A whole-file disable at the top of a script needs no closing enable; a mid-file disable must still be paired.
      '@eslint-community/eslint-comments/disable-enable-pair': ['error', { allowWholeFile: true }],
      '@eslint-community/eslint-comments/require-description': 'error',
    },
  },
  {
    name: 'fs/base/commonjs',
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
  },
])

export default baseConfig
