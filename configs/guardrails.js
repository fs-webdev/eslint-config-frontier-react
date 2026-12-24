// Rules aimed at the mistakes AI-written code tends to make: swallowed errors, defensive checks for impossible
// values, copy-pasted helpers, `any` and assertions, deprecated APIs, old idioms next to new ones, and blanket
// eslint-disable comments. Each one has a message an agent can act on without asking.
//
// The presets set every rule here to `warn` at the default level and `error` at the strict level (see levels.js):
// agents treat a zero exit code as done, so strict is where a repo should end up, and bulk suppressions
// (`eslint --suppress-all`) get it there without a big-bang cleanup.
//
// Compose after `typescript` (and `react`, if used) so these levels win.
import deMorgan from 'eslint-plugin-de-morgan'
import regexp from 'eslint-plugin-regexp'
import sonarjs from 'eslint-plugin-sonarjs'
import unicorn from 'eslint-plugin-unicorn'
import { CODE_FILES, DEV_FILES, TS_FILES } from '../files.js'
import { scope, withPluginsEverywhere } from '../utils.js'

// Rules an agent must not switch off with an eslint-disable comment: they guard the type system and React's rules.
// Agents disable a rule when that is the quickest way to green.
export const UNDISABLEABLE_RULES = [
  '@typescript-eslint/no-explicit-any',
  '@typescript-eslint/no-unsafe-*',
  '@typescript-eslint/no-floating-promises',
  '@typescript-eslint/ban-ts-comment',
  'react-hooks/rules-of-hooks',
]

export default /** @type {import('eslint').Linter.Config[]} */ (
  withPluginsEverywhere('fs/guardrails', [
    {
      name: 'fs/guardrails/size',
      files: CODE_FILES,
      ignores: DEV_FILES,
      rules: {
        // Agents grow one file instead of creating a new one; huge files are hard to review.
        'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
        // Long functions hide branches a reviewer misses.
        'max-lines-per-function': ['error', { max: 150, skipBlankLines: true, skipComments: true, IIFEs: true }],
        // Deep nesting is usually a missing early return.
        'max-depth': ['error', 4],
        // Long positional parameter lists get passed in the wrong order; use an options object.
        'max-params': ['error', 4],
        // Branchy generated functions; SonarJS's measure tracks what a reader has to hold in mind.
        'sonarjs/cognitive-complexity': ['error', 15],
      },
    },
    {
      name: 'fs/guardrails/code',
      files: CODE_FILES,
      // eslint-comments is registered by `base`, which every preset includes.
      plugins: { 'de-morgan': deMorgan, sonarjs, unicorn },
      rules: {
        // Errors: rethrow with `{ cause }` so the original stack survives, and never swallow one silently.
        'preserve-caught-error': ['error', { requireCatchParameter: true }],
        'no-empty': ['error', { allowEmptyCatch: false }],
        'sonarjs/no-ignored-exceptions': 'error',
        'sonarjs/no-useless-catch': 'error',
        'unicorn/error-message': 'error',
        'unicorn/throw-new-error': 'error',
        'unicorn/prefer-type-error': 'error',

        // Copy-paste and dead code.
        'sonarjs/no-identical-functions': ['error', 3],
        'sonarjs/no-all-duplicated-branches': 'error',
        'sonarjs/no-duplicated-branches': 'error',
        'sonarjs/no-identical-conditions': 'error',
        'sonarjs/no-identical-expressions': 'error',
        'sonarjs/no-dead-store': 'error',
        'sonarjs/no-redundant-jump': 'error',
        'sonarjs/no-commented-code': 'error',

        // Verbose branching that has a shorter, clearer form.
        'sonarjs/no-collapsible-if': 'error',
        'sonarjs/prefer-single-boolean-return': 'error',
        'unicorn/no-lonely-if': 'error',
        'unicorn/no-negated-condition': 'error',
        'de-morgan/no-negated-conjunction': 'error',
        'de-morgan/no-negated-disjunction': 'error',

        // One modern idiom instead of a mix of old and new.
        'unicorn/no-instanceof-builtins': 'error',
        'unicorn/no-useless-spread': 'error',
        // Not arrow bodies: the fix turns `() => undefined` into `() => {}`, which no-empty-function then reports.
        'unicorn/no-useless-undefined': ['error', { checkArguments: false, checkArrowFunctionBody: false }],
        'unicorn/prefer-array-find': 'error',
        'unicorn/prefer-array-flat-map': 'error',
        'unicorn/prefer-array-some': 'error',
        'unicorn/prefer-node-protocol': 'error',
        'unicorn/prefer-string-replace-all': 'error',
        'unicorn/consistent-function-scoping': ['error', { checkArrowFunctions: false }],

        // Never disable the type-system and hooks guards (`base` already bans file-wide disables and requires reasons).
        '@eslint-community/eslint-comments/no-restricted-disable': ['error', ...UNDISABLEABLE_RULES],
      },
    },
    { ...regexp.configs['flat/recommended'], name: 'fs/guardrails/regexp', files: CODE_FILES },
    {
      name: 'fs/guardrails/typescript',
      files: TS_FILES,
      rules: {
        // `any` switches off the checks the rest of this list depends on.
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-unsafe-argument': 'error',
        '@typescript-eslint/no-unsafe-assignment': 'error',
        '@typescript-eslint/no-unsafe-call': 'error',
        '@typescript-eslint/no-unsafe-member-access': 'error',
        '@typescript-eslint/no-unsafe-return': 'error',
        // Assertions silence the compiler instead of proving a type; narrow or validate instead.
        '@typescript-eslint/no-non-null-assertion': 'error',
        '@typescript-eslint/consistent-type-assertions': [
          'error',
          { assertionStyle: 'as', objectLiteralTypeAssertions: 'never' },
        ],
        '@typescript-eslint/no-unnecessary-type-assertion': 'error',
        // Models are trained on older APIs and reach for them.
        '@typescript-eslint/no-deprecated': 'error',
        // A promise nobody awaits loses its errors.
        '@typescript-eslint/no-floating-promises': 'error',
        '@typescript-eslint/no-misused-promises': 'error',
        // Throw and reject with Error objects, so callers get a stack and `instanceof Error` narrowing works.
        '@typescript-eslint/only-throw-error': 'error',
        '@typescript-eslint/prefer-promise-reject-errors': 'error',
        // Defensive checks for values that can't be null add noise and hide the real type.
        '@typescript-eslint/no-unnecessary-condition': [
          'error',
          { allowConstantLoopConditions: 'only-allowed-literals' },
        ],
        '@typescript-eslint/prefer-optional-chain': 'error',
        // Every member of a union handled, so adding one is a compile-time to-do list.
        '@typescript-eslint/switch-exhaustiveness-check': [
          'error',
          { considerDefaultExhaustiveForUnions: true, requireDefaultForNonUnion: false },
        ],
        // Suppressions need a reason a reviewer can check.
        '@typescript-eslint/ban-ts-comment': [
          'error',
          { 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 10 },
        ],
      },
    },
    {
      name: 'fs/guardrails/tests',
      files: DEV_FILES,
      rules: {
        // Test helpers repeat setup on purpose, and fixtures hold sample code that looks commented out.
        'sonarjs/no-identical-functions': 'off',
        'sonarjs/no-commented-code': 'off',
        'unicorn/consistent-function-scoping': 'off',
      },
    },
    ...scope(
      [
        {
          name: 'fs/guardrails/tests/typescript',
          files: DEV_FILES,
          rules: {
            // Test doubles and matcher libraries are often loosely typed (jest-dom's matchers aren't typed on
            // `expect` from @jest/globals, for one); keep the rest of the guardrails.
            '@typescript-eslint/no-unsafe-argument': 'off',
            '@typescript-eslint/no-unsafe-assignment': 'off',
            '@typescript-eslint/no-unsafe-call': 'off',
            '@typescript-eslint/no-unsafe-member-access': 'off',
            '@typescript-eslint/no-unsafe-return': 'off',
            '@typescript-eslint/no-non-null-assertion': 'warn',
          },
        },
      ],
      { files: TS_FILES }
    ),
  ])
)
