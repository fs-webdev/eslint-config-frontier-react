// Ready-made combinations of the layers in configs/. Each preset is a plain array, so a repo can spread it and
// append its own entries, or build its own list from the layers instead. Every preset but `tooling` takes `level`:
// `'default'` (adoptable, stricter rules as warnings) or `'strict'` (those rules at error too); see levels.ts.
import type { Linter } from 'eslint'
import globals from 'globals'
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
import quality, { qualityCypress } from './configs/quality.ts'
import react, { jsxRuntime as automaticJsx } from './configs/react.ts'
import typescript from './configs/typescript.ts'
import typescriptGuardrails from './configs/typescript-guardrails.ts'
import vitest from './configs/vitest.ts'
import {
  ARCHES_ACCEPTANCE_FILES,
  ARCHES_CLIENT_FILES,
  ARCHES_IGNORES,
  ARCHES_MONOREPO_IGNORES,
  ARCHES_NODE_TEST_FILES,
  CODE_FILES,
  CRA_IGNORES,
  CRA_SERVER_FILES,
  JSX_FILES,
  NODE_TOOLING_FILES,
} from './files.ts'
import { atLevel, type Level } from './levels.ts'
import { scope } from './utils.ts'

/** Options for `reactApp`. */
export type ReactAppOptions = {
  /**
   * The JSX transform: `'classic'` (default; tsconfig `"jsx": "react"`, files import React) or `'automatic'`
   * (`"jsx": "react-jsx"`).
   */
  jsxRuntime?: 'classic' | 'automatic'
  /**
   * Globs for WebdriverIO acceptance suites (`configs/wdio`), kept away from the unit- and component-test layers:
   * `*.spec.*` is Cypress in reactApp and Vitest in viteApp. Default none.
   */
  acceptanceTests?: string[]
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/** Options for `reactMonorepo`: where the packages are, as in `monorepoPackages`, and the `reactApp` options. */
export type ReactMonorepoOptions = MonorepoOptions & ReactAppOptions

/** Options for `viteApp`. */
export type ViteAppOptions = {
  /**
   * Globs for WebdriverIO acceptance suites (`configs/wdio`), kept away from the unit- and component-test layers:
   * `*.spec.*` is Cypress in reactApp and Vitest in viteApp. Default none.
   */
  acceptanceTests?: string[]
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/** Options for `nodeService`. */
export type NodeServiceOptions = {
  /** Which unit-test layer to include. Default `'vitest'`. */
  tests?: 'vitest' | 'jest' | 'none'
  /**
   * Globs for WebdriverIO acceptance suites (`configs/wdio`), kept away from the unit- and component-test layers:
   * `*.spec.*` is Cypress in reactApp and Vitest in viteApp. Default none.
   */
  acceptanceTests?: string[]
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/** Options for `archesService`. */
export type ArchesServiceOptions = {
  /**
   * Globs for the acceptance suites, which get the Vitest rules and globals whatever their file names. Default
   * `test/**`, the `test/` package create-arches-app sets up (`*-spec.ts`).
   */
  acceptanceTests?: string[]
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/**
 * Options for `archesMonorepo`: where the packages are, as in `monorepoPackages`, and which files run in the browser.
 */
export type ArchesMonorepoOptions = MonorepoOptions & {
  /**
   * Globs, besides the JSX files, for code that runs in the browser: it gets the React rules and browser globals.
   * Default `ARCHES_CLIENT_FILES`.
   */
  clientFiles?: string[]
  /** The strictness level. Default `'default'`. */
  level?: Level
}

/**
 * A test layer kept off the acceptance suites.
 * @param layer - The Jest, Vitest or Cypress layer.
 * @param acceptanceTests - Globs for the WDIO suites.
 * @returns The layer, narrowed.
 */
const awayFrom = (layer: Linter.Config[], acceptanceTests: string[]): Linter.Config[] =>
  acceptanceTests.length > 0 ? scope(layer, { ignores: acceptanceTests }) : layer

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
export function reactApp({
  jsxRuntime = 'classic',
  acceptanceTests = [],
  level = 'default',
}: ReactAppOptions = {}): Linter.Config[] {
  return atLevel(reactAppLayers({ jsxRuntime, acceptanceTests }), level)
}

/**
 * The reactApp layers, before the level is applied.
 * @param options - The JSX transform and the acceptance-suite globs.
 * @returns The layers.
 */
function reactAppLayers({
  jsxRuntime,
  acceptanceTests,
}: {
  jsxRuntime: 'classic' | 'automatic'
  acceptanceTests: string[]
}): Linter.Config[] {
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
    ...awayFrom(jest, acceptanceTests),
    ...awayFrom(cypress, acceptanceTests),
    ...json,
    ...guardrails,
    ...quality,
    ...awayFrom(qualityCypress, acceptanceTests),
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
  acceptanceTests = [],
  level = 'default',
  ...packageOptions
}: ReactMonorepoOptions): Linter.Config[] {
  const { packagesDir = 'packages' } = packageOptions
  // Prettier stays last, so the package checks go in front of it. The level applies to the whole list, these too.
  const layers = reactAppLayers({ jsxRuntime, acceptanceTests }).slice(0, -prettier.length)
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
export function viteApp({ acceptanceTests = [], level = 'default' }: ViteAppOptions = {}): Linter.Config[] {
  return atLevel(
    [
      ...base,
      ...browser,
      ...typescript,
      ...react,
      ...automaticJsx,
      ...lodash,
      ...scope(node, { files: NODE_TOOLING_FILES }),
      ...awayFrom(vitest, acceptanceTests),
      ...json,
      ...guardrails,
      ...quality,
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
export function nodeService({
  tests = 'vitest',
  acceptanceTests = [],
  level = 'default',
}: NodeServiceOptions = {}): Linter.Config[] {
  const testLayers: Record<NonNullable<NodeServiceOptions['tests']>, Linter.Config[]> = { vitest, jest, none: [] }
  return atLevel(
    [
      ...base,
      ...node,
      ...typescript,
      ...awayFrom(testLayers[tests], acceptanceTests),
      ...json,
      ...guardrails,
      ...quality,
      ...typescriptGuardrails,
      ...prettier,
    ],
    level
  )
}

/**
 * An Arches service made with create-arches-app (such as tree-arches): the `nodeService` layers, plus what such a
 * service has besides its Express code. Its acceptance suites in `test/` run with Vitest, so they get the Vitest rules
 * whatever their names, and its node:test suites in `scripts/test/` don't. Its code may import its `src/types/` package
 * by relative path. The Next docs site in `docs/` and the files generated in `src/types/` aren't linted.
 * @param options - The acceptance-suite globs and the strictness level.
 * @returns The preset.
 */
export function archesService({
  acceptanceTests = ARCHES_ACCEPTANCE_FILES,
  level = 'default',
}: ArchesServiceOptions = {}): Linter.Config[] {
  // The vitest layer's own files (`*.test.*`, `*.spec.*`) and the acceptance suites, whatever their names.
  const unitAndAcceptance = vitest.map((config) =>
    config.files ? { ...config, files: [...config.files, ...acceptanceTests] } : config
  )
  return atLevel(
    [
      { name: 'fs/arches-service/ignores', ignores: ARCHES_IGNORES },
      ...base,
      ...node,
      ...typescript,
      {
        name: 'fs/arches-service/types-package',
        files: CODE_FILES,
        // `src/types/` is a package of its own (published for clients), which the service and its scripts import by
        // relative path.
        rules: { 'import-x/no-relative-packages': 'off' },
      },
      ...scope(unitAndAcceptance, { ignores: ARCHES_NODE_TEST_FILES }),
      {
        name: 'fs/arches-service/acceptance',
        files: acceptanceTests,
        // The suites set `globals: true` in their vitest.config, and their dependencies are dev-only.
        languageOptions: { globals: { ...globals.vitest } },
        rules: { 'import-x/no-extraneous-dependencies': ['error', { devDependencies: true, includeTypes: false }] },
      },
      ...json,
      ...guardrails,
      ...quality,
      ...typescriptGuardrails,
      ...prettier,
    ],
    level
  )
}

/**
 * The Arches framework monorepo (fs-webdev/arches): npm workspaces of Node packages written for NodeNext (imports keep
 * their `.js` extensions), tested with Vitest, with a few React client entry points and a Next docs site at the root.
 * The `nodeService` layers everywhere, the React rules (automatic JSX) and browser globals on the JSX files and client
 * code only, and a no-extraneous-dependencies check per package against that package's own package.json.
 * @param options - `root` is the monorepo root (`import.meta.dirname`); `packagesDir` and `extraDevFiles` as in
 *   `monorepoPackages`; the client-code globs and the strictness level.
 * @returns The preset.
 */
export function archesMonorepo({
  clientFiles = ARCHES_CLIENT_FILES,
  level = 'default',
  ...packageOptions
}: ArchesMonorepoOptions): Linter.Config[] {
  const reactFiles = [...JSX_FILES, ...clientFiles]
  return atLevel(
    [
      { name: 'fs/arches-monorepo/ignores', ignores: ARCHES_MONOREPO_IGNORES },
      ...base,
      ...node,
      ...typescript,
      ...scope([...react, ...automaticJsx], { files: reactFiles }),
      // The browser layer's extensionless imports are for webpack; these files are built by tsup and Next, like the rest.
      { name: 'fs/arches-monorepo/client', files: reactFiles, languageOptions: { globals: { ...globals.browser } } },
      ...vitest,
      ...json,
      ...guardrails,
      ...quality,
      ...typescriptGuardrails,
      ...monorepoPackages(packageOptions),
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
