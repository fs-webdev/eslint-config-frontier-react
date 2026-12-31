// Type-checked in CI (`npm run check-types:built-package`): a TypeScript consumer's eslint.config.ts against dist/.
import { defineConfig } from 'eslint/config'
import frontier, { configs, files, presets, scope } from '@fs/eslint-config-frontier-react'

export default defineConfig([
  ...frontier,
  ...presets.nodeService({ tests: 'vitest', level: 'strict' }),
  ...presets.archesService({ acceptanceTests: files.ARCHES_ACCEPTANCE_FILES, level: 'strict' }),
  ...presets.reactMonorepo({ root: '.', jsxRuntime: 'automatic' }),
  ...presets.archesMonorepo({ root: '.', clientFiles: files.ARCHES_CLIENT_FILES, level: 'strict' }),
  ...scope(configs.node, { files: files.NODE_TOOLING_FILES }),
  ...configs.untyped,
])
