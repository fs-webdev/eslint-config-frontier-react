import type { Config } from 'prettier'

/**
 * Shared Prettier options. Use them as the repo's Prettier config with `"prettier":
 * "@fs/eslint-config-frontier-react/prettier-options"` in package.json.
 */
const prettierOptions = { printWidth: 120, singleQuote: true, semi: false, trailingComma: 'es5' } satisfies Config

export default prettierOptions
