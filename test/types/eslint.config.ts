// Type-checked in CI (`npm run types:check`): a TypeScript consumer's eslint.config.ts against types/.
import { defineConfig } from 'eslint/config'
import frontier, { configs, files, presets, scope } from '@fs/eslint-config-frontier-react'

export default defineConfig([
  ...frontier,
  ...presets.nodeService({ tests: 'vitest', level: 'strict' }),
  ...presets.reactMonorepo({ root: '.', jsxRuntime: 'automatic' }),
  ...scope(configs.node, { files: files.NODE_TOOLING_FILES }),
  ...configs.untyped,
])
