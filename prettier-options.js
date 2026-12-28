/**
 * Shared Prettier options. Use them as the repo's Prettier config with `"prettier":
 * "@fs/eslint-config-frontier-react/prettier-options"` in package.json.
 *
 * @type {{ printWidth: number, singleQuote: boolean, semi: boolean, trailingComma: 'es5' }}
 */
const prettierOptions = { printWidth: 120, singleQuote: true, semi: false, trailingComma: 'es5' }

export default prettierOptions
