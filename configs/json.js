// JSON files through ESLint's own JSON language. tsconfig and editor settings allow comments.
import json from '@eslint/json'
import { JSON_FILES, JSONC_FILES } from '../files.js'
import { withPluginsEverywhere } from '../utils.js'

export default /** @type {import('eslint').Linter.Config[]} */ (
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
