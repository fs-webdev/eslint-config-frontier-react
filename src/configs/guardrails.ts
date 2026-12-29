import deMorgan from 'eslint-plugin-de-morgan'
import regexp from 'eslint-plugin-regexp'
import sonarjs from 'eslint-plugin-sonarjs'
import unicorn from 'eslint-plugin-unicorn'
import { CODE_FILES, DEV_FILES, TS_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

/**
 * Rules an agent must not switch off with an eslint-disable comment: they guard the type system and React's rules.
 * Agents disable a rule when that is the quickest way to green.
 */
export const UNDISABLEABLE_RULES = [
  '@typescript-eslint/no-explicit-any',
  '@typescript-eslint/no-unsafe-*',
  '@typescript-eslint/no-floating-promises',
  '@typescript-eslint/ban-ts-comment',
  'react-hooks/rules-of-hooks',
]

/**
 * Rules aimed at the mistakes AI-written code tends to make: swallowed errors, defensive checks for impossible values,
 * copy-pasted helpers, old idioms next to new ones, and blanket eslint-disable comments. Each one has a message an
 * agent can act on without asking.
 *
 * The presets set the `fs/guardrails/*` rules here to `warn` at the default level and `error` at the strict level (see levels.js):
 * agents treat a zero exit code as done, so strict is where a repo should end up, and bulk suppressions (`eslint
 * --suppress-all`) get it there without a big-bang cleanup.
 *
 * Compose after `react`, if used, so these levels win. The TypeScript guardrails are in `typescript-guardrails`.
 */
const guardrailsConfig = /** @type {import('eslint').Linter.Config[]} */ (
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
    {
      // Not under fs/guardrails/: these are bugs, so they stay errors at the default level too. zion had them from
      // SonarJS's recommended set. (A loop that only runs once is core's `no-unreachable-loop`, in `base`.)
      name: 'fs/bug-checks',
      files: CODE_FILES,
      rules: {
        'sonarjs/no-element-overwrite': 'error',
        'sonarjs/no-empty-collection': 'error',
        'sonarjs/no-use-of-empty-return-value': 'error',
        'sonarjs/non-existent-operator': 'error',
        'sonarjs/no-same-line-conditional': 'error',
        'sonarjs/prefer-while': 'error',
        // `keyCode` and `which` are deprecated; `key` reads the same in every keyboard layout.
        'unicorn/prefer-keyboard-event-key': 'error',
      },
    },
    // Needs type information, so TypeScript files only.
    { name: 'fs/bug-checks/typed', files: TS_FILES, rules: { 'sonarjs/no-collection-size-mischeck': 'error' } },
    { ...regexp.configs['flat/recommended'], name: 'fs/guardrails/regexp', files: CODE_FILES },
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
  ])
)

export default guardrailsConfig
