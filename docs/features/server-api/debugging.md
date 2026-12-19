# Server API Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Notes

- Hono app-level rate limiting needs a stable `keyGenerator` per client. Do
  not generate a fresh random key per request; that makes every request look
  like a new client and prevents the limiter from ever reaching its threshold.
