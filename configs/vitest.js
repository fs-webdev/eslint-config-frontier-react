import vitest from '@vitest/eslint-plugin'
import { VITEST_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

/**
 * Vitest unit tests. Use instead of `jest`, not with it: both match `*.test.*`.
 */
const vitestConfig = /** @type {import('eslint').Linter.Config[]} */ (
  withPluginsEverywhere('fs/vitest', [
    { ...vitest.configs.recommended, name: 'fs/vitest/recommended', files: VITEST_FILES },
    {
      name: 'fs/vitest/rules',
      files: VITEST_FILES,
      rules: {
        'max-classes-per-file': 'off', // test doubles are often small classes
        'import-x/first': 'off', // Vitest hoists vi.mock() above the imports, and tests write it first to match
        'vitest/no-conditional-expect': 'error',
        'vitest/no-disabled-tests': 'error',
        'vitest/no-duplicate-hooks': 'error',
        'vitest/no-focused-tests': 'error',
        'vitest/no-standalone-expect': 'error',
        'vitest/no-test-return-statement': 'error',
      },
    },
  ])
)

export default vitestConfig
