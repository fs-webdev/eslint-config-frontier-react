// Browser globals for code that runs in the page, bundled by @fs/react-scripts (so imports drop extensions).
import confusingBrowserGlobals from 'confusing-browser-globals'
import globals from 'globals'
import { CODE_FILES } from '../files.js'
import { restrictedGlobals } from './base.js'

export default [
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
        {
          pattern: { js: 'never', jsx: 'never', ts: 'never', tsx: 'never', mjs: 'never', mts: 'never' },
          // Imports of a package's built output. minimatch's `**` never matches `..`, so the parent hops are spelled
          // out; imports from packages are already exempt through `ignorePackages`.
          pathGroupOverrides: [
            { pattern: '{.,..,../..,../../..,../../../..,../../../../..}/**/dist/**', action: 'ignore' },
          ],
        },
      ],
    },
  },
]
