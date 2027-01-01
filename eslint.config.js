// This repo lints itself with its own nodeService preset (TypeScript source in src/, JavaScript tests and scripts),
// plus JSDoc checks for the JavaScript files.
import { defineConfig } from 'eslint/config'
import { configs, presets } from './src/index.ts'

export default defineConfig([
  { ignores: ['test/fixtures/**'] },
  ...presets.nodeService({ tests: 'none' }),
  ...configs.jsdoc,
])
