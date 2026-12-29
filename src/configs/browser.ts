import type { Linter } from 'eslint'
import confusingBrowserGlobals from 'confusing-browser-globals'
import globals from 'globals'
import { CODE_FILES } from '../files.ts'
import { restrictedGlobals } from './base.ts'

/**
 * Browser globals for code that runs in the page, bundled by @fs/react-scripts (so imports drop extensions).
 */
const browserConfig: Linter.Config[] = [
  {
    name: 'fs/browser',
    files: CODE_FILES,
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      // Globals like `name`, `event` and `status` exist in the browser, so a missing declaration isn't caught.
      'no-restricted-globals': ['error', ...restrictedGlobals, ...confusingBrowserGlobals],
      'import-x/extensions': [
        'error',
        'ignorePackages',
        { js: 'never', jsx: 'never', ts: 'never', tsx: 'never', mjs: 'never', mts: 'never' },
      ],
    },
  },
]

export default browserConfig
