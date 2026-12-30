# @fs/eslint-config-frontier-react

Composable [ESLint flat configs](https://eslint.org/docs/latest/use/configure/configuration-files) for FamilySearch
frontier apps, Node services, GitHub Actions, tests and tooling. Requires ESLint 9.39+ or 10, and Node 22.22.2+ or
24.15+. Written in TypeScript and published as JavaScript with declarations, so an `eslint.config.ts` type-checks.

**CRA apps need a matching @fs/react-scripts.** @fs/react-scripts 8.x lints inside webpack with ESLint 8 and
extends this package's eslintrc files, which 12.0 removes. Apps can move to 12.0 only with an @fs/react-scripts
release that allows it (ESLint 9 with a flat config, or no webpack lint step).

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

Every plugin is a dependency of this package, so a repo installs only `eslint`, this package and `typescript` 5.x or
6.0 (typescript-eslint loads it whenever the package is imported, even for JavaScript-only presets).

### Presets

| Preset                             | For                                                                                                                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `presets.reactApp({ jsxRuntime })` | Create React App apps on @fs/react-scripts (about 100 repos): browser code, Jest, Cypress, ES2022 in `src/`. `jsxRuntime` is `'classic'` (default: tsconfig `"jsx": "react"`, files import React) or `'automatic'` |
| `presets.reactMonorepo({ root })`  | Monorepos of React packages such as zion: `reactApp`, with the ES2022 limit on each package's `src/`, plus a dependency check per package against its own package.json. `root` is `import.meta.dirname`            |
| `presets.viteApp()`                | Vite React apps (React 18+): automatic JSX, Vitest                                                                                                                                                                 |
| `presets.nodeService({ tests })`   | Node services, CLIs and GitHub Actions; `tests` is `'vitest'` (default), `'jest'` or `'none'`                                                                                                                      |
| `presets.tooling()`                | Config files and scripts in any repo, no type information                                                                                                                                                          |

### Strictness levels

Every preset except `tooling` takes `level`:

- `'default'`: adoptable without a cleanup sprint. Rules that catch real bugs are errors; the AI guardrails, the
  React Compiler checks and the stricter type-checked rules are warnings (`DEFAULT_WARN_RULES` in `src/levels.ts`).
  Run CI with `--max-warnings <today's count>` and lower it over time.
- `'strict'`: errors only. Those rules and every other warning become errors, except `no-warning-comments` and the
  JSDoc rules. Where repos should end up, and what agents need, since a zero exit code is how an
  agent knows it's done and agents ignore warnings. To adopt it without fixing everything first:

  ```bash
  npx eslint . --suppress-all   # writes eslint-suppressions.json; commit it
  ```

  CI then fails only on new violations. When code gets fixed, `eslint --prune-suppressions` shrinks the file (ESLint
  exits non-zero while there are suppressions left to prune).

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
| `quality`              | Promise misuse and SonarJS's dead- or confusing-code rules; in every preset, warnings by default and errors at `strict`                           |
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

## Developing

`npm test` loads every layer and preset and lints the fixtures in `test/fixtures` with them, so a typo'd rule, a
plugin that doesn't load, or a rule that crashes on this ESLint version fails CI instead of a consumer's lint run.
`npm run lint` lints this repo with its own `nodeService({ tests: 'none' })` preset. Inspect the result of any config with
`npx @eslint/config-inspector`.

`package-lock.json` is committed so CI runs the same plugin versions every time, and a plugin update shows up as a
reviewable diff (with its snapshot changes) instead of failing CI the day it's published. It doesn't pin anything for
consumers: npm ignores a dependency's lockfile, so a consumer gets the ranges in `package.json` and its own lockfile
decides the versions.
