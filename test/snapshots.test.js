// What each setup gives a consumer, saved as plain-text snapshots (snapshots.test.js.snapshot) so a rule change
// shows up as a readable diff in review:
//
// 1. Plugin counts: per setup and file shape (probes.js), how many rules each plugin turns on. A one-screen
//    overview of which configs reach which files.
// 2. Resolved rules, per setup: the parser and every enabled rule with its options for the baseline file shape,
//    then for every other shape how it differs from the baseline (`+` only there, `-` not there, `~` set
//    differently). A rule change shows up once, under the shapes it affects. A shape that is shorter in full, such as
//    JSON, lists its rules in full.
// 3. Lint results: what the fixtures report under reactApp, saved on their own in lint-results.snapshot so they stay
//    a short, readable diff next to the rule lists. The fixtures break rules on purpose, so this proves a rule fires
//    (and doesn't crash) rather than just being set.
//
// After an intended change, run `npm run test:update` and review the snapshot diffs.
const assert = require('node:assert/strict')
const path = require('node:path')
const { describe, it } = require('node:test')
// The eslintrc API by its explicit name: under ESLint 9 (also in the peer range) `ESLint` is the flat-config class.
// eslint-disable-next-line import/no-unresolved -- eslint-plugin-import doesn't read the `exports` map that defines it
const { LegacyESLint } = require('eslint/use-at-your-own-risk')
const { assertSnapshot, linkSelfIntoNodeModules, lintLines, pluginCounts, ruleDelta, ruleLines } = require('./helpers')
const probes = require('./probes')

const repoRoot = path.join(__dirname, '..')
const fixtures = path.join(__dirname, 'fixtures')
const config = (name) => path.join(repoRoot, name)

linkSelfIntoNodeModules(repoRoot)

const eslintFor = (configs) =>
  new LegacyESLint({
    cwd: fixtures,
    useEslintrc: false,
    resolvePluginsRelativeTo: repoRoot,
    baseConfig: {
      extends: configs.map(config),
      // The fixtures have no node_modules: declare what a consumer would have installed, and treat the packages the
      // fixtures import as installed.
      settings: {
        jest: { version: 30 },
        react: { version: '18.3.1' },
        'import/core-modules': ['react', '@testing-library/react'],
      },
    },
  })

const cases = {
  // What @fs/react-scripts 8 lints with: index.js, plus typescript.js when the app has a tsconfig.json.
  reactApp: {
    eslint: eslintFor(['index.js', 'typescript.js']),
  },
  // The composition node.js documents for services.
  nodeService: {
    eslint: eslintFor(['es6.js', 'typescript.js', 'node.js', 'prettierSetup.js']),
  },
}

// The parser, by package name rather than the absolute path ESLint resolves it to.
const parserName = (resolved) => {
  const [scopeOrName, name] = resolved.parser?.split(`node_modules${path.sep}`).pop().split(path.sep) ?? []
  return scopeOrName?.startsWith('@') ? `${scopeOrName}/${name}` : scopeOrName
}

// The resolved config of a probe, or undefined when the setup ignores the file.
const resolve = async (eslint, file) =>
  (await eslint.isPathIgnored(file)) ? undefined : eslint.calculateConfigForFile(file)

const [baseline, ...others] = probes

describe('plugin counts per preset and file shape', () => {
  it('overview', async (t) => {
    const lines = await Promise.all(
      Object.entries(cases).flatMap(([preset, { eslint }]) =>
        probes.map(async ({ path: file }) => {
          const resolved = await resolve(eslint, file)
          return `${preset} ${file}: ${resolved ? pluginCounts(resolved.rules) : '(ignored)'}`
        })
      )
    )
    assertSnapshot(t, lines)
  })
})

Object.entries(cases).forEach(([preset, { eslint }]) => {
  describe(`${preset} resolved rules`, () => {
    const baseResolved = resolve(eslint, baseline.path)

    it(baseline.path, async (t) => {
      const resolved = await baseResolved
      assertSnapshot(t, [`parser: ${parserName(resolved)}`, ...ruleLines(resolved.rules)])
    })

    others.forEach(({ path: file }) => {
      it(file, async (t) => {
        const [base, resolved] = await Promise.all([baseResolved, resolve(eslint, file)])
        let lines = ['(ignored)']
        if (resolved) {
          const parser = parserName(resolved) === parserName(base) ? [] : [`parser: ${parserName(resolved)}`]
          const delta = ruleDelta(base.rules, resolved.rules)
          const full = ruleLines(resolved.rules)
          // A shape that shares few rules with the baseline (JSON) is shorter in full than as a `-` line per
          // baseline rule; full lists have no `+`/`-`/`~` markers.
          lines = [...parser, ...(full.length < delta.length ? full : delta)]
          if (!lines.length) lines = [`(same as ${baseline.path})`]
        }
        assertSnapshot(t, lines)
      })
    })
  })
})

describe('reactApp lint results', () => {
  it('fixtures', async (t) => {
    const results = await cases.reactApp.eslint.lintFiles(['.'])
    const fatal = results.flatMap((result) => result.messages.filter((message) => message.fatal || !message.ruleId))
    assert.deepEqual(fatal, [], 'every fixture lints without a crash or parse error')
    assertSnapshot(t, lintLines(results, fixtures), path.join(__dirname, 'lint-results.snapshot'))
  })
})
