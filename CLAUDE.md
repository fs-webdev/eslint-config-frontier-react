# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A shared ESLint config package (`@fs/eslint-config-frontier-react`) consumed by FamilySearch frontier apps. `npm test` resolves every shareable config and snapshot-tests what consumers get (see below). CI runs on GitHub Actions (`.github/workflows/ci.yml`) and auto-publishes to the FamilySearch Artifactory npm registry on push to `master`.

## CI and validation

`.github/workflows/ci.yml` is a single `ci` job. PRs run `npm install` → `npm run lint` → `npm test`; pushes to `master` run those and then `npm run publish`.

`npm test` runs `scripts/validateConfigs.js`, then the snapshot tests in `test/`. `validateConfigs.js` runs `eslint --print-config` against every top-level `*.js` config, which makes ESLint fully resolve each one the way a consuming app does — catching unresolvable `extends`, unknown plugins, and typo'd rule names. It also fails a config that resolves to zero rules. Two details it handles that are easy to break:

- It symlinks the package into its own `node_modules/@fs/`, because `index.js` extends its siblings by package name (`@fs/eslint-config-frontier-react/react`), which otherwise only resolves downstream.
- Override-only configs (`json.js` → `*.json`, `typescript.js` → `*.ts?(x)`, `esx.js` via `src/**` in `index.js`) are resolved against several target paths, since a single `.js` path would report them as empty.

`test/snapshots.test.js` (`node:test`) lints the fixtures in `test/fixtures/` with the setups consumers use (`reactApp` is what @fs/react-scripts 8 extends; `nodeService` is the composition `node.js` documents) and stores, for every file shape in `test/probes.js` (paths that need not exist), plugin counts and the resolved rules (the full list for the baseline shape, then each other shape as a `+`/`-`/`~` diff against it, or in full when that is shorter, as for JSON files), as plain text in `test/snapshots.test.js.snapshot`, and the lint results in `test/lint-results.snapshot`. A rule change shows up there as a line diff under the shapes it affects. Add a shape to `probes.js` when a config starts treating a new kind of file differently. After an intended change, run `npm run test:update` and commit the snapshots. `test/README.md` explains the snapshots, probes and fixtures, and how to read a failure. The fixtures have no `node_modules`; `import/core-modules` marks the packages they import as installed.

Notes on the workflow itself: `npm install`, not `npm ci`, and no `cache: npm` — `package-lock.json` is gitignored here, and setup-node's npm cache hard-fails without a lockfile. setup-node has a `registry-url` and no `scope`, so every package installs through jfrog.

## Publishing

Pushing to `master` triggers the workflow's `Publish` step, which runs `npm run publish` (`npmPublish` from `@fs/npm-publisher`) authenticated with `secrets.NPM_PUBLISH_TOKEN`. Bump the version in `package.json` and add a CHANGELOG entry before merging.

This package requires Node 24: `engines.node` is `>=24` and `.nvmrc` is `24`. Node 24 is a company mandate, and it's also a real floor here — `eslint-plugin-jsdoc` uses the `v` regex flag, so `jsdoc.js` and `noFixRules.js` cannot load below Node 20 at all. Keep `.nvmrc` and `engines.node` in step if either moves.

## Config file architecture

Each file is a standalone shareable ESLint config that can be composed independently:

| File | Purpose |
|---|---|
| `index.js` | Default export — composes react + es6 + json + jest + cypress + dont-need-lodash + prettierSetup. Applies `esx` only to `src/**`. |
| `react.js` | Extends airbnb (with JSX), adds react-hooks plugin rules |
| `es6.js` | Extends airbnb-base + import/typescript, uses `@babel/eslint-parser` |
| `typescript.js` | Overrides for `*.ts?(x)` files only — applied on top of the base config, not standalone |
| `esx.js` | Restricts to ES2022 syntax via `eslint-plugin-es-x` — applied as an override to `src/**` in index.js |
| `jest.js` | Jest + jest-dom + testing-library rules |
| `cypress.js` | Cypress + mocha rules |
| `jsdoc.js` | Optional; consumers opt in explicitly |
| `prettierSetup.js` | Always last in extends — overrides formatting rules from everything before it |
| `prettierConfig.js` | Prettier rule values imported by prettierSetup.js |
| `noFixRules.js` | Uses `eslint-plugin-no-autofix` to make `prefer-const` non-auto-fixable |
| `dont-need-lodash.js` | `eslint-plugin-you-dont-need-lodash-underscore` rules |
| `json.js` | JSON file linting |

**Key constraint:** `prettierSetup` must always be the last entry in `extends` so it can override formatting rules from all other configs.

**TypeScript constraint:** `typescript.js` is not included in the default `index.js` because `@typescript-eslint` requires TypeScript to be installed in the consuming project. Consumers add it explicitly.

**`esx.js` placement:** Applied only to `src/**` (not test/config files) via the `overrides` in `index.js`, since it restricts to ES2022 and test/build tooling often uses newer syntax.

## Dependency model

Runtime `dependencies` are bundled (babel parser, typescript-eslint parser, airbnb config, prettier). ESLint plugins that consumers already have are `peerDependencies` — this avoids version conflicts when consumers bring their own plugin versions.
