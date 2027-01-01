import { readdirSync } from 'node:fs'
import path from 'node:path'
import type { Linter } from 'eslint'
import { DEV_FILES } from '../files.ts'

/** Where a monorepo's packages are: see `monorepoPackages`. */
export type MonorepoOptions = {
  /** The monorepo root, usually `import.meta.dirname` in eslint.config.mjs. */
  root: string
  /** The directory holding the packages, relative to `root`. Default `packages`. */
  packagesDir?: string
  /**
   * More dev-only globs per package name, relative to the package (test helpers with names the shared globs don't
   * match).
   */
  extraDevFiles?: Record<string, string[]>
}

/**
 * Per-package dependency checks for a monorepo (nx, lerna or npm workspaces), such as zion: each package's code may
 * only import what that package's package.json declares, and its dev-only files may also use the root devDependencies.
 * Without this, import-x/no-extraneous-dependencies only reads the root package.json, so a package can ship an import
 * that its own package.json is missing.
 *
 * Builds one config per package directory.
 * @param options - Where the packages are.
 * @returns One config for each package's code and one for its dev-only files.
 */
export default function monorepoPackages({
  root,
  packagesDir = 'packages',
  extraDevFiles = {},
}: MonorepoOptions): Linter.Config[] {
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
