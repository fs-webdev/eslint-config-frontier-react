import type { Linter } from 'eslint'
import testSelectors from 'eslint-plugin-test-selectors'
import { CODE_FILES, DEV_FILES } from '../files.ts'
import { withPluginsEverywhere } from '../utils.ts'

const ELEMENTS = ['anchor', 'button', 'input', 'onChange', 'onClick', 'onKeyDown', 'onKeyUp', 'onSubmit']
const testSelector: Linter.RuleEntry = [
  'error',
  'always',
  { ignoreDisabled: false, ignoreReadonly: false, testAttribute: 'data-testid' },
]

/**
 * Interactive elements carry a `data-testid` (Testing Library's name for it), so acceptance tests can select them
 * without depending on markup or copy. Not in the presets: whether every button needs one is an app's choice, so an
 * app adds this layer itself. Under `fs/guardrails/`, so `atLevel` warns at default and errors at strict.
 */
const testSelectorsConfig: Linter.Config[] = withPluginsEverywhere('fs/guardrails/test-selectors', [
  {
    name: 'fs/guardrails/test-selectors',
    files: CODE_FILES, // CRA apps write JSX in .js files
    ignores: DEV_FILES,
    plugins: { 'test-selectors': testSelectors },
    rules: Object.fromEntries(ELEMENTS.map((element) => [`test-selectors/${element}`, testSelector])),
  },
])

export default testSelectorsConfig
