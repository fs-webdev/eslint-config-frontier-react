export default prettierConfig
/**
 * Turns off every ESLint rule that would fight Prettier. Compose last. Prettier itself runs on its own (`prettier
 * --check .` in CI, `prettier --write` in editors and lint-staged), not as a lint rule. Use prettier-options.js as the
 * repo's Prettier config.
 */
declare const prettierConfig: import('eslint').Linter.Config[]
