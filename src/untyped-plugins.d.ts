// Plugins that ship no type declarations. Only their configs and rules are read, and those end up in a
// `Linter.Config`, so a loose type is enough; none of these types reach dist/.
declare module 'confusing-browser-globals' {
  const globals: string[]
  export default globals
}

declare module 'eslint-plugin-jsx-a11y' {
  import type { ESLint, Linter } from 'eslint'

  const plugin: ESLint.Plugin & { flatConfigs: Record<string, Linter.Config> }
  export default plugin
}

declare module 'eslint-plugin-you-dont-need-lodash-underscore' {
  import type { ESLint, Linter } from 'eslint'

  const plugin: ESLint.Plugin & { configs: Record<string, Linter.LegacyConfig> }
  export default plugin
}

declare module '@fs/eslint-plugin-zion' {
  import type { ESLint } from 'eslint'

  const plugin: ESLint.Plugin
  export default plugin
}

declare module 'eslint-plugin-chai-friendly' {
  import type { ESLint } from 'eslint'

  const plugin: ESLint.Plugin
  export default plugin
}

declare module 'eslint-plugin-promise' {
  import type { ESLint } from 'eslint'

  const plugin: ESLint.Plugin
  export default plugin
}

declare module 'eslint-plugin-test-selectors' {
  import type { ESLint } from 'eslint'

  const plugin: ESLint.Plugin
  export default plugin
}
