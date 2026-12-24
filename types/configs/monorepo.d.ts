/**
 * Builds one config per package directory.
 * @param {object} options - Where the packages are.
 * @param {string} options.root - The monorepo root, usually `import.meta.dirname` in eslint.config.mjs.
 * @param {string} [options.packagesDir] - The directory holding the packages, relative to `root`.
 * @param {Record<string, string[]>} [options.extraDevFiles] - More dev-only globs per package name, relative to the
 *   package (test helpers with names the shared globs don't match).
 * @returns {import('eslint').Linter.Config[]} One config for each package's code and one for its dev-only files.
 */
export default function monorepoPackages({
  root,
  packagesDir,
  extraDevFiles,
}: {
  root: string
  packagesDir?: string
  extraDevFiles?: Record<string, string[]>
}): import('eslint').Linter.Config[]
