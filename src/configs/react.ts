import type { ESLint, Linter } from 'eslint'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import noUnneededEffect from 'eslint-plugin-react-you-might-not-need-an-effect'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import zion from '@fs/eslint-plugin-zion'
import { CODE_FILES, CYPRESS_FILES, JEST_FILES, VITEST_FILES } from '../files.ts'
import { withPluginsEverywhere } from '../utils.ts'
import { restrictedSyntax } from './base.ts'

// eslint-plugin-react-hooks nests its flat configs under `configs.flat`, which ESLint 9's `Plugin` type doesn't allow,
// so the plugin needs a cast to fit a `Linter.Config`. ESLint loads it as usual.
const reactHooksPlugin = reactHooks as unknown as ESLint.Plugin

/**
 * For the automatic JSX transform (`"jsx": "react-jsx"`, React 19 apps): turns off the React-in-scope rules. Compose
 * after `react`.
 */
export const jsxRuntime: Linter.Config[] = [
  { ...react.configs.flat['jsx-runtime'], name: 'fs/react/jsx-runtime', files: CODE_FILES },
]

// One way to reach React's API, so code reads the same everywhere: named imports, not the `React.` namespace (types,
// values and `<React.Fragment>`).
const reactNamespace = [
  'TSQualifiedName[left.name="React"]',
  'MemberExpression[object.name="React"]',
  'JSXMemberExpression[object.name="React"]',
].map((selector) => ({
  selector,
  message: "Import it from 'react' instead (`import { useState, type ReactNode } from 'react'`), not `React.X`.",
}))

/**
 * React components: eslint-plugin-react, react-hooks, jsx-a11y (strict) and the zion RTL rule. RULES.md says why each
 * rule is set.
 *
 * This layer assumes the classic JSX transform, where every file with JSX imports React: that is what zion and the
 * apps extending `@fs/zion-global-types/tsconfig.base.json` (`"jsx": "react"`) use. Add `jsxRuntime` after it for the
 * automatic transform (`"jsx": "react-jsx"`, React 19 apps), which turns off the React-in-scope rules.
 */
const reactConfig: Linter.Config[] = withPluginsEverywhere('fs/react', [
  { ...react.configs.flat.recommended, name: 'fs/react/recommended', files: CODE_FILES },
  { ...jsxA11y.flatConfigs.strict, name: 'fs/react/jsx-a11y', files: CODE_FILES },
  {
    // Test files define components inline, as `jest.mock()` factories and wrappers, where a display name adds nothing.
    name: 'fs/react/tests',
    files: [...JEST_FILES, ...VITEST_FILES, ...CYPRESS_FILES],
    rules: { 'react/display-name': 'off' },
  },
  {
    name: 'fs/react/rules',
    files: CODE_FILES,
    plugins: {
      'react-hooks': reactHooksPlugin,
      'react-you-might-not-need-an-effect': noUnneededEffect,
      '@fs/zion': zion,
    },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    settings: { react: { version: 'detect' } },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // The React Compiler's checks, which don't need the compiler itself: state set in effects and render,
      // refs read during render, impure render, mutated props and state, components defined inside components.
      // These are the effect and state mistakes generated React code makes most.
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/set-state-in-render': 'error',
      'react-hooks/refs': 'error',
      'react-hooks/purity': 'error',
      'react-hooks/immutability': 'error',
      'react-hooks/globals': 'error',
      'react-hooks/static-components': 'error',
      'react-hooks/use-memo': 'error',
      'react-hooks/error-boundaries': 'error',
      // "You might not need an effect": derived state, chained updates and event logic written as effects.
      ...Object.fromEntries(
        Object.keys(noUnneededEffect.configs.recommended.rules ?? {}).map((rule) => [rule, 'error'])
      ),

      'react/prop-types': 'off',
      'react/no-unknown-property': 'off', // custom props for css (is-desktop) and layout parents (columns, growX)
      'react/button-has-type': 'error',
      'react/hook-use-state': 'warn',
      'react/jsx-boolean-value': ['error', 'never'],
      'react/jsx-curly-brace-presence': ['error', { props: 'never', children: 'never' }],
      'react/jsx-fragments': ['error', 'syntax'],
      'react/jsx-no-bind': [
        'error',
        {
          ignoreRefs: true,
          allowArrowFunctions: true,
          allowFunctions: true,
          allowBind: false,
          ignoreDOMComponents: true,
        },
      ],
      'react/jsx-no-constructed-context-values': 'error',
      'react/jsx-no-script-url': 'error',
      'react/jsx-no-useless-fragment': ['error', { allowExpressions: true }],
      'react/jsx-pascal-case': ['error', { allowAllCaps: true }],
      'react/no-array-index-key': 'warn',
      'react/no-danger': 'warn',
      'react/no-invalid-html-attribute': 'error',
      'react/no-this-in-sfc': 'error',
      'react/no-unstable-nested-components': 'error',
      'react/self-closing-comp': 'error',

      'jsx-a11y/label-has-associated-control': ['error', { assert: 'either' }],
      // airbnb's options. A component's `autoFocus` (a dialog moving focus in as it opens) isn't the DOM attribute.
      'jsx-a11y/no-autofocus': ['error', { ignoreNonDOM: true }],
      // Only click and key handlers make an element interactive; hover, focus and drag handlers don't.
      'jsx-a11y/no-static-element-interactions': [
        'error',
        { handlers: ['onClick', 'onMouseDown', 'onMouseUp', 'onKeyPress', 'onKeyDown', 'onKeyUp'] },
      ],
      'jsx-a11y/no-noninteractive-element-interactions': [
        'error',
        { handlers: ['onClick', 'onMouseDown', 'onMouseUp', 'onKeyPress', 'onKeyDown', 'onKeyUp'] },
      ],
      'jsx-a11y/no-noninteractive-element-to-interactive-role': [
        'error',
        {
          ul: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
          ol: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
          li: ['menuitem', 'option', 'row', 'tab', 'treeitem'],
          table: ['grid'],
          td: ['gridcell'],
        },
      ],

      '@fs/zion/logical-over-directional': 'warn',
      // Classic-JSX files still import React itself for the transform; only the `React.` namespace is banned.
      'no-restricted-syntax': ['error', ...restrictedSyntax, ...reactNamespace],
    },
  },
])

export default reactConfig
