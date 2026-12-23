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
| `react/forbid-prop-types`, `react/default-props-match-prop-types`, `react/no-unused-prop-types`, `react/forbid-foreign-prop-types`, `react/prefer-exact-props` | prop-types era; TypeScript types props |
| `react/sort-comp`, `react/state-in-constructor`, `react/static-property-placement`, `react/no-did-update-set-state`, `react/no-will-update-set-state`, `react/no-access-state-in-setstate`, `react/no-arrow-function-lifecycle`, `react/no-redundant-should-component-update`, `react/no-unused-class-component-methods`, `react/no-unused-state`, `react/prefer-es6-class`, `react/prefer-stateless-function` | Class-component rules; new code is function components |
| `react/destructuring-assignment` | Style only |
| `jsx-a11y/control-has-associated-label`, `jsx-a11y/lang` | Not in jsx-a11y `strict`; worth a look before release |
| `import/no-unresolved`, `import/named`, `import/default`, `import/namespace`, `import/no-named-as-default-member` on TypeScript | TypeScript checks these when the repo runs `tsc`; typescript-eslint recommends turning them off |
| `@babel/no-unused-expressions` | `no-unused-expressions` / typescript-eslint's version replace it; no Babel parser any more |
| `import-x/no-named-as-default`, `import-x/no-named-as-default-member` | Warnings in import-x `recommended` that flag packages exporting a default and a member of the same name, which is common and intended |
| `@typescript-eslint/no-unnecessary-type-parameters` | From typescript-eslint `strict`. It reports a type parameter used once, which flags common, readable generic helpers (`function first<T>(items: T[]): T`) whose rewrite is no clearer |
| `@typescript-eslint/unified-signatures` | From typescript-eslint `strict`, and a matter of style. Overloads are checked more strictly than one merged signature: each call has to match one overload, while a union without a field that tells the variants apart lets mixed props through, and merging makes editor suggestions and errors worse (zion trial: 10, all deliberate overloads such as Zion's `Button` types) |
| `@typescript-eslint/no-unnecessary-type-annotations` | New in typescript-eslint 8.79's `strict` set. Its autofix removes annotations such as `const config: Linter.Config[] = …` that `tsc` needs to emit declarations for exported values (TS2883, "inferred type cannot be named"), so packages that publish types would break |
| `import-x/named`, `import-x/namespace`, `import-x/export` | From import-x `recommended`, and already off for TypeScript. They give false positives on JavaScript (dynamic keys, `export *` they can't follow), and the way to get this safety is moving to TypeScript, where `tsc` reports missing and duplicate exports without them (zion trial: 23, 18 and 21 reports) |
| `no-implicit-coercion` (was proposed from Vercel) | Off, as in 11.x. It only reads syntax, so it flags `1 * SECOND` where `SECOND` is already a number; the type-aware `restrict-plus-operands` and `restrict-template-expressions` catch the real string-number mix-ups (zion trial: 25 reports, no bugs) |
| Jest and Cypress rules on every file | They now apply only to their own test files: Jest to `*.test.*`, `setupTests.*` and `__mocks__/`; Cypress to `*.cy.*`, `*.spec.*` and `cypress/` |
| `@typescript-eslint/ban-types`, `no-empty-interface`, `no-var-requires`, `no-loss-of-precision` | Removed or renamed in typescript-eslint 8; the replacements are on |

## Changed

| Rule | 11.x | 12.0 | Why |
| --- | --- | --- | --- |
| `@eslint-community/eslint-comments/require-description` | warn (tree) | error | Every disable needs a reason a reviewer can check |
| `@eslint-community/eslint-comments/disable-enable-pair` | error | error, `allowWholeFile` | A whole-file disable at the top of a script needs no closing `eslint-enable`; one that starts mid-file must still be paired (tree 7.1) |

| `react/no-array-index-key` | error | warn | Index keys are fine for static lists |
| `no-constant-condition` | warn | error | ESLint recommended |
| `no-unused-vars` (and typescript-eslint's) | `args: 'after-used'` | `args: 'all'` | An unused parameter before a used one is reported too; name it `_event` to say it's unused on purpose |
| `import-x/no-extraneous-dependencies` | `includeTypes: true` | `includeTypes: false` | Type-only imports (`import type` from `@types/*`) are erased from the build, so apps and services can take them from devDependencies |
| `@typescript-eslint/consistent-type-definitions` | off | `type` | One way to declare object types |
| `@typescript-eslint/no-unused-expressions` | airbnb: no short-circuits or ternaries | `allowShortCircuit`, `allowTernary` | `value && setPreference(key, true)` is a call made for its side effect, not a mistake (zion trial: 137). Chai's bare assertions (`expect(x).to.be.true`) are left to the test layers |
| `@typescript-eslint/restrict-template-expressions` | typescript-eslint `strict`: strings only | `allowNumber` | `${count} items` is how numbers get into text; objects, nullish values and `any` are still reported |
| `@typescript-eslint/no-confusing-void-expression` | typescript-eslint `strict`: no void expression as a value | `ignoreArrowShorthand` | `onClick={() => setOpen(true)}` returns the setter's `void` on purpose |
| `consistent-return` | error | `@typescript-eslint/consistent-return` in TypeScript files | Knows `void` and `Promise<void>` returns; still checked when tsconfig lacks `noImplicitReturns` (not part of `strict`) |
| `max-classes-per-file` in Jest and Vitest tests | 1 | off | Tests fake APIs with several small classes in one file (actions, slack-updater-bot) |
| `import-x/first` in Vitest tests | error | off | Vitest hoists `vi.mock()` above the imports, and tests write it first so the file reads in the order it runs (tree-arches trial: 385) |
| `react/react-in-jsx-scope`, `react/jsx-uses-react` | error | error with `jsxRuntime: 'classic'` (the default), off with `'automatic'` and in `viteApp` | Only the classic transform needs React in scope |
| `import-x/order` | airbnb groups | built-ins, packages and internal in one group | Keeps the order rule without fights over grouping |
| `react/display-name` | off (airbnb) | on (react `recommended`), but off in Jest, Vitest and Cypress files | Test files define components inline, as `jest.mock()` factories and wrappers, where a name adds nothing (zion: 117 of its reports; tree-person 67 of 70) |
| `mocha/no-exports` | every file in `cypress/` | off in `cypress/support/` | Support files are helper modules that exist to export; only specs shouldn't (zion trial: 8) |

## Added

| Rule | From | Why |
| --- | --- | --- |
| typescript-eslint type-checked rules (`no-floating-promises`, `no-misused-promises`, `await-thenable`, `no-unnecessary-condition`, `no-unsafe-*`, `prefer-nullish-coalescing`, `prefer-optional-chain`, `switch-exhaustiveness-check`, `only-throw-error`, ...) | typescript-eslint strict | Catch bugs that need type information |
| `@typescript-eslint/consistent-type-exports` | Vercel | Pairs with `consistent-type-imports` |
| `@typescript-eslint/explicit-module-boundary-types` with `explicit-function-return-type` | typescript-eslint | Exported functions declare their parameter and return types, so a change inside one can't quietly change its API; both stay on because few repos have `noImplicitAny` yet |
| `no-useless-assignment`, `no-constant-binary-expression`, `no-empty-static-block`, `no-unused-private-class-members` | ESLint 9 | New core checks |
| `react/hook-use-state` | Vercel | `[value, setValue]` naming |
| `no-restricted-syntax` on the `React.` namespace (`React.useState`, `React.ReactNode`, `<React.Fragment>`) | Team convention | One way to reach React's API: named imports, so code reads the same everywhere |
| `react/jsx-key`, `react/display-name`, `react/no-direct-mutation-state` | react recommended | Were off under airbnb's list |
| `jsx-a11y/autocomplete-valid` | jsx-a11y strict | Valid `autocomplete` values |
| `no-restricted-globals` with confusing browser globals | airbnb, kept | `name`, `event`, `status` silently resolve to `window` |
| `@vitest/eslint-plugin` recommended (`vitest` layer, for `*.test.*` and `*.spec.*`) | new | Services and Vite apps test with Vitest; 11.x had no Vitest config |
| eslint-plugin-storybook recommended (`storybook` layer, for `*.stories.*` and `.storybook/main.*`) | new, from zion | Stories Storybook can't index, play functions that don't await, addons that aren't installed |

The `lodash` layer keeps 11.x's `dont-need-lodash` rules as they were: the plugin's `compatible` set, minus the
replacements that have no native equivalent or a worse one (`chunk`, `debounce`, `throttle`, `groupBy`, `sortBy`, ...)
and `cloneDeep`, since `structuredClone` isn't in every supported browser.

The `jest` and `cypress` layers start from the same plugin sets as 11.x: jest, jest-dom and testing-library's React
set, and cypress recommended with the mocha structure rules.

## Guardrails for AI-written code (`configs/guardrails.js`, `configs/typescript-guardrails.js`)

| Rule | Level | Why |
| --- | --- | --- |
| `max-lines` 400, `max-lines-per-function` 150 (not in test and dev files) | warn | Agents grow one file instead of adding a new one |
| `max-depth` 4, `max-params` 4 (not in test and dev files) | warn | Deep nesting and long parameter lists hide mistakes |
| `@typescript-eslint/no-explicit-any` | error | `any` turns off every other type check |
| `@typescript-eslint/no-unsafe-argument`, `no-unsafe-assignment`, `no-unsafe-call`, `no-unsafe-member-access`, `no-unsafe-return` | off for now | An untyped dependency makes every value from it unsafe, so today's apps report thousands that no app change can fix; `@fs/eslint-config-tree` turns them on. The other `no-unsafe-*` rules (`no-unsafe-enum-comparison`, `no-unsafe-function-type`, ...) stay on |
| `@typescript-eslint/no-non-null-assertion`, `consistent-type-assertions` (no object-literal assertions), `no-unnecessary-type-assertion` | error | Assertions silence the compiler instead of proving a type |
| `@typescript-eslint/no-deprecated` (off in `fixtures/`, which copy API responses) | error | Models reach for older APIs |
| `@typescript-eslint/no-floating-promises`, `no-misused-promises` | error | Unawaited promises lose their errors |
| `@typescript-eslint/no-unnecessary-condition` | error | Defensive checks for impossible values hide the real type |
| `@typescript-eslint/ban-ts-comment` (`@ts-expect-error` with a 10+ character reason) | error | Suppressions need a reason |
| `@eslint-community/eslint-comments/require-description` (base) | error | Same, for ESLint disables |
| `react-hooks/exhaustive-deps` (react) | warn | Missing deps are a common generated bug; stays warn until apps are clean |

Restricted imports for shared utilities (e.g. `date-fns-tz` → `@fs/zion-locale/date-fns`) are repo-specific, so
they belong in `@fs/eslint-config-tree` or the app's own config via `no-restricted-imports`.

## Kept from airbnb with airbnb's options

These rules keep the options airbnb gave them in 11.x; without them, the zion trial reported code that is fine.

| Rule | Option | Why |
| --- | --- | --- |
| `react/jsx-pascal-case` | `allowAllCaps: true` | Components named for an acronym (`SEO`, `FAQ`, `ICU`) are fine (zion trial: 6) |
| `jsx-a11y/no-autofocus` | `ignoreNonDOM: true` | On a component, `autoFocus` usually moves focus into a dialog as it opens, as WAI-ARIA asks; only the DOM attribute is checked (zion trial: 32, all components) |
| `jsx-a11y/no-static-element-interactions`, `no-noninteractive-element-interactions` | `handlers`: click, mouse-down/up and key handlers | jsx-a11y's own default also counts hover, focus and drag handlers, so drop zones and hover highlights were reported (zion trial: 15 across these and the next) |
| `jsx-a11y/no-noninteractive-element-to-interactive-role` | airbnb's map (`ul`/`ol` → listbox, menu, tablist…, `li` → menuitem, option, tab…, `table` → grid, `td` → gridcell) | An `li role="menuitem"` is how a menu is built |
| `prefer-const` | `ignoreReadBeforeAssign: true` | `let timer` declared first, read in a closure (`clearTimeout(timer)`) and assigned later can't become `const` without reordering (zion trial: 5) |

## Open questions for FAWG

- ESLint 9 is already out of support. eslint-plugin-react and eslint-plugin-jsx-a11y don't support ESLint 10 yet;
  the alternatives are `@eslint-react/eslint-plugin` and the `eslint-plugin-jsx-a11y-x` fork.
- Whether to turn on the React Compiler rules in react-hooks 7 (`purity`, `refs`, `set-state-in-effect`, ...).
- Whether `react-hooks/exhaustive-deps` should become an error.
- Whether Prettier should keep running through ESLint or run on its own (faster, and what Vercel did).

## Known churn from the zion trial run

- `no-unused-vars` on `import React`: ~5,000 in zion JS files. The `jsx-runtime` preset no longer marks `React` as used, and these imports are dead under the automatic JSX runtime. Fix them with `npx react-codemod update-react-imports` before adopting, not with a rule exception.
- Unused disable directives (`reportUnusedDisableDirectives: 'error'`): ~540 in zion, all autofixable, most for rules that no longer exist or no longer fire.
- `import-x/extensions` on an extensionless relative import of a built `dist/` (a `.d.ts` next to a `.js`): import-x 4.17 and later report it as "cannot be determined" ([un-ts/eslint-plugin-import-x#756](https://github.com/un-ts/eslint-plugin-import-x/issues/756)). 2 in zion; disable the rule on those lines until it's fixed.
