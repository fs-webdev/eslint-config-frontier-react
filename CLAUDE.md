# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A shared ESLint package (`@fs/eslint-config-frontier-react`) of composable **flat configs** for FamilySearch frontier apps, services and tooling. ESM, ESLint 9 or 10, Node 22.22.2+ or 24.15+. CI runs on GitHub Actions (`.github/workflows/ci.yml`) and auto-publishes to the FamilySearch Artifactory npm registry on push to `master`.

## CI and validation

PRs run `npm install` → `npm run lint` → `npm test`; pushes to `master` also run `npm run publish`.

`npm test` (`node --test test/*.test.js`) loads every layer in `configs/` and every preset the way a consumer does, resolves them for every file shape in `test/probes.js` (paths that need not exist; the snapshot holds the full rule list for the baseline shape and a `+`/`-`/`~` diff against it for each other shape, or the full list when that is shorter, as for JSON files), and lints the fixtures in `test/fixtures/` (results in `test/lint-results.snapshot`). Add a shape to `probes.js` when a layer starts treating a new kind of file differently. `test/README.md` explains the snapshots, probes and fixtures, and how to read a failure. That catches typo'd rule names, plugins that don't load, and rules that crash on this ESLint version. The fixtures have no `node_modules`, so the test sets the Jest and React versions in `settings`.

`types/` is generated from the JSDoc by `npm run types` (`tsconfig.types.json`) and committed, so git installs get it; CI fails when it is stale, and `npm run types:check` type-checks `test/types/` as a TypeScript consumer would, including every public subpath. Describe a new layer in a JSDoc comment on a `const` that the file then exports, with a `Linter.Config[]` type on the value: the description then shows in editors and in its declaration, and without the type the declaration spells out every rule. A `compat` job runs `test/configs.test.js` on Node 22 with ESLint 9 and on Node 24 with ESLint 10 (not the snapshots: ESLint 10 changes some rules' default options).

`npm install`, not `npm ci`, and no `cache: npm` — `package-lock.json` is gitignored here.

## Publishing

Bump the version in `package.json` and add a CHANGELOG entry before merging; the push to `master` publishes.

## Architecture

- `configs/<layer>.js`: each exports an array of flat config objects, each with a `name` (`fs/<layer>/...`) and `files`, so layers compose in any order. `base` first, `prettier` last.
- `presets.js`: `reactApp()`, `nodeService({ tests })`, `tooling()`.
- `files.js`: shared globs; `utils.js`: `scope(layer, { files, ignores })` and `withPluginsEverywhere(name, layer)`, which every layer uses to register its plugins for all files (rules stay scoped), so consumers can set a layer's rules on any glob.
- `index.js`: exports `configs`, `presets`, `files`, `scope`, `prettierOptions`; default export is `reactApp()`.
- `RULES.md`: why each rule was kept, dropped, changed or added. Update it with every rule change.
- Every plugin is a runtime dependency. `@vitest/eslint-plugin` is pinned below 1.6.28, which needs TypeScript 6 and conflicts with typescript-eslint's `<6.1` range for TS 5 consumers.
