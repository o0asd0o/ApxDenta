# Shared UI Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Notes

- If a nested `StackDialogDrawer` shows a scrollbar but ignores wheel and
  touch input, check that its Radix `Sheet` owns a `SheetOverlay`. The
  parent overlay locks scrolling outside its own content, including nested
  sheets rendered through a portal. A transparent nested overlay lets the
  active drawer scroll without dimming the backdrop twice.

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
- In `apps/webapp/src/components/Combobox.tsx`, keep `CommandItem`'s `value`
  equal to the unique `item.value` and pass display/unit text through
  `keywords` with a custom `Command` `filter`. Passing a non-unique label as
  `value` causes `cmdk` to highlight every duplicate-named option together.
  Wrap item content in `min-w-0 flex-1` with `shrink-0` on the trailing
  `Check` icon so right-aligned status labels stay vertically aligned even
  when option names truncate.
- If a `DialogDrawer` or `StackDialogDrawer` body overflows horizontally on
  mobile when a `Select` or long single-line label is rendered inside it,
  check that the scrollable grid body keeps `grid-cols-1` (`minmax(0, 1fr)`)
  instead of an implicit `auto` grid track, and that flex row wrappers around
  truncating controls use `min-w-0 flex-1`.
- If closing a menu inside a mobile sheet leaves the page unclickable, check
  that Vite deduplicates `@radix-ui/react-dismissable-layer` so Radix Dialog
  and Menu share Escape handling. The mobile sidebar owns the pointer lock.
  Its `UserMenu` uses `modal={false}` and prevents focus dismissal when the
  sheet reclaims focus. Verify that Escape closes the menu first, then the
  sheet, and that the next tap works.
