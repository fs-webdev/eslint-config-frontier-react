// Helpers for the snapshot tests. Each turns ESLint output into plain text with one rule or message per line, so a
// rule change shows up as a short line diff in review instead of a diff of a full --print-config dump.
const fs = require('fs')
const path = require('path')

const SEVERITIES = ['off', 'warn', 'error']

/**
 * Names the severity of a rule setting.
 * @param {unknown} setting - A severity, or an array of [severity, ...options].
 * @returns {string} `off`, `warn` or `error`.
 */
function severity(setting) {
  const level = Array.isArray(setting) ? setting[0] : setting
  return typeof level === 'number' ? (SEVERITIES[level] ?? String(level)) : String(level)
}

/**
 * Lists the enabled rules of a resolved config.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {Array<[string, unknown]>} Enabled rules and their settings, sorted by name.
 */
function enabledRules(rules) {
  return Object.entries(rules ?? {})
    .filter(([, setting]) => severity(setting) !== 'off')
    .sort(([a], [b]) => a.localeCompare(b))
}

/**
 * Formats the enabled rules of a resolved config.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {string[]} One `name = severity [options]` line per rule.
 */
function ruleLines(rules) {
  return enabledRules(rules).map(([name, setting]) => `${name} = ${settingText(setting)}`)
}

/**
 * Formats a rule setting.
 * @param {unknown} setting - A severity, or an array of [severity, ...options].
 * @returns {string} The severity, followed by the options as JSON if there are any.
 */
function settingText(setting) {
  const options = Array.isArray(setting) ? setting.slice(1) : []
  return `${severity(setting)}${options.length ? ` ${JSON.stringify(options)}` : ''}`
}

/**
 * Compares the enabled rules of two resolved configs.
 * @param {Record<string, unknown> | undefined} baseRules - The rules of the baseline file.
 * @param {Record<string, unknown> | undefined} rules - The rules of the file being compared.
 * @returns {string[]} Sorted by rule: `+ name = setting` (only here), `- name` (only in the baseline) and
 *   `~ name = setting` (both, set differently).
 */
function ruleDelta(baseRules, rules) {
  const base = new Map(enabledRules(baseRules).map(([name, setting]) => [name, settingText(setting)]))
  const here = new Map(enabledRules(rules).map(([name, setting]) => [name, settingText(setting)]))
  const names = [...new Set([...base.keys(), ...here.keys()])].sort((a, b) => a.localeCompare(b))
  return names.flatMap((name) => {
    if (!base.has(name)) return [`+ ${name} = ${here.get(name)}`]
    if (!here.has(name)) return [`- ${name}`]
    return base.get(name) === here.get(name) ? [] : [`~ ${name} = ${here.get(name)}`]
  })
}

/**
 * Counts the enabled rules of a resolved config per plugin.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {string} One line, such as `core=120 import=20 react=40`.
 */
function pluginCounts(rules) {
  const counts = new Map()
  enabledRules(rules).forEach(([name]) => {
    const slash = name.lastIndexOf('/')
    const plugin = slash === -1 ? 'core' : name.slice(0, slash)
    counts.set(plugin, (counts.get(plugin) ?? 0) + 1)
  })
  return [...counts].map(([plugin, count]) => `${plugin}=${count}`).join(' ')
}

/**
 * Formats lint results.
 * @param {import('eslint').ESLint.LintResult[]} results - What `ESLint#lintFiles` returned.
 * @param {string} root - Paths are shown relative to this directory.
 * @returns {string[]} A line per file with problems, each followed by `line:column severity rule` lines.
 */
function lintLines(results, root) {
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
const asText = (value) => value

/**
 * Joins lines into a snapshot block that starts and ends on its own line, so the snapshot file reads cleanly.
 * @param {string[]} lines - The lines of the block.
 * @returns {string} The block.
 */
const block = (lines) => `\n${lines.join('\n')}\n`

/**
 * index.js extends its siblings by package name (`@fs/eslint-config-frontier-react/react`), which resolves in a
 * consuming app but not in this repo unless the package can find itself. Symlinks it into node_modules, as
 * scripts/validateConfigs.js does.
 * @param {string} repoRoot - The repo's root directory.
 */
function linkSelfIntoNodeModules(repoRoot) {
  const { name } = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'))
  const linkPath = path.join(repoRoot, 'node_modules', name)
  if (fs.existsSync(linkPath)) return
  fs.mkdirSync(path.dirname(linkPath), { recursive: true })
  fs.symlinkSync(repoRoot, linkPath, 'dir')
}

module.exports = {
  asText,
  block,
  enabledRules,
  linkSelfIntoNodeModules,
  lintLines,
  pluginCounts,
  ruleDelta,
  ruleLines,
  severity,
}
