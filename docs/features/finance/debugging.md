# Finance Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Accounts integration tests

Set `ACCOUNTS_TEST_DATABASE_URL` to a dedicated PostgreSQL database with migrations applied before running `bun run test src/server/routes/assets` in `packages/domain`. Without it the integration suite skips. Input tests run independently in `packages/schemas`.
