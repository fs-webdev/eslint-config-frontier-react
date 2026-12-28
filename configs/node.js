// Import rules stay on in Node code: the base layer resolves imports through eslint-import-resolver-typescript, which
// maps a NodeNext `./file.js` import to `./file.ts`.
import globals from 'globals'
import { CODE_FILES } from '../files.js'

/**
 * Node globals and rules for services, CLIs, scripts and build tooling.
 */
const nodeConfig = /** @type {import('eslint').Linter.Config[]} */ ([
  {
    name: 'fs/node',
    files: CODE_FILES,
    languageOptions: { globals: { ...globals.node } },
    rules: {
      'no-console': 'off', // services and scripts log on purpose
    },
  },
])

export default nodeConfig
