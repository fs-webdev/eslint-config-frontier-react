// What each preset gives a consumer, saved as plain-text snapshots (snapshots.test.js.snapshot) so a rule change
// shows up as a readable diff in review:
//
// 1. Plugin counts: per preset and file shape (probes.js), how many rules each plugin turns on. A one-screen
//    overview of which layers reach which files.
// 2. Resolved rules, per preset: the parser and every enabled rule with its options for the baseline file shape,
//    then for every other shape how it differs from the baseline (`+` only there, `-` not there, `~` set
//    differently). A rule change shows up once, under the shapes it affects. A shape that is shorter in full, such as
//    JSON, lists its rules in full.
// 3. Lint results: what the fixtures report under reactApp, saved on their own in lint-results.snapshot so they stay
//    a short, readable diff next to the rule lists. The fixtures break rules on purpose, so this proves a rule fires
//    (and doesn't crash) rather than just being set.
//
// After an intended change, run `npm run test:update` and review the snapshot diffs.
import assert from 'node:assert/strict'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import { configs, presets } from '@fs/eslint-config-frontier-react'
import wdio from '@fs/eslint-config-frontier-react/configs/wdio'
import { WDIO_FILES } from '@fs/eslint-config-frontier-react/files'
import {
  assertSnapshot,
  globalSets,
  installedPackages,
  languageName,
  lintLines,
  pluginCounts,
  ruleDelta,
  ruleLines,
} from '@fs/eslint-config-frontier-react/testing'
import probes from './probes.js'

const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures')
// The fixtures have no node_modules: declare what a consumer would have installed, and resolve the packages the
// fixtures import as installed.
const consumerSettings = {
  languageOptions: { parserOptions: { tsconfigRootDir: fixtures } },
  settings: {
    jest: { version: 30 },
    react: { version: '18.3.1' },
    'import-x/resolver-next': [
      installedPackages(['react', '@testing-library/react', 'chai']),
      createTypeScriptImportResolver({ alwaysTryTypes: true }),
    ],
  },
}

const eslintFor = (config) =>
  new ESLint({
    cwd: fixtures,
    overrideConfigFile: true,
    overrideConfig: [...config, consumerSettings],
  })

const cases = {
  reactApp: {
    eslint: eslintFor(presets.reactApp()),
  },
  // Only the rule list differs from reactApp: no rule that needs type information.
  'reactApp untyped': {
    eslint: eslintFor([...presets.reactApp(), ...configs.untyped]),
  },
  'reactApp strict': {
    eslint: eslintFor(presets.reactApp({ level: 'strict' })),
  },
  // Only the rule list differs from reactApp: the React-in-scope rules are off.
  'reactApp automatic JSX': {
    eslint: eslintFor(presets.reactApp({ jsxRuntime: 'automatic' })),
  },
  // Every shape inside a package, since each package's dev files and dependencies are its own.
  reactMonorepo: {
    eslint: eslintFor(presets.reactMonorepo({ root: fixtures })),
    probes: probes.map((probe) => ({ ...probe, path: `packages/widget/${probe.path}` })),
  },
  viteApp: {
    eslint: eslintFor(presets.viteApp()),
  },
  nodeService: {
    eslint: eslintFor(presets.nodeService()),
  },
  // Plus the shapes an Arches service has besides its Express code.
  archesService: {
    eslint: eslintFor(presets.archesService()),
    probes: [
      ...probes,
      { path: 'test/smoke/health-spec.ts', why: 'A Vitest acceptance suite in its own test/ package.' },
      { path: 'scripts/test/drift.test.mjs', why: 'A node:test suite for a CI script, not Vitest.' },
      { path: 'src/types/index.ts', why: 'The source of the published types package.' },
      { path: 'src/types/index.js', why: 'JavaScript tsc writes beside the types package source.' },
      { path: 'src/types/GraphQLSchemaTypes.ts', why: 'graphql-codegen output.' },
      { path: 'docs/app/page.tsx', why: 'The Next docs site.' },
    ],
  },
  tooling: {
    eslint: eslintFor(presets.tooling()),
  },
}

// Options such as reactMonorepo's packageDir hold absolute paths, which differ per checkout.
const withoutCheckoutPath = (lines) => lines.map((line) => line.replaceAll(fixtures, '<fixtures>'))

// The resolved config of a probe, or undefined when the preset ignores the file.
const resolve = async (eslint, file) =>
  (await eslint.isPathIgnored(file)) ? undefined : eslint.calculateConfigForFile(file)

describe('plugin counts per preset and file shape', () => {
  it('overview', async (t) => {
    const lines = []
    for (const [preset, { eslint, probes: files = probes }] of Object.entries(cases)) {
      for (const { path: file } of files) {
        // eslint-disable-next-line no-await-in-loop -- sequential keeps the output order stable
        const config = await resolve(eslint, file)
        lines.push(`${preset} ${file}: ${config ? pluginCounts(config.rules) : '(ignored)'}`)
      }
    }
    assertSnapshot(t, lines)
  })
})

for (const [preset, { eslint, probes: files = probes }] of Object.entries(cases)) {
  describe(`${preset} resolved rules`, () => {
    // The first shape is the baseline the others are compared with.
    const [baseline, ...others] = files
    const baseConfig = resolve(eslint, baseline.path)

    it(baseline.path, async (t) => {
      const config = await baseConfig
      const lines = [`parser: ${languageName(config)}`, `globals: ${globalSets(config)}`, ...ruleLines(config.rules)]
      assertSnapshot(t, withoutCheckoutPath(lines))
    })

    for (const { path: file } of others) {
      it(file, async (t) => {
        const [base, config] = await Promise.all([baseConfig, resolve(eslint, file)])
        let lines = ['(ignored)']
        if (config) {
          const parser = languageName(config) === languageName(base) ? [] : [`parser: ${languageName(config)}`]
          const env = globalSets(config) === globalSets(base) ? [] : [`globals: ${globalSets(config)}`]
          const delta = ruleDelta(base.rules, config.rules)
          const full = ruleLines(config.rules)
          // A shape that shares few rules with the baseline (JSON) is shorter in full than as a `-` line per
          // baseline rule; full lists have no `+`/`-`/`~` markers.
          lines = [...parser, ...env, ...(full.length < delta.length ? full : delta)]
          if (!lines.length) lines = [`(same as ${baseline.path})`]
        }
        assertSnapshot(t, withoutCheckoutPath(lines))
      })
    }
  })
}

describe('reactApp lint results', () => {
  it('strict level on the AI-mistakes fixture', async (t) => {
    const results = await cases['reactApp strict'].eslint.lintFiles(['src/FullName.tsx'])
    assertSnapshot(t, lintLines(results, fixtures))
  })

  it('fixtures', async (t) => {
    // With the WDIO layer for the suite under test/, as a repo with acceptance tests composes it.
    const results = await eslintFor([...presets.reactApp({ acceptanceTests: WDIO_FILES }), ...wdio]).lintFiles(['.'])
    const fatal = results.flatMap((result) => result.messages.filter((message) => message.fatal || !message.ruleId))
    assert.deepEqual(fatal, [], 'every fixture lints without a crash or parse error')
    assertSnapshot(t, lintLines(results, fixtures), path.join(import.meta.dirname, 'lint-results.snapshot'))
  })
})

describe('reactMonorepo globals', () => {
  it("lets package code read process.env, as in reactApp's src/", async () => {
    const [result] = await cases.reactMonorepo.eslint.lintText('export const env = process.env.NODE_ENV\n', {
      filePath: path.join(fixtures, 'packages/widget/src/env.js'),
    })
    assert.deepEqual(
      result.messages.filter((message) => message.ruleId === 'no-undef'),
      []
    )
  })
})

describe('archesService acceptance suites', () => {
  it('get the Vitest globals the suites turn on with `globals: true`', async () => {
    const [result] = await cases.archesService.eslint.lintText(
      "describe('GET /health', () => {\n  it('returns 200', () => {\n    expect(200).toBe(200)\n  })\n})\n",
      { filePath: path.join(fixtures, 'test/smoke/health-spec.js') }
    )
    assert.deepEqual(
      result.messages.filter((message) => message.ruleId === 'no-undef'),
      []
    )
  })
})
