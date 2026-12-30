// Ready-made combinations of the layers in configs/. Each preset is a plain array, so a repo can spread it and
// append its own entries, or build its own list from the layers instead. Every preset but `tooling` takes `level`:
// `'default'` (adoptable, stricter rules as warnings) or `'strict'` (those rules at error too); see levels.ts.
import type { Linter } from 'eslint'
import base from './configs/base.ts'
import browser from './configs/browser.ts'
import cypress from './configs/cypress.ts'
import esx from './configs/esx.ts'
import guardrails from './configs/guardrails.ts'
import jest from './configs/jest.ts'
import json from './configs/json.ts'
import lodash from './configs/lodash.ts'
import monorepoPackages, { type MonorepoOptions } from './configs/monorepo.ts'
import node from './configs/node.ts'
import prettier from './configs/prettier.ts'
import react, { jsxRuntime as automaticJsx } from './configs/react.ts'
import typescript from './configs/typescript.ts'
import typescriptGuardrails from './configs/typescript-guardrails.ts'
import vitest from './configs/vitest.ts'
import { CRA_IGNORES, CRA_SERVER_FILES, NODE_TOOLING_FILES } from './files.ts'
import { atLevel, type Level } from './levels.ts'
import { scope } from './utils.ts'

/** Options for `reactApp`. */
export type ReactAppOptions = {
  /**
   * The JSX transform: `'classic'` (default; tsconfig `"jsx": "react"`, files import React) or `'automatic'`
   * (`"jsx": "react-jsx"`).
   */
  jsxRuntime?: 'classic' | 'automatic'
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/** Options for `reactMonorepo`: where the packages are, as in `monorepoPackages`, and the `reactApp` options. */
export type ReactMonorepoOptions = MonorepoOptions & ReactAppOptions

/** Options for `viteApp`. */
export type ViteAppOptions = {
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/** Options for `nodeService`. */
export type NodeServiceOptions = {
  /** Which unit-test layer to include. Default `'vitest'`. */
  tests?: 'vitest' | 'jest' | 'none'
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/** What @fs/react-scripts adds: files to skip, and `process.env`, which its webpack defines for the browser bundle. */
export const createReactApp: Linter.Config[] = [
  { name: 'fs/react-app/ignores', ignores: CRA_IGNORES },
  { name: 'fs/react-app/process-env', files: ['src/**'], languageOptions: { globals: { process: 'readonly' } } },
]

/**
 * A Create React App app built with @fs/react-scripts (React 17/18): browser code in `src/`, Jest unit tests,
 * Cypress component tests.
 * @param options - The JSX transform and the strictness level.
 * @returns The preset.
 */
export function reactApp({ jsxRuntime = 'classic', level = 'default' }: ReactAppOptions = {}): Linter.Config[] {
  return atLevel(reactAppLayers({ jsxRuntime }), level)
}

/**
 * The reactApp layers, before the level is applied.
 * @param options - The JSX transform.
 * @returns The layers.
 */
function reactAppLayers({ jsxRuntime }: { jsxRuntime: 'classic' | 'automatic' }): Linter.Config[] {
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
 * @param options - `root` is the monorepo root (`import.meta.dirname`); the rest as in `monorepoPackages` and
 *   `reactApp`.
 * @returns The preset.
 */
export function reactMonorepo({
  jsxRuntime = 'classic',
  level = 'default',
  ...packageOptions
}: ReactMonorepoOptions): Linter.Config[] {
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
 * @param options - The strictness level.
 * @returns The preset.
 */
export function viteApp({ level = 'default' }: ViteAppOptions = {}): Linter.Config[] {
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
 * @param options - Which unit-test layer to include, and the strictness level.
 * @returns The preset.
 */
export function nodeService({ tests = 'vitest', level = 'default' }: NodeServiceOptions = {}): Linter.Config[] {
  const testLayers: Record<NonNullable<NodeServiceOptions['tests']>, Linter.Config[]> = { vitest, jest, none: [] }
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
 * @returns The preset.
 */
export function tooling(): Linter.Config[] {
  return [...base, ...node, ...json, ...prettier]
}
