/**
 * Names the severity of a rule setting.
 * @param {unknown} setting - A severity, or an array of [severity, ...options].
 * @returns {string} `off`, `warn` or `error`.
 */
export function severity(setting: unknown): string
/**
 * Lists the enabled rules of a resolved config.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {Array<[string, unknown]>} Enabled rules and their settings, sorted by name.
 */
export function enabledRules(rules: Record<string, unknown> | undefined): Array<[string, unknown]>
/**
 * Formats the enabled rules of a resolved config.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {string[]} One `name = severity [options]` line per rule.
 */
export function ruleLines(rules: Record<string, unknown> | undefined): string[]
/**
 * Formats a rule setting.
 * @param {unknown} setting - A severity, or an array of [severity, ...options].
 * @returns {string} The severity, followed by the options as JSON if there are any.
 */
export function settingText(setting: unknown): string
/**
 * Compares the enabled rules of two resolved configs.
 * @param {Record<string, unknown> | undefined} baseRules - The rules of the baseline file.
 * @param {Record<string, unknown> | undefined} rules - The rules of the file being compared.
 * @returns {string[]} Sorted by rule: `+ name = setting` (only here), `- name` (only in the baseline) and
 *   `~ name = setting` (both, set differently).
 */
export function ruleDelta(
  baseRules: Record<string, unknown> | undefined,
  rules: Record<string, unknown> | undefined
): string[]
/**
 * Names the environments whose globals a resolved config defines in full.
 * @param {import('eslint').Linter.Config} config - What `ESLint#calculateConfigForFile` returned.
 * @returns {string} Such as `browser node jest`, or `none`.
 */
export function globalSets(config: import('eslint').Linter.Config): string
/**
 * Names what parses a file under a resolved config.
 * @param {import('eslint').Linter.Config} config - What `ESLint#calculateConfigForFile` returned.
 * @returns {string} The parser's name (`espree` by default), or `json` with its language options other than
 *   `parserOptions` (which only JavaScript parsers read).
 */
export function languageName(config: import('eslint').Linter.Config): string
/**
 * Counts the enabled rules of a resolved config per plugin.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {string} One line, such as `core=120 import-x=20 react=40`.
 */
export function pluginCounts(rules: Record<string, unknown> | undefined): string
/**
 * Formats lint results.
 * @param {import('eslint').ESLint.LintResult[]} results - What `ESLint#lintFiles` returned.
 * @param {string} root - Paths are shown relative to this directory, with `/` on every platform.
 * @returns {string[]} A line per file with problems, each followed by `line:column severity rule` lines.
 */
export function lintLines(results: import('eslint').ESLint.LintResult[], root: string): string[]
/**
 * Lists the lines that differ between a saved snapshot and the current output, pairing lines about the same rule or
 * file so a changed line reads as one entry instead of a removal and an addition.
 * @param {string} saved - The saved snapshot.
 * @param {string} now - The current output.
 * @returns {string[]} One line per change.
 */
export function snapshotChanges(saved: string, now: string): string[]
/**
 * Compares lines with the saved snapshot. On a mismatch it fails with only the lines that changed, instead of
 * node:test's dump of the whole saved and current text.
 * @param {import('node:test').TestContext} t - The test context.
 * @param {string[]} lines - The lines to snapshot.
 * @param {string} [file] - Save the snapshot to this file of its own instead of the test file's `.snapshot`.
 */
export function assertSnapshot(t: any, lines: string[], file?: string): void
/**
 * An import resolver for fixtures that have no node_modules. It resolves the named packages to an install location
 * outside the fixtures, so import rules treat them as installed external packages. Nothing reads those files.
 * Put it first in `import-x/resolver-next`, ahead of the repo's own resolver.
 * @param {string[]} names - The packages the fixtures import.
 * @returns {object} An `import-x/resolver-next` resolver.
 */
export function installedPackages(names: string[]): object
export function asText(value: string): string
export function block(lines: string[]): string
