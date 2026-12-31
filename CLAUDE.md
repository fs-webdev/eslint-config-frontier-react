# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A shared ESLint package (`@fs/eslint-config-frontier-react`) of composable **flat configs** for FamilySearch frontier apps, services and tooling. ESM, ESLint 9 or 10, Node 22.22.2+ or 24.15+. CI runs on GitHub Actions (`.github/workflows/ci.yml`) and auto-publishes to the FamilySearch Artifactory npm registry on push to `master`.

## CI and validation

PRs run `npm ci` (which builds `dist/`) → `npm run lint` → `npm run check-types` → `npm test`; pushes to `master` also run `npm run publish`.

`npm test` builds `dist/` and runs `node --test test/*.test.js`, which loads every layer in `src/configs/` and every preset the way a consumer does, resolves them for every file shape in `test/probes.js` (paths that need not exist; the snapshot holds the full rule list for the baseline shape and a `+`/`-`/`~` diff against it for each other shape, or the full list when that is shorter, as for JSON files), and lints the fixtures in `test/fixtures/` (results in `test/lint-results.snapshot`). Add a shape to `probes.js` when a layer starts treating a new kind of file differently. `test/README.md` explains the snapshots, probes and fixtures, and how to read a failure. That catches typo'd rule names, plugins that don't load, and rules that crash on this ESLint version. The fixtures have no `node_modules`, so the test sets the Jest and React versions in `settings`.

The source is TypeScript in `src/`. `npm run build` (`tsconfig.build.json`) compiles it to `dist/`, JavaScript and declarations, which is what `exports` points at and what the tests import through the package name. `dist/` is gitignored: `prepare` builds it, and npm runs `prepare` when it installs a git dependency, so branch installs get it too. Imports use `.ts` extensions, so Node runs `src/` as is (this repo's eslint.config.js and Prettier config load it without a build), and tsc rewrites them to `.js` in `dist/`; that also means only erasable syntax (no enums or namespaces). `npm run check-types` checks `src/` and the tests, and `npm run check-types:built-package` type-checks `test/types/` as a TypeScript consumer would, including every public subpath. Describe a new layer in a doc comment on a `const` typed `Linter.Config[]` that the file then exports: the description then shows in editors and in its declaration, and without the type the declaration spells out every rule. A `compat` job runs `test/configs.test.js` on Node 22 with ESLint 9 and on Node 24 with ESLint 10 (not the snapshots: ESLint 10 changes some rules' default options).

`package-lock.json` is committed so CI is reproducible and dependency updates show up as a diff. It doesn't pin anything for consumers: npm ignores a dependency's lockfile, so they get the ranges in `package.json`. Lockfile entries must resolve through jfrog, not `registry.npmjs.org`.

## Publishing

Bump the version in `package.json` and add a CHANGELOG entry before merging; the push to `master` publishes.

## Architecture

- `src/configs/<layer>.ts`: each exports an array of flat config objects, each with a `name` (`fs/<layer>/...`) and `files`, so layers compose in any order. `base` first, `prettier` last.
- `src/presets.ts`: `reactApp()`, `reactMonorepo()`, `viteApp()`, `nodeService({ tests })`, `archesService()`, `archesMonorepo({ root })`, `tooling()`.
- `src/files.ts`: shared globs; `src/utils.ts`: `scope(layer, { files, ignores })` and `withPluginsEverywhere(name, layer)`, which every layer uses to register its plugins for all files (rules stay scoped), so consumers can set a layer's rules on any glob.
- `src/index.ts`: exports `configs`, `presets`, `files`, `scope`, `prettierOptions`; default export is `reactApp()`.
- `RULES.md`: why each rule was kept, dropped, changed or added. Update it with every rule change.
- Every plugin is a runtime dependency, except eslint-plugin-storybook and eslint-plugin-wdio: optional peers behind the opt-in `configs/storybook` and `configs/wdio` subpaths, since their majors follow the repo's Storybook and WebdriverIO (eslint-plugin-wdio is capped at 9.x: 10.x needs ESLint 10 and drops `configs.recommended`). `@vitest/eslint-plugin` is pinned below 1.6.28, which needs TypeScript 6 and conflicts with typescript-eslint's `<6.1` range for TS 5 consumers.
