import storybook from 'eslint-plugin-storybook'
import { STORY_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

const [, stories, main] = storybook.configs['flat/recommended']

/**
 * Storybook stories (CSF) and Storybook's main config, with the plugin's recommended rules: they catch stories
 * Storybook can't index, play functions that don't await their interactions, and addons that aren't installed.
 */
const storybookConfig = withPluginsEverywhere('fs/storybook', [
  {
    name: 'fs/storybook/stories',
    files: STORY_FILES,
    plugins: { storybook },
    rules: {
      // The recommended set names eslint-plugin-import's rule; frontier registers import-x.
      ...Object.fromEntries(Object.entries(stories.rules ?? {}).filter(([rule]) => !rule.startsWith('import/'))),
      'import-x/no-anonymous-default-export': 'off',
    },
  },
  { name: 'fs/storybook/main', files: ['**/.storybook/main.{js,cjs,mjs,ts}'], rules: main.rules },
])

export default storybookConfig
