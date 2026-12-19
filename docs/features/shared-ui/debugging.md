# Shared UI Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Notes

- If a select shows a focus ring with a gray border, check its parent for
  descendant selectors targeting `button[role=combobox]`. Scope neutral
  borders to `not-focus` so they cannot override the shared focus border.
