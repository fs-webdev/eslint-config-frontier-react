/**
 * For the automatic JSX transform (`"jsx": "react-jsx"`, React 19 apps): turns off the React-in-scope rules. Compose
 * after `react`.
 */
export const jsxRuntime: import('eslint').Linter.Config[]
export default reactConfig
/**
 * React components: eslint-plugin-react, react-hooks, jsx-a11y (strict) and the zion RTL rule. The airbnb react rules
 * for prop-types and class components are gone; the ones kept are listed in RULES.md.
 *
 * This layer assumes the classic JSX transform, where every file with JSX imports React: that is what zion and the
 * apps extending `@fs/zion-global-types/tsconfig.base.json` (`"jsx": "react"`) use. Add `jsxRuntime` after it for the
 * automatic transform (`"jsx": "react-jsx"`, React 19 apps), which turns off the React-in-scope rules.
 */
declare const reactConfig: import('eslint').Linter.Config[]
