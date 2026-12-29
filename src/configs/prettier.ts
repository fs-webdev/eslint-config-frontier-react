// Running Prettier through ESLint made zion's lint 27% slower (674 s vs 489 s) for the same findings.
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import { CODE_FILES } from '../files.js'

/**
 * Turns off every ESLint rule that would fight Prettier. Compose last. Prettier itself runs on its own (`prettier
 * --check .` in CI, `prettier --write` in editors and lint-staged), not as a lint rule. Use prettier-options.js as the
 * repo's Prettier config.
 */
const prettierConfig = /** @type {import('eslint').Linter.Config[]} */ ([
  { ...eslintConfigPrettier, name: 'fs/prettier', files: CODE_FILES },
])

export default prettierConfig
