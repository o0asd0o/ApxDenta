# Tooling Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Railpack frozen installs

Railpack reads the Bun version from the root `packageManager` field. If Bun cannot parse `bun.lockb`, reproduce with the pinned version before regenerating the lockfile. Bun 1.2.8 failed to parse this lockfile. Bun 1.4.2 accepted it with `bun install --frozen-lockfile`.
