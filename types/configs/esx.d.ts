export default esxConfig
/**
 * Keeps shipped browser code to ES2022 syntax and APIs, which is what @fs/react-scripts targets. Presets apply it to
 * `src/**` only; tests and tooling run on newer runtimes.
 */
declare const esxConfig: import('eslint').Linter.Config[]
