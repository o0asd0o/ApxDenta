# Shared UI Seams

## Known Seams

Use `apps/webapp/src/components/SearchInput.tsx` for the header and inventory
search fields. For a product picker, compose it with `cmdk` via
`Command.Input asChild` so the shared input owns the search icon and focus
styles while the command handles keyboard selection.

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
