export default untypedConfig
/**
 * Lints without type information: turns off every typescript-eslint rule that needs it and stops the parser from
 * building TypeScript programs. Compose it after every other layer. It's for repos that can't afford type-aware
 * linting yet, such as a monorepo whose packages import each other in cycles, where one lint run would build a program
 * for most of the repo.
 */
declare const untypedConfig: import('eslint').Linter.Config[]
