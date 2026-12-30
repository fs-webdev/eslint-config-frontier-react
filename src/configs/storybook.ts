// Storybook stories (CSF) and Storybook's main config, with the plugin's recommended rules: they catch stories
// Storybook can't index, play functions that don't await their interactions, and addons that aren't installed.
//
// Not in `configs` or the presets: eslint-plugin-storybook is an optional peer whose major follows the repo's Storybook
// version, so a repo with stories installs the one that matches and imports this layer itself:
//
//   import storybook from '@fs/eslint-config-frontier-react/configs/storybook'
import type { ESLint, Linter } from 'eslint'
import storybook from 'eslint-plugin-storybook'
import { STORY_FILES } from '../files.ts'
import { withPluginsEverywhere } from '../utils.ts'

// eslint-plugin-storybook 0.12 types its rules with ESLint 8's rule context, which ESLint 9's `Plugin` type doesn't
// accept, so the plugin needs a cast to fit a `Linter.Config`. ESLint loads it as usual.
const storybookPlugin = storybook as unknown as ESLint.Plugin
// The plugin's recommended rules from one of its flat config blocks, minus eslint-plugin-import's rule: frontier
// registers import-x instead.
const recommendedRules = (name: string): Linter.RulesRecord =>
  Object.fromEntries(
    Object.entries(storybook.configs['flat/recommended'].find((config) => config.name === name)?.rules ?? {}).filter(
      (entry): entry is [string, Linter.RuleSeverity] => entry[1] !== undefined && !entry[0].startsWith('import/')
    )
  )

/**
 * Storybook stories (CSF) and Storybook's main config, with the plugin's recommended rules: they catch stories
 * Storybook can't index, play functions that don't await their interactions, and addons that aren't installed.
 */
const storybookConfig: Linter.Config[] = withPluginsEverywhere('fs/storybook', [
  {
    name: 'fs/storybook/stories',
    files: STORY_FILES,
    plugins: { storybook: storybookPlugin },
    rules: {
      ...recommendedRules('storybook:recommended:stories-rules'),
      'import-x/no-anonymous-default-export': 'off',
    },
  },
  {
    name: 'fs/storybook/main',
    files: ['**/.storybook/main.{js,cjs,mjs,ts}'],
    rules: recommendedRules('storybook:recommended:main-rules'),
  },
])

export default storybookConfig
