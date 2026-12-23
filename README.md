# @fs/eslint-config-frontier-react

Composable [ESLint flat configs](https://eslint.org/docs/latest/use/configure/configuration-files) for FamilySearch
frontier apps, Node services, GitHub Actions, tests and tooling. Requires ESLint 9 and Node 24.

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

Every plugin is a dependency of this package, so a repo installs only `eslint`, this package and `typescript`
(typescript-eslint loads it whenever the package is imported, even for JavaScript-only presets).

### Presets

| Preset | For |
| --- | --- |
| `presets.reactApp({ jsxRuntime })` | Create React App apps on @fs/react-scripts (about 100 repos): browser code, Jest, Cypress, ES2022 in `src/`. `jsxRuntime` is `'classic'` (default: tsconfig `"jsx": "react"`, files import React) or `'automatic'` |
| `presets.reactMonorepo({ root })` | Monorepos of React packages such as zion: `reactApp` plus a dependency check per package against its own package.json. `root` is `import.meta.dirname` |
| `presets.viteApp()` | Vite React apps (React 18+): automatic JSX, Vitest |
| `presets.nodeService({ tests })` | Node services, CLIs and GitHub Actions; `tests` is `'vitest'` (default), `'jest'` or `'none'` |
| `presets.tooling()` | Config files and scripts in any repo, no type information |

### Layers

Presets are arrays of these layers, exported from `configs` (or `@fs/eslint-config-frontier-react/configs/<name>`).
Build your own list when no preset fits. Keep `base` first and `prettier` last.

| Layer | What it adds |
| --- | --- |
| `base` | `@eslint/js` recommended, kept airbnb rules, `import-x`, eslint-comments; default ignores |
| `browser` | Browser globals, confusing-globals guard, extensionless imports |
| `node` | Node globals, `console` allowed |
| `typescript` | typescript-eslint `strictTypeChecked` + `stylisticTypeChecked` for `*.ts(x)`, via the project service |
| `react` | eslint-plugin-react, react-hooks, jsx-a11y (strict), zion's `logical-over-directional` |
| `guardrails` | Rules aimed at AI-written code: size limits, no `any`, no assertions, floating promises, deprecated APIs |
| `esx` | ES2022 syntax and API limit for shipped browser code |
| `lodash` | Native replacements for lodash calls |
| `jest` / `vitest` | Unit-test rules for `*.test.*` (pick one) |
| `cypress` | Cypress and mocha structure rules for `*.cy.*` and `cypress/` |
| `json` | JSON, and JSONC for tsconfig and editor settings |
| `jsdoc` | Optional JSDoc checks for JavaScript |
| `prettier` | Prettier as a lint rule with the shared options |

`files` exports the globs the layers use, and `scope(layer, { files, ignores })` narrows a layer to part of a repo:

```js
import { configs, scope } from '@fs/eslint-config-frontier-react'

export default [
  ...configs.base,
  ...scope(configs.jest, { ignores: ['test/**'] }), // Jest everywhere except the acceptance tests
]
```

### TypeScript

The `typescript` layer reads types through the project service, which finds each file's nearest `tsconfig.json`.
Set `tsconfigRootDir` in your config when ESLint runs from another folder, and add files no tsconfig includes to
`allowDefaultProject`:

```js
{ languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } } }
```

### Prettier

Formatting comes from `prettier-options.js` (`printWidth` 120, single quotes, no semicolons, `es5` trailing commas).
Reuse it as the repo's Prettier config with `export { default } from '@fs/eslint-config-frontier-react/prettier-options'`.

## Developing

`npm test` loads every layer and preset and lints the fixtures in `test/fixtures` with them, so a typo'd rule, a
plugin that doesn't load, or a rule that crashes on this ESLint version fails CI instead of a consumer's lint run.
`npm run lint` lints this repo with its own `tooling` preset. Inspect the result of any config with
`npx @eslint/config-inspector`.
