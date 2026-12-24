// Runs Prettier as a lint rule on code files and turns off every rule that fights it. Compose last. JSON is left
// to the repo's own Prettier run, as in 11.x.
import prettierRecommended from 'eslint-plugin-prettier/recommended'
import { CODE_FILES } from '../files.js'
import prettierOptions from '../prettier-options.js'
import { withPluginsEverywhere } from '../utils.js'

export default withPluginsEverywhere('fs/prettier', [
  {
    ...prettierRecommended,
    name: 'fs/prettier',
    files: CODE_FILES,
    rules: { ...prettierRecommended.rules, 'prettier/prettier': ['warn', prettierOptions] },
  },
])
