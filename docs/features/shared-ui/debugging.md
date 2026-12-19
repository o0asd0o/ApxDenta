# Shared UI Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Notes

- If a select shows a focus ring with a gray border, check its parent for
  descendant selectors targeting `button[role=combobox]`. Scope neutral
  borders to `not-focus` so they cannot override the shared focus border.
- If a select opens inside a sheet but its options are hidden, inspect the
  portaled listbox's stacking order. `SelectContent` uses `z-[52]` to paint
  above `SheetContent` at `z-[51]`. Pointer hit tests alone can pass while
  the sheet covers the listbox because opening the select disables pointer
  events on the sheet.
