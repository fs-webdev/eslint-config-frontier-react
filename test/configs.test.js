// Loads every layer and preset the way a consumer does and lints real fixture files with them. Resolving a config
// catches typo'd rule names and plugins that fail to load; linting catches rules that crash at run time (a plugin
// that broke on this ESLint major) and proves the layer actually applies to the files it claims.
import assert from 'node:assert/strict'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import { configs, presets } from '@fs/eslint-config-frontier-react'
import storybook from '@fs/eslint-config-frontier-react/configs/storybook'
import wdio, { wdioFor } from '@fs/eslint-config-frontier-react/configs/wdio'
import { installedPackages } from '@fs/eslint-config-frontier-react/testing'

const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures')
// The fixtures have no node_modules: point type info at their tsconfig, and tell the Jest plugin which version a
// real Jest repo would have installed (it reads jest/package.json otherwise), and resolve the packages the fixtures
// import as installed.
const typeInfo = {
  languageOptions: { parserOptions: { tsconfigRootDir: fixtures } },
  settings: {
    jest: { version: 30 },
    react: { version: '18.3.1' },
    'import-x/resolver-next': [
      installedPackages(['react', '@testing-library/react']),
      createTypeScriptImportResolver({ alwaysTryTypes: true }),
    ],
  },
}

function eslintFor(config) {
  return new ESLint({ cwd: fixtures, overrideConfigFile: true, overrideConfig: [...config, typeInfo] })
}

async function lint(config, file) {
  const [result] = await eslintFor(config).lintFiles([file])
  const fatal = result.messages.filter((message) => message.fatal || !message.ruleId)
  assert.deepEqual(fatal, [], `${file} should lint without fatal errors`)
  return new Set(result.messages.map((message) => message.ruleId))
}

async function enabledRules(config, file) {
  const resolved = await eslintFor(config).calculateConfigForFile(file)
  return Object.entries(resolved?.rules ?? {})
    .filter(([, value]) => (Array.isArray(value) ? value[0] : value) !== 0)
    .map(([rule]) => rule)
}

describe('every layer resolves on its own', () => {
  const targets = {
    base: 'src/legacy.js',
    browser: 'src/legacy.js',
    node: 'src/legacy.js',
    typescript: 'src/Greeting.tsx',
    guardrails: 'src/legacy.js',
    typescriptGuardrails: 'src/Greeting.tsx',
    react: 'src/Greeting.tsx',
    esx: 'src/legacy.js',
    lodash: 'src/legacy.js',
    jsdoc: 'src/legacy.js',
    jest: 'src/Greeting.test.tsx',
    vitest: 'src/Greeting.test.tsx',
    cypress: 'src/Greeting.cy.tsx',
    json: 'package.json',
    jsxRuntime: 'src/Greeting.tsx',
    prettier: 'src/legacy.js',
    quality: 'src/legacy.js',
    testSelectors: 'src/Greeting.tsx',
    untyped: 'src/Greeting.tsx',
  }
  for (const [name, layer] of Object.entries(configs)) {
    // createReactApp adds globals and ignores, not rules; its own test below covers it.
    if (name === 'createReactApp') continue
    it(name, async () => {
      // Layers that name typescript-eslint rules need its plugin, so give them the typescript layer underneath.
      const config = [...configs.base, ...configs.typescript, ...layer]
      await lint(config, targets[name])
      const rules = await enabledRules(config, targets[name])
      assert.ok(rules.length > 0, `${name} applies no rules to ${targets[name]}`)
    })
  }
})

describe('storybook layer', () => {
  const config = [...configs.base, ...configs.typescript, ...storybook]
  it('lints stories', async () => {
    await lint(config, 'src/Greeting.stories.tsx')
    assert.ok((await enabledRules(config, 'src/Greeting.stories.tsx')).includes('storybook/story-exports'))
  })
  it("checks Storybook's main config for addons that aren't installed", async () => {
    assert.ok((await enabledRules(config, '.storybook/main.js')).includes('storybook/no-uninstalled-addons'))
  })
  it('swaps await-expect for the type-aware no-floating-promise in TypeScript suites, unless untyped', async () => {
    const tsSuite = 'test/login.spec.ts'
    const typed = await enabledRules([...presets.reactApp({ acceptanceTests: ['test/**'] }), ...wdio], tsSuite)
    assert.ok(typed.includes('wdio/no-floating-promise'))
    assert.ok(!typed.includes('wdio/await-expect'))
    const untyped = await enabledRules(
      [
        ...presets.reactApp({ acceptanceTests: ['test/**'] }),
        ...wdioFor(['test/**'], { typed: false }),
        ...configs.untyped,
      ],
      tsSuite
    )
    assert.ok(untyped.includes('wdio/await-expect'))
    assert.ok(!untyped.includes('wdio/no-floating-promise'))
  })

  it('stays out of the presets, since its plugin is an optional peer', async () => {
    assert.ok(
      !(await enabledRules(presets.reactApp(), 'src/Greeting.stories.tsx')).some((rule) =>
        rule.startsWith('storybook/')
      )
    )
  })
})

describe('wdio layer', () => {
  const suite = 'test/login.spec.js'
  const config = [...presets.reactApp({ acceptanceTests: ['test/**'] }), ...wdio]

  it('lints WebdriverIO suites with the WDIO, mocha and chai rules', async () => {
    const reported = await lint(config, suite)
    assert.ok(reported.has('wdio/no-pause'))
    const rules = await enabledRules(config, suite)
    for (const rule of ['mocha/no-exclusive-tests', 'chai-friendly/no-unused-expressions']) {
      assert.ok(rules.includes(rule), rule)
    }
    assert.ok(!rules.includes('import-x/extensions'), 'suites are ES modules, which need extensions')
  })

  it("keeps reactApp's Cypress and Jest layers off the suites given as acceptanceTests", async () => {
    const isTestRule = (rule) => rule.startsWith('cypress/') || rule.startsWith('jest/')
    assert.ok((await enabledRules(presets.reactApp(), suite)).some(isTestRule), '*.spec.* is Cypress without it')
    assert.ok(!(await enabledRules(config, suite)).some(isTestRule))
  })

  it('covers other folders with wdioFor', async () => {
    const rules = await enabledRules([...configs.base, ...wdioFor(['ui-tests/**'])], 'ui-tests/login.js')
    assert.ok(rules.includes('wdio/no-pause'))
  })

  it('stays out of the presets, since its plugin is an optional peer', async () => {
    assert.ok(!(await enabledRules(presets.reactApp(), suite)).some((rule) => rule.startsWith('wdio/')))
  })
})

describe('quality and testSelectors layers', () => {
  const severity = async (config, file, rule) => {
    const setting = (await eslintFor(config).calculateConfigForFile(file)).rules?.[rule]
    return Array.isArray(setting) ? setting[0] : setting
  }

  it("relaxes no-duplicate-string in Jest's __fixtures__ folders", async () => {
    const config = presets.reactApp({ level: 'strict' })
    assert.equal(await severity(config, 'src/legacy.js', 'sonarjs/no-duplicate-string'), 2)
    assert.equal(await severity(config, 'packages/a/src/__fixtures__/person.js', 'sonarjs/no-duplicate-string'), 0)
  })

  it('quality is in every preset, a warning by default and an error when strict', async () => {
    for (const preset of [presets.reactApp, presets.viteApp, presets.nodeService, presets.archesService]) {
      // eslint-disable-next-line no-await-in-loop -- four presets, order doesn't matter
      assert.equal(await severity(preset(), 'src/legacy.js', 'promise/no-nesting'), 1)
      // eslint-disable-next-line no-await-in-loop -- as above
      assert.equal(await severity(preset({ level: 'strict' }), 'src/legacy.js', 'promise/no-nesting'), 2)
    }
  })

  it('quality relaxes repeated strings and uncaught promises in tests', async () => {
    const config = presets.reactApp()
    assert.equal(await severity(config, 'src/Greeting.test.tsx', 'sonarjs/no-duplicate-string'), 0)
    assert.equal(await severity(config, 'src/Greeting.test.tsx', 'promise/catch-or-return'), 0)
  })

  it('testSelectors asks interactive elements for a data-testid, outside tests and stories', async () => {
    const config = [...presets.reactApp(), ...configs.testSelectors]
    assert.ok((await lint(config, 'src/Greeting.tsx')).has('test-selectors/button'))
    assert.equal(await severity(config, 'src/Greeting.test.tsx', 'test-selectors/button'), undefined)
    assert.equal(await severity(presets.reactApp(), 'src/Greeting.tsx', 'test-selectors/button'), undefined)
  })
})

it('typescriptGuardrails registers the typescript-eslint plugin itself', () => {
  assert.ok(configs.typescriptGuardrails.some((config) => config.plugins?.['@typescript-eslint']))
})

describe('reactApp preset', () => {
  const config = presets.reactApp()

  it('reports accessibility and directional-style problems in JSX', async () => {
    const fired = await lint(config, 'src/Banner.tsx')
    for (const rule of ['jsx-a11y/alt-text', '@fs/zion/logical-over-directional']) {
      assert.ok(fired.has(rule), `expected ${rule} in ${[...fired].join(', ')}`)
    }
  })

  it('suggests native replacements for lodash calls', async () => {
    const code = "import _ from 'lodash'\n\nexport const doubled = _.map([1, 2], (n) => n * 2)\n"
    const [result] = await eslintFor(config).lintText(code, { filePath: 'src/doubled.js' })
    const rules = result.messages.map((message) => message.ruleId)
    assert.ok(rules.includes('you-dont-need-lodash-underscore/map'), `expected lodash/map in ${rules.join(', ')}`)
  })

  it("bans the React namespace but keeps base's restricted syntax", async () => {
    const code = [
      "import React, { useState, type ReactNode } from 'react'",
      'export const a: React.ReactNode = null',
      'export const b = React.useState',
      'export const c = <React.Fragment />',
      'export const d: ReactNode = <>{String(useState)}</>',
      'for (const key in {}) String(key)',
    ].join('\n')
    const [result] = await eslintFor(config).lintText(code, { filePath: 'src/Greeting.tsx' })
    const lines = result.messages.filter((message) => message.ruleId === 'no-restricted-syntax').map(({ line }) => line)
    assert.deepEqual(lines, [2, 3, 4, 6])
  })

  it('createReactApp defines process.env in src/ and skips the service worker', async () => {
    const eslint = eslintFor([...configs.base, ...configs.browser, ...configs.createReactApp])
    const resolved = await eslint.calculateConfigForFile('src/legacy.js')
    assert.equal(resolved.languageOptions.globals.process, 'readonly')
    assert.ok(await eslint.isPathIgnored('src/serviceWorker.js'))
  })

  it('lints a component with type-aware, hooks, React and guardrail rules', async () => {
    const fired = await lint(config, 'src/Greeting.tsx')
    for (const rule of ['react-hooks/exhaustive-deps', '@typescript-eslint/no-floating-promises']) {
      assert.ok(fired.has(rule), `expected ${rule} in ${[...fired].join(', ')}`)
    }
  })

  it('lints plain JavaScript without type information', async () => {
    const fired = await lint(config, 'src/legacy.js')
    for (const rule of ['no-var', 'eqeqeq', 'no-console']) assert.ok(fired.has(rule), `expected ${rule}`)
    assert.ok(![...fired].some((rule) => rule?.startsWith('@typescript-eslint/')), 'no type-aware rules on .js')
  })

  it('applies Jest only to unit tests and Cypress only to component tests', async () => {
    const unit = await enabledRules(config, 'src/Greeting.test.tsx')
    const component = await enabledRules(config, 'src/Greeting.cy.tsx')
    assert.ok(unit.includes('jest/no-focused-tests'))
    assert.ok(!unit.some((rule) => rule.startsWith('cypress/')))
    assert.ok(component.includes('cypress/no-unnecessary-waiting'))
    assert.ok(!component.some((rule) => rule.startsWith('jest/')))
    await lint(config, 'src/Greeting.test.tsx')
    await lint(config, 'src/Greeting.cy.tsx')
  })

  it('restricts ES syntax only under src/', async () => {
    assert.ok((await enabledRules(config, 'src/legacy.js')).some((rule) => rule.startsWith('es-x/')))
    assert.ok(!(await enabledRules(config, 'cypress/support.ts')).some((rule) => rule.startsWith('es-x/')))
  })

  it('lints JSON and JSONC', async () => {
    await lint(config, 'package.json')
    await lint(config, 'tsconfig.json')
  })

  it('flags deprecated APIs, except in fixtures', async () => {
    assert.ok((await enabledRules(config, 'src/Greeting.tsx')).includes('@typescript-eslint/no-deprecated'))
    assert.ok(!(await enabledRules(config, 'src/fixtures/person.ts')).includes('@typescript-eslint/no-deprecated'))
  })

  it("skips CRA's service worker and fr-test's coverage, and lets app code read process.env", async () => {
    const eslint = eslintFor(config)
    for (const file of [
      'src/serviceWorker.js',
      'coverage-cypress/lcov-report/prettify.js',
      '.nyc_output/out.json',
      'reports/from-jest.json',
    ]) {
      // eslint-disable-next-line no-await-in-loop -- a few paths, order doesn't matter
      assert.ok(await eslint.isPathIgnored(file), file)
    }
    assert.ok(!(await eslint.isPathIgnored('src/legacy.js')))
    const { languageOptions } = await eslint.calculateConfigForFile('src/legacy.js')
    assert.ok('process' in languageOptions.globals)
  })
})

describe('nodeService preset', () => {
  it('uses vitest by default and Jest when asked', async () => {
    const vitestRules = await enabledRules(presets.nodeService(), 'src/Greeting.test.tsx')
    const jestRules = await enabledRules(presets.nodeService({ tests: 'jest' }), 'src/Greeting.test.tsx')
    assert.ok(vitestRules.some((rule) => rule.startsWith('vitest/')))
    assert.ok(!vitestRules.some((rule) => rule.startsWith('jest/')))
    assert.ok(jestRules.some((rule) => rule.startsWith('jest/')))
  })

  it('has no unit-test rules with tests: none', async () => {
    const rules = await enabledRules(presets.nodeService({ tests: 'none' }), 'src/Greeting.test.tsx')
    assert.ok(!rules.some((rule) => rule.startsWith('vitest/') || rule.startsWith('jest/')))
  })

  it('allows console and has no React rules', async () => {
    const rules = await enabledRules(presets.nodeService(), 'src/legacy.js')
    assert.ok(!rules.includes('no-console'))
    assert.ok(!rules.some((rule) => rule.startsWith('react/')))
  })
})

describe('reactMonorepo preset', () => {
  const config = presets.reactMonorepo({ root: fixtures })

  it("checks each package's imports against its own package.json", async () => {
    const [result] = await eslintFor(config).lintFiles(['packages/widget/src/Widget.jsx'])
    const extraneous = result.messages.filter((message) => message.ruleId === 'import-x/no-extraneous-dependencies')
    assert.equal(extraneous.length, 1, 'the devDependency import in package code is reported')
    assert.match(extraneous[0].message, /@testing-library\/react/)
  })

  it('keeps React-in-scope rules for the classic JSX transform', async () => {
    const rules = await enabledRules(config, 'packages/widget/src/Widget.jsx')
    assert.ok(rules.includes('react/react-in-jsx-scope'))
  })
})

describe('viteApp preset', () => {
  it('uses the automatic JSX transform and Vitest', async () => {
    const rules = await enabledRules(presets.viteApp(), 'src/Greeting.test.tsx')
    assert.ok(!rules.includes('react/react-in-jsx-scope'))
    assert.ok(rules.some((rule) => rule.startsWith('vitest/')))
    assert.ok(!rules.some((rule) => rule.startsWith('jest/')))
  })
})

describe('strictness levels', () => {
  // The severity of each rule that reports on the FullName fixture, under a preset built for the given level.
  const severities = async (preset, level) => {
    const [result] = await eslintFor(preset(level)).lintFiles(['src/FullName.tsx'])
    return new Map(result.messages.map((message) => [message.ruleId, message.severity]))
  }

  it('reports the AI guardrails as warnings by default and errors when strict', async () => {
    const reactApp = (level) => presets.reactApp({ level })
    const byDefault = await severities(reactApp, 'default')
    const strict = await severities(reactApp, 'strict')
    for (const rule of [
      'react-you-might-not-need-an-effect/no-derived-state',
      'react-hooks/set-state-in-effect',
      'no-empty',
      'preserve-caught-error',
    ]) {
      assert.equal(byDefault.get(rule), 1, `${rule} warns by default`)
      assert.equal(strict.get(rule), 2, `${rule} errors when strict`)
    }
  })

  const otherPresets = {
    viteApp: (level) => presets.viteApp({ level }),
    nodeService: (level) => presets.nodeService({ level }),
    archesService: (level) => presets.archesService({ level }),
    reactMonorepo: (level) => presets.reactMonorepo({ root: fixtures, level }),
    archesMonorepo: (level) => presets.archesMonorepo({ root: fixtures, level }),
  }
  for (const [name, preset] of Object.entries(otherPresets)) {
    it(`passes the level through in ${name}`, async () => {
      const byDefault = await severities(preset, 'default')
      const strict = await severities(preset, 'strict')
      for (const rule of ['no-empty', 'preserve-caught-error']) {
        assert.equal(byDefault.get(rule), 1, `${rule} warns by default`)
        assert.equal(strict.get(rule), 2, `${rule} errors when strict`)
      }
    })
  }

  it('applies the level to the layers reactMonorepo adds after reactApp', async () => {
    const config = presets.reactMonorepo({ root: fixtures, level: 'strict' })
    const { rules } = await eslintFor(config).calculateConfigForFile('packages/widget/src/Widget.jsx')
    const warnings = Object.entries(rules)
      .filter(([, setting]) => (Array.isArray(setting) ? setting[0] : setting) === 1)
      .map(([rule]) => rule)
      .filter((rule) => rule !== 'no-warning-comments' && !rule.startsWith('jsdoc/'))
    assert.deepEqual(warnings, [])
  })

  it('keeps non-null assertions in TypeScript tests at the guardrail level', async () => {
    const rules = async (level) =>
      (await eslintFor(presets.reactApp({ level })).calculateConfigForFile('src/Greeting.test.tsx')).rules
    const severity = (setting) => (Array.isArray(setting) ? setting[0] : setting)
    const byDefault = await rules('default')
    const strict = await rules('strict')
    assert.equal(severity(byDefault['@typescript-eslint/no-non-null-assertion']), 1)
    assert.equal(severity(strict['@typescript-eslint/no-non-null-assertion']), 2)
  })

  it('raises the remaining warnings to errors at strict, except no-warning-comments and JSDoc', async () => {
    const rules = async (level) =>
      (await eslintFor(presets.reactApp({ level })).calculateConfigForFile('src/Greeting.tsx')).rules
    const severity = (setting) => (Array.isArray(setting) ? setting[0] : setting)
    const byDefault = await rules('default')
    const strict = await rules('strict')
    for (const rule of ['react-hooks/exhaustive-deps', 'no-alert', 'regexp/no-useless-flag']) {
      assert.equal(severity(byDefault[rule]), 1, `${rule} warns by default`)
      assert.equal(severity(strict[rule]), 2, `${rule} errors when strict`)
    }
    assert.equal(severity(strict['no-warning-comments']), 1, 'no-warning-comments warns at strict')
  })

  it('rejects an unknown level', () => {
    assert.throws(() => presets.reactApp({ level: 'strcit' }), /Unknown level "strcit"/)
  })
})

describe('untyped layer', () => {
  it('turns off every rule that needs type information, at every level', async () => {
    for (const level of ['default', 'strict']) {
      const config = [...presets.reactApp({ level }), ...configs.untyped]
      // eslint-disable-next-line no-await-in-loop -- two levels, order doesn't matter
      const resolved = await eslintFor(config).calculateConfigForFile('src/FullName.tsx')
      const typeAware = Object.entries(resolved.rules)
        .filter(([, value]) => (Array.isArray(value) ? value[0] : value) !== 0)
        .map(([rule]) => rule)
        .filter((rule) => {
          const slash = rule.lastIndexOf('/')
          const plugin = slash === -1 ? undefined : resolved.plugins[rule.slice(0, slash)]
          return plugin?.rules?.[rule.slice(slash + 1)]?.meta?.docs?.requiresTypeChecking
        })
      assert.deepEqual(typeAware, [], `${level}: rules that need type information`)
    }
  })

  it('lints TypeScript outside every tsconfig, tests included', async () => {
    for (const preset of [presets.reactApp(), presets.nodeService({ tests: 'jest' }), presets.viteApp()]) {
      const eslint = new ESLint({
        cwd: fixtures,
        overrideConfigFile: true,
        overrideConfig: [...preset, ...configs.untyped, { settings: typeInfo.settings }],
      })
      for (const filePath of [
        'src/notInAnyTsconfig.ts',
        'src/notInAnyTsconfig.test.tsx',
        'src/notInAnyTsconfig.cy.tsx',
      ]) {
        // eslint-disable-next-line no-await-in-loop -- a few files, order doesn't matter
        const [result] = await eslint.lintText('export const id = (value: string): string => value\n', { filePath })
        assert.deepEqual(
          result.messages.filter((message) => message.fatal),
          [],
          filePath
        )
      }
    }
  })
})
