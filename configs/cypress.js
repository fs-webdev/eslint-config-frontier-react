import cypress from 'eslint-plugin-cypress'
import mocha from 'eslint-plugin-mocha'
import { CYPRESS_FILES, TS_FILES } from '../files.js'
import { scope, withPluginsEverywhere } from '../utils.js'

/**
 * The mocha structure rules the Cypress layer applies, exported so other test layers (such as @fs/eslint-config-tree's
 * acceptance tests) apply the same ones.
 */
export const mochaStructureRules = {
  'mocha/consistent-spacing-between-blocks': 'error',
  'mocha/no-async-suite': 'error',
  'mocha/no-empty-title': 'error',
  'mocha/no-exclusive-tests': 'error',
  'mocha/no-identical-title': 'error',
  'mocha/no-nested-tests': 'error',
  'mocha/no-return-and-callback': 'error',
  'mocha/no-sibling-hooks': 'error',
  'mocha/no-pending-tests': 'error',
}

/**
 * Cypress component and e2e tests, with the mocha structure rules frontier has always applied to them. The plugins
 * file under cypress/ runs in Node, not as a test, so it gets the Node tooling setup instead.
 */
const cypressConfig = /** @type {import('eslint').Linter.Config[]} */ (
  scope(
    withPluginsEverywhere('fs/cypress', [
      { ...cypress.configs.recommended, name: 'fs/cypress/recommended', files: CYPRESS_FILES },
      {
        name: 'fs/cypress/rules',
        files: CYPRESS_FILES,
        plugins: { mocha },
        rules: {
          ...mochaStructureRules,
          'mocha/no-exports': 'error',
          // chai assertions are bare expressions: `expect(x).to.be.true`
          'no-unused-expressions': 'off',
        },
      },
      {
        // Support files are helper modules (commands, shared selectors) that export on purpose.
        name: 'fs/cypress/support',
        files: ['**/cypress/support/**'],
        rules: { 'mocha/no-exports': 'off' },
      },
      ...scope(
        [
          {
            name: 'fs/cypress/typescript',
            files: CYPRESS_FILES,
            rules: { '@typescript-eslint/no-unused-expressions': 'off' },
          },
        ],
        {
          files: TS_FILES,
        }
      ),
    ]),
    { ignores: ['**/cypress/plugins/**'] }
  )
)

export default cypressConfig
