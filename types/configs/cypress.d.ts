/**
 * The mocha structure rules the Cypress layer applies, exported so other test layers (such as @fs/eslint-config-tree's
 * acceptance tests) apply the same ones.
 */
export const mochaStructureRules: {
  'mocha/consistent-spacing-between-blocks': string
  'mocha/no-async-suite': string
  'mocha/no-empty-title': string
  'mocha/no-exclusive-tests': string
  'mocha/no-identical-title': string
  'mocha/no-nested-tests': string
  'mocha/no-return-and-callback': string
  'mocha/no-sibling-hooks': string
  'mocha/no-pending-tests': string
}
export default cypressConfig
/**
 * Cypress component and e2e tests, with the mocha structure rules frontier has always applied to them. The plugins
 * file under cypress/ runs in Node, not as a test, so it gets the Node tooling setup instead.
 */
declare const cypressConfig: import('eslint').Linter.Config[]
