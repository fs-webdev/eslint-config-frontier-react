// What each preset gives a consumer, saved as plain-text snapshots (snapshots.test.js.snapshot) so a rule change
// shows up as a readable diff in review:
//
// 1. Plugin counts: per preset and file shape, how many rules each plugin turns on. A one-screen overview of which
//    layers reach which files.
// 2. Resolved rules: every enabled rule with its options, one line each, per preset and file shape.
// 3. Lint results: what the fixtures report under reactApp. The fixtures break rules on purpose, so this proves a
//    rule fires (and doesn't crash) rather than just being set.
//
// After an intended change, run `npm run test:update` and review the snapshot diff.
import assert from 'node:assert/strict'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import { presets } from '../index.js'
import { asText, block, installedPackages, lintLines, pluginCounts, ruleLines } from '../testing.js'

const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures')
// The fixtures have no node_modules: declare what a consumer would have installed, and resolve the packages the
// fixtures import as installed.
const consumerSettings = {
  languageOptions: { parserOptions: { tsconfigRootDir: fixtures } },
  settings: {
    jest: { version: 30 },
    react: { version: '19' },
    'import-x/resolver-next': [
      installedPackages(['react', '@testing-library/react']),
      createTypeScriptImportResolver({ alwaysTryTypes: true }),
    ],
  },
}

const eslintFor = (config) =>
  new ESLint({ cwd: fixtures, overrideConfigFile: true, overrideConfig: [...config, consumerSettings] })

const cases = {
  reactApp: {
    eslint: eslintFor(presets.reactApp()),
    files: [
      'src/legacy.js',
      'src/Greeting.tsx',
      'src/Greeting.test.tsx',
      'src/Greeting.cy.tsx',
      'cypress/support.ts',
      'package.json',
    ],
  },
  nodeService: {
    eslint: eslintFor(presets.nodeService()),
    files: ['src/legacy.js', 'src/Greeting.tsx', 'src/Greeting.test.tsx'],
  },
  tooling: {
    eslint: eslintFor(presets.tooling()),
    files: ['src/legacy.js'],
  },
}

describe('plugin counts per preset and file shape', () => {
  it('overview', async (t) => {
    const lines = []
    for (const [preset, { eslint, files }] of Object.entries(cases)) {
      for (const file of files) {
        // eslint-disable-next-line no-await-in-loop -- sequential keeps the output order stable
        const config = await eslint.calculateConfigForFile(file)
        lines.push(`${preset} ${file}: ${pluginCounts(config?.rules)}`)
      }
    }
    t.assert.snapshot(block(lines), { serializers: [asText] })
  })
})

for (const [preset, { eslint, files }] of Object.entries(cases)) {
  describe(`${preset} resolved rules`, () => {
    for (const file of files) {
      it(file, async (t) => {
        const config = await eslint.calculateConfigForFile(file)
        t.assert.snapshot(block(ruleLines(config?.rules)), { serializers: [asText] })
      })
    }
  })
}

describe('reactApp lint results', () => {
  it('fixtures', async (t) => {
    const results = await cases.reactApp.eslint.lintFiles(['.'])
    const fatal = results.flatMap((result) => result.messages.filter((message) => message.fatal || !message.ruleId))
    assert.deepEqual(fatal, [], 'every fixture lints without a crash or parse error')
    t.assert.snapshot(block(lintLines(results, fixtures)), { serializers: [asText] })
  })
})
