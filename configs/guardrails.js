// Rules aimed at the mistakes AI-written code tends to make. Each one is short to explain and quick to fix, so an
// agent gets a clear message it can act on. Several duplicate a level already set by the typescript layer; they are
// restated here so this file is the one place that lists them and says why.
//
// Compose after `typescript` (and `react`, if used) so these levels win.
import { CODE_FILES, DEV_FILES, TS_FILES } from '../files.js'
import { scope } from '../utils.js'

export default [
  {
    name: 'fs/guardrails/size',
    files: CODE_FILES,
    ignores: DEV_FILES,
    rules: {
      // Agents grow one file instead of creating a new one; huge files are hard to review.
      'max-lines': ['warn', { max: 400, skipBlankLines: true, skipComments: true }],
      // Long functions hide branches a reviewer misses.
      'max-lines-per-function': ['warn', { max: 150, skipBlankLines: true, skipComments: true, IIFEs: true }],
      // Deep nesting is usually a missing early return.
      'max-depth': ['warn', 4],
      // Long positional parameter lists get passed in the wrong order; use an options object.
      'max-params': ['warn', 4],
    },
  },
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
      // Defensive checks for values that can't be null add noise and hide the real type.
      '@typescript-eslint/no-unnecessary-condition': [
        'error',
        { allowConstantLoopConditions: 'only-allowed-literals' },
      ],
      // Suppressions need a reason a reviewer can check.
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 10 },
      ],
    },
  },
  ...scope(
    [
      {
        name: 'fs/guardrails/tests',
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
]
