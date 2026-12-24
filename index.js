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
import base from './configs/base.js'
import browser from './configs/browser.js'
import cypress from './configs/cypress.js'
import esx from './configs/esx.js'
import guardrails from './configs/guardrails.js'
import jest from './configs/jest.js'
import jsdoc from './configs/jsdoc.js'
import json from './configs/json.js'
import lodash from './configs/lodash.js'
import monorepoPackages from './configs/monorepo.js'
import node from './configs/node.js'
import prettier from './configs/prettier.js'
import react, { jsxRuntime } from './configs/react.js'
import typescript from './configs/typescript.js'
import typescriptGuardrails from './configs/typescript-guardrails.js'
import untyped from './configs/untyped.js'
import vitest from './configs/vitest.js'
import * as presets from './presets.js'

export const configs = {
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
  react,
  typescript,
  typescriptGuardrails,
  untyped,
  vitest,
}

export { presets, monorepoPackages }
export * as files from './files.js'
export { scope, withPluginsEverywhere } from './utils.js'
export { atLevel, DEFAULT_WARN_RULES } from './levels.js'
export { default as prettierOptions } from './prettier-options.js'

export default /** @type {import('eslint').Linter.Config[]} */ (presets.reactApp())
