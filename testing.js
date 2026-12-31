// Helpers for snapshot tests of an ESLint config, shared with @fs/eslint-config-tree. Each turns ESLint output into
// plain text with one rule or message per line, so a rule change shows up as a short line diff in review instead of
// a diff of a full --print-config dump.
import assert from 'node:assert/strict'
import path from 'node:path'
import globals from 'globals'

const SEVERITIES = ['off', 'warn', 'error']

// Code-point order rather than localeCompare, so the snapshots are the same whatever the machine's locale.
const byCodePoint = (a, b) => Number(a > b) - Number(a < b)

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
    .sort(([a], [b]) => byCodePoint(a, b))
}

/**
 * Formats the enabled rules of a resolved config.
 * @param {Record<string, unknown> | undefined} rules - The `rules` of a resolved config.
 * @returns {string[]} One `name = severity [options]` line per rule.
 */
export function ruleLines(rules) {
  return enabledRules(rules).map(([name, setting]) => `${name} = ${settingText(setting)}`)
}

/**
 * Formats a rule setting.
 * @param {unknown} setting - A severity, or an array of [severity, ...options].
 * @returns {string} The severity, followed by the options as JSON if there are any.
 */
export function settingText(setting) {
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
export function ruleDelta(baseRules, rules) {
  const base = new Map(enabledRules(baseRules).map(([name, setting]) => [name, settingText(setting)]))
  const here = new Map(enabledRules(rules).map(([name, setting]) => [name, settingText(setting)]))
  const names = [...new Set([...base.keys(), ...here.keys()])].sort(byCodePoint)
  return names.flatMap((name) => {
    if (!base.has(name)) return [`+ ${name} = ${here.get(name)}`]
    if (!here.has(name)) return [`- ${name}`]
    return base.get(name) === here.get(name) ? [] : [`~ ${name} = ${here.get(name)}`]
  })
}

const GLOBAL_SETS = ['browser', 'node', 'jest', 'vitest', 'mocha']

/**
 * Names the environments whose globals a resolved config defines in full.
 * @param {import('eslint').Linter.Config} config - What `ESLint#calculateConfigForFile` returned.
 * @returns {string} Such as `browser node jest`, or `none`.
 */
export function globalSets(config) {
  const defined = config.languageOptions?.globals ?? {}
  const sets = GLOBAL_SETS.filter((set) =>
    Object.keys(globals[set]).every((name) => Object.hasOwn(defined, name) && defined[name] !== 'off')
  )
  return sets.join(' ') || 'none'
}

/**
 * Names what parses a file under a resolved config.
 * @param {import('eslint').Linter.Config} config - What `ESLint#calculateConfigForFile` returned.
 * @returns {string} The parser's name (`espree` by default), or `json` with its language options other than
 *   `parserOptions` (which only JavaScript parsers read).
 */
export function languageName(config) {
  const parser = config.languageOptions?.parser?.meta?.name
  if (parser) return parser
  if (!config.language?.visitorKeys?.Document) return 'espree'
  const { parserOptions, ...options } = config.languageOptions ?? {}
  return Object.keys(options).length ? `json ${JSON.stringify(options)}` : 'json'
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
 * @param {string} root - Paths are shown relative to this directory, with `/` on every platform.
 * @returns {string[]} A line per file with problems, each followed by `line:column severity rule` lines.
 */
export function lintLines(results, root) {
  return results
    .filter((result) => result.messages.length)
    .map((result) => [
      path.relative(root, result.filePath).split(path.sep).join('/'),
      ...result.messages.map(
        (message) =>
          `  ${message.line}:${message.column} ${severity(message.severity)} ${message.ruleId ?? message.message}`
      ),
    ])
    .sort(([a], [b]) => byCodePoint(a, b))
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

// The part of a snapshot line that names what it's about: the rule (after any `+`, `-` or `~` marker), the preset
// and file of a plugin-count line, or the file, position and rule of a lint message, so a message whose severity
// changes reads as one change.
const lineKey = (line) => {
  const message = /^(\S+ \d+:\d+) (?:off|warn|error) (.+)$/.exec(line)
  return message ? `${message[1]} ${message[2]}` : line.replace(/^[+~-] /, '').split(/ = |: /)[0]
}

const isCountList = (text) => text.split(' ').every((token) => /^\S+=\d+$/.test(token))

// How a plugin-count line changed, naming only the plugins whose count differs: `jest rules on 20 → 19`.
function countChanges(saved, now) {
  const counts = (text) => new Map(text.split(' ').map((token) => token.split('=')))
  const [before, after] = [counts(saved), counts(now)]
  return [...new Set([...before.keys(), ...after.keys()])]
    .filter((plugin) => before.get(plugin) !== after.get(plugin))
    .map((plugin) => `${plugin} rules on ${before.get(plugin) ?? 0} → ${after.get(plugin) ?? 0}`)
    .join(', ')
}

// Puts the file header in front of each indented line under it (lint results list messages under their file), so a
// changed message says which file it's in.
function withHeaders(lines) {
  let header = ''
  return lines.map((line) => {
    if (!/^\s/.test(line)) {
      header = line
      return line
    }
    return `${header} ${line.trim()}`
  })
}

// A rule line without its `+`, `-` or `~` marker: just the rule and its setting, with `-` (turned off) as `= off`.
function inWords(line) {
  const marker = /^([+~-]) /.exec(line)?.[1]
  if (!marker) return line
  return marker === '-' ? `${line.slice(2)} = off` : line.slice(2)
}

/**
 * Lists the lines that differ between a saved snapshot and the current output, pairing lines about the same rule or
 * file so a changed line reads as one entry instead of a removal and an addition.
 * @param {string} saved - The saved snapshot.
 * @param {string} now - The current output.
 * @returns {string[]} One line per change.
 */
export function snapshotChanges(saved, now) {
  const [savedLines, nowLines] = [saved, now].map((text) => withHeaders(text.split('\n').filter(Boolean)))
  const gone = savedLines.filter((line) => !nowLines.includes(line))
  const added = nowLines.filter((line) => !savedLines.includes(line))
  const addedByKey = new Map(added.map((line) => [lineKey(line), line]))
  const changes = gone.map((line) => {
    const replacement = addedByKey.get(lineKey(line))
    if (replacement === undefined) return `  removed: ${inWords(line)}`
    addedByKey.delete(lineKey(line))
    const [savedRest, nowRest] = [line, replacement].map((text) => text.slice(text.indexOf(': ') + 2))
    if (line.includes(': ') && isCountList(savedRest) && isCountList(nowRest)) {
      return `  changed: ${lineKey(line)}: ${countChanges(savedRest, nowRest)}`
    }
    return `  changed: ${inWords(line)}\n       to: ${inWords(replacement)}`
  })
  return [...changes, ...[...addedByKey.values()].map((line) => `  added:   ${inWords(line)}`)]
}

/**
 * Compares lines with the saved snapshot. On a mismatch it fails with only the lines that changed, instead of
 * node:test's dump of the whole saved and current text.
 * @param {import('node:test').TestContext} t - The test context.
 * @param {string[]} lines - The lines to snapshot.
 * @param {string} [file] - Save the snapshot to this file of its own instead of the test file's `.snapshot`.
 */
export function assertSnapshot(t, lines, file) {
  try {
    if (file) t.assert.fileSnapshot(`${lines.join('\n')}\n`, file, { serializers: [asText] })
    else t.assert.snapshot(block(lines), { serializers: [asText] })
  } catch (error) {
    if (!(error instanceof assert.AssertionError)) throw error
    const changes = snapshotChanges(String(error.expected), String(error.actual))
    const mismatch = new Error()
    mismatch.name = 'SnapshotChanged'
    mismatch.stack = [
      'SnapshotChanged: differs from the saved snapshot',
      ...changes,
      '  If the change is intended, run `npm run test:update` and review the snapshot diff.',
    ].join('\n')
    throw mismatch
  }
}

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
        ? {
            found: true,
            path: path.join(path.parse(process.cwd()).root, 'node_modules', source, 'index.js'),
          }
        : { found: false },
  }
}
