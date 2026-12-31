// Rules aimed at the mistakes AI-written code tends to make. Each one is short to explain and quick to fix, so an
// agent gets a clear message it can act on.
//
// Compose after `react`, if used, so these levels win. The TypeScript guardrails are in `typescript-guardrails`.
import { CODE_FILES, DEV_FILES } from '../files.js'

export default [
  {
    name: 'fs/guardrails/size',
    files: CODE_FILES,
    ignores: DEV_FILES,
    rules: {
      // Agents grow one file instead of creating a new one; huge files are hard to review.
      'max-lines': ['warn', { max: 400, skipBlankLines: true, skipComments: true }],
      // Long functions hide branches a reviewer misses.
      'max-lines-per-function': ['warn', { max: 150, skipBlankLines: true, skipComments: true, IIFEs: true }],
      // Deep nesting is usually a missing early return.
      'max-depth': ['warn', 4],
      // Long positional parameter lists get passed in the wrong order; use an options object.
      'max-params': ['warn', 4],
    },
  },
]
