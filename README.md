# @fs/eslint-config-frontier-react

Composable [ESLint flat configs](https://eslint.org/docs/latest/use/configure/configuration-files) for FamilySearch
frontier apps, Node services, GitHub Actions, tests and tooling. Requires ESLint 9.39+ or 10, and Node 22.22.2+ or
24.15+. Written in TypeScript and published as JavaScript with declarations, so an `eslint.config.ts` type-checks.

**CRA apps need a matching @fs/react-scripts.** @fs/react-scripts 8.x lints inside webpack with ESLint 8 and
extends this package's eslintrc files, which 12.0 removes. Until a release allows 12.0, turn the webpack lint step off
(see [Moving from 11](#moving-from-11)).

12.0 replaces the eslintrc configs built on `eslint-config-airbnb`, which hasn't been released since 2021 and
blocks ESLint 9. The rules that were kept, dropped and added are listed in [RULES.md](RULES.md).

## Usage

```js
// eslint.config.mjs in a React app
import { defineConfig } from 'eslint/config'
import { presets } from '@fs/eslint-config-frontier-react'

export default defineConfig([
  ...presets.reactApp(),
  // your own entries last
])
```

Give your own entries `files`. An entry without it applies to every file, so a rule you turn on there also overrides
the relaxations the layers make for tests, stories and tooling files. The globs the layers use are exported:

```js
import { files } from '@fs/eslint-config-frontier-react'

export default defineConfig([...presets.reactApp(), { files: files.CODE_FILES, rules: { 'no-console': 'off' } }])
```

Every plugin is a dependency of this package, so a repo installs only `eslint`, this package and `typescript` 5.x or
6.0 (typescript-eslint loads it whenever the package is imported, even for JavaScript-only presets).

### Presets

| Preset                             | For                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `presets.reactApp({ jsxRuntime })` | Create React App apps on @fs/react-scripts (about 100 repos): browser code, Jest, Cypress, ES2022 in `src/`. `jsxRuntime` is `'classic'` (default: tsconfig `"jsx": "react"`, files import React) or `'automatic'`                                                                                                                                                                                   |
| `presets.reactMonorepo({ root })`  | Monorepos of React packages such as zion: `reactApp`, with the ES2022 limit on each package's `src/`, plus a dependency check per package against its own package.json. `root` is `import.meta.dirname`                                                                                                                                                                                              |
| `presets.viteApp()`                | Vite React apps (React 18+): automatic JSX, Vitest                                                                                                                                                                                                                                                                                                                                                   |
| `presets.nodeService({ tests })`   | Node services, CLIs and GitHub Actions; `tests` is `'vitest'` (default), `'jest'` or `'none'`                                                                                                                                                                                                                                                                                                        |
| `presets.archesService()`          | Arches services made with create-arches-app, such as tree-arches: `nodeService`, plus Vitest rules and globals for the acceptance suites in `test/` (whatever their names), node:test suites in `scripts/test/` kept off Vitest, relative imports of the `src/types/` package allowed, and the `docs/` Next site and generated `src/types/` files ignored. `acceptanceTests` takes other suite globs |
| `presets.archesMonorepo({ root })` | The Arches framework monorepo (fs-webdev/arches): `nodeService` on every package, React rules (automatic JSX) and browser globals on JSX files, client entry points (`client/`, `client.ts`, `*-client.tsx`) and the root Next docs app, and a dependency check per package against its own package.json. `clientFiles` takes other client globs                                                     |
| `presets.tooling()`                | Config files and scripts in any repo, no type information                                                                                                                                                                                                                                                                                                                                            |

### Strictness levels

Every preset except `tooling` takes `level`:

- `'default'`: adoptable without a cleanup sprint. Rules that catch real bugs are errors; the AI guardrails, the
  React Compiler checks and the stricter type-checked rules are warnings (`DEFAULT_WARN_RULES` in `src/levels.ts`).
  Run CI with `--max-warnings <today's count>` and lower it over time.
- `'strict'`: errors only. Those rules and every other warning become errors, except `no-warning-comments` and the
  JSDoc rules. Where repos should end up, and what agents need, since a zero exit code is how an
  agent knows it's done and agents ignore warnings. To adopt it without fixing everything first:

  ```bash
  npx eslint . --fix            # autofix first, so nothing fixable gets frozen
  npx eslint . --suppress-all   # writes eslint-suppressions.json; commit it
  ```

  CI then fails only on new violations. When code gets fixed, `eslint --prune-suppressions` shrinks the file (ESLint
  exits non-zero while there are suppressions left to prune). A few things keep the file right:
  - Run both commands once, from the repo root: the file's paths are relative to the working directory, so running
    them per package or through `xargs` writes partial files.
  - Install every workspace's and test suite's dependencies first. A missing package turns into
    `import-x/no-unresolved` errors that get frozen and then vanish on CI.
  - Prune on commit, so fixed code doesn't leave stale entries. With lint-staged, run
    `eslint --fix --prune-suppressions` on staged files and `git add eslint-suppressions.json` after it. A hook that runs
    `--fix` also autofixes suppressed errors in the files it touches.
  - Add `eslint-suppressions.json` to `.prettierignore`, and in a monorepo give it no owner in CODEOWNERS so every
    team can update it.

`atLevel(configs, level)` applies a level to your own list of layers.

### Layers

Presets are arrays of these layers, exported from `configs` (or `@fs/eslint-config-frontier-react/configs/<name>`).
Build your own list when no preset fits. Keep `base` first and `prettier` after the other layers, except `untyped`,
which goes at the very end when you use it.

| Layer                  | What it adds                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `base`                 | `@eslint/js` recommended, kept airbnb rules, `import-x`, eslint-comments; default ignores                                                         |
| `browser`              | Browser globals, confusing-globals guard, extensionless imports                                                                                   |
| `createReactApp`       | What `@fs/react-scripts` adds: skips CRA's `src/serviceWorker` and test coverage output, and defines `process` (for `process.env`) in `src/`      |
| `node`                 | Node globals, `console` allowed                                                                                                                   |
| `typescript`           | typescript-eslint `strictTypeChecked` + `stylisticTypeChecked` for `*.ts(x)`, via the project service                                             |
| `react`                | eslint-plugin-react, react-hooks, jsx-a11y (strict), zion's `logical-over-directional`                                                            |
| `guardrails`           | Rules aimed at AI-written code: size limits                                                                                                       |
| `quality`              | Promise misuse and SonarJS's dead- or confusing-code rules; in every preset but `tooling`, warnings by default and errors at `strict`             |
| `typescriptGuardrails` | The same for TypeScript files: no `any`, no non-null or object-literal assertions, floating promises, deprecated APIs. Compose after `typescript` |
| `esx`                  | ES2022 syntax and API limit for shipped browser code                                                                                              |
| `lodash`               | Native replacements for lodash calls                                                                                                              |
| `jest` / `vitest`      | Unit-test rules (pick one): Jest for `*.test.*`, `setupTests.*` and `__mocks__/`; Vitest for `*.test.*` and `*.spec.*`                            |
| `cypress`              | Cypress and mocha structure rules for `*.cy.*`, `*.spec.*` and `cypress/`                                                                         |
| `json`                 | JSON, and JSONC for tsconfig and editor settings                                                                                                  |
| `jsdoc`                | Optional JSDoc checks for JavaScript                                                                                                              |
| `testSelectors`        | A `data-testid` on interactive elements, outside tests and stories. Not in the presets: an app adds it when its acceptance tests select by it     |
| `prettier`             | Turns off the ESLint rules that conflict with Prettier (`eslint-config-prettier`)                                                                 |
| `untyped`              | Opt-out: turns off the rules that need type information, for repos too large to type-check. Add it last                                           |

Two layers sit outside `configs` and the presets, because their plugins are optional peers whose major follows a tool
the repo pins; a repo that uses the tool installs the matching plugin version and adds the layer itself:

- `configs/storybook`: eslint-plugin-storybook's rules for `*.stories.*` and `.storybook/main.*`.
- `configs/wdio`: WebdriverIO acceptance suites (eslint-plugin-wdio 9, mocha structure, chai-friendly, Node and Mocha
  globals). The default export covers `test/**`; `wdioFor(globs)` covers other folders. Pass the same globs to the
  preset's `acceptanceTests` option so its Jest, Vitest and Cypress layers stay off the suites. With the `untyped`
  layer, use `wdioFor(globs, { typed: false })`: TypeScript suites then keep `wdio/await-expect` instead of the
  type-aware `wdio/no-floating-promise`.

```js
import storybook from '@fs/eslint-config-frontier-react/configs/storybook'
import wdio from '@fs/eslint-config-frontier-react/configs/wdio'
import { WDIO_FILES } from '@fs/eslint-config-frontier-react/files'

export default defineConfig([...presets.reactApp({ acceptanceTests: WDIO_FILES }), ...storybook, ...wdio])
```

`files` exports the globs the layers use, and `scope(layer, { files, ignores })` narrows a layer to part of a repo:

```js
import { configs, scope } from '@fs/eslint-config-frontier-react'

export default [
  ...configs.base,
  ...scope(configs.jest, { ignores: ['test/**'] }), // Jest files outside the acceptance tests
]
```

### TypeScript

The `typescript` layer reads types through the project service, which finds each file's nearest `tsconfig.json`.
Set `tsconfigRootDir` in your config when ESLint runs from another folder, and list files no tsconfig includes in
`projectService.allowDefaultProject`:

```js
{
  languageOptions: {
    parserOptions: {
      projectService: { allowDefaultProject: ['*.config.ts'] },
      tsconfigRootDir: import.meta.dirname,
    },
  },
}
```

ESLint doesn't report TypeScript's own errors, and the layer turns off the `import-x` checks TypeScript covers
(unresolved modules, missing named and default exports), so run `tsc --noEmit` in CI as well.

### Prettier

Prettier runs on its own, not through ESLint: the `prettier` layer only turns off the ESLint rules that would fight
it. On zion that makes `eslint` 27% faster (674 s → 489 s) for the same findings, and `prettier --check` takes 93 s
as a separate CI job. Prettier is an optional peer of this package, so each repo installs it itself:

```jsonc
// package.json
"prettier": "@fs/eslint-config-frontier-react/prettier-options",
"devDependencies": { "prettier": "^3.6.2" },
"scripts": {
  "lint": "eslint . --concurrency auto",
  "format": "prettier --write .",
  "format:check": "prettier --check ."
},
"lint-staged": { "*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}": ["eslint --fix", "prettier --write"], "*.{json,md,css,scss,yml}": "prettier --write" }
```

Run `lint` and `format:check` as separate CI steps (or jobs, so they run in parallel). The shared options are
`printWidth` 120, single quotes, no semicolons and `es5` trailing commas.

## Moving from 11

1. Install `eslint@^9.39.0` and this package as devDependencies, and replace `eslintConfig`, `eslintIgnore` and any
   `.eslintrc*` or `.eslintignore` with an `eslint.config.mjs` that spreads a preset.
2. CRA apps on @fs/react-scripts 8.x: webpack's ESLint 8 can't read a flat config, so set `DISABLE_ESLINT_PLUGIN=true`
   in the `start` and `build` scripts and lint through `npm run lint` and the commit hook instead. 8.x's peer range
   stops at 11, so add an override and regenerate the lockfile:

   ```json
   "overrides": {
     "@fs/react-scripts": { "@fs/eslint-config-frontier-react": "$@fs/eslint-config-frontier-react" }
   }
   ```

3. Rename rules in `eslint-disable` comments: eslint-plugin-import is now eslint-plugin-import-x, so a comment naming
   `import/no-unresolved` reports that the rule doesn't exist. Delete comments naming plugins 12.0 dropped (such as
   `@babel/`).

   ```bash
   git grep -lE 'eslint-(disable|enable).*[ ,]import/' | xargs sed -i -E '/eslint-(disable|enable)/s#([ ,])import/#\1import-x/#g'
   ```

4. Run `npx eslint . --fix`, then freeze what's left with `--suppress-all` (see [Strictness levels](#strictness-levels)).

## Developing

`npm test` loads every layer and preset and lints the fixtures in `test/fixtures` with them, so a typo'd rule, a
plugin that doesn't load, or a rule that crashes on this ESLint version fails CI instead of a consumer's lint run.
`npm run lint` lints this repo with its own `nodeService({ tests: 'none' })` preset. Inspect the result of any config with
`npx @eslint/config-inspector`.

`package-lock.json` is committed so CI runs the same plugin versions every time, and a plugin update shows up as a
reviewable diff (with its snapshot changes) instead of failing CI the day it's published. It doesn't pin anything for
consumers: npm ignores a dependency's lockfile, so a consumer gets the ranges in `package.json` and its own lockfile
decides the versions.
