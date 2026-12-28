export default typescriptConfig
/**
 * TypeScript files, with type information. typescript-eslint's strict and stylistic type-checked sets replace the 11.x
 * `recommended` + `stylistic` (untyped) sets; type information is what lets rules like no-floating-promises,
 * no-unnecessary-condition and no-deprecated work.
 *
 * The parser finds each file's tsconfig through the project service. A repo with several tsconfigs, or files no
 * tsconfig includes, sets `languageOptions.parserOptions.projectService` / `tsconfigRootDir` in its own config.
 */
declare const typescriptConfig: import('eslint').Linter.Config[]
