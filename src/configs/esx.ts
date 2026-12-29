import esX from 'eslint-plugin-es-x'
import { CODE_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

/**
 * Keeps shipped browser code to ES2022 syntax and APIs, which is what @fs/react-scripts targets. Presets apply it to
 * `src/**` only; tests and tooling run on newer runtimes.
 */
const esxConfig = /** @type {import('eslint').Linter.Config[]} */ (
  withPluginsEverywhere('fs/esx', [
    { ...esX.configs['flat/restrict-to-es2022'], name: 'fs/esx/syntax', files: CODE_FILES },
    { ...esX.configs['flat/restrict-to-es2022-intl-api'], name: 'fs/esx/intl', files: CODE_FILES },
    {
      name: 'fs/esx/rules',
      files: CODE_FILES,
      rules: { 'es-x/no-array-prototype-toreversed': 'off' }, // polyfilled in @fs/react-scripts
    },
  ])
)

export default esxConfig
