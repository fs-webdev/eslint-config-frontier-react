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
import monorepoPackages from './configs/monorepo.js'
import node from './configs/node.js'
import prettier from './configs/prettier.js'
import react, { jsxRuntime as automaticJsx } from './configs/react.js'
import typescript from './configs/typescript.js'
import typescriptGuardrails from './configs/typescript-guardrails.js'
import vitest from './configs/vitest.js'
import { CRA_IGNORES } from './files.js'
import { scope } from './utils.js'

/** What @fs/react-scripts adds: files to skip, and `process.env`, which its webpack defines for the browser bundle. */
export const createReactApp = [
  { name: 'fs/react-app/ignores', ignores: CRA_IGNORES },
  { name: 'fs/react-app/process-env', files: ['src/**'], languageOptions: { globals: { process: 'readonly' } } },
]

/**
 * A Create React App app built with @fs/react-scripts (React 17/18): browser code in `src/`, Jest unit tests,
 * Cypress component tests.
 * @param {{ jsxRuntime?: 'classic' | 'automatic' }} [options] - The JSX transform: `'classic'` (default; tsconfig
 *   `"jsx": "react"`, files import React) or `'automatic'` (`"jsx": "react-jsx"`).
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactApp({ jsxRuntime = 'classic' } = {}) {
  return [
    ...createReactApp,
    ...base,
    ...browser,
    ...typescript,
    ...react,
    ...(jsxRuntime === 'automatic' ? automaticJsx : []),
    ...lodash,
    ...scope(esx, { files: ['src/**'] }),
    ...jest,
    ...cypress,
    ...json,
    ...guardrails,
    ...typescriptGuardrails,
    ...prettier,
  ]
}

/**
 * A monorepo of React packages such as zion (nx, lerna or npm workspaces): the reactApp layers with the ES2022 limit
 * on each package's `src/`, plus a no-extraneous-dependencies check per package against that package's own
 * package.json.
 * @param {{ root: string, packagesDir?: string, extraDevFiles?: Record<string, string[]>, jsxRuntime?: 'classic' | 'automatic' }} options
 *   `root` is the monorepo root (`import.meta.dirname`); the rest as in `monorepoPackages` and `reactApp`.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactMonorepo({ jsxRuntime, ...packageOptions }) {
  const { packagesDir = 'packages' } = packageOptions
  // Prettier stays last, so the package checks go in front of it.
  const layers = reactApp({ jsxRuntime }).slice(0, -prettier.length)
  return [
    ...layers,
    ...scope(esx, { files: [`${packagesDir}/*/src/**`] }),
    ...monorepoPackages(packageOptions),
    ...prettier,
  ]
}

/**
 * A Vite React app or library (React 18+, automatic JSX transform, Vitest).
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function viteApp() {
  return [
    ...base,
    ...browser,
    ...typescript,
    ...react,
    ...automaticJsx,
    ...lodash,
    ...vitest,
    ...json,
    ...guardrails,
    ...typescriptGuardrails,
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
  return [...base, ...node, ...typescript, ...testLayers[tests], ...json, ...guardrails, ...typescriptGuardrails, ...prettier]
}

/**
 * Config files, scripts and other build tooling in any repo: Node globals, no type information needed.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function tooling() {
  return [...base, ...node, ...json, ...prettier]
}
