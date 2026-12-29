/**
 * Rules an agent must not switch off with an eslint-disable comment: they guard the type system and React's rules.
 * Agents disable a rule when that is the quickest way to green.
 */
export const UNDISABLEABLE_RULES: string[]
export default guardrailsConfig
/**
 * Rules aimed at the mistakes AI-written code tends to make: swallowed errors, defensive checks for impossible values,
 * copy-pasted helpers, old idioms next to new ones, and blanket eslint-disable comments. Each one has a message an
 * agent can act on without asking.
 *
 * The presets set every rule here to `warn` at the default level and `error` at the strict level (see levels.js):
 * agents treat a zero exit code as done, so strict is where a repo should end up, and bulk suppressions (`eslint
 * --suppress-all`) get it there without a big-bang cleanup.
 *
 * Compose after `react`, if used, so these levels win. The TypeScript guardrails are in `typescript-guardrails`.
 */
declare const guardrailsConfig: import('eslint').Linter.Config[]
