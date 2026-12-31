import lodash from 'eslint-plugin-you-dont-need-lodash-underscore'
import { CODE_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

/**
 * Suggests native replacements for lodash/underscore calls, except where the native version is missing or worse.
 */
const lodashConfig = /** @type {import('eslint').Linter.Config[]} */ (
  withPluginsEverywhere('fs/lodash', [
    {
      name: 'fs/lodash',
      files: CODE_FILES,
      plugins: { 'you-dont-need-lodash-underscore': lodash },
      rules: {
        ...lodash.configs.compatible.rules,
        'you-dont-need-lodash-underscore/chunk': 'off',
        'you-dont-need-lodash-underscore/clone-deep': 'off', // structuredClone isn't in every supported browser
        'you-dont-need-lodash-underscore/debounce': 'off',
        'you-dont-need-lodash-underscore/difference': 'off',
        'you-dont-need-lodash-underscore/extend': 'off',
        'you-dont-need-lodash-underscore/fromPairs': 'off',
        'you-dont-need-lodash-underscore/groupBy': 'off',
        'you-dont-need-lodash-underscore/intersection': 'off',
        'you-dont-need-lodash-underscore/maxBy': 'off',
        'you-dont-need-lodash-underscore/minBy': 'off',
        'you-dont-need-lodash-underscore/pickBy': 'off',
        'you-dont-need-lodash-underscore/sortBy': 'off',
        'you-dont-need-lodash-underscore/throttle': 'off',
      },
    },
  ])
)

export default lodashConfig
