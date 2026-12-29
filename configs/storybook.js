// Storybook stories (CSF) and Storybook's main config, with the plugin's recommended rules: they catch stories
// Storybook can't index, play functions that don't await their interactions, and addons that aren't installed.
//
// Not in `configs` or the presets: eslint-plugin-storybook is an optional peer whose major follows the repo's Storybook
// version, so a repo with stories installs the one that matches and imports this layer itself:
//
//   import storybook from '@fs/eslint-config-frontier-react/configs/storybook'
import storybook from 'eslint-plugin-storybook'
import { STORY_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

const [, stories, main] = storybook.configs['flat/recommended']
// The recommended set names eslint-plugin-import's rule; frontier registers import-x.
const { 'import/no-anonymous-default-export': _, ...storyRules } = stories.rules

export default withPluginsEverywhere('fs/storybook', [
  {
    name: 'fs/storybook/stories',
    files: STORY_FILES,
    plugins: { storybook },
    rules: { ...storyRules, 'import-x/no-anonymous-default-export': 'off' },
  },
  { name: 'fs/storybook/main', files: ['**/.storybook/main.{js,cjs,mjs,ts}'], rules: main.rules },
])
