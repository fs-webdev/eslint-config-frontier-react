// Ready-made combinations of the layers in configs/. Each preset is a plain array, so a repo can spread it and
// append its own entries, or build its own list from the layers instead. Every preset but `tooling` takes `level`:
// `'default'` (adoptable, stricter rules as warnings) or `'strict'` (those rules at error too); see levels.js.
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
import { CRA_IGNORES, CRA_SERVER_FILES, NODE_TOOLING_FILES } from './files.js'
import { atLevel } from './levels.js'
import { scope } from './utils.js'

/** What @fs/react-scripts adds: files to skip, and `process.env`, which its webpack defines for the browser bundle. */
export const createReactApp = [
  { name: 'fs/react-app/ignores', ignores: CRA_IGNORES },
  { name: 'fs/react-app/process-env', files: ['src/**'], languageOptions: { globals: { process: 'readonly' } } },
]

/**
 * A Create React App app built with @fs/react-scripts (React 17/18): browser code in `src/`, Jest unit tests,
 * Cypress component tests.
 * @param {{ jsxRuntime?: 'classic' | 'automatic', level?: 'default' | 'strict' }} [options] - The JSX transform:
 *   `'classic'` (default; tsconfig `"jsx": "react"`, files import React) or `'automatic'` (`"jsx": "react-jsx"`);
 *   and the strictness level.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactApp({ jsxRuntime = 'classic', level = 'default' } = {}) {
  return atLevel(reactAppLayers({ jsxRuntime }), level)
}

/**
 * The reactApp layers, before the level is applied.
 * @param {{ jsxRuntime: 'classic' | 'automatic' }} options - The JSX transform.
 * @returns {import('eslint').Linter.Config[]} The layers.
 */
function reactAppLayers({ jsxRuntime }) {
  return [
    ...createReactApp,
    ...base,
    ...browser,
    ...typescript,
    ...react,
    ...(jsxRuntime === 'automatic' ? automaticJsx : []),
    ...lodash,
    ...scope(node, { files: [...NODE_TOOLING_FILES, ...CRA_SERVER_FILES] }),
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
 * @param {{ root: string, packagesDir?: string, extraDevFiles?: Record<string, string[]>, jsxRuntime?: 'classic' | 'automatic', level?: 'default' | 'strict' }} options
 *   `root` is the monorepo root (`import.meta.dirname`); the rest as in `monorepoPackages` and `reactApp`.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactMonorepo({ jsxRuntime = 'classic', level = 'default', ...packageOptions }) {
  const { packagesDir = 'packages' } = packageOptions
  // Prettier stays last, so the package checks go in front of it. The level applies to the whole list, these too.
  const layers = reactAppLayers({ jsxRuntime }).slice(0, -prettier.length)
  return atLevel(
    [
      ...layers,
      ...scope(esx, { files: [`${packagesDir}/*/src/**`] }),
      {
        name: 'fs/react-monorepo/process-env',
        files: [`${packagesDir}/*/src/**`],
        languageOptions: { globals: { process: 'readonly' } },
      },
      ...monorepoPackages(packageOptions),
      ...prettier,
    ],
    level
  )
}

/**
 * A Vite React app or library (React 18+, automatic JSX transform, Vitest).
 * @param {{ level?: 'default' | 'strict' }} [options] - The strictness level.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function viteApp({ level = 'default' } = {}) {
  return atLevel(
    [
      ...base,
      ...browser,
      ...typescript,
      ...react,
      ...automaticJsx,
      ...lodash,
      ...scope(node, { files: NODE_TOOLING_FILES }),
      ...vitest,
      ...json,
      ...guardrails,
      ...typescriptGuardrails,
      ...prettier,
    ],
    level
  )
}

/**
 * A Node service, CLI or GitHub Action written in TypeScript or JavaScript, tested with vitest (pass
 * `{ tests: 'jest' }` for Jest, or `{ tests: 'none' }`).
 * @param {{ tests?: 'vitest' | 'jest' | 'none', level?: 'default' | 'strict' }} [options] - Which unit-test layer
 *   to include, and the strictness level.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function nodeService({ tests = 'vitest', level = 'default' } = {}) {
  const testLayers = { vitest, jest, none: [] }
  return atLevel(
    [
      ...base,
      ...node,
      ...typescript,
      ...testLayers[tests],
      ...json,
      ...guardrails,
      ...typescriptGuardrails,
      ...prettier,
    ],
    level
  )
}

/**
 * Config files, scripts and other build tooling in any repo: Node globals, no type information needed.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function tooling() {
  return [...base, ...node, ...json, ...prettier]
}
