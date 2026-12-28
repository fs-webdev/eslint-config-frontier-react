export default jestConfig
/**
 * Jest unit tests with Testing Library and jest-dom. Applies only to `*.test.*`, `setupTests.*` and `__mocks__/`
 * (`JEST_FILES`), so a repo can compose it next to vitest or acceptance-test layers without the Jest plugin touching
 * those files.
 */
declare const jestConfig: import('eslint').Linter.Config[]
