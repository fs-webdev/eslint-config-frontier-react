import type { Linter } from 'eslint'
import promise from 'eslint-plugin-promise'
import sonarjs from 'eslint-plugin-sonarjs'
import { CODE_FILES, CYPRESS_FILES, DEV_FILES } from '../files.ts'
import { withPluginsEverywhere } from '../utils.ts'

/**
 * Code-quality rules @fs/eslint-config-tree had on its own: promise misuse, and the SonarJS rules for dead or confusing
 * code that `guardrails` and its bug checks don't already cover. Under `fs/guardrails/`, so the presets warn at the
 * default level and error at strict.
 */
const qualityConfig: Linter.Config[] = withPluginsEverywhere('fs/guardrails/quality', [
  {
    name: 'fs/guardrails/quality',
    files: CODE_FILES,
    plugins: { promise, sonarjs },
    rules: {
      // A last `.then()` in a chain has no one to return to.
      'promise/always-return': ['error', { ignoreLastCallback: true }],
      'promise/catch-or-return': ['error', { allowFinally: true }],
      'promise/no-callback-in-promise': 'error',
      'promise/no-nesting': 'error',
      'promise/no-new-statics': 'error',
      'promise/no-promise-in-callback': 'error',
      'promise/no-return-in-finally': 'error',
      'promise/no-return-wrap': 'error',
      'promise/param-names': 'error',
      'promise/valid-params': 'error',

      'sonarjs/max-switch-cases': ['error', 15],
      'sonarjs/no-duplicate-string': ['error', { threshold: 4 }],
      'sonarjs/no-extra-arguments': 'error',
      'sonarjs/no-gratuitous-expressions': 'error',
      'sonarjs/no-ignored-return': 'error',
      'sonarjs/no-inverted-boolean-check': 'error',
      'sonarjs/no-nested-switch': 'error',
      'sonarjs/no-redundant-boolean': 'error',
      'sonarjs/no-small-switch': 'error',
      'sonarjs/no-unused-collection': 'error',
      'sonarjs/prefer-object-literal': 'error',
    },
  },
  {
    // Tests and stories repeat strings and fire promises without a catch on purpose.
    name: 'fs/guardrails/quality/tests',
    files: DEV_FILES,
    rules: {
      'promise/catch-or-return': 'off',
      'sonarjs/no-duplicate-string': 'off',
    },
  },
])

/**
 * Cypress chains `.then()` on commands, which aren't promises: nothing to return or un-nest. Only for presets with the
 * Cypress layer: elsewhere `*.spec.*` is Vitest, whose `.then()` is a real promise.
 */
export const qualityCypress: Linter.Config[] = [
  {
    name: 'fs/guardrails/quality/cypress',
    files: CYPRESS_FILES,
    rules: {
      'promise/always-return': 'off',
      'promise/no-nesting': 'off',
    },
  },
]

export default qualityConfig
