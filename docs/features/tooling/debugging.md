# Tooling Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Railpack frozen installs

Railpack reads the Bun version from the root `packageManager` field. If Bun cannot parse `bun.lockb`, reproduce with the pinned version before regenerating the lockfile. Bun 1.2.8 failed to parse this lockfile. Bun 1.4.2 accepted it with `bun install --frozen-lockfile`.

## Turborepo cache missing Prisma Kysely outputs

`@repo/domain#build` runs `prisma generate && tsc -b`, emitting `packages/domain/src/db/prisma/out/{enums.ts,types.ts}` (gitignored via `out/`). Because `@repo/domain/server` exports raw `./src/server/index.ts` at runtime, `turbo.json` build tasks must include `src/db/prisma/out/**` in `outputs`. Without it, a cached `@repo/domain#build` (such as a server-only commit on Railpack with a warm `.turbo` cache) restores `dist/**` without `src/db/prisma/out/**`, crashing server startup with `Cannot find module '@/db/prisma/out/enums'`.
