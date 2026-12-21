# Tooling Context

## Scope

Bun workspace setup, Turborepo task graph, Oxlint, Oxfmt, Vitest, Husky + lint-staged, and shared TypeScript configs.

## Current Baseline

- `package.json`
- `turbo.json`
- `oxlint.config.mts`
- `.oxfmtrc.json`
- `tools/oxlint/anti-slop/**`
- `tools/oxlint/apxdenta/**`
- `vitest.config.ts`
- `vitest.workspace.ts`
- `.husky/**`
- `tools/tsconfig`

## Load When

Load this context for package scripts, workspace layout, Turbo tasks, linting, testing, hooks, or shared TypeScript config changes.

## Lint Architecture

Oxlint is the only linter and Oxfmt is the only formatter. Both run by `bun lint` and by the pre-commit hook:

- `oxlint -c oxlint.config.mts apps packages` owns general correctness (`correctness` category, plus `react/exhaustive-deps`, `react/no-array-index-key`, `jsx-a11y/alt-text`) and every policy rule from the two JS plugins. All other Oxlint categories stay off.
- `oxfmt --check` owns formatting and import sorting (`sortImports: true`). Oxfmt does not delete unused imports; `eslint/no-unused-vars` reports them as errors instead.

Plugins registered in `oxlint.config.mts`:

- `anti-slop` — vendored verbatim from `dmmulroy/anti-slop` at commit `63dbb09` into `tools/oxlint/anti-slop/`. Do not edit these files: provenance is what makes future updates a three-way merge. `anti-slop/require-safety-comment-for-type-assertion` stays off because `apxdenta/no-comments` bans the `SAFETY` comments it requires.
- `apxdenta` — first-party rules in `tools/oxlint/apxdenta/rules`:
  - `no-comments` — bans all comments except tool directives (`oxlint-disable`, `@ts-*`, `/// <reference`, `@jsx`).
  - `one-component-per-file` — one React component declaration per file. Off for `packages/ui` primitive bundles.
  - `component-definition-format` — components must be `const Name: React.FC<Props> = (props) => {}` with a local `type Props`. App packages require `export default Name`; `packages/ui` requires named exports and forbids default exports.
  - `max-component-lines` — a file that declares a component stays within 200 lines.

Every policy rule is configured as `error`.

## Update Triggers

Update this file when build/test/lint conventions, task graph behavior, workspace ownership, or recurring tooling pitfalls change.
