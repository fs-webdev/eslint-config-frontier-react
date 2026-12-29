export namespace configs {
  export { base }
  export { browser }
  export { cypress }
  export { esx }
  export { guardrails }
  export { jest }
  export { jsdoc }
  export { json }
  export { jsxRuntime }
  export { lodash }
  export { node }
  export { prettier }
  export { react }
  export { typescript }
  export { typescriptGuardrails }
  export { untyped }
  export { vitest }
}
export * as files from './files.js'
export { default as prettierOptions } from './prettier-options.js'
declare const _default: import('eslint').Linter.Config[]
export default _default
import base from './configs/base.js'
import browser from './configs/browser.js'
import cypress from './configs/cypress.js'
import esx from './configs/esx.js'
import guardrails from './configs/guardrails.js'
import jest from './configs/jest.js'
import jsdoc from './configs/jsdoc.js'
import json from './configs/json.js'
import { jsxRuntime } from './configs/react.js'
import lodash from './configs/lodash.js'
import node from './configs/node.js'
import prettier from './configs/prettier.js'
import react from './configs/react.js'
import typescript from './configs/typescript.js'
import typescriptGuardrails from './configs/typescript-guardrails.js'
import untyped from './configs/untyped.js'
import vitest from './configs/vitest.js'
import * as presets from './presets.js'
import monorepoPackages from './configs/monorepo.js'
export { presets, monorepoPackages }
export { scope, withPluginsEverywhere } from './utils.js'
export { atLevel, DEFAULT_WARN_RULES } from './levels.js'
