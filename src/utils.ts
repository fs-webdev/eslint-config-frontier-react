import type { Linter } from 'eslint'

/**
 * Narrows every config object in a layer to the given files, on top of any `files` it already has.
 * Flat config ANDs nothing on its own, so this is how a consumer reuses a layer for part of a repo,
 * e.g. the jest layer everywhere except an acceptance-test folder.
 * @param configs - The layer to narrow.
 * @param scope - Globs to add.
 * @returns The narrowed layer.
 */
export function scope(
  configs: Linter.Config[],
  { files, ignores }: { files?: string[]; ignores?: string[] }
): Linter.Config[] {
  return configs.map((config) => {
    // A config with only `ignores` is a global ignore, and one with only `plugins` registers plugins for every file
    // (see withPluginsEverywhere); scoping either would change its meaning.
    const keys = Object.keys(config).filter((key) => key !== 'name')
    if (keys.length === 1 && (keys[0] === 'ignores' || keys[0] === 'plugins')) return config
    return {
      ...config,
      // An array inside `files` means "match all of these", so each pair is one scope glob AND one of the config's own.
      ...(files && {
        files: config.files
          ? files.flatMap((scopeGlob) => (config.files ?? []).map((glob) => [scopeGlob, glob].flat()))
          : files,
      }),
      ...(ignores && { ignores: [...(config.ignores ?? []), ...ignores] }),
    }
  })
}

/**
 * Adds a config, ahead of the layer, that registers every plugin the layer uses for all files. The layer's rules stay
 * scoped to its own files, but a consumer can then set one of its rules on any glob without "could not find
 * plugin" errors.
 * @param name - The layer's name, for the config inspector.
 * @param configs - The layer.
 * @returns The layer with its plugins registered globally.
 */
export function withPluginsEverywhere(name: string, configs: Linter.Config[]): Linter.Config[] {
  const plugins = Object.fromEntries(configs.flatMap((config) => Object.entries(config.plugins ?? {})))
  return [{ name: `${name}/plugins`, plugins }, ...configs]
}
