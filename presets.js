// Ready-made combinations of the layers in configs/. Each preset is a plain array, so a repo can spread it and
// append its own entries, or build its own list from the layers instead.
import base from './configs/base.js'
import browser from './configs/browser.js'
import cypress from './configs/cypress.js'
import esx from './configs/esx.js'
import guardrails from './configs/guardrails.js'
import jest from './configs/jest.js'
import json from './configs/json.js'
import lodash from './configs/lodash.js'
import node from './configs/node.js'
import prettier from './configs/prettier.js'
import react from './configs/react.js'
import typescript from './configs/typescript.js'
import vitest from './configs/vitest.js'
import { scope } from './utils.js'

/**
 * A React app or library built with @fs/react-scripts: browser code in `src/`, Jest unit tests, Cypress
 * component tests.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactApp() {
  return [
    ...base,
    ...browser,
    ...typescript,
    ...react,
    ...lodash,
    ...scope(esx, { files: ['src/**'] }),
    ...jest,
    ...cypress,
    ...json,
    ...guardrails,
    ...prettier,
  ]
}

/**
 * A Node service, CLI or GitHub Action written in TypeScript or JavaScript, tested with vitest (pass
 * `{ tests: 'jest' }` for Jest, or `{ tests: 'none' }`).
 * @param {{ tests?: 'vitest' | 'jest' | 'none' }} [options] - Which unit-test layer to include.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function nodeService({ tests = 'vitest' } = {}) {
  const testLayers = { vitest, jest, none: [] }
  return [...base, ...node, ...typescript, ...testLayers[tests], ...json, ...guardrails, ...prettier]
}

/**
 * Config files, scripts and other build tooling in any repo: Node globals, no type information needed.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function tooling() {
  return [...base, ...node, ...json, ...prettier]
}
