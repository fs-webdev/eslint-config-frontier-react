// Type-checked in CI (`npm run types:check`): resolves every public subpath's declarations, so a wrong
// `exports` types path fails. ESLint ignores this file: the tooling preset doesn't parse TypeScript syntax.
import type jestConfig from '@fs/eslint-config-frontier-react/configs/jest'
import type { JS_FILES } from '@fs/eslint-config-frontier-react/files'
import type { atLevel } from '@fs/eslint-config-frontier-react/levels'
import type { reactApp } from '@fs/eslint-config-frontier-react/presets'
import type prettierOptions from '@fs/eslint-config-frontier-react/prettier-options'
import type { severity } from '@fs/eslint-config-frontier-react/testing'

export type PublicSubpaths = [
  typeof jestConfig,
  typeof JS_FILES,
  typeof atLevel,
  typeof reactApp,
  typeof prettierOptions,
  typeof severity,
]
