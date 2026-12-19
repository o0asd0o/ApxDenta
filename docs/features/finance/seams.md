# Finance Seams

## Accounts

`packages/schemas/src/asset.schema.ts` defines the input shared by the webapp and `packages/domain/src/server/routes/assets/`. Money crosses this boundary as decimal strings. The DB stores two decimal places. Account identity is `Asset`, distinct from Better Auth's `account`.

Resolve the user and optional Staff from organization membership. Enforce organization and finance access on every operation. See [account attribution](../../adr/0002-clinic-account-attribution.md).
