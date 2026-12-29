// Strictness levels. Every preset takes `{ level }`:
//
// - `default`: what a repo can adopt without a cleanup sprint. Rules that catch real bugs stay errors; the
//   guardrails, React Compiler checks and the stricter type-checked rules are warnings, so they show in editors and
//   in agents' lint output without failing CI. Lower `--max-warnings` over time.
// - `strict`: errors only. Those warnings and every other warning become errors, except `no-warning-comments` and
//   the JSDoc rules, and test and dev files lose their `no-unsafe-*` relaxation. Where repos should end up, and what
//   agents need: a zero exit code is how an agent knows it is done, and agents ignore warnings. Adopt it with
//   `eslint --suppress-all`, which freezes the current violations in eslint-suppressions.json; CI then fails only on
//   new ones, and the file shrinks as code is fixed (`--prune-suppressions`).

/** Config names (prefixes) whose rules are all warnings at the default level. */
const DEFAULT_WARN_CONFIGS = ['fs/guardrails/']

/** Configs that only apply at the default level: relaxations for test and dev files that `strict` drops. */
const DEFAULT_ONLY_CONFIGS = new Set(['fs/guardrails/tests/typescript'])

/** Rules from other layers that are warnings at the default level: many hits in zion and the apps today. */
export const DEFAULT_WARN_RULES = new Set([
  // React Compiler checks and "you might not need an effect"
  'react-hooks/set-state-in-effect',
  'react-hooks/set-state-in-render',
  'react-hooks/refs',
  'react-hooks/purity',
  'react-hooks/immutability',
  'react-hooks/globals',
  'react-hooks/static-components',
  'react-hooks/use-memo',
  'react-hooks/error-boundaries',
  'react-you-might-not-need-an-effect/no-derived-state',
  'react-you-might-not-need-an-effect/no-chain-state-updates',
  'react-you-might-not-need-an-effect/no-event-handler',
  'react-you-might-not-need-an-effect/no-adjust-state-on-prop-change',
  'react-you-might-not-need-an-effect/no-reset-all-state-on-prop-change',
  'react-you-might-not-need-an-effect/no-pass-live-state-to-parent',
  'react-you-might-not-need-an-effect/no-pass-data-to-parent',
  'react-you-might-not-need-an-effect/no-external-store-subscription',
  'react-you-might-not-need-an-effect/no-initialize-state',
  'react/jsx-no-leaked-render',
  'react/display-name',
  // typescript-eslint strict and stylistic rules beyond its recommended set
  '@typescript-eslint/prefer-nullish-coalescing',
  '@typescript-eslint/require-await',
  '@typescript-eslint/consistent-type-definitions',
  '@typescript-eslint/consistent-type-imports',
  '@typescript-eslint/non-nullable-type-assertion-style',
  '@typescript-eslint/restrict-template-expressions',
  '@typescript-eslint/restrict-plus-operands',
  '@typescript-eslint/no-confusing-void-expression',
  '@typescript-eslint/no-unnecessary-type-parameters',
  '@typescript-eslint/no-unsafe-enum-comparison',
  '@typescript-eslint/unbound-method',
  '@typescript-eslint/explicit-module-boundary-types',
])

/** Rules (or plugin prefixes) that stay warnings at `strict`; every other warning becomes an error there. */
const WARN_AT_EVERY_LEVEL = ['no-warning-comments', 'jsdoc/']

const isError = (setting) => {
  const level = Array.isArray(setting) ? setting[0] : setting
  return level === 2 || level === 'error'
}
const asWarning = (setting) => (Array.isArray(setting) ? ['warn', ...setting.slice(1)] : 'warn')

const isWarning = (setting) => {
  const level = Array.isArray(setting) ? setting[0] : setting
  return level === 1 || level === 'warn'
}
const asError = (setting) => (Array.isArray(setting) ? ['error', ...setting.slice(1)] : 'error')
const staysWarning = (rule) =>
  WARN_AT_EVERY_LEVEL.some((name) => (name.endsWith('/') ? rule.startsWith(name) : rule === name))

/**
 * At `strict`: drops the default-only relaxations and raises the remaining warnings to errors.
 * @param {import('eslint').Linter.Config[]} configs - A preset or list of layers.
 * @returns {import('eslint').Linter.Config[]} The configs at the strict level.
 */
const atStrict = (configs) =>
  configs
    .filter((config) => !DEFAULT_ONLY_CONFIGS.has(config.name))
    .map((config) => {
      if (!config.rules) return config
      const rules = Object.fromEntries(
        Object.entries(config.rules).map(([rule, setting]) => [
          rule,
          isWarning(setting) && !staysWarning(rule) ? asError(setting) : setting,
        ])
      )
      return { ...config, rules }
    })

/**
 * Applies a strictness level to a list of configs. At `strict` every warning becomes an error except the rules in
 * `WARN_AT_EVERY_LEVEL`; at `default` the rules listed above become warnings. Both keep each rule's options and the
 * files it applies to.
 * @param {import('eslint').Linter.Config[]} configs - A preset or list of layers.
 * @param {'default' | 'strict'} level - The level.
 * @returns {import('eslint').Linter.Config[]} The configs at that level.
 */
export function atLevel(configs, level) {
  if (level === 'strict') return atStrict(configs)
  if (level !== 'default') throw new Error(`Unknown level ${JSON.stringify(level)}: use 'default' or 'strict'`)
  return configs.map((config) => {
    if (!config.rules) return config
    const wholeConfig = DEFAULT_WARN_CONFIGS.some((prefix) => config.name?.startsWith(prefix))
    const rules = Object.fromEntries(
      Object.entries(config.rules).map(([rule, setting]) => [
        rule,
        (wholeConfig || DEFAULT_WARN_RULES.has(rule)) && isError(setting) ? asWarning(setting) : setting,
      ])
    )
    return { ...config, rules }
  })
}
