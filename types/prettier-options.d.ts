export default prettierOptions
/**
 * Shared Prettier options. Use them as the repo's Prettier config with `"prettier":
 * "@fs/eslint-config-frontier-react/prettier-options"` in package.json.
 *
 * @type {{ printWidth: number, singleQuote: boolean, semi: boolean, trailingComma: 'es5' }}
 */
declare const prettierOptions: {
  printWidth: number
  singleQuote: boolean
  semi: boolean
  trailingComma: 'es5'
}
