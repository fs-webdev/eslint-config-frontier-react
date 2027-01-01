import type { Linter } from 'eslint'
import jsdocPlugin from 'eslint-plugin-jsdoc'
import { JS_FILES } from '../files.ts'
import { withPluginsEverywhere } from '../utils.ts'

/**
 * Optional: checks JSDoc in JavaScript files. TypeScript files carry their types in code, so they are left out.
 */
const jsdocConfig: Linter.Config[] = withPluginsEverywhere('fs/jsdoc', [
  {
    name: 'fs/jsdoc',
    files: JS_FILES,
    plugins: { jsdoc: jsdocPlugin },
    rules: {
      'jsdoc/check-alignment': 'warn',
      'jsdoc/check-param-names': 'warn',
      'jsdoc/check-syntax': 'warn',
      'jsdoc/check-tag-names': 'warn',
      'jsdoc/check-types': 'warn',
      'jsdoc/implements-on-classes': 'warn',
      'jsdoc/match-description': 'warn',
      'jsdoc/require-description': 'warn',
      'jsdoc/require-hyphen-before-param-description': 'warn',
      'jsdoc/require-param': 'warn',
      'jsdoc/require-param-description': 'warn',
      'jsdoc/require-param-name': 'warn',
      'jsdoc/require-param-type': 'warn',
      'jsdoc/require-returns': 'warn',
      'jsdoc/require-returns-check': 'warn',
      'jsdoc/require-returns-description': 'warn',
      'jsdoc/require-returns-type': 'warn',
      'jsdoc/valid-types': 'warn',
    },
  },
])

export default jsdocConfig
