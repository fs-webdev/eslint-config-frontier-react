// Helpers for snapshot tests of an ESLint config, shared with @fs/eslint-config-tree. Each turns ESLint output into
// plain text with one rule or message per line, so a rule change shows up as a short line diff in review instead of
// a diff of a full --print-config dump.
import path from 'node:path'

const SEVERITIES = ['off', 'warn', 'error']

/**
 * Names the severity of a rule setting.
 * @param {unknown} setting - A severity, or an array of [severity, ...options].
 * @returns {string} `off`, `warn` or `error`.
 */
export function severity(setting) {
  const level = Array.isArray(setting) ? setting[0] : setting
  return typeof level === 'number' ? (SEVERITIES[level] ?? String(level)) : String(level)
}

/**
 * Lists the enabled rules of a resolved config.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {Array<[string, unknown]>} Enabled rules and their settings, sorted by name.
 */
export function enabledRules(rules) {
  return Object.entries(rules ?? {})
    .filter(([, setting]) => severity(setting) !== 'off')
    .sort(([a], [b]) => a.localeCompare(b))
}

/**
 * Formats the enabled rules of a resolved config.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {string[]} One `name = severity [options]` line per rule.
 */
export function ruleLines(rules) {
  return enabledRules(rules).map(([name, setting]) => {
    const options = Array.isArray(setting) ? setting.slice(1) : []
    return `${name} = ${severity(setting)}${options.length ? ` ${JSON.stringify(options)}` : ''}`
  })
}

/**
 * Counts the enabled rules of a resolved config per plugin.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {string} One line, such as `core=120 import-x=20 react=40`.
 */
export function pluginCounts(rules) {
  const counts = new Map()
  for (const [name] of enabledRules(rules)) {
    const slash = name.lastIndexOf('/')
    const plugin = slash === -1 ? 'core' : name.slice(0, slash)
    counts.set(plugin, (counts.get(plugin) ?? 0) + 1)
  }
  return [...counts].map(([plugin, count]) => `${plugin}=${count}`).join(' ')
}

/**
 * Formats lint results.
 * @param {import('eslint').ESLint.LintResult[]} results - What `ESLint#lintFiles` returned.
 * @param {string} root - Paths are shown relative to this directory.
 * @returns {string[]} A line per file with problems, each followed by `line:column severity rule` lines.
 */
export function lintLines(results, root) {
  return results
    .filter((result) => result.messages.length)
    .map((result) => [
      path.relative(root, result.filePath),
      ...result.messages.map(
        (message) =>
          `  ${message.line}:${message.column} ${severity(message.severity)} ${message.ruleId ?? message.message}`
      ),
    ])
    .sort(([a], [b]) => a.localeCompare(b))
    .flat()
}

/**
 * A snapshot serializer that stores text as is, not as a JSON string: `t.assert.snapshot(text, { serializers: [asText] })`.
 * @param {string} value - The snapshot text.
 * @returns {string} The same text.
 */
export const asText = (value) => value

/**
 * Joins lines into a snapshot block that starts and ends on its own line, so the snapshot file reads cleanly.
 * @param {string[]} lines - The lines of the block.
 * @returns {string} The block.
 */
export const block = (lines) => `\n${lines.join('\n')}\n`

/**
 * An import resolver for fixtures that have no node_modules. It resolves the named packages to an install location
 * outside the fixtures, so import rules treat them as installed external packages. Nothing reads those files.
 * Put it first in `import-x/resolver-next`, ahead of the repo's own resolver.
 * @param {string[]} names - The packages the fixtures import.
 * @returns {object} An `import-x/resolver-next` resolver.
 */
export function installedPackages(names) {
  return {
    name: 'installed-packages',
    interfaceVersion: 3,
    resolve: (source) =>
      names.includes(source)
        ? { found: true, path: path.join(path.parse(process.cwd()).root, 'node_modules', source, 'index.js') }
        : { found: false },
  }
}
