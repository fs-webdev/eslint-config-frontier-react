import json from '@eslint/json'
import { JSON_FILES, JSONC_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

/**
 * JSON files through ESLint's own JSON language. tsconfig and editor settings allow comments.
 */
const jsonConfig = /** @type {import('eslint').Linter.Config[]} */ (
  withPluginsEverywhere('fs/json', [
    {
      name: 'fs/json',
      files: JSON_FILES,
      ignores: JSONC_FILES,
      plugins: { json },
      language: 'json/json',
      rules: json.configs.recommended.rules,
    },
    {
      name: 'fs/json/jsonc',
      files: JSONC_FILES,
      plugins: { json },
      language: 'json/jsonc',
      languageOptions: { allowTrailingCommas: true },
      rules: json.configs.recommended.rules,
    },
  ])
)

export default jsonConfig
