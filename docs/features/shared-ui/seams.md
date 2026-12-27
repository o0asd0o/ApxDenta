# Shared UI Seams

## Known Seams

Pair `StepperComponent` with `StepperPanel` from
`apps/webapp/src/components/stepper/` for form workflows. Pass the active page
as `stepId`, including subpages that share a navigation indicator. Panels fade
and move upward in both navigation directions and switch instantly with reduced
motion enabled.

The clinic and patient apps import the same theme, Manrope fonts and typography from `@repo/ui`. Shared components include `ApxDentaLogo`, `ApxDentaIcon` and `Odontogram`. Both apps use `@repo/browser/provider` for React Query, tRPC and toast presentation. Keep staff authentication in the clinic app.

The Patient page, Patient Portal and Medical Checkup share `OdontogramChart` for permanent tooth
geometry and styling. Each feature supplies its own status markers and tooth
actions.

Use `SummaryBreakdown` for the proportional bars in Stocks, Peripherals and
Reservation Log History. Keep zero-count categories in the legend and omit
their segments from the bar.

Use `apps/webapp/src/components/SearchInput.tsx` for the header and inventory
search fields. For a product picker, compose it with `cmdk` via
`Command.Input asChild` so the shared input owns the search icon and focus
styles while the command handles keyboard selection.

Use `DateRangePicker` from `@repo/ui/components` for date-range filters. It
ships with the standard inclusive local presets (`Today`, `Yesterday`,
`Last 7 days`, `Last 30 days`, `This week`, `Last week`, `This month`,
`Last month`) via `getDefaultDateRangePresets()` whenever `presets` is omitted,
applies selected presets immediately and closes the picker without requiring
Apply, and normalizes single-day selections to `{ from, to: from }` on apply.
Below `768px` it opens in a centered single-month modal dialog (`z-[52]`
overlay, `z-[53]` content) with a pinned Cancel/Apply footer so iOS Safari's
bottom toolbar and short pages cannot hide the Apply button; wider viewports
keep the two-month `CalendarPopover` with viewport-clamped height and a pinned
footer. Pass a custom `presets` array to override or `presets={[]}` to hide
presets.

Omit dividers below headings and after the last action in kebab menus on
list rows and detail headers.

For searchable pickers, `Combobox` opens a popover by default. Pass
`dialogTitle` on mobile to open the same list in a tall dialog. Initial
focus goes to the title so the keyboard stays closed until staff tap search.
The waitlist and billing forms share `TreatmentInput`. Keep the complete
treatment name visible in both the selected value and the options so staff
can distinguish treatments with the same prefix. Show duration in the list.

Use `apps/webapp/src/components/SelectField.tsx` for single-select dropdowns in
forms and filters (including Stocks and Peripherals). It renders a bordered,
padded (`px-3 py-2`), full-width `SelectTrigger` with left-aligned icon/text
and forwards `id`/`aria-*` props so it works both standalone and inside
`<FormControl>`. Options may include an `icon`, which renders beside each item
and replaces the trigger's fallback prefix icon when selected. For Clinic
Account dropdowns, use `apps/webapp/src/components/ClinicAccountSelect.tsx`
together with `apps/webapp/src/components/ClinicAccountIcon.tsx`. Avoid
borderless or `px-0` select triggers whose focus ring collapses flush against
the icon and chevron.

Use `apps/webapp/src/components/NumberButtonInput.tsx` for every numeric
stepper/spinner input (`-` / numeric value / `+`) across the webapp (Treatments,
Stocks, Stock Orders, Medical Record supplies). It renders a single rounded
`bg-accent` container with elevated white `-`/`+` buttons, supports controlled
and uncontrolled values, `min`/`max`/`step` clamping, optional `unitLabel`,
keyboard spinbutton shortcuts, and forwarded `id`/`aria-*`/error props for
`<Label>` and `<FormControl>`. Avoid hand-rolling feature-local quantity
steppers.

Use `apps/webapp/src/components/PageFormActions.tsx` inside full-page form
grids. Give the action group and its visibility anchor the same grid slot.
Place that slot below the fields on mobile and in the title row on desktop.
The shared component keeps one pair of controls for keyboard navigation,
native submission, and loading states. Both placements use the same button
variants and corner radii. On desktop, sticky `top` tracks
`--app-header-visible-height` so action buttons glide below the compact fixed
header on scroll-up and return to `1rem` when the header hides on scroll-down.

`apps/webapp/src/components/header/Header.tsx` renders a fixed top header
(`z-30`, below desktop `Sidebar` at `z-40` so `SideTrigger` stays unclipped)
paired with a constant-height in-flow spacer (`h-15 md:h-18`) to prevent layout
shift. `useHeaderScrollState` (`apps/webapp/src/components/header/use-header-scroll-state.ts`)
drives three discrete states (`top`, `compact`, `hidden`), mirrors the active
state to `document.documentElement.dataset.headerState` (updating
`--app-header-visible-height` in `apps/webapp/src/styles.css`), clamps top and
bottom elastic overscroll, and locks visibility while focus, `UserMenu`,
`GlobalAddMenu`, or `GlobalSearchDialog` is active.

Global Search (`GlobalSearchDialog.tsx` + `use-global-search.ts` +
`fuzzy-match.ts` + `HighlightedText.tsx`) uses an input-styled `<button>`
trigger on desktop (`⌘K` / `Ctrl K` at `lg+`, circular icon at `md`) and a
`44px` search icon button on mobile to open a `cmdk` command modal
(`shouldFilter={false}`), combining instant fuzzy-ranked navigation/quick-add
filtering with a single debounced `trpc.search.global` query across all 15
clinic, finance, and physical-asset entities (Patients, Doctors, Staff, Bills,
Reservations, Treatments, Stocks, Stock Orders, Peripherals, Peripheral Sets,
Expenses, Purchases, Vendors, Clinic Accounts, and Payment Methods) and
highlighting matched text segments in `<mark>` elements.
Global Add (`GlobalAddMenu.tsx` + `GlobalAddSheetHost.tsx` + `global-actions.ts`)
renders on both desktop and mobile headers as a spring-animated dropdown grouped
into Clinic, Finance, and Physical Asset; drawer-based flows (`CreatePatient`,
`CreateStaff`, `CreateTreatment`, `SaveAccount`, `SaveExpenseSheet`,
`SavePurchaseSheet`, `SaveVendorSheet`, `SaveBankAccount`) open directly over the
current page via controlled sheet props, while full-page create flows navigate to
their dedicated routes.

Use `apps/webapp/src/components/dialog/DialogDrawer.tsx` as the single shell for
offset form and detail sheets (floating `rounded-3xl` container on both mobile
and desktop, `h-14` bordered header with optional `headerAction`, scrollable
body, and sticky bordered footer). Avoid hand-rolling feature-local `Sheet`
wrappers.

Shared sheets and dialogs use `ModalCloseButton` with a hover-only background. Darken the
X for keyboard focus without a ring because Radix can focus Close on open.

- For forms that own `useForm` at the same level as the sheet, pass `onSubmit`
  and `footer={<SheetFormActions ... />}` (`apps/webapp/src/components/dialog/SheetFormActions.tsx`)
  directly to `DialogDrawer`.
- For standalone form components mounted inside a parent sheet (e.g.
  `AccountForm`, `TransferForm`, `CashMethodForm`, `BankAccountForm`), pass
  `rawBody` to `DialogDrawer` and wrap the form fields in `SheetFormLayout`
  (`apps/webapp/src/components/dialog/SheetFormLayout.tsx`), which provides the
  scrollable `<fieldset disabled={busy}>` body and sticky `SheetFormActions`
  footer while keeping the form component unit-testable outside a Radix portal.
- `StackDialogDrawer` shares the same shell, header, and footer classes from
  `apps/webapp/src/components/dialog/dialog-drawer-styles.ts` and renders its
  `SheetOverlay` inside `SheetPortal` so the backdrop never traps inside a page
  stacking context. Set `dismissTopOnly` to give each nested drawer its
  own focus scope and return to the previous drawer on Escape or backdrop
  click. A stack entry can supply a `returnFocusRef` and use `rawBody` when
  its component owns scrolling and footer actions.
- For conditionally-mounted sheets (where the parent unmounts the sheet on
  `onClose`), use `useSheetDismiss` (`apps/webapp/src/components/dialog/use-sheet-dismiss.ts`)
  and spread `drawerProps` onto `DialogDrawer` so the sheet stays mounted while
  its `150ms` `forwards` `slide-out-to-right` exit animation completes before
  unmounting (`SheetContent` stays at `z-[51]` above `SheetOverlay` `z-50`).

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

Use `apps/webapp/src/components/CompactValue.tsx` (backed by
`apps/webapp/src/lib/compact-number.ts`) for summary KPI, dashboard, and report
overview figures so values at or above `1,000` render in compact notation
(`₱159K`, `₱110.5K`, `₱1.4M`, `1.3K`) while hovering or focusing reveals the
exact full value in a `Tooltip`. Keep transactional rows, bills, receipts,
form inputs, and PDF/Excel exports exact.

## Section Disclosures

Use [DisclosureSection](../../../apps/webapp/src/components/DisclosureSection.tsx)
for expandable sections in pages, drawers, and forms. Follow the Accounts
Active and Inactive List pattern with a neutral label, a divider, and a
trailing circular chevron. The entire header is a keyboard-accessible toggle.
Keep the content mounted when closed so form values persist.

Show a short preview when readers need context before opening a section.
Use distinct labels and values for expanded summaries, wrap long values on
narrow screens, and label missing data explicitly.

## Print documents

Bills, receipts and unsigned treatment summaries share `PrintLayout` and
`renderDocument` in `apps/webapp/src/components/print`. Keep styles and SVG
icons inline so printed pages and downloaded bills work offline. Render patient
and staff input as text. Keep internal comments out of patient copies.

Use useViewer for Organization permissions and linked Staff identity. The protected layout checks canOpenWorkspace before loading child data and redirects disallowed links to the dashboard. Server permissions remain authoritative.

## Workspace shell

Use the same viewer capabilities for route admission, sidebar groups, global search pages and Quick Add. The server separately filters entity matches. The header bell opens a popover on desktop and DialogDrawer on mobile. Count queries refresh on focus and every minute. Invalidate the inbox with Reservation mutations, and clear query data when signing out.

Search checks Staff, billing, finance and physical asset capabilities independently. A General Staff search can match Bills, Payment Methods, Stocks and Peripherals without enabling Staff or treasury matches. Doctor searches include only Patients, Reservations and unpriced Treatments.
