import { readdirSync } from 'node:fs'
import path from 'node:path'
import { DEV_FILES } from '../files.js'

/**
 * Per-package dependency checks for a monorepo (nx, lerna or npm workspaces), such as zion: each package's code may
 * only import what that package's package.json declares, and its dev-only files may also use the root devDependencies.
 * Without this, import-x/no-extraneous-dependencies only reads the root package.json, so a package can ship an import
 * that its own package.json is missing.
 *
 * Builds one config per package directory.
 * @param {object} options - Where the packages are.
 * @param {string} options.root - The monorepo root, usually `import.meta.dirname` in eslint.config.mjs.
 * @param {string} [options.packagesDir] - The directory holding the packages, relative to `root`.
 * @param {Record<string, string[]>} [options.extraDevFiles] - More dev-only globs per package name, relative to the
 *   package (test helpers with names the shared globs don't match).
 * @returns {import('eslint').Linter.Config[]} One config for each package's code and one for its dev-only files.
 */
export default function monorepoPackages({ root, packagesDir = 'packages', extraDevFiles = {} }) {
  const names = readdirSync(path.join(root, packagesDir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
  return names.flatMap((name) => {
    const dir = `${packagesDir}/${name}`
    const devFiles = [...DEV_FILES, ...(extraDevFiles[name] ?? [])].map((glob) => `${dir}/${glob}`)
    const packageDir = [path.join(root, dir), root]
    return [
      {
        name: `fs/monorepo/${name}`,
        files: [`${dir}/**`],
        rules: {
          'import-x/no-extraneous-dependencies': [
            'error',
            { devDependencies: devFiles, packageDir: path.join(root, dir), includeTypes: true },
          ],
        },
      },
      {
        name: `fs/monorepo/${name}/dev-files`,
        files: devFiles,
        rules: {
          'import-x/no-extraneous-dependencies': ['error', { devDependencies: true, packageDir, includeTypes: true }],
        },
      },
    ]
  })
}
