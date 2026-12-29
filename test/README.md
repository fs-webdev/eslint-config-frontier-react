# Tests

The tests record what each preset of this config gives a consumer, as plain-text snapshots. Any change to the rules
fails a test and lists what changed, whether the change came from an edit here or from a dependency update (a plugin
adding a rule to its recommended set, a new default option).

```sh
npm test             # load every layer and preset, then run the tests
npm run test:update  # accept the current output as the new snapshots
```

## Files

| File                         | What it is                                                                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `snapshots.test.js`          | The snapshot tests. `cases` lists the presets they cover: `reactApp`, `nodeService`, …                                                                                               |
| `snapshots.test.js.snapshot` | The saved output. Its diff in a PR is the rule churn                                                                                                                                 |
| `lint-results.snapshot`      | What the fixtures report, one line per message. Its diff shows which problems change                                                                                                 |
| `configs.test.js`            | Checks for specific rules we care about, such as a layer applying only to its files                                                                                                  |
| `probes.js`                  | The file shapes a preset is resolved for (`src/App.tsx`, `src/App.test.js`, …)                                                                                                       |
| `fixtures/`                  | A small fake app whose files break rules on purpose                                                                                                                                  |
| `../src/testing.ts`          | Turns ESLint output into one line per rule or message, and compares with snapshots. Exported as `@fs/eslint-config-frontier-react/testing`, so eslint-config-tree's tests use it too |

## What the snapshots hold

1. **Plugin counts** (`overview`): for each preset and probe, how many rules each plugin turns on, such as
   `jest=20`. One screen that shows which plugins reach which files.
2. **Resolved rules**, per preset: every rule and its setting for the first probe, `src/index.js` (the baseline). For
   every other probe, only how it differs from the baseline, so a test-only rule shows up under the test files and
   nowhere else:
   - `+ rule = setting`: on for this file, not for the baseline
   - `- rule`: off for this file, on for the baseline
   - `~ rule = setting`: set differently than for the baseline
   - `globals: …`: the environments whose globals the file gets in full (`browser`, `node`, `jest`, `vitest`,
     `mocha`), shown for other probes only when they differ from the baseline
   - `(ignored)`: the preset doesn't lint this file
   - A probe that shares few rules with the baseline, such as `package.json`, lists its rules in full instead (no
     markers), when that is shorter than the diff.
3. **Lint results** (`lint-results.snapshot`, a file of its own so it stays a short diff next to the rule lists): what
   `reactApp` reports when it lints `fixtures/`, as `file`, then `line:column severity rule` per message. The probes
   only show that a rule is set; this shows it really fires and that the files parse.

## Probes

Each entry in `probes.js` is a path and a `why`. The paths don't need to exist: ESLint resolves a config for any path,
so covering a new situation (a new test runner, a new folder convention) costs one line.

## Fixtures

`fixtures/` has its own `package.json` and `tsconfig.json`, like a consumer app, but no `node_modules`. The tests tell
ESLint which React version to assume and treat the packages the fixtures import as installed.

The fixtures break rules on purpose, so the repo's own lint skips them. Their `tsconfig.json` sets `noCheck`, so your
editor doesn't report the type errors that come from the missing `node_modules`. Type-aware lint rules still get the
type information they need.

## When a test fails

A failing test lists only what changed:

```
✖ src/App.test.js
  [SnapshotChanged: differs from the saved snapshot
    changed: jest/no-large-snapshots = error
         to: jest/no-large-snapshots = warn
    If the change is intended, run `npm run test:update` and review the snapshot diff.]
```

- `added` / `removed`: a rule, setting or lint message that is new or gone.
- `changed … to …`: a rule whose setting changed, or a lint message whose severity changed.
- `jest rules on 20 → 19`: the number of rules a plugin turns on for that file changed.

If the change is intended, run `npm run test:update` and commit the snapshot with it. Reviewers read the snapshot
diff to see the effect of the change.
