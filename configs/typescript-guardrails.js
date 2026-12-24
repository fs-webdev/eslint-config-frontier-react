import tseslint from 'typescript-eslint'
import { DEV_FILES, TS_FILES } from '../files.js'
import { scope, withPluginsEverywhere } from '../utils.js'

/**
 * The guardrails for TypeScript files: no `any` or unchecked assertions, no floating promises or deprecated APIs.
 * Several restate a level the typescript layer already sets, so this file is the one place that lists them and says
 * why. They need type information, so compose them after `typescript`; like `guardrails`, the presets set them to
 * `warn` at the default level and `error` at the strict level (see levels.js).
 */
const typescriptGuardrailsConfig = /** @type {import('eslint').Linter.Config[]} */ (
  withPluginsEverywhere('fs/guardrails/typescript', [
    { name: 'fs/guardrails/typescript/plugin', plugins: { '@typescript-eslint': tseslint.plugin } },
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
        // Every member of a union handled, even in a switch with a `default`, so adding one is a compile-time to-do list;
        // switches over plain strings and numbers need a `default`.
        '@typescript-eslint/switch-exhaustiveness-check': [
          'error',
          { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true },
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
          },
        },
      ],
      { files: TS_FILES }
    ),
    {
      // Fixtures copy what an API returns, deprecated fields included; it's reading them that should move on.
      name: 'fs/guardrails/fixtures/typescript',
      files: ['**/fixtures/**/*.{ts,tsx,mts,cts}'],
      rules: { '@typescript-eslint/no-deprecated': 'off' },
    },
  ])
)

export default typescriptGuardrailsConfig
