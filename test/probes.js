// The file shapes the snapshot tests resolve a config for, one entry per situation where the rules can differ.
// The paths don't need to exist: ESLint resolves a config for any path, so a new shape costs one line here. The
// first entry is the baseline the others are compared with. `why` says what the shape stands for, so a reviewer can
// check the list against real repos.
export default [
  { path: 'src/index.js', why: 'Baseline: plain application code.' },
  { path: 'src/App.jsx', why: 'A React component in a .jsx file.' },
  { path: 'src/App.tsx', why: 'A React component in TypeScript.' },
  { path: 'src/util.ts', why: 'TypeScript without JSX.' },
  { path: 'src/types.d.ts', why: 'A type declaration file.' },
  { path: 'src/module.mjs', why: 'An explicit ES module.' },
  { path: 'src/legacy.cjs', why: 'An explicit CommonJS module.' },
  { path: 'src/App.test.js', why: 'A Jest or Vitest unit test.' },
  { path: 'src/App.test.tsx', why: 'A unit test in TypeScript with JSX.' },
  {
    path: 'src/setupTests.js',
    why: 'The Jest setup file @fs/react-scripts runs before every test.',
  },
  { path: 'src/__mocks__/api.js', why: 'A Jest manual mock.' },
  {
    path: 'src/App.spec.js',
    why: 'A `.spec` file, which can be a Cypress or a Vitest test.',
  },
  { path: 'src/App.cy.tsx', why: 'A Cypress component test.' },
  { path: 'cypress/e2e/login.cy.js', why: 'A Cypress end-to-end test.' },
  {
    path: 'cypress/support/commands.ts',
    why: 'Cypress support code that is not a test.',
  },
  { path: 'src/App.stories.tsx', why: 'A Storybook story.' },
  { path: '.storybook/main.js', why: 'Storybook configuration.' },
  { path: 'vite.config.mjs', why: 'A build tool config file.' },
  { path: 'eslint.config.js', why: "The repo's own ESLint config." },
  { path: 'scripts/build.js', why: 'A Node script in a front-end repo.' },
  { path: 'cypress/plugins/index.js', why: 'Cypress plugins file: runs in Node, not the browser.' },
  { path: 'src/setupProxy.js', why: "Create React App's dev-server proxy: runs in Node, only in development." },
  { path: 'server.js', why: "A Frontier app's Express server: runs in Node on Heroku." },
  { path: 'lib/handler.js', why: "Server-side code beside a Frontier app's server.js." },
  { path: 'src/globals.d.ts', why: 'A declaration file: types only, so it may import devDependencies.' },
  {
    path: 'test/login-spec.js',
    why: 'A top-level `test/` folder, where Tree repos keep WDIO acceptance tests.',
  },
  {
    path: 'tools/release.js',
    why: 'Code outside `src/` that is not a dev file (the ES2022 limit is for `src/`).',
  },
  { path: 'docs/example.js', why: 'Documentation code.' },
  { path: 'package.json', why: 'JSON.' },
  { path: 'tsconfig.json', why: 'JSON with comments.' },
  {
    path: '.vscode/settings.json',
    why: 'Editor settings, also JSON with comments.',
  },
  { path: 'dist/bundle.js', why: 'Build output: shows whether a config ignores it.' },
]
