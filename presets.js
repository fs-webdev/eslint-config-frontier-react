// Ready-made combinations of the layers in configs/. Each preset is a plain array, so a repo can spread it and
// append its own entries, or build its own list from the layers instead.
import base from './configs/base.js'
import browser from './configs/browser.js'
import esx from './configs/esx.js'
import json from './configs/json.js'
import lodash from './configs/lodash.js'
import node from './configs/node.js'
import prettier from './configs/prettier.js'
import react from './configs/react.js'
import typescript from './configs/typescript.js'
import { CRA_IGNORES } from './files.js'
import { scope } from './utils.js'

/** What @fs/react-scripts adds: files to skip, and `process.env`, which its webpack defines for the browser bundle. */
const createReactApp = [
  { name: 'fs/react-app/ignores', ignores: CRA_IGNORES },
  { name: 'fs/react-app/process-env', files: ['src/**'], languageOptions: { globals: { process: 'readonly' } } },
]

/**
 * A React app or library built with @fs/react-scripts: browser code in `src/`.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactApp() {
  return [
    ...createReactApp,
    ...base,
    ...browser,
    ...typescript,
    ...react,
    ...lodash,
    ...scope(esx, { files: ['src/**'] }),
    ...json,
    ...prettier,
  ]
}

/**
 * A Node service, CLI or GitHub Action written in TypeScript or JavaScript.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function nodeService() {
  return [...base, ...node, ...typescript, ...json, ...prettier]
}

/**
 * Config files, scripts and other build tooling in any repo: Node globals, no type information needed.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function tooling() {
  return [...base, ...node, ...json, ...prettier]
}
