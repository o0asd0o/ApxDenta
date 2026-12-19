# Shared UI Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Notes

- If a select shows a focus ring with a gray border, check its parent for
  descendant selectors targeting `button[role=combobox]`. Scope neutral
  borders to `not-focus` so they cannot override the shared focus border.
- If a select, popover, date picker, dropdown menu, or tooltip opens inside a
  sheet but its content is hidden or unclickable, inspect the portaled layer's
  stacking order and pointer events. Portaled floating layers in `packages/ui`
  (`SelectContent`, `PopoverContent`, `CalendarPopover`, `DropdownMenu*`,
  `TooltipContent`) use `z-[52]` to paint above `SheetContent` at `z-[51]`, and
  non-modal popovers set `pointer-events-auto` so modal sheets locking `body`
  pointer events cannot block clicks inside them. Pointer hit tests alone can
  pass while the sheet covers a select listbox because opening the select
  disables pointer events on the sheet.
