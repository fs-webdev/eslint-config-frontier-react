// Node globals and rules for services, CLIs, scripts and build tooling.
//
// The 11.x `node` config switched off most import rules because eslint-plugin-import's node resolver could not map
// a NodeNext `./file.js` import to `./file.ts`. The base layer now resolves through
// eslint-import-resolver-typescript, which can, so those rules stay on.
import globals from 'globals'
import { CODE_FILES } from '../files.js'

export default /** @type {import('eslint').Linter.Config[]} */ ([
  {
    name: 'fs/node',
    files: CODE_FILES,
    languageOptions: { globals: { ...globals.node } },
    rules: {
      'no-console': 'off', // services and scripts log on purpose
    },
  },
])
