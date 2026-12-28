export const JS_FILES: string[]
export const TS_FILES: string[]
export const CODE_FILES: string[]
export const JSX_FILES: string[]
export const JEST_FILES: string[]
export const VITEST_FILES: string[]
/**
 * `*.spec.*` is Cypress in reactApp (as in the eslintrc config), and Vitest in the presets without Cypress: no preset
 * has both layers.
 */
export const CYPRESS_FILES: string[]
export const STORY_FILES: string[]
/**
 * Files in a front-end repo that run in Node: build and tool config, Storybook's config and scripts. Recursive, so a
 * monorepo's packages/<name>/.storybook/ and packages/<name>/scripts/ count too.
 */
export const NODE_TOOLING_FILES: string[]
/**
 * Files that only run at dev or build time, so they may import devDependencies.
 */
export const DEV_FILES: string[]
export const JSON_FILES: string[]
export const JSONC_FILES: string[]
export const DEFAULT_IGNORES: string[]
