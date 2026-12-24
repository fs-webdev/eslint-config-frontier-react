/**
 * Narrows every config object in a layer to the given files, on top of any `files` it already has.
 * Flat config ANDs nothing on its own, so this is how a consumer reuses a layer for part of a repo,
 * e.g. the jest layer everywhere except an acceptance-test folder.
 * @param {import('eslint').Linter.Config[]} configs - The layer to narrow.
 * @param {{ files?: string[], ignores?: string[] }} scope - Globs to add.
 * @returns {import('eslint').Linter.Config[]} The narrowed layer.
 */
export function scope(
  configs: import('eslint').Linter.Config[],
  {
    files,
    ignores,
  }: {
    files?: string[]
    ignores?: string[]
  }
): import('eslint').Linter.Config[]
/**
 * Adds a config, ahead of the layer, that registers every plugin the layer uses for all files. The layer's rules stay
 * scoped to its own files, but a consumer can then set one of its rules on any glob without "could not find
 * plugin" errors.
 * @param {string} name - The layer's name, for the config inspector.
 * @param {import('eslint').Linter.Config[]} configs - The layer.
 * @returns {import('eslint').Linter.Config[]} The layer with its plugins registered globally.
 */
export function withPluginsEverywhere(
  name: string,
  configs: import('eslint').Linter.Config[]
): import('eslint').Linter.Config[]
