import type { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { CODE_FILES } from '../files.ts'

/**
 * Lints without type information: turns off every typescript-eslint rule that needs it and stops the parser from
 * building TypeScript programs. Compose it after every other layer. It's for repos that can't afford type-aware
 * linting yet, such as a monorepo whose packages import each other in cycles, where one lint run would build a program
 * for most of the repo. With WDIO suites, build their layer with `wdioFor(globs, { typed: false })`.
 */
const untypedConfig: Linter.Config[] = [
  { ...tseslint.configs.disableTypeChecked, name: 'fs/untyped', files: CODE_FILES },
  {
    name: 'fs/untyped/plugins',
    files: CODE_FILES,
    // Rules from other plugins that need type information: disableTypeChecked covers only typescript-eslint's.
    rules: {
      'jest/unbound-method': 'off',
      'sonarjs/no-collection-size-mischeck': 'off',
      'sonarjs/no-ignored-return': 'off',
      'sonarjs/no-small-switch': 'off',
    },
  },
  {
    name: 'fs/untyped/core',
    files: CODE_FILES,
    // The typescript layer swaps consistent-return for typescript-eslint's typed version; without types, use the core rule.
    rules: { 'consistent-return': 'error' },
  },
]

export default untypedConfig
