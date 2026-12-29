export default typescriptGuardrailsConfig
/**
 * The guardrails for TypeScript files: no `any` or unchecked assertions, no floating promises or deprecated APIs.
 * Several restate a level the typescript layer already sets, so this file is the one place that lists them and says
 * why. They need type information, so compose them after `typescript`; like `guardrails`, the presets set them to
 * `warn` at the default level and `error` at the strict level (see levels.js).
 */
declare const typescriptGuardrailsConfig: import('eslint').Linter.Config[]
