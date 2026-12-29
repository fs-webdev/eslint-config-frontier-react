# Rule decisions for 12.0

12.0 drops `eslint-config-airbnb` and builds on maintained presets: `@eslint/js` recommended,
typescript-eslint `strictTypeChecked` + `stylisticTypeChecked`, eslint-plugin-react `recommended` + `jsx-runtime`,
jsx-a11y `strict` and `import-x` `recommended`. On top of those we keep the airbnb rules that still catch bugs,
and take a few from [Vercel's style guide](https://github.com/vercel/style-guide) (archived in 2025, used only as a
reference). Measured against tree-person-r9's resolved config on 2026-12-22.

## Dropped

| Rules | Why |
| --- | --- |
| `lines-around-directive`, `lines-between-class-members`, `spaced-comment`, `unicode-bom` | Formatting or deprecated; Prettier covers them |
| `strict` | ES modules and Babel output are already strict, so a `'use strict'` directive does nothing |
| `global-require`, `no-buffer-constructor`, `no-new-require`, `no-path-concat`, `no-return-await`, `no-new-object`, `no-new-symbol` | Deprecated in ESLint 9; replacements (`no-object-constructor`, `return-await`, `no-new-native-nonconstructor`) are on |
| `no-continue`, `no-underscore-dangle`, `class-methods-use-this`, `no-restricted-properties`, `for...of` in `no-restricted-syntax` | Style preferences with many disables and no bugs caught |
| `@babel/no-unused-expressions` | `no-unused-expressions` / typescript-eslint's version replace it; no Babel parser any more |
| `import-x/no-named-as-default`, `import-x/no-named-as-default-member` | Warnings in import-x `recommended` that flag packages exporting a default and a member of the same name, which is common and intended |

## Changed

| Rule | 11.x | 12.0 | Why |
| --- | --- | --- | --- |
| `@eslint-community/eslint-comments/require-description` | warn (tree) | error | Every disable needs a reason a reviewer can check |
| `@eslint-community/eslint-comments/disable-enable-pair` | error | error, `allowWholeFile` | A whole-file disable at the top of a script needs no closing `eslint-enable`; one that starts mid-file must still be paired (tree 7.1) |
| `no-constant-condition` | warn | error | ESLint recommended |
| `no-unused-vars` (and typescript-eslint's) | `args: 'after-used'` | `args: 'all'` | An unused parameter before a used one is reported too; name it `_event` to say it's unused on purpose |
| `import-x/no-extraneous-dependencies` | `includeTypes: true` | `includeTypes: false` | Type-only imports (`import type` from `@types/*`) are erased from the build, so apps and services can take them from devDependencies |
| `import-x/order` | airbnb groups | built-ins, packages and internal in one group | Keeps the order rule without fights over grouping |

## Added

| Rule | From | Why |
| --- | --- | --- |
| `no-implicit-coercion` (allows `!!`) | Vercel | `+x` and `'' + x` hide conversions |
| `no-useless-assignment`, `no-constant-binary-expression`, `no-empty-static-block`, `no-unused-private-class-members` | ESLint 9 | New core checks |
| `no-restricted-globals` with confusing browser globals | airbnb, kept | `name`, `event`, `status` silently resolve to `window` |

## Open questions for FAWG

- Whether Prettier should keep running through ESLint or run on its own (faster, and what Vercel did).

## Known churn from the zion trial run

- Unused disable directives (`reportUnusedDisableDirectives: 'error'`): ~540 in zion, all autofixable, most for rules that no longer exist or no longer fire.
