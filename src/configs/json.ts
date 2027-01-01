import json from '@eslint/json'
import type { ESLint, Linter } from 'eslint'
import { JSON_FILES, JSONC_FILES } from '../files.ts'
import { withPluginsEverywhere } from '../utils.ts'

// @eslint/json types its rules against its own JSON source code, which ESLint 9's generic `Plugin` type can't express,
// so the plugin needs a cast to fit a `Linter.Config`. ESLint loads it as usual.
const jsonPlugin = json as unknown as ESLint.Plugin

/**
 * JSON files through ESLint's own JSON language. tsconfig and editor settings allow comments.
 */
const jsonConfig: Linter.Config[] = withPluginsEverywhere('fs/json', [
  {
    name: 'fs/json',
    files: JSON_FILES,
    ignores: JSONC_FILES,
    plugins: { json: jsonPlugin },
    language: 'json/json',
    rules: json.configs.recommended.rules,
  },
  {
    name: 'fs/json/jsonc',
    files: JSONC_FILES,
    plugins: { json: jsonPlugin },
    language: 'json/jsonc',
    languageOptions: { allowTrailingCommas: true },
    rules: json.configs.recommended.rules,
  },
])

export default jsonConfig
