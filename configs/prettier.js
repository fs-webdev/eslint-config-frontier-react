// Turns off every ESLint rule that would fight Prettier. Compose last. Prettier itself runs on its own
// (`prettier --check .` in CI, `prettier --write` in editors and lint-staged), not as a lint rule: running it through
// ESLint made zion's lint 27% slower (674 s vs 489 s) for the same findings. Use prettier-options.js as the repo's
// Prettier config.
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import { CODE_FILES } from '../files.js'

export default /** @type {import('eslint').Linter.Config[]} */ ([
  { ...eslintConfigPrettier, name: 'fs/prettier', files: CODE_FILES },
])
