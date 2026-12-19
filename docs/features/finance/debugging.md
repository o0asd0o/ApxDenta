# Finance Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Accounts integration tests

Set `ACCOUNTS_TEST_DATABASE_URL` to a dedicated PostgreSQL database with migrations applied before running `bunx vitest run src/server/routes/assets` in `packages/domain`. Without it the integration suite skips. Input tests run independently in `packages/schemas`.
