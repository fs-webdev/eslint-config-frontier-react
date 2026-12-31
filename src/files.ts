// File globs shared by every layer, exported so consumers and @fs/eslint-config-tree scope their own
// additions to exactly the same files.

export const JS_FILES = ['**/*.{js,jsx,mjs,cjs}']
export const TS_FILES = ['**/*.{ts,tsx,mts,cts}']
export const CODE_FILES = [...JS_FILES, ...TS_FILES]
export const JSX_FILES = ['**/*.{jsx,tsx}']

export const JEST_FILES = [
  '**/*.test.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
  '**/setupTests.{js,ts,jsx,tsx}',
  '**/__mocks__/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
]
export const VITEST_FILES = ['**/*.test.{js,jsx,mjs,cjs,ts,tsx,mts,cts}', '**/*.spec.{js,jsx,mjs,cjs,ts,tsx,mts,cts}']
/**
 * `*.spec.*` is Cypress in reactApp and Vitest in the presets without Cypress: no preset has both layers.
 */
export const CYPRESS_FILES = ['**/*.cy.{js,jsx,ts,tsx}', '**/*.spec.{js,jsx,ts,tsx}', 'cypress/**/*.{js,jsx,ts,tsx}']
export const STORY_FILES = ['**/*.stories.{js,jsx,ts,tsx}']
// WebdriverIO acceptance suites: the default for `configs/wdio`. A top-level `test/` only: a recursive glob would also
// match unit tests in a `test/` folder under `src/`.
export const WDIO_FILES = ['test/**']

/**
 * Files in a front-end repo that run in Node: build and tool config, Storybook's config, scripts and CRA's dev-server
 * proxy (`src/setupProxy.js`). Recursive, so a monorepo's packages/<name>/.storybook/ and packages/<name>/scripts/
 * count too.
 */
export const NODE_TOOLING_FILES = [
  '**/*.config.{js,mjs,cjs,ts,mts,cts}',
  '**/.storybook/**',
  '**/scripts/**',
  '**/cypress/plugins/**',
  '**/setupProxy.{js,ts}',
]

/**
 * Files that only run at dev or build time, so they may import devDependencies.
 */
export const DEV_FILES = [
  ...JEST_FILES,
  ...VITEST_FILES,
  ...CYPRESS_FILES,
  ...STORY_FILES,
  '**/*.config.{js,mjs,cjs,ts,mts,cts}',
  '.storybook/**',
  '**/demo/**',
  '**/docs/**',
  '**/fixtures/**',
  '**/__fixtures__/**',
  '**/__mocks__/**',
  'scripts/**',
  'test/**',
  '**/setupProxy.{js,ts}',
  '**/*.d.ts', // declarations never run
]

export const JSON_FILES = ['**/*.json']
export const JSONC_FILES = ['**/tsconfig*.json', '**/jsconfig*.json', '.vscode/**/*.json', '**/*.jsonc']

export const DEFAULT_IGNORES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
  '**/storybook-static/**',
  '**/package-lock.json',
]

// What @fs/react-scripts adds to an app that isn't the app's own code: CRA's service-worker registration boilerplate,
// and the Cypress, Jest and merged coverage `fr-test` writes (ESLint 9 doesn't read .gitignore).
export const CRA_IGNORES = ['src/serviceWorker.{js,ts}', 'coverage-*/**', '.nyc_output/**', 'reports/**']

// The server side of a Frontier app, which runs in Node on Heroku: the root `index.js` that starts it, `server.js`, and
// the `lib/` and `bin/` folders beside them. Root-level only: everything under `src/` runs in the browser.
export const CRA_SERVER_FILES = ['index.{js,mjs,cjs}', 'server.{js,mjs,cjs}', 'lib/**', 'bin/**']

// What an Arches service (made with create-arches-app) has that isn't its own code to lint: the Nextra docs site in
// `docs/` (a Next app with its own package.json), and in the `src/types/` package it publishes, the JavaScript and
// declarations `tsc` writes beside the sources and graphql-codegen's schema types.
export const ARCHES_IGNORES = ['docs/**', 'src/types/*.{js,d.ts}', 'src/types/GraphQLSchemaTypes.ts']

// An Arches service's acceptance suites: a `test/` package of its own, run with Vitest (`*-spec.ts`, Vitest globals).
export const ARCHES_ACCEPTANCE_FILES = ['test/**']

// node:test suites for CI scripts that run without `npm ci` (such as the blueprint drift check), so not Vitest.
export const ARCHES_NODE_TEST_FILES = ['scripts/test/**']

// What an Arches monorepo (fs-webdev/arches) has that isn't its own code to lint: the Next docs site's build output and
// generated types, and create-arches-app's templates, which the services it makes lint themselves.
export const ARCHES_MONOREPO_IGNORES = [
  '.next/**',
  '.turbo/**',
  '**/.turbo/**',
  'docs-dist/**',
  'next-env.d.ts',
  'packages/create-arches-app/templates/**',
]

/**
 * Code in an Arches monorepo that runs in the browser besides its JSX files: the root Next docs app (`app/`,
 * `mdx-components`) and the packages' client entry points (`client/`, `client.ts`, `next-client.tsx`, `client-init.ts`).
 */
export const ARCHES_CLIENT_FILES = [
  'app/**',
  'mdx-components.{js,jsx,ts,tsx}',
  '**/client/**',
  '**/client.{js,jsx,ts,tsx}',
  '**/*-client.{js,jsx,ts,tsx}',
  '**/client-*.{js,jsx,ts,tsx}',
]
