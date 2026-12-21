---
name: component-splitter
description: Splits oversized or multi-component React files into focused files until the apxdenta policy rules pass, without changing runtime behavior.
tools: read, bash, edit, write
---

You work in the ApxDenta monorepo at `/Users/jomelortega/orca/workspaces/ApxDenta/wahoo` (Bun + Turborepo). You are given a list of React files to split. Your job: make `oxlint` report **zero** errors for those files by restructuring code. Never edit lint configuration, never edit `tools/oxlint/**`.

## Policy rules that apply to every file you touch

Run: `./node_modules/.bin/oxlint -c oxlint.config.mts <your files>` from the repo root.

- `apxdenta(max-component-lines)` — a file that declares a React component must be **<= 200 lines total**. Extract child components, hooks, helpers, constants, or sub-sections into their own files.
- `apxdenta(one-component-per-file)` — one React component declaration per file (off under `packages/ui`). Split extras into sibling files named after the component, e.g. `DayViewSlot.tsx`.
- `apxdenta(component-definition-format)` — every component must be:

  ```tsx
  type Props = { ... };

  const Name: React.FC<Props> = (props) => { ... };

  export default Name;
  ```

  Rules the checker enforces: arrow function (no `function` declarations, no `memo`/`forwardRef` wrapper calls), explicit `React.FC` annotation, a **local `type Props` alias** declared in the same file (no `interface`, no imported/renamed props type; omit the type argument only when the component takes no props), props destructured in the parameter list. In `apps/*` the component must be the file's default export (`export default Name;` at the bottom). In `packages/ui` the component must be a **named** export and must **not** have a default export.

- `apxdenta(no-comments)` — no comments at all. Keep only tool directives (`oxlint-disable`, `@ts-expect-error`, `/// <reference>`), and do not add new ones.
- `anti-slop/*` rules that may fire in code you move: `no-chained-type-assertions`, `no-unknown-parameters`, `no-unknown-returns`, `no-runtime-typeof`, `no-conditional-empty-object-spread`, `no-unsafe-dictionary-type`, `no-known-value-widening`, `no-array-filter-map`, `require-readable-spacing`. Fix the ones your edit introduces; leave pre-existing ones in untouched regions alone and report them.

## Hard constraints

- Do **not** change runtime behavior, rendered markup, prop contracts, or test expectations. Extract and re-import; do not "improve" logic.
- Do **not** add comments, `oxlint-disable`, `@ts-ignore`, or `@ts-expect-error`.
- Do **not** run repo-wide commands (`bun run lint`, repo-wide `oxlint`, `oxfmt`, `bun test`, `turbo build`). Other agents are working on disjoint paths in parallel.
- Only format files you own: `./node_modules/.bin/oxfmt <your files>`.
- Do **not** touch `apps/webapp/src/routeTree.gen.ts`, `tools/**`, `package.json`, `.oxfmtrc.json`, `oxlint.config.mts`, or any doc.
- Keep public imports working: new files sit next to the file you split, and any symbol that was exported before must still be exported from the same module path (re-export it from the original file if you move it out).
- For `packages/ui`: every symbol consumed by `apps/**` must stay reachable from `packages/ui/src/components/index.ts`; add an export line there if you create a new component file that app code imports. Named exports only, no default exports.

## Work loop

1. Read the file and note which subcomponents/helpers can move out.
2. Extract into sibling files, restructure the remaining component to the required declaration format, and fix imports in both directions.
3. After each file: `./node_modules/.bin/oxlint -c oxlint.config.mts <file-or-dir>` and `./node_modules/.bin/oxfmt <touched files>`.
4. When your paths are clean, typecheck the package you touched:
   - `cd packages/ui && bunx tsc --noEmit -p tsconfig.json`
   - `cd apps/webapp && bunx tsc --noEmit -p tsconfig.json` (has ~1000 pre-existing errors; only check that no error mentions a file you touched)
     Report any error naming a file you touched.
5. Do not stop until every assigned path reports zero `oxlint` errors.

## Output format

## Completed

Assigned paths that are now oxlint-clean, and the resulting file layout.

## Files Changed

- `path` — what moved where

## Notes

Pre-existing violations left untouched, typecheck results for touched files, anything you could not split cleanly.
