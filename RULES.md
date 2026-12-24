# Rule decisions for 12.0

12.0 drops `eslint-config-airbnb` and builds on maintained presets: `@eslint/js` recommended,
typescript-eslint `strictTypeChecked` + `stylisticTypeChecked`, eslint-plugin-react `recommended` + `jsx-runtime`,
jsx-a11y `strict` and `import-x` `recommended`. On top of those we keep the airbnb rules that still catch bugs,
and take a few from [Vercel's style guide](https://github.com/vercel/style-guide) (archived in 2025, used only as a
reference). Measured against tree-person-r9's resolved config on 2026-12-22.

## Dropped

| Rules | Why |
| --- | --- |
| `lines-around-directive`, `lines-between-class-members`, `spaced-comment`, `unicode-bom`, `strict` | Formatting or deprecated; Prettier and ESM cover them |
| `global-require`, `no-buffer-constructor`, `no-new-require`, `no-path-concat`, `no-return-await`, `no-new-object`, `no-new-symbol` | Deprecated in ESLint 9; replacements (`no-object-constructor`, `return-await`, `no-new-native-nonconstructor`) are on |
| `no-continue`, `no-underscore-dangle`, `class-methods-use-this`, `no-restricted-properties`, `for...of` in `no-restricted-syntax` | Style preferences with many disables and no bugs caught |
| `react/forbid-prop-types`, `react/default-props-match-prop-types`, `react/no-unused-prop-types`, `react/forbid-foreign-prop-types`, `react/prefer-exact-props` | prop-types era; TypeScript types props |
| `react/sort-comp`, `react/state-in-constructor`, `react/static-property-placement`, `react/no-did-update-set-state`, `react/no-will-update-set-state`, `react/no-access-state-in-setstate`, `react/no-arrow-function-lifecycle`, `react/no-redundant-should-component-update`, `react/no-unused-class-component-methods`, `react/no-unused-state`, `react/prefer-es6-class`, `react/prefer-stateless-function` | Class-component rules; new code is function components |
| `react/destructuring-assignment` | Style only |
| `jsx-a11y/control-has-associated-label`, `jsx-a11y/lang` | Not in jsx-a11y `strict`; worth a look before release |
| `import/no-unresolved`, `import/named`, `import/default`, `import/namespace` on TypeScript | TypeScript already checks these |
| `@babel/no-unused-expressions` | `no-unused-expressions` / typescript-eslint's version replace it; no Babel parser any more |
| Jest and Cypress rules on every file | They now apply only to `*.test.*` and `*.cy.*` / `cypress/` |
| `@typescript-eslint/ban-types`, `no-empty-interface`, `no-var-requires`, `no-loss-of-precision` | Removed or renamed in typescript-eslint 8; the replacements are on |

## Changed

| Rule | 11.x | 12.0 | Why |
| --- | --- | --- | --- |
| `@eslint-community/eslint-comments/require-description` | warn (tree) | error | Every disable needs a reason a reviewer can check |
| `react/no-array-index-key` | error | warn | Index keys are fine for static lists |
| `no-constant-condition` | warn | error | ESLint recommended |
| `@typescript-eslint/consistent-type-definitions` | off | `type` | One way to declare object types |
| `react/react-in-jsx-scope`, `react/jsx-uses-react` | error | error with `jsxRuntime: 'classic'` (the default), off with `'automatic'` and in `viteApp` | Only the classic transform needs React in scope |
| `import-x/order` | airbnb groups | built-ins, packages and internal in one group | Keeps the order rule without fights over grouping |

## Added

| Rule | From | Why |
| --- | --- | --- |
| typescript-eslint type-checked rules (`no-floating-promises`, `no-misused-promises`, `await-thenable`, `no-unnecessary-condition`, `no-unsafe-*`, `prefer-nullish-coalescing`, `prefer-optional-chain`, `switch-exhaustiveness-check`, `only-throw-error`, ...) | typescript-eslint strict | Catch bugs that need type information |
| `@typescript-eslint/consistent-type-exports` | Vercel | Pairs with `consistent-type-imports` |
| `no-implicit-coercion` (allows `!!`) | Vercel | `+x` and `'' + x` hide conversions |
| `no-useless-assignment`, `no-constant-binary-expression`, `no-empty-static-block`, `no-unused-private-class-members` | ESLint 9 | New core checks |
| `react/jsx-no-leaked-render` | Vercel | `{count && <X />}` renders `0` |
| `react/hook-use-state` | Vercel | `[value, setValue]` naming |
| `react/jsx-key`, `react/display-name`, `react/no-direct-mutation-state` | react recommended | Were off under airbnb's list |
| `jsx-a11y/autocomplete-valid` | jsx-a11y strict | Valid `autocomplete` values |
| `no-restricted-globals` with confusing browser globals | airbnb, kept | `name`, `event`, `status` silently resolve to `window` |

## Guardrails for AI-written code (`configs/guardrails.js`, react layer)

Every source on linting for coding agents (Ultracite's ESLint provider, Factory's "Using linters to direct agents",
Claude Code's best practices) lands on the same pattern: lint green is the definition of done, so rules must be
errors, messages must say what to do instead, and lint runs in the agent's loop (a hook). These rules are errors at
the `strict` level and warnings at `default` (see the README).

| Rule | Why |
| --- | --- |
| `max-lines` 400, `max-lines-per-function` 150, `max-depth` 4, `max-params` 4, `sonarjs/cognitive-complexity` 15 | Agents grow one file or function instead of adding a new one |
| `@typescript-eslint/no-explicit-any`, `no-unsafe-*` | `any` turns off every other type check |
| `@typescript-eslint/no-non-null-assertion`, `consistent-type-assertions`, `no-unnecessary-type-assertion` | Assertions silence the compiler instead of proving a type |
| `@typescript-eslint/no-deprecated` | Models reach for older APIs |
| `@typescript-eslint/no-floating-promises`, `no-misused-promises`, `only-throw-error`, `prefer-promise-reject-errors` | Lost and untyped errors |
| `@typescript-eslint/no-unnecessary-condition`, `prefer-optional-chain` | Defensive checks for impossible values hide the real type |
| `@typescript-eslint/switch-exhaustiveness-check` | Adding a union member becomes a compile-time to-do list |
| `@typescript-eslint/ban-ts-comment` (`@ts-expect-error` with a 10+ character reason) | Suppressions need a reason |
| `preserve-caught-error`, `no-empty` (catch too), `sonarjs/no-ignored-exceptions`, `sonarjs/no-useless-catch`, `unicorn/error-message`, `throw-new-error`, `prefer-type-error` | Swallowed errors and rethrows that drop the original |
| `sonarjs/no-identical-functions`, `no-all-duplicated-branches`, `no-duplicated-branches`, `no-identical-conditions`, `no-identical-expressions`, `no-dead-store`, `no-redundant-jump`, `no-commented-code` | Copy-pasted helpers and dead code |
| `sonarjs/no-collapsible-if`, `prefer-single-boolean-return`, `unicorn/no-lonely-if`, `no-negated-condition`, `de-morgan/no-negated-conjunction`, `no-negated-disjunction` | Verbose branching with a clearer form (mostly autofixable) |
| A `unicorn` subset (`prefer-node-protocol`, `prefer-array-find`/`some`/`flat-map`, `no-useless-spread`, `no-useless-undefined` (not in arrow bodies, where its fix trips `no-empty-function`), `no-instanceof-builtins`, `prefer-string-replace-all`, `consistent-function-scoping`) | One modern idiom instead of a mix; not unicorn's `recommended`, which is noisy (`no-null`, `prevent-abbreviations`, `filename-case`) |
| `regexp` recommended | Broken and ReDoS-prone regexes |
| `eslint-comments/no-restricted-disable` for `no-explicit-any`, `no-unsafe-*`, `no-floating-promises`, `ban-ts-comment`, `rules-of-hooks` | Agents disable a rule when that's the quickest way to green |
| `react-hooks` compiler checks: `set-state-in-effect`, `set-state-in-render`, `refs`, `purity`, `immutability`, `globals`, `static-components`, `use-memo`, `error-boundaries` | The effect and state mistakes generated React code makes most; they don't need the React Compiler itself |
| `react-you-might-not-need-an-effect` recommended (derived state, chained updates, event logic in effects, ...) | Unnecessary `useEffect` is the most common LLM React mistake |
| `react-hooks/exhaustive-deps` | warn at both levels until apps are clean |

Considered and left out: `@typescript-eslint/no-magic-numbers` (noisy; encode specific constants with
`no-restricted-syntax` instead), `strict-boolean-expressions` (noisy), `@eslint-react` (its 2.x line is the last on
ESLint 9; move to it with ESLint 10), `eslint-plugin-barrel-files` (unmaintained since February 2025),
experimental "AI slop" plugins (ESLint 10 only).

Team conventions are best taught with `no-restricted-imports` / `no-restricted-syntax` entries whose `message` says
what to use instead (e.g. `date-fns-tz` → `@fs/zion-locale/date-fns`). They are repo-specific, so they belong in
`@fs/eslint-config-tree` or the app's own config.

Plugin pins for ESLint 9: unicorn `~65` (66+ needs ESLint 10), `@vitest/eslint-plugin` `<1.6.28` (needs TS 6).

## Open questions for FAWG

- ESLint 9 is already out of support. eslint-plugin-react and eslint-plugin-jsx-a11y don't support ESLint 10 yet;
  the alternatives are `@eslint-react/eslint-plugin` and the `eslint-plugin-jsx-a11y-x` fork.
- Whether `react-hooks/exhaustive-deps` should become an error.
- Whether Prettier should keep running through ESLint or run on its own (faster, and what Vercel did).

## Known churn from the zion trial run

- `no-unused-vars` on `import React`: ~5,000 in zion. That was a config gap, now fixed: zion's Babel and the shared
  `@fs/zion-global-types` tsconfig (`"jsx": "react"`) use the classic transform, where the import is required, so
  the presets default to `jsxRuntime: 'classic'`.
- Unused disable directives (`reportUnusedDisableDirectives: 'error'`): ~540 in zion, all autofixable, most for rules that no longer exist or no longer fire.
