import globals from 'globals'
import jest from 'eslint-plugin-jest'
import jestDom from 'eslint-plugin-jest-dom'
import testingLibrary from 'eslint-plugin-testing-library'
import { JEST_FILES, TS_FILES } from '../files.js'
import { scope, withPluginsEverywhere } from '../utils.js'

/**
 * Jest unit tests with Testing Library and jest-dom. Applies only to `*.test.*`, `setupTests.*` and `__mocks__/`
 * (`JEST_FILES`), so a repo can compose it next to vitest or acceptance-test layers without the Jest plugin touching
 * those files.
 */
const jestConfig = /** @type {import('eslint').Linter.Config[]} */ (
  withPluginsEverywhere('fs/jest', [
    { ...jest.configs['flat/recommended'], name: 'fs/jest/recommended', files: JEST_FILES },
    { ...jestDom.configs['flat/recommended'], name: 'fs/jest/jest-dom', files: JEST_FILES },
    { ...testingLibrary.configs['flat/react'], name: 'fs/jest/testing-library', files: JEST_FILES },
    // Jest runs in Node, so tests can use `global`, `process` and `require`.
    { name: 'fs/jest/node-globals', files: JEST_FILES, languageOptions: { globals: globals.node } },
    {
      name: 'fs/jest/rules',
      files: JEST_FILES,
      rules: {
        'max-classes-per-file': 'off', // test doubles are often small classes
        'jest/expect-expect': ['warn', { assertFunctionNames: ['expect', '*expect*'] }],
        'jest/no-disabled-tests': 'error',
        'jest/no-large-snapshots': 'error',
        'testing-library/no-debugging-utils': 'off',
        'testing-library/no-node-access': 'off',
      },
    },
    ...scope(
      [
        {
          name: 'fs/jest/typescript',
          files: JEST_FILES,
          rules: { '@typescript-eslint/unbound-method': 'off', 'jest/unbound-method': 'error' },
        },
      ],
      { files: TS_FILES }
    ),
  ])
)

export default jestConfig
