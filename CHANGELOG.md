# CHANGELOG

## 12.0.0 - unreleased

- **Breaking: flat config only, ESLint 9 or 10.** The eslintrc configs (`index`, `react`, `es6`, `typescript`, `jest`,
  `cypress`, `esx`, `json`, `jsdoc`, `node`, `dont-need-lodash`, `noFixRules`, `prettierSetup`) are replaced by
  flat-config layers in `configs/` and presets (`reactApp`, `reactMonorepo`, `viteApp`, `nodeService`, `tooling`).
  See the README.
- Written in TypeScript and published as JavaScript with declarations, so `eslint.config.ts` files type-check against
  it.
- TypeScript 5.x and 6.0 are supported (typescript-eslint 8), so apps can move to TypeScript 6 with this version.
- `reactApp` keeps the classic JSX transform by default, as CRA apps and zion use; `reactApp({ jsxRuntime:
  'automatic' })` and `viteApp` use the automatic one. `reactMonorepo` checks each package's imports against its own
  package.json.
- Strictness levels: `level: 'default'` (adoptable; guardrails as warnings) and `level: 'strict'` (adopt with
  `eslint --suppress-all`).
- **Breaking: Prettier no longer runs through ESLint.** The `prettier` layer is now `eslint-config-prettier` only.
  Run `prettier --check .` as its own CI step, with `"prettier": "@fs/eslint-config-frontier-react/prettier-options"`
  in package.json. On zion this cut ESLint time by 27%.
- **Breaking: no more `eslint-config-airbnb`.** The base is `@eslint/js`, typescript-eslint 8 (type-checked),
  eslint-plugin-react, react-hooks 7, jsx-a11y and `import-x`, plus the airbnb rules we kept. Every change is in
  RULES.md.
- `reactApp` skips CRA's `src/serviceWorker.js` and `fr-test`'s coverage (`coverage-*/`, `.nyc_output/`, `reports/`), and lets
  app code read `process.env`, which @fs/react-scripts' webpack defines; `reactMonorepo` lets each package's `src/` read
  it too.
- Every plugin is now a dependency, so consumers no longer install plugins themselves.
- New `guardrails` and `typescriptGuardrails` layers and React rules aimed at AI-written code: swallowed errors,
  duplicate code, unnecessary effects, `any` and assertions, disabled guards. New plugins: sonarjs, unicorn (subset), regexp, de-morgan,
  react-you-might-not-need-an-effect.
- `untyped` layer: lints without type information, for repos that can't afford type-aware linting yet.
- `reactApp`, `reactMonorepo` and `viteApp` give build and tool files (`*.config.*`, `.storybook/`, `scripts/`,
  `cypress/plugins/`, at any depth) Node globals and allow `console` there.
- New `archesService()` preset for Arches services made with create-arches-app (tree-arches, memories-arches): the
  `nodeService` layers, plus Vitest rules for the `test/` acceptance suites, and ignores for the `docs/` Next site and
  the generated `src/types/` files.
- New `archesMonorepo({ root })` preset for the Arches framework monorepo: the `nodeService` layers, React rules and
  browser globals on its client code only, and a dependency check per package.
- `reactApp` treats an app's server files at the root (`index.js`, `server.js`, `lib/`, `bin/`) as Node code too.
- `testing.js` (`@fs/eslint-config-frontier-react/testing`): helpers for plain-text snapshot tests of a config.
- Jest and Cypress rules apply only to their own test files instead of every file. New `vitest` layer, the default for `nodeService()`.
  It turns `import-x/first` off, since tests put `vi.mock()` first.
- New `configs/storybook` layer with eslint-plugin-storybook's recommended rules, which zion used on its own. The plugin is an optional peer, since its major follows Storybook's: repos with stories install it and import `@fs/eslint-config-frontier-react/configs/storybook`.
- Rules @fs/eslint-config-tree had on its own move here: a `quality` layer in every preset but `tooling` (eslint-plugin-promise and
  more SonarJS rules, warnings by default and errors at `strict`), a `testSelectors` layer an app adds itself
  (`data-testid` on interactive elements), and an opt-in `configs/wdio` layer for WebdriverIO acceptance suites
  (eslint-plugin-wdio is an optional peer; `wdioFor(globs, { typed: false })` for repos using `untyped`). Presets
  take `acceptanceTests` globs to keep their Jest, Vitest and Cypress layers off those suites. Jest's `__fixtures__`
  folders count as dev files.
- `promise/always-return` ignores the last `.then()` in a chain, and it and `promise/no-nesting` are off in Cypress files in `reactApp` and `reactMonorepo`.
- The package is ESM (`"type": "module"`).
- Rule changes from the zion trial: `import-x/named`, `namespace` and `export` are off (TypeScript covers them without
  the false positives), `no-implicit-coercion` stays off as in 11.x, and `prefer-const` keeps airbnb's
  `ignoreReadBeforeAssign`. See RULES.md.
- `package-lock.json` is committed, for reproducible CI. It doesn't change what consumers install.
- TypeScript: `@typescript-eslint/no-unused-expressions` allows short-circuits and ternaries, and
  `@typescript-eslint/unified-signatures` and `no-unnecessary-type-annotations` are off. See RULES.md.
- React: `react/jsx-pascal-case`, `jsx-a11y/no-autofocus` and the jsx-a11y interaction rules keep airbnb's options.
- Cypress: `mocha/no-exports` is off in `cypress/support/`, where helper modules export on purpose.
- `react/display-name` is off in test files, where `jest.mock()` factories define components inline.
- `unicorn/no-useless-undefined` is off: it contradicts `consistent-return`, which requires the `return undefined` it removes.
- CRA apps need an @fs/react-scripts release that allows 12.0: 8.x extends the removed eslintrc files from
  webpack.
- Works with ESLint 9.39+ and 10, and Node 22.22.2+ and 24.15+ (the range eslint-plugin-jsdoc supports), so Lambda@Edge
  services on Node 22 can install it.

## 11.8.0 - 2026-09-09

- Replace Travis CI with GitHub Actions (`.github/workflows/ci.yml`). PRs now run lint + config
  validation; pushes to `master` publish to Artifactory exactly as the Travis `deploy:` block did.
- `npm test` is a real test now. It was `echo "Warning: no test specified" && exit 0`; it now runs
  `scripts/validateConfigs.js`, which makes ESLint fully resolve every shareable config in this
  repo. Previously a typo'd rule name or a broken `extends` only surfaced once a consumer upgraded.
- Add `npm run lint` for this repo's own files.
- **Require Node 24.** `engines.node` goes from `>=18` to `>=24`, and `.nvmrc` from 18 to 24.
  Node 24 is a company mandate, and this config already didn't work below it: `eslint-plugin-jsdoc`
  (peer `>=50`, currently resolving to 63.x, which declares `engines.node: ^22.13.0 || >=24`) uses
  the `v` regex flag, so `jsdoc.js` and `noFixRules.js` could not load on Node 18 at all. Consumers
  on Node < 24 will now see an `EBADENGINE` warning on install, or a hard failure under
  `engine-strict`. Released as a minor rather than a major by request.
- Remove the eight `codeclimateEslintRules*.js` files and the last README references to them. We
  don't use codeclimate anymore, and nothing in this repo generated or consumed those files.

## 11.6.0 - 2026-06-24

- Add `node` config (`@fs/eslint-config-frontier-react/node`) for backend repos that run on Node. Sets the `node` env, turns off `no-console`, and disables a set of `eslint-plugin-import` rules — resolution-sensitive rules (`import/no-unresolved`, `import/extensions`, etc.) that false-positive under TypeScript NodeNext/ESM, plus a few ordering/de-dup and export-shape rules the plugin mis-detects. Purely additive — no change for existing consumers.

## 11.5.0 - 2025-12-03

- Add eslint-plugin-es-x and update ESLint configuration to prevent ES2023+ unsupported features

## 11.4.2 - 2025-10-08

- turn off lodash.structuredClone rule

## 11.4.1 - 2025-09-16

- Support node 18 by allowing lower dep version of eslint-plugin-jsdoc

## 11.4.0 - 2025-09-10

- Update deps
- jest/no-disabled-tests warn -> error
- Add cypress mocha linting rules

## 11.3.1 - 2025-07-11

- Allow eslint 9 in peerDep

## 11.3.0 - 2025-05-09

- Refactor dependencies to use peer deps for plugins that we extend

## 11.1.0 - 2024-08-15

- Include cypress config

## 11.0.2 - Jun 5th 2024

- allowFunctions for react/jsx-no-bind

## 11.0.1 - Jan 18th 2024

- @typescript-eslint/consistent-type-imports: Change fixStyle from the default of separate-type-imports to inline-type-imports

## 11.0.0 - Dec 6th 2023

- Cut the 11.0.0 release

## 11.0.0-alpha.9 - May 11 2023

- Update import/no-extraneous-dependencies rule to include types and add more directories and files to be included in the devDeps list

## 11.0.0-alpha.8 - Mar 14 2023

- Separate Prettier's config into a separate file
- Update eslint-plugin-jsdoc to v40

## 11.0.0-alpha.7 - Mar 7 2023

- Update JSDoc rules
- Update JSON plugin to be used for json files. This also make the default linting experience actually lint json files without specifying any extensions. See <https://eslint.org/docs/latest/use/command-line-interface#--ext>.

## 11.0.0-alpha.6 - Mar 1 2023

- Disable no-restricted-exports because we need to be able to export default

## 11.0.0-alpha.5 - Feb 27 2023

- Typescript rules update:
  - All the rules from @typescript-eslint/recommended already turn off the overriden rules, so no-unused-vars and no-empty-functions do not need to be explicitly turned off in our config
  - Added @typescript-eslint/no-shadow because we have the normal rule for JS files as error.

## 11.0.0-alpha.4 - Jan 24 2023

- Don't turn import/extensions off for TS files
- Adds json rules
- Updates rules
  - no-warning-comments - looks for todo, fixme, or hack anywhere in the comment now rather than the default of todo, fixme, xxx at the start of a comment
  - import/no-extraneous-dependencies - Looks at TS files now too and the setupTests file
  - jest/expect-expect - relaxes it a bit
  - react/no-unknown-property - turned off
  - @typescript-eslint/no-use-before-define - from off to error but does not check functions because functions are hoisted so it is safe
  - @typescript-eslint/no-empty-function - as error except for arrow functions to allow for empty functions when mocking functions or making them the default for a provider.
  - @typescript-eslint/consistent-type-imports - error instead of warn; this separates type and non-type imports and it is automatically fixable.
  - @typescript-eslint/no-non-null-assertion - turns off in test files because we can know for sure if something is null or not for tests because we made the mock data

## 11.0.0-alpha.3 - Jan 20 2023

- Allow node 14+ in engines so repos stuck on 14 don't get a warning about it
- Explicitly add eslint-plugin-jsx-a11y dep since it is a peerDep in airbnb

## 11.0.0-alpha.2 - Jan 20 2023

- Don't include typescript lint rules by default. Apps need to opt in
- Update readme to show how to opt into typescript
- Remove peerDep on typescript since that isn't technically true all the time

## 11.0.0-alpha.1 - Jan 20 2023

- Remove 'prettier' from end of each extends from individual configs

## 11.0.0-alpha.0 - Jan 20 2023

- Remove codeclimate limitations, update deps

## 10.0.0 - Jan 11 2023

- Just get off alpha since things are working as expected

## 10.0.0-alpha.2 - Sep 12 2022

- enable node 16 "everywhere" in repo
- ignore certain properties in "react/no-unknown-property" rule
- turn off testing-library/no-debugging-utils

## 10.0.0-alpha.1 - Jul 15th 2022

- turn off no-autofix since it breaks cra 5

## 10.0.0-alpha.0 - Jul 7th 2022

Remove eslint from devDependencies, and lower the peerDep of eslint so it works with airbnb 17.1.0.
and we need to be on airbnb 17.1.0 because of codeclimate constraints

## 9.0.0 - Oct 13th 2021

TURN BACK ON the new preferZionRender rule from @fs/eslint-plugin-zion because it is a breaking change, should be in 9.0.0

## 8.4.0 - Oct 13th 2021

TURN OFF the new preferZionRender rule from @fs/eslint-plugin-zion because it is a breaking change, should be in 9.0.0

## 8.3.0 - Oct 12th 2021

Utilize the new preferZionRender rule from @fs/eslint-plugin-zion

## 8.2.0 - Aug 30th 2021

Undo basically all of the dep updates that occurred in 8.0.0

## 8.2.0-alpha.2 - Aug 30th 2021

Trying to get other deps to be in sync with codeclimate's deps for eslint-7

## 8.2.0-alpha.1 - Aug 30th 2021

Downgrading eslint-config-prettier to v6, since codeclimate is still stuck on v6. Now there shouldn't be a discrepency
between codeclimate and local linting

## 8.2.0-alpha.0 - Aug 30th 2021

Adding back prettier/react in the react.js file to see if it makes codeclimate happy with local linting

## 8.0.0 - July 6th 2021

Updated to v8 of eslint-config-prettier and made the necessary changes for that.

## 8.0.0-alpha.3 - June 23rd 2021

Turning off the camelcase rule. Our convention with Split.io split names combines camelcase and underscores, and the easiest thing to do
is just turn this style rule off.

## 8.0.0-alpha.0 - April 12th 2021

Updated dependency versions and removed lenient.js. Going to v8 basically requires you to go to @fs/react-scripts v6 (unless you
are okay with webpackDevServer failing on eslint errors)

### Breaking - removed lenient.js

In @fs/react-scripts v6, we merged in changed from upstream master branch that includes a "failOnError" option in the webpack config.
Instead of needing lenient.js and a 3rd party tool, we can just set that failOnError: false.
