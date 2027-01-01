// @fs/eslint-config-frontier-react: composable ESLint flat configs.
//
//   // eslint.config.mjs in a React app
//   import { defineConfig } from 'eslint/config'
//   import { presets } from '@fs/eslint-config-frontier-react'
//   export default defineConfig(presets.reactApp())
//
//   // or pick layers
//   import { configs } from '@fs/eslint-config-frontier-react'
//   export default defineConfig([...configs.base, ...configs.node, ...configs.typescript, ...configs.prettier])
import type { Linter } from 'eslint'
import base from './configs/base.ts'
import browser from './configs/browser.ts'
import cypress from './configs/cypress.ts'
import esx from './configs/esx.ts'
import guardrails from './configs/guardrails.ts'
import jest from './configs/jest.ts'
import jsdoc from './configs/jsdoc.ts'
import json from './configs/json.ts'
import lodash from './configs/lodash.ts'
import monorepoPackages from './configs/monorepo.ts'
import node from './configs/node.ts'
import prettier from './configs/prettier.ts'
import quality from './configs/quality.ts'
import react, { jsxRuntime } from './configs/react.ts'
import testSelectors from './configs/test-selectors.ts'
import typescript from './configs/typescript.ts'
import typescriptGuardrails from './configs/typescript-guardrails.ts'
import untyped from './configs/untyped.ts'
import vitest from './configs/vitest.ts'
import * as presets from './presets.ts'

/** The name of a layer in `configs`. */
export type LayerName =
  | 'base'
  | 'browser'
  | 'createReactApp'
  | 'cypress'
  | 'esx'
  | 'guardrails'
  | 'jest'
  | 'jsdoc'
  | 'json'
  | 'jsxRuntime'
  | 'lodash'
  | 'node'
  | 'prettier'
  | 'quality'
  | 'react'
  | 'testSelectors'
  | 'typescript'
  | 'typescriptGuardrails'
  | 'untyped'
  | 'vitest'

/** Every layer, to compose in an eslint.config file. */
export const configs: Record<LayerName, Linter.Config[]> = {
  base,
  browser,
  createReactApp: presets.createReactApp,
  cypress,
  esx,
  guardrails,
  jest,
  jsdoc,
  json,
  jsxRuntime,
  lodash,
  node,
  prettier,
  quality,
  react,
  testSelectors,
  typescript,
  typescriptGuardrails,
  untyped,
  vitest,
}

export { presets, monorepoPackages }
export * as files from './files.ts'
export { scope, withPluginsEverywhere } from './utils.ts'
export { atLevel, DEFAULT_WARN_RULES } from './levels.ts'
export { default as prettierOptions } from './prettier-options.ts'

const reactApp: Linter.Config[] = presets.reactApp()

export default reactApp
