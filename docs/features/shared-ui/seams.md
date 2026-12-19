# Shared UI Seams

## Known Seams

Use `apps/webapp/src/components/SearchInput.tsx` for the header and inventory
search fields. For a product picker, compose it with `cmdk` via
`Command.Input asChild` so the shared input owns the search icon and focus
styles while the command handles keyboard selection.

Use `apps/webapp/src/components/SelectField.tsx` for single-select dropdowns in
forms and filters (including Stocks and Peripherals). It renders a bordered,
padded (`px-3 py-2`), full-width `SelectTrigger` with left-aligned icon/text
and forwards `id`/`aria-*` props so it works both standalone and inside
`<FormControl>`. Avoid borderless or `px-0` select triggers whose focus ring
collapses flush against the icon and chevron.

Use `DialogDrawer` for offset detail sheets. Without a footer the scroll
area fills the space below the fixed header. Forms with a footer keep
their reserved action area.

Initial candidates to validate before documenting deeply:

- `packages/ui` component primitives, hooks, and global styles.
- Webapp shared components such as data tables, dialogs, header, badges, and filters.
- Common helpers in `apps/webapp/src/lib` and `packages/ui/src/lib`.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:
