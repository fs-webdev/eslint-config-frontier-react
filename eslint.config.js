// This repo lints itself with its own tooling preset, plus JSDoc checks for the exported helpers.
import { defineConfig } from 'eslint/config'
import { configs, presets } from './index.js'

export default defineConfig([
  { ignores: ['test/fixtures/**', 'test/types/subpaths.ts', 'types/**'] },
  ...presets.tooling(),
  ...configs.jsdoc,
])
