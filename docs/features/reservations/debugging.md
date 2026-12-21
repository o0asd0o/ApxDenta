# Reservations Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Notes

- If the mobile waitlist sheet clips several sections at once, check the
  scrollable body's grid track first. The implicit track can grow to the
  form's minimum content width. Keep the waitlist body's column shrinkable
  and let treatment suggestions and form fields reflow inside it.
