# Physical Assets Debugging Notes

Record reusable debugging lessons only. Do not log one-off command output or transient failures.

## Notes

- **Inventory create-with-assignment is end-to-end, not just a UI field.** When
  the create form lets a user pick a `PeripheralSet` per unit, the
  `peripheralSetId` must be (a) carried by `buildCreatePayload()` on the
  webapp side, (b) accepted by `peripheralUnitInputSchema` on the schema
  side, and (c) actually written by `insertPeripheralProduct` on the
  domain side. Skipping any of those three silently leaves the unit
  unassigned even though the form looked like it set the assignment.
  Both the create and update commands now validate that the referenced
  set is active and in the same organization before persisting, so the
  create flow cannot bypass the unit-level `assignPeripheralUnitToSet`
  guard.
- **Quantity floor is enforced at the schema layer, not just the input
  attribute.** `min={quantityMin}` on the number input is only a browser
  hint — typed values bypass it. The webapp form schemas
  (`peripheralProductFormSchema` and `peripheralProductEditFormSchema`)
  now add a `superRefine` that rejects `quantity` below the count of
  units carrying a non-empty `peripheralSetId`. The server-side update
  command also requires the metadata-only path to leave the unit table
  alone, so quantity alone never silently orphans an assigned unit.
- **Product edits and unit edits have different write scopes.** Metadata-only
  edits omit the unit array. Editing identifiers, adding units or assigning
  sets sends the active rows with their original IDs and lifecycle statuses.
  Removing a row archives it. Archived rows stay out of the editor.
