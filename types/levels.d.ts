/**
 * Applies a strictness level to a list of configs. At `strict` the list is returned as is; at `default` the rules
 * listed above become warnings, keeping their options and the files they apply to.
 * @param {import('eslint').Linter.Config[]} configs - A preset or list of layers.
 * @param {'default' | 'strict'} level - The level.
 * @returns {import('eslint').Linter.Config[]} The configs at that level.
 */
export function atLevel(
  configs: import('eslint').Linter.Config[],
  level: 'default' | 'strict'
): import('eslint').Linter.Config[]
/** Rules from other layers that are warnings at the default level: many hits in zion and the apps today. */
export const DEFAULT_WARN_RULES: Set<string>
