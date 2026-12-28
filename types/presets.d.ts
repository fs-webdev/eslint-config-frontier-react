/**
 * A Create React App app built with @fs/react-scripts (React 17/18): browser code in `src/`, Jest unit tests,
 * Cypress component tests.
 * @param {{ jsxRuntime?: 'classic' | 'automatic', level?: 'default' | 'strict' }} [options] - The JSX transform:
 *   `'classic'` (default; tsconfig `"jsx": "react"`, files import React) or `'automatic'` (`"jsx": "react-jsx"`);
 *   and the strictness level.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactApp({
  jsxRuntime,
  level,
}?: {
  jsxRuntime?: 'classic' | 'automatic'
  level?: 'default' | 'strict'
}): import('eslint').Linter.Config[]
/**
 * A monorepo of React packages such as zion (nx, lerna or npm workspaces): the reactApp layers with the ES2022 limit
 * on each package's `src/`, plus a no-extraneous-dependencies check per package against that package's own
 * package.json.
 * @param {{ root: string, packagesDir?: string, extraDevFiles?: Record<string, string[]>, jsxRuntime?: 'classic' | 'automatic', level?: 'default' | 'strict' }} options
 *   `root` is the monorepo root (`import.meta.dirname`); the rest as in `monorepoPackages` and `reactApp`.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function reactMonorepo({
  jsxRuntime,
  level,
  ...packageOptions
}: {
  root: string
  packagesDir?: string
  extraDevFiles?: Record<string, string[]>
  jsxRuntime?: 'classic' | 'automatic'
  level?: 'default' | 'strict'
}): import('eslint').Linter.Config[]
/**
 * A Vite React app or library (React 18+, automatic JSX transform, Vitest).
 * @param {{ level?: 'default' | 'strict' }} [options] - The strictness level.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function viteApp({ level }?: { level?: 'default' | 'strict' }): import('eslint').Linter.Config[]
/**
 * A Node service, CLI or GitHub Action written in TypeScript or JavaScript, tested with vitest (pass
 * `{ tests: 'jest' }` for Jest, or `{ tests: 'none' }`).
 * @param {{ tests?: 'vitest' | 'jest' | 'none', level?: 'default' | 'strict' }} [options] - Which unit-test layer
 *   to include, and the strictness level.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function nodeService({
  tests,
  level,
}?: {
  tests?: 'vitest' | 'jest' | 'none'
  level?: 'default' | 'strict'
}): import('eslint').Linter.Config[]
/**
 * Config files, scripts and other build tooling in any repo: Node globals, no type information needed.
 * @returns {import('eslint').Linter.Config[]} The preset.
 */
export function tooling(): import('eslint').Linter.Config[]
