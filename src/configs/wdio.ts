// WebdriverIO acceptance suites (WDIO + mocha + chai). Compose after the app layers: this turns off what doesn't fit
// suites (console, func-names for `async function () {}` that keeps `this`) and adds the mocha and WDIO rules.
//
// Not in `configs` or the presets: eslint-plugin-wdio is an optional peer, so a repo with suites installs it and imports
// this layer itself. The peer is 9.x, which runs on ESLint 9 and 10: 10.x needs ESLint 10 and drops the
// `configs.recommended` export this layer reads.
//
//   import wdio, { wdioFor } from '@fs/eslint-config-frontier-react/configs/wdio'
//
// The default export covers `test/**` (WDIO_FILES); `wdioFor(globs)` covers other folders. A repo that composes the
// `untyped` layer passes `{ typed: false }`, which keeps the JavaScript `wdio/await-expect` in TypeScript suites instead
// of its type-aware replacement. Pass the same globs to the
// preset's `acceptanceTests` option so its Jest, Vitest and Cypress layers stay off the suites (`*.spec.*` is Cypress
// in reactApp).
//
// Deliberately not mocha's `recommended`: it adds `no-mocha-arrows`, `no-setup-in-describe` and others that fight how
// WDIO suites are written (`no-mocha-arrows` alone flagged 427 callbacks across the Tree repos).
import type { Linter } from 'eslint'
import chaiFriendly from 'eslint-plugin-chai-friendly'
import mocha from 'eslint-plugin-mocha'
import wdio from 'eslint-plugin-wdio'
import globals from 'globals'
import { CODE_FILES, TS_FILES, WDIO_FILES } from '../files.ts'
import { scope, withPluginsEverywhere } from '../utils.ts'
import { mochaStructureRules } from './cypress.ts'

// eslint-plugin-wdio's `flat/recommended` turns into a type-aware config whenever typescript-eslint resolves (frontier
// brings it), and then parses every file it covers with the project service, JavaScript suites included. Take its
// plugin, globals and JavaScript rules for every suite, and its type-aware rule only for TypeScript suites, which the
// typescript layer already parses with types.
const wdioFlat = wdio.configs['flat/recommended']

// eslint-plugin-wdio types its recommended severities as plain strings, which a `Linter.Config` won't take.
const isSeverity = (value: unknown): value is Linter.StringSeverity =>
  value === 'off' || value === 'warn' || value === 'error'
const wdioRecommendedRules: Linter.RulesRecord = Object.fromEntries(
  Object.entries(wdio.configs.recommended.rules).filter((entry): entry is [string, Linter.StringSeverity] =>
    isSeverity(entry[1])
  )
)

/** Options for `wdioFor`. */
export type WdioOptions = {
  /**
   * Whether TypeScript suites are linted with type information (`true` by default). Pass `false` with the `untyped`
   * layer: `wdio/no-floating-promise` needs types, so TypeScript suites keep `wdio/await-expect` instead.
   */
  typed?: boolean
}

/**
 * The WDIO layer for suites in the given files. Scoped to code files, since a suite folder also holds JSON such as
 * test/tsconfig.json, where these rules can't run.
 * @param suiteFiles - Globs for the acceptance suites, relative to the eslint.config file.
 * @param options - Whether TypeScript suites are linted with type information.
 * @returns The layer.
 */
export function wdioFor(suiteFiles: string[], { typed = true }: WdioOptions = {}): Linter.Config[] {
  return withPluginsEverywhere(
    'fs/wdio',
    scope(
      [
        {
          name: 'fs/wdio/recommended',
          files: suiteFiles,
          plugins: wdioFlat.plugins,
          languageOptions: { globals: wdioFlat.languageOptions.globals },
          rules: wdioRecommendedRules,
        },
        {
          name: 'fs/wdio/rules',
          files: suiteFiles,
          plugins: { 'chai-friendly': chaiFriendly, mocha },
          languageOptions: { globals: { ...globals.mocha, ...globals.node } },
          rules: {
            ...mochaStructureRules,
            'mocha/handle-done-callback': 'error', // a `done` parameter that is never called
            'mocha/no-exports': 'off', // page objects and helpers live with the suites and export on purpose

            // chai assertions are bare expressions: `expect(await el.isDisplayed()).to.be.true`
            'no-unused-expressions': 'off',
            'chai-friendly/no-unused-expressions': 'error',

            'func-names': 'off',
            'no-console': 'off',
            'no-await-in-loop': 'off', // suites step through the page in order on purpose
            'import-x/extensions': 'off', // suites are often `type: module`, which needs explicit extensions
          },
        },
        ...scope(
          [
            {
              name: 'fs/wdio/typescript',
              files: suiteFiles,
              rules: {
                '@typescript-eslint/no-unused-expressions': 'off',
                // The type-aware version of wdio/await-expect, which needs type information.
                ...(typed && { 'wdio/await-expect': 'off', 'wdio/no-floating-promise': 'error' }),
                // Page objects return elements typed by WDIO as loosely as they come; matters where a repo turns
                // these on (@fs/eslint-config-tree does).
                '@typescript-eslint/no-unsafe-assignment': 'off',
                '@typescript-eslint/no-unsafe-member-access': 'off',
                '@typescript-eslint/no-unsafe-call': 'off',
              },
            },
          ],
          { files: TS_FILES }
        ),
      ],
      { files: CODE_FILES }
    )
  )
}

/** WDIO suites under `test/`. */
const wdioConfig: Linter.Config[] = wdioFor(WDIO_FILES)

export default wdioConfig
