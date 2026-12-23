// What each setup gives a consumer, saved as plain-text snapshots (snapshots.test.js.snapshot) so a rule change
// shows up as a readable diff in review:
//
// 1. Plugin counts: per setup and file shape, how many rules each plugin turns on. A one-screen overview of which
//    configs reach which files.
// 2. Resolved rules: every enabled rule with its options, one line each, per setup and file shape.
// 3. Lint results: what the fixtures report under reactApp. The fixtures break rules on purpose, so this proves a
//    rule fires (and doesn't crash) rather than just being set.
//
// After an intended change, run `npm run test:update` and review the snapshot diff.
const assert = require('node:assert/strict')
const path = require('node:path')
const { describe, it } = require('node:test')
// The eslintrc API by its explicit name: under ESLint 9 (also in the peer range) `ESLint` is the flat-config class.
// eslint-disable-next-line import/no-unresolved -- eslint-plugin-import doesn't read the `exports` map that defines it
const { LegacyESLint } = require('eslint/use-at-your-own-risk')
const { asText, block, linkSelfIntoNodeModules, lintLines, pluginCounts, ruleLines } = require('./helpers')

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
        react: { version: '19' },
        'import/core-modules': ['react', '@testing-library/react'],
      },
    },
  })

const cases = {
  // What @fs/react-scripts 8 lints with: index.js, plus typescript.js when the app has a tsconfig.json.
  reactApp: {
    eslint: eslintFor(['index.js', 'typescript.js']),
    files: [
      'src/legacy.js',
      'src/Greeting.tsx',
      'src/Greeting.test.tsx',
      'src/Greeting.cy.tsx',
      'cypress/support.ts',
      'package.json',
    ],
  },
  // The composition node.js documents for services.
  nodeService: {
    eslint: eslintFor(['es6.js', 'typescript.js', 'node.js', 'prettierSetup.js']),
    files: ['src/legacy.js', 'src/Greeting.tsx', 'src/Greeting.test.tsx'],
  },
}

describe('plugin counts per preset and file shape', () => {
  it('overview', async (t) => {
    const lines = await Promise.all(
      Object.entries(cases).flatMap(([preset, { eslint, files }]) =>
        files.map(async (file) => {
          const resolved = await eslint.calculateConfigForFile(file)
          return `${preset} ${file}: ${pluginCounts(resolved?.rules)}`
        })
      )
    )
    t.assert.snapshot(block(lines), { serializers: [asText] })
  })
})

Object.entries(cases).forEach(([preset, { eslint, files }]) => {
  describe(`${preset} resolved rules`, () => {
    files.forEach((file) => {
      it(file, async (t) => {
        const resolved = await eslint.calculateConfigForFile(file)
        t.assert.snapshot(block(ruleLines(resolved?.rules)), { serializers: [asText] })
      })
    })
  })
})

describe('reactApp lint results', () => {
  it('fixtures', async (t) => {
    const results = await cases.reactApp.eslint.lintFiles(['.'])
    const fatal = results.flatMap((result) => result.messages.filter((message) => message.fatal || !message.ruleId))
    assert.deepEqual(fatal, [], 'every fixture lints without a crash or parse error')
    t.assert.snapshot(block(lintLines(results, fixtures)), { serializers: [asText] })
  })
})
