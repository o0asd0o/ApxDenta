# Handoff: Role Workspaces (Doctor & General Staff), Bidirectional Reservation Notifications, and Auth/Permission Hardening

**Status**: Ready for implementation (all product decisions locked)\
**Scope**: Option B — Phased Role Architecture (Phase 0: Auth/Permission Foundation → Phase 1: Doctor Workspace + Bidirectional Notifications → Phase 2: General Staff Workspace → Phase 3: Future Patient Portal-Lite notes only)

---

## How to Execute This Handoff (Agent Instructions)

1. **Orient first (per `AGENTS.md`)**: Read `AGENTS.md`, `docs/context-index.md`, `docs/CONTEXT.md`, `docs/global/coding-standards.md`, `docs/global/server-coding-standards.md`, and `docs/features/shared-ui/seams.md` before making edits.
2. **Execute one phase at a time**: Deliver **Phase 0**, **Phase 1**, and **Phase 2** as separate, cleanly verified milestones/PRs (do not bundle all three into one monolithic commit). **Do NOT implement Phase 3** (Patient Portal-Lite is future context only).
3. **Never guess UI — inspect existing screens first**: Follow Section 0 strictly. Reuse existing shared components and match existing feature layouts. **Do NOT use `/reports` as a visual reference.**
4. **Prisma + Kysely + Seed trap**: Any `schema.prisma` change (such as adding `Notification`) MUST:
   - Create a Prisma migration (`packages/domain/src/db/prisma/migrations/`).
   - Regenerate Kysely outputs (`packages/domain/src/db/prisma/out/{enums.ts,types.ts}` via Prisma generate / `bun run build:server`).
   - Update `packages/domain/src/db/seed/reset-organization.ts` to delete rows from the new table before deleting parent records so `bun run db:seed` stays idempotent.
5. **Verify every phase**: Run `bun lint`, `bun ts-compile`, `bun test`, `bun run build:server`, `bun run --cwd apps/webapp build:dev`, plus live browser UI checks (`1280×800` desktop + `390×844` mobile) with 0 console errors.

---

## 0. Mandatory Design Philosophy & UI Guardrails (READ FIRST)

> [!IMPORTANT]
> **DO NOT invent new UI patterns, custom layouts, new card aesthetics, or ad-hoc components.**
> Always inspect existing ApxDenta screens and shared components **before** writing JSX, and adhere strictly to the app's existing visual design language, spacing, typography, interaction patterns, and responsive behavior.

### Explicit Design Reference Rules

1. **DO NOT use `/reports` (`apps/webapp/src/features/reports/**`) as a visual/UI reference.**\
   The Reports UI is not yet polished and must **not** be copied for cards, tabs, headers, KPI strips, or layout aesthetics. (Phase 1 only scopes `/reports` backend data/tabs for Doctors — do not replicate its visual patterns elsewhere.)
2. **Use these polished existing surfaces as canonical UI references instead:**
   - **App shell & navigation**: `apps/webapp/src/components/side-bar/**`, `apps/webapp/src/components/header/**`
   - **Dashboard cards & layout**: `apps/webapp/src/features/dashboard/Dashboard.tsx`, `PatientsCard.tsx`, `PopularTreatmentsCard.tsx`
   - **Staff profile, schedule, appointments & patient sub-views**: `apps/webapp/src/features/staff/view/**` and `apps/webapp/src/features/staff/view/sub-pages/**` (`OverviewStatCards.tsx`, `RecentActivityCard.tsx`, `WorkingScheduleCard.tsx`, `UpcomingDaysOffCard.tsx`, `AssignedServicesCard.tsx`, `CertificationsCard.tsx`, `EducationCard.tsx`, `PersonalInformationCard.tsx`, `Patients.tsx`, `Appointments.tsx`)
   - **Reservations calendar & clinical drawers**: `apps/webapp/src/features/reservations/**`
   - **Patients list & detail**: `apps/webapp/src/features/patients/**`
   - **List/detail sheets & disclosure sections**: `apps/webapp/src/features/accounts/**`, `apps/webapp/src/features/expenses/**`, `apps/webapp/src/features/purchases/**`
3. **Reuse existing shared UI seams** (read `docs/features/shared-ui/seams.md` first):
   - Drawers/sheets: `DialogDrawer`, `StackDialogDrawer`, `SheetFormActions`, `SheetFormLayout`, `useSheetDismiss` (`apps/webapp/src/components/dialog/**`)
   - Navigation & section tabs: `NavigationTabs` (`apps/webapp/src/components/tabs/NavigationTabs.tsx`) and `PillTabs` (`apps/webapp/src/components/PillTabs.tsx`)
   - Data tables & lists: `DataTable` (`apps/webapp/src/components/data-table/**`), `Paginate`, `SearchInput`, `FilterButton`, `Empty`, `LoaderCard`
   - Compact figures & displays: `CompactValue` (`apps/webapp/src/components/CompactValue.tsx`), `PersonalInfo`, `DateDisplay`, `ReservationId`, `StarRating`, `SummaryBreakdown`, `DisclosureSection`, `StatusIllustration`, `apps/webapp/src/components/badges/**`
   - Pickers & inputs: `Combobox` (with `dialogTitle` on mobile), `SelectField`, `DateRangePicker`, `NumberButtonInput`
4. **Follow repo coding standards strictly** (enforced by `bun lint` via `oxlint` + `oxfmt`):
   - `docs/global/coding-standards.md`: one component per file, `const Name: React.FC<Props> = ...`, local `type Props = ...`, `export default Name;`, <= 200 lines per component file, **no comments**, no barrel `index.ts` files.
   - `docs/global/server-coding-standards.md`: domain handlers in `packages/domain/src/server/routes/<feature>/`, read queries in `db-operations/queries/`, writes in `db-operations/commands/`, `executeWithOffsetPagination`, normalized `{ status: 'SUCCESS', data, ... }` envelopes, `organizationId` scoping on every query.
   - `docs/CONTEXT.md`: use canonical domain terminology (`Reservation`, `PeripheralSet`, `Peripheral`, `PeripheralUnit`, `Patient`, `Treatment`, `Staff`, `Medical Checkup`, `Medical Checkup Draft`, `Medical Record`, `Medical Record Draft`, `Odontogram`, `Bill`, `Clinic Account`, `Expense`, `Purchase`, `Vendor`).

---

## 1. Locked Product Decisions (No Ambiguities)

All product rules below are final:

1. **Doctor Patient Visibility**: Default to **My Patients** (`?scope=mine`) with an **All Clinic Patients** toggle (`?scope=all`) for emergency coverage and internal referrals.
2. **Doctor Patient Registration**: **Allowed.** Doctors keep `Add Patient` in Quick Add (`+`) and `/patients` so walk-in or follow-up booking is never blocked.
3. **Doctor Reservation Creation & Rescheduling**: **Allowed** — defaults the dentist field to the logged-in Doctor (`viewer.staffId`), **and allows selecting another active Doctor** for internal specialist referrals.
4. **Bidirectional Reservation Notifications (In-App Only in Phase 1)**:
   - **Channel**: In-app notifications only (Header bell + popover/drawer + unread count badge). Do **not** send email fan-out in Phase 1.
   - **Doctor → Admin/Owner**: When a `doctor` creates, reschedules, or cancels a `Reservation` → notify all active `owner` and `admin` `member`s in the `Organization` (excluding actor).
   - **Admin/Owner/`genStaff` → Doctor**: When an `owner`, `admin`, or `genStaff` creates, reschedules, or cancels a `Reservation` → notify the assigned Doctor's linked `userId` (excluding actor).
   - **Doctor reassignment**: If `staffId` changes from Doctor A to Doctor B during reschedule/edit, notify both Doctor A and Doctor B (plus `owner`/`admin` if a `doctor` made the edit).
5. **Doctor Financial Visibility**: **Strictly ZERO peso figures.** Doctors must see **no** peso/currency amounts anywhere — no clinic revenue, no personal production peso totals, no `Clinic Account` balances, no `Stock` or `Peripheral` asset values, no `Bill` amounts, and no `Treatment` price columns/cards. Show clinical volume, completion rates, and case acceptance rates only.
6. **Stock Availability & Physical Assets for Doctors**: **Removed & blocked.** Remove `Stock Availability` from the Doctor Dashboard and block `/stocks` and `/peripherals` for `doctor` at both UI and API levels.
7. **General Staff (`genStaff`) Scope (Phase 2)**:
   - **Full operational access** to `Reservations`, `Patients`, `Sales` (view, **issue**, and **collect** `Bill`s), read-only `Payment Methods`, read-only `Treatments`, and full operational `Stocks` & `Peripherals` (including Dashboard `Stock Availability` card).
   - **Blocked** from owner treasury/overhead Finance (`Clinic Account`s, `Account Transfer`s, `Expense`s, `Recurring Expense`s, `Purchase`s, `Vendor` payouts, Financial P&L reports), `/staff-list`, and clinical charting writes (`Odontogram`, `Medical Checkup`, `Medical Record`).
8. **Patient View / Portal**: **Out of scope** — documented in Phase 3 for future planning only.

---

## 2. Target Role Access Matrix (All 4 Roles)

| Capability / Module                                                              | `owner` / `admin`                                                               | `doctor`                                                                                                                                                            | `genStaff` (Front Desk / Ops)                                                                                                  |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Dashboard (`/dashboard`)**                                                     | Full executive dashboard (Finance + Patients + Treatments + Stock Availability) | **Chairside Doctor Dashboard** (Today's Queue, My Clinical Drafts, My Clinical Snapshot, Schedule & License Alerts — **zero peso figures, no Stock Availability**)  | **Front-Desk Ops Dashboard** (Patients, Popular Treatments, Stock Availability — **no** Cashflow/P&L/Expenses/Liquid Balance)  |
| **Reservations (`/reservations`)**                                               | Full clinic calendar (Create / Reschedule / Cancel / Status)                    | **My Schedule default** + "All Dentists" toggle; Create / Reschedule / Cancel (defaults to self, can assign another Doctor for referrals; **notifies Admin/Owner**) | Full clinic calendar (Create / Reschedule / Cancel / Check-in; **notifies assigned Doctor**)                                   |
| **Medical Checkup, Odontogram & Medical Record**                                 | Full clinical access (admin oversight)                                          | **Full clinical write access** (Checkup, Drafts, Odontogram, Medical Record, Finish Visit)                                                                          | **No clinical write access** (read-only safety alerts/allergies & visit status; cannot edit Odontogram/Checkup/Medical Record) |
| **Patients (`/patients`)**                                                       | All clinic patients (Full CRUD)                                                 | **My Patients default (`?scope=mine`)** + **All Clinic Patients toggle (`?scope=all`)**; `Add Patient` allowed; **hide Bills / peso balances** on detail            | All clinic patients (Create / Edit demographics & intake; view billing status; no clinical chart edits)                        |
| **Treatments (`/treatments`)**                                                   | Full CRUD + pricing                                                             | **Read-only catalog** ("My Assigned Treatments" filter/highlight; **hide prices**, hide Add/Edit/Archive)                                                           | **Read-only catalog** (can view services, durations, and prices for booking/billing; hide Add/Edit/Archive)                    |
| **Staff List (`/staff-list`)**                                                   | Full CRUD + Archive + Invitations                                               | **Hidden & blocked (`FORBIDDEN`)**                                                                                                                                  | **Hidden & blocked (`FORBIDDEN`)**                                                                                             |
| **My Profile & Schedule (`/my-profile`)**                                        | View own profile (if linked to a `Staff` row)                                   | **Self-service read view** (WorkSchedule, Days Off, Assigned Treatments, Certifications, Education)                                                                 | **Self-service read view** (WorkSchedule, Days Off, Certifications, Education)                                                 |
| **Sales / Billing (`/sales`)**                                                   | Full access (Overview, Issue Bill, Collect Payment, Print/PDF)                  | **Hidden & blocked (`FORBIDDEN`)**                                                                                                                                  | **Operational billing access** (View bills, **Issue bills**, **Collect payments**, Print receipts)                             |
| **Payment Methods (`/payment-methods`)**                                         | Full management                                                                 | **Hidden & blocked (`FORBIDDEN`)**                                                                                                                                  | **Read-only** (already enforced via `canManage`)                                                                               |
| **Clinic Accounts, Transfers, Expenses, Recurring Expenses, Purchases, Vendors** | Full access                                                                     | **Hidden & blocked (`FORBIDDEN`)**                                                                                                                                  | **Hidden & blocked (`FORBIDDEN`)**                                                                                             |
| **Stocks & Peripherals (`/stocks`, `/peripherals`)**                             | Full access                                                                     | **Hidden & blocked (`FORBIDDEN`)**                                                                                                                                  | Full operational access (Inventory, Stock Orders, Peripheral Sets)                                                             |
| **Reports (`/reports`)**                                                         | All 5 tabs                                                                      | **Self-scoped clinical tabs only** (`Clinical`, `Patients`, own-row `Providers` — **zero peso figures**, no peer-doctor metrics)                                    | Clinical, Patients, Inventory tabs (**no** Financial P&L ledger)                                                               |
| **Notifications (In-App)**                                                       | Receives alerts when Doctors create/reschedule/cancel `Reservation`s            | Receives alerts when Admin/Owner/`genStaff` create/reschedule/cancel their `Reservation`s                                                                           | Triggers assigned-Doctor alerts on booking/reschedule/cancel                                                                   |

---

## 3. Verified Baseline Bugs & Gaps (From Live Playwright UI Audit)

All items below were verified in code and live browser checks against `:3035` / `:8085`:

### Auth, Onboarding & Deactivation Bugs

1. **Hardcoded dev domain in auth/invite emails**:
   - `packages/email/src/templates/staff/staff-account-confirmation.ts` (line 63): hardcodes `https://www.dev.apxdenta.trackd-ph.cc/register?staffId=...&invitationId=...`
   - `packages/email/src/templates/users/email-verification.ts` (line 34): hardcodes `https://www.dev.apxdenta.trackd-ph.cc/verify-email?token=...`
   - `packages/email/src/templates/users/forgot-password.ts` (lines 45, 59, 66): hardcodes `https://www.dev.apxdenta.trackd-ph.cc/...`
   - Check `packages/email/src/templates/users/organization-invitation.ts` for the same hardcoding.
   - **Note**: `packages/domain/src/env.ts` (line 20) **already** parses `PUBLIC_WEB_URL`. Pass `env.PUBLIC_WEB_URL` from `packages/domain/src/server/common/lib/mailer.tsx` / email callers into every template (no new env var required).
2. **Unawaited DB transaction & weak invite validation in `tieStaffToAccount`**:
   - `packages/domain/src/server/routes/staff/handlers/db-operations/commands/tie-staff-to-account.command.ts` (lines 35–62): `db.transaction().execute(...)` is **not `await`ed** — the mutation resolves `SUCCESS` before `member` and `Staff.accountId` are committed, and DB errors inside `.catch(...)` become unhandled rejections.
   - Validate before committing: `invitation.status === 'pending'`, `invitation.email === staff.email`, `staff.organizationId === invitation.organizationId`, `staff.accountId === null`, and the `user` row for `userId` matches `invitation.email`.
3. **Broken `getInactiveStaffByUserId` join & non-throwing session hook**:
   - `packages/domain/src/auth/db-operations/staffs.ts` (line 32): joins `Staff.accountId = account.accountId` instead of `account.id` (`tieStaffToAccount` and seeders store `account.id` in `Staff.accountId`).
   - `packages/domain/src/auth/auth-server.ts` (lines 59–64): `databaseHooks.session.create.before` calls `ctx?.error?.('UNAUTHORIZED', ...)` without `throw`ing an `APIError`, so archived staff are only blocked on `/sign-in/email`, not on Google OAuth or session creation.
   - `Staff.status === 'INACTIVE'` (when `isArchived === false`) is currently allowed to log in and lands on `/dashboard`, even though `getReportAccess` and `getSearchAccess` reject `status !== 'ACTIVE'` with `FORBIDDEN`. Enforce consistent blocking for both `isArchived === true` and `status !== 'ACTIVE'` across login and session creation.
4. **Missing `owner` role on auth client**:
   - `packages/domain/src/auth/auth-client.ts` (line 19): registers `roles: { genStaff, admin, doctor }` while `auth-server.ts` registers `{ genStaff, admin, doctor, owner }`. Add `owner` to `auth-client.ts`.
5. **React uncontrolled-to-controlled console error on invited `/register`**:
   - `apps/webapp/src/features/auth/RegistrationForm.tsx` (lines 33–50): `useForm({ defaultValues: async () => ... })` emits `[ERROR] A component is changing an uncontrolled input to be controlled` while `getInvitedStaff` resolves. Ensure controlled inputs always receive string fallback values (`field.value ?? ''`) or load defaults cleanly without `undefined` transitions.
   - Keep the existing `/register` split-screen layout, but when `staffId && invitationId` are present, show accurate invite copy (e.g., _"You've been invited to join `<Organization Name>`"_) instead of generic clinic-owner signup copy (_"Join thousands of clinics"_). Handle expired/already-accepted invitations with a clear error state reusing `StatusIllustration` / `VerifyEmailError`.
6. **No way to resend/re-copy a Staff invitation & no seeded Doctor/Staff demo logins**:
   - Add a `resendStaffInvitation` endpoint + resend/copy-invite-link action on pending Staff records in Staff List (using existing row/detail action menus and `sonner` toasts).
   - Extend `packages/domain/src/db/seed/` so `bun run db:seed` also seeds a verified, linked demo **Doctor** account (e.g., `doctor@apxdenta.demo` / `demopassword123!` linked to `dr-santos`) and a demo **General Staff** account (e.g., `staff@apxdenta.demo` / `demopassword123!` linked to `staff-ramos`) alongside `demo@gmail.com` (`owner`), making local QA and Playwright checks reproducible.

### Navigation, Dashboard & Permission Bugs

7. **Sidebar hides Clinic navigation for `admin`, `doctor`, and `genStaff`**:
   - `apps/webapp/src/components/side-bar/AppSideBar.tsx` (line 49): `(role === 'owner' ? MENU_LIST : [MENU_LIST[0]])` hides everything except `Dashboard` and `Report` for every non-owner role.
8. **Global Search & Global Add mismatch**:
   - `apps/webapp/src/components/header/global-actions.ts`: `GLOBAL_SEARCH_PAGES` marks `Reservations`, `Patients`, and `Treatments` as `ownerOnly: true`, while `GLOBAL_ADD_GROUPS` exposes `Add Treatment` to `doctor` (contradicting `doctor.ts`) and hides `Sales`/`Stocks` from `genStaff`.
   - `GlobalSearchDialog.tsx` placeholder text (`Search patients, bills, stocks...`) advertises entities Doctors cannot access; make placeholder role-aware.
9. **Dashboard greeting bug & Stock Availability leak**:
   - `apps/webapp/src/features/dashboard/__helpers.ts` (`getFirstName`, lines 129–135): `"Dr. Rafael Test"` splits to `"Good morning, Dr.!"`. Handle honorific prefixes (`Dr.`, `Drg.`, `Dra.`) cleanly (e.g., `"Good morning, Dr. Rafael!"`).
   - `apps/webapp/src/features/dashboard/Dashboard.tsx` (lines 152–157): renders `StockAvailabilityCard` unconditionally for every role, exposing `₱44.1K` inventory asset value and `/stocks/orders/new` links to Doctors.
10. **Missing backend role guards & `/sales` error state**:
    - `stocks`, `peripherals`, `staff`, `treatments` (mutations), and `reservations` (checkup/record mutations) only use `protectedProcedure` without role checks.
    - `apps/webapp/src/features/sales/Sales.tsx` renders `"Could not load monthly totals."` + search/export/table headers + `"Finance access required."` when forbidden instead of a single clean forbidden state like `Accounts.tsx` / `Expenses.tsx`.

---

## 4. Phased Implementation Plan

### Phase 0 — Shared Auth, Invite, & RBAC Foundation (PR 1)

**Goal**: Fix all auth/invite/deactivation bugs and establish one canonical RBAC helper on server & client before building role-specific UIs.

1. **Centralize Permission Definitions**:
   - Update `packages/domain/src/auth/permissions/__common.ts`, `owner.ts`, `admin.ts`, `doctor.ts`, and `genStaff.ts` so statements accurately express:
     - `clinic`: reservations, patients, treatment catalog reads (`owner`, `admin`, `doctor`, `genStaff`)
     - `treatmentsManage`: creating/updating/archiving clinic fee catalog (`owner`, `admin` only)
     - `clinicalRecords`: checkups, odontogram, medical records (`owner`, `admin`, `doctor` only — **not** `genStaff`)
     - `billing`: sales/bills (`owner`, `admin`, `genStaff` with `view`, `create`, `update`; **not** `doctor`)
     - `finance`: clinic accounts, transfers, expenses, recurring expenses, purchases, vendors, payment-method management (`owner`, `admin` only; `genStaff` read-only on payment methods)
     - `physicalAsset`: `stocks`, `peripherals` (`owner`, `admin`, `genStaff`; **not** `doctor`)
     - `staff`: staff directory & management (`owner`, `admin` only)
   - Fix `packages/domain/src/auth/auth-client.ts` to include `owner`.
   - Create a single shared server-side access resolver (e.g., `packages/domain/src/server/common/access.ts`) resolving `{ organizationId, userId, role, staffId, staffType, staffStatus, isArchived }` once per handler instead of duplicating the `member → account → Staff` Kysely join across `assets`, `payment-methods`, `reports`, and `search`.
   - Expose a lightweight `staffs.getViewerContext` (or `auth.getViewerContext`) query returning `{ role, staffId, staffType, permissions }` so the webapp consumes structured capabilities instead of ad-hoc `role === 'owner'` checks.
2. **Fix Auth, Invite & Seed Bugs**:
   - Pass `env.PUBLIC_WEB_URL` from `packages/domain/src/env.ts` into all email templates (`staff-account-confirmation.ts`, `email-verification.ts`, `forgot-password.ts`, `organization-invitation.ts`).
   - `await` the transaction and harden invitation validation in `tie-staff-to-account.command.ts`.
   - Fix `getInactiveStaffByUserId` (`account.id`), throw `APIError` in `session.create.before`, and block `Staff.status !== 'ACTIVE'`.
   - Fix `RegistrationForm.tsx` controlled input warning + invite context copy + expired/used invite UI.
   - Add `resendStaffInvitation` handler + UI action in Staff List.
   - Add seeded demo `doctor` and `genStaff` accounts in `packages/domain/src/db/seed/`.
3. **Add Missing Backend Role Guards**:
   - Gate `stocks/**`, `peripherals/**`, `staff/**` (keeping read-only active-doctor lookup open for reservation/filter pickers and self-profile open for linked staff), `treatments` mutations, and `reservations` checkup/record mutations using the centralized access helper.
   - Clean up `/sales` forbidden state in `apps/webapp/src/features/sales/Sales.tsx` to match `Accounts.tsx` / `Expenses.tsx`.

---

### Phase 1 — Doctor Workspace & Bidirectional Reservation Notifications (PR 2 & PR 3)

> **UI Rule Reminder**: Inspect existing components in `dashboard/`, `staff/view/`, `reservations/`, `patients/`, `header/`, and `side-bar/` first. Do **not** invent a new design language, and do **not** reference `features/reports/**` for styling.

#### 1A. Role-Driven Navigation, Search, & Quick Add

- **`AppSideBar.tsx` + `side-bar-menu.ts`**: Replace `role === 'owner' ? MENU_LIST : [MENU_LIST[0]]` with a clean role-aware menu filter.
  - For `doctor`: `Dashboard`, `Clinic` (`Reservations`, `Patients`, `Treatments`), `Report`.
- **`Header.tsx` + `global-actions.ts` + `GlobalSearchDialog.tsx` + `packages/domain/src/server/routes/search/**`**:
  - Doctor Search Pages: `Dashboard`, `Reservations`, `Patients`, `Treatments`, `Reports`.
  - Doctor Search Entities (`trpc.search.global`): Patients, Reservations, Treatments (**no** Bills, Clinic Accounts, Expenses, Purchases, Vendors, Stocks, Peripherals, Payment Methods, Staff).
  - Doctor Quick Add (`+`): `Add Patient`, `Add Reservation` (**remove `Add Treatment`**).
  - Update search placeholder text dynamically by role so Doctors never see `"bills, stocks..."`.
- **`UserMenu.tsx`**:
  - Wire `Account` → `/my-profile` (available to linked staff).
  - Hide `Billing` for `doctor` (and `genStaff`).
  - Wire `Notifications` to the notification center (or remove duplicate item if the Header bell is always visible).

#### 1B. Chairside Doctor Dashboard (`/dashboard` when `role === 'doctor'`)

- **Backend** (`packages/domain/src/server/routes/dashboard/`):
  - Extend `dashboard.getOverview` (or add `dashboard.getDoctorOverview` cleanly separated by query module) when `role === 'doctor'` and `staffId` is resolved:
    - Return `canViewFinance: false`, `canViewPhysicalAsset: false`, `finance: null`, `stockAvailability: null`.
    - Return **Today's Queue**: today's unarchived `Reservation`s where `Reservation.staffId = viewer.staffId`, ordered by `startTime asc`, including `Patient` name/avatar, `PeripheralSet` name, `Treatment` name, `Reservation.status`, checkup/record status (`hasCheckup`, `hasCheckupDraft`, `hasRecord`, `hasRecordDraft`), and patient medical alerts (`allergies`, `particularSickness` from the patient's latest `MedicalCheckup`).
    - Return **My Pending Clinical Drafts**: the Doctor's unfinished `MedicalCheckupDraft`s and `MedicalRecordDraft`s (`userId = viewer.userId`) + `ENCOUNTER`/`DONE` reservations belonging to `viewer.staffId` without a finalized `Medical Record`.
    - Return **My Clinical Snapshot** (for the selected date range, **zero peso figures**): completed visits count, unique patients seen, completion rate %, case acceptance rate % (approved vs. total proposed `MedicalService` + `CosmeticService`), cancellation/no-show count.
    - Return **Schedule & Credential Alerts**: upcoming `DayOff`s for `viewer.staffId` + `StaffCertification` rows expiring within 90 days (or already expired).
- **Frontend** (`apps/webapp/src/features/dashboard/`):
  - Fix `getFirstName` for `"Dr. ..."` / `"Drg. ..."` / `"Dra. ..."` titles.
  - Conditionally render `StockAvailabilityCard` only when `canViewPhysicalAsset` is true.
  - For `doctor`, compose the Dashboard using the **exact same card shell, rounded borders, typography, spacing, badges, and empty/loading states** as `PatientsCard.tsx`, `PopularTreatmentsCard.tsx`, and `features/staff/view/sub-pages/` (`OverviewStatCards`, `UpcomingDaysOffCard`, `CertificationsCard`, `AppointmentCard`):
    - **Today's Queue** card (status badges, allergy/condition pills, direct deep-link into `/reservations?date=...&reservationId=...`)
    - **Pending Documentation** card (quick-resume deep-links to unfinished checkup/record drafts)
    - **My Clinical Snapshot** card (compact KPIs via `CompactValue`, **zero peso figures**)
    - **Upcoming Days Off & License Alerts** card (reusing `UpcomingDaysOffCard` / `CertificationsCard` styling)

#### 1C. Doctor Clinical Pages & Exact URL-State Contracts

1. **My Schedule (`/reservations`)**:
   - Existing URL params in `apps/webapp/src/features/reservations/useReservationsCalendar.ts`: `tab`, `patientId`, `doctorId`.
   - **Defaulting without trapping**: When `role === 'doctor'` and `doctorId` is unset (`null`/`''`), initialize effective filter to `viewer.staffId` ("My Schedule"). When the Doctor explicitly selects **"All Dentists"**, write `doctorId=all` so the selection persists and does not snap back to `viewer.staffId`.
   - **Deep-linking for notifications & dashboard queue**: Add optional `nuqs` params `date` (`YYYY-MM-DD`, sets the calendar focus date) and `reservationId` (opens that reservation's checkup/detail drawer when loaded) to `useReservationsCalendar.ts`.
   - When creating a `Reservation` as a Doctor, default `staffId` to `viewer.staffId` while still allowing selection of another active Doctor for internal specialist referrals.
   - Verify no `Bill` / peso balance details render inside the reservation checkup/detail drawer when `canViewFinance` is false (`get-medical-checkup.ts` already resolves finance access — ensure UI hides all peso/billing sections for `doctor`).
2. **My Patients (`/patients`)**:
   - Existing URL param in `apps/webapp/src/features/patients/PatientsList.tsx`: `tab=active|inactive`. **Do NOT collide with `tab`.**
   - Add a separate `nuqs` param `scope` (`'mine' | 'all'`), defaulting to `'mine'` for `doctor` and `'all'` for other roles, rendered using existing `PillTabs` (or segmented control matching existing filter toolbars).
   - When `scope === 'mine'`, query patients who have at least one unarchived `Reservation` with `staffId = viewer.staffId` — reuse/extend `packages/domain/src/server/routes/staff/handlers/db-operations/queries/get-staff-patients.query.ts` (add `.where('Patient.organizationId', '=', organizationId)`!) so Doctor sees `lastVisit`, `nextAppointment`, `totalTreatments`, `completedTreatments`.
   - When `scope === 'all'`, use the existing clinic-wide `patients.getAllPatients` query.
   - Surface clinical safety badges (`allergies` / `particularSickness`) in Patient detail/header; hide any `Bill`/payment/peso sections on Patient detail for Doctors.
3. **Treatments (`/treatments`)**:
   - Read-only for `doctor` (hide `Add Treatment`, Edit, and Archive actions).
   - **Hide `pricePerDuration` / price estimate column and any peso stat cards** for `doctor` (strictly zero peso figures).
   - Add a **"My Assigned Treatments"** filter/tab backed by `_StaffAssignedTreatment` so Doctors see treatments they perform first.
4. **My Profile & Schedule (`/my-profile`)**:
   - Thin TanStack route `apps/webapp/src/routes/_protected/my-profile.tsx` rendering a self-service view that **directly reuses** the existing cards from `apps/webapp/src/features/staff/view/sub-pages/` (`PersonalInformationCard`, `WorkingScheduleCard`, `UpcomingDaysOffCard`, `AssignedServicesCard`, `CertificationsCard`, `EducationCard`) in read-only mode (no admin Edit/Archive buttons).
   - Backed by `staffs.getMyProfile` deriving `staffId` from `ctx.session` (never trusting a client-supplied `staffId`).
5. **Reports (`/reports`) — Backend Scoping Only**:
   - In `packages/domain/src/server/routes/reports/`: when `role === 'doctor'`, scope Clinical and Patients queries strictly to `Reservation.staffId = viewer.staffId`, restrict `Providers & Operatories` to only the logged-in Doctor's own row (no peer-doctor comparison), and omit/strip any peso/revenue fields. (Do not redesign `/reports` UI in this handoff.)

#### 1D. Bidirectional Reservation Notifications (Doctor ↔ Admin/Owner, In-App Only)

- **Prisma Schema** (`packages/domain/src/db/prisma/schema.prisma` + migration + Kysely regenerate + `reset-organization.ts` cleanup):
  - Add `NotificationType` enum (`RESERVATION_CREATED`, `RESERVATION_RESCHEDULED`, `RESERVATION_CANCELLED`) and `Notification` model:
    - `id` (UUID PK)
    - `organizationId` (FK → `organization`, onDelete Cascade)
    - `recipientUserId` (FK → `user`, onDelete Cascade)
    - `actorUserId` (FK → `user`, nullable, onDelete SetNull)
    - `type` (`NotificationType`)
    - `title` (String), `message` (String)
    - `entityType` (String — `'RESERVATION'`), `entityId` (String — `reservationId`)
    - `metadata` (`Json?` — `{ patientName, doctorName, oldStartTime?, newStartTime?, treatmentName, reservationDate }`)
    - `readAt` (`DateTime?`), `createdAt` (`DateTime @default(now())`)
    - Index: `@@index([organizationId, recipientUserId, readAt, createdAt])`
- **Exact Trigger Points** (`packages/domain/src/server/routes/reservations/handlers/`):
  - `create-reservation.ts` → `RESERVATION_CREATED`
  - `reschedule-reservation.ts` → `RESERVATION_RESCHEDULED` (include `oldStartTime` and `newStartTime`; handle Doctor reassignment if `existingReservation.staffId !== input.staffId`)
  - `update-reservation-details.ts` → `RESERVATION_CANCELLED` when status transitions to `CANCELLED` (and `RESERVATION_RESCHEDULED` if time/doctor changes here)
  - Do **not** fire reschedule notifications from `finish-reservation.ts`.
- **Recipient Resolution Helper** (e.g., `packages/domain/src/server/routes/notifications/handlers/db-operations/commands/create-reservation-notifications.command.ts`):
  - If actor's role is `doctor`: notify all active `owner` and `admin` `member`s in `organizationId` (excluding `actorUserId`), PLUS if the Doctor booked/reassigned a _different_ Doctor, also notify that target Doctor's linked `userId`.
  - If actor's role is `owner`, `admin`, or `genStaff`: notify the assigned Doctor's linked `userId` (via `Staff.accountId = account.id → account.userId`), plus previous Doctor if reassigned (always excluding `actorUserId` and skipping unlinked `Staff` rows).
- **Backend tRPC Router** (`packages/domain/src/server/routes/notifications/`):
  - `notifications.list` (paginated via `executeWithOffsetPagination`, filterable by `unreadOnly`, always scoped to `organizationId` + `recipientUserId = ctx.session.user.id`)
  - `notifications.getUnreadCount`
  - `notifications.markAsRead` (`id`, scoped to `recipientUserId`)
  - `notifications.markAllAsRead` (scoped to `organizationId` + `recipientUserId`)
- **Frontend UI** (strictly matching existing Header & Dropdown/Drawer patterns in `apps/webapp/src/components/header/`):
  - Add a **Notification Bell** icon button in `Header.tsx` (matching existing header button styling, compact-mode transition, and `44×44px` mobile tap target) with an unread count badge.
  - Clicking opens a clean Radix `Popover` on desktop (and `DialogDrawer` on mobile — consistent with existing responsive patterns) listing notifications with unread dots, relative timestamps (`formatRelativeTime` from `@/lib/utils`), `"Mark all as read"`, empty state (`Empty`), and click-to-navigate to `/reservations?date=YYYY-MM-DD&reservationId=<id>` while marking the notification read.
  - Refetch unread count on window focus + 60s `refetchInterval` via TanStack Query; invalidate immediately after reservation mutations.

---

### Phase 2 — General Staff (`genStaff`) Workspace & Permission Cleanup (PR 4)

**Goal**: Give front-desk and clinic operations staff their proper working tools while locking down owner-only financials and doctor-only clinical charting.

1. **Permission Corrections (`packages/domain/src/auth/permissions/genStaff.ts` & server access helpers)**:
   - **Enable `billing: ['view', 'create', 'update']`** so `genStaff` can view `/sales`, **issue new `Bill`s**, and **record patient payments** (fixing the current `billing.issue` `FORBIDDEN` bug).
   - **Block `genStaff` from treasury/overhead `finance`**: block `/accounts` (including `Clinic Account` transfers), `/expenses`, recurring expenses, `/purchases`, and `Vendor` finance payouts. Keep `/payment-methods` read-only (`canManage: false`).
   - **Block `genStaff` from clinical charting writes**: reject `genStaff` on `saveMedicalCheckup`, `saveCheckupDraft`, `saveMedicalRecord`, `saveRecordDraft`, and `finishReservation` clinical outcome edits (keep reservation check-in / `PENDING` → `ENCOUNTER` workflow and read-only allergy alerts accessible for front-desk intake).
   - **Keep full operational `physicalAsset` access** (`/stocks`, `/peripherals`, Stock Orders, Peripheral Sets).
   - **Block `/staff-list`** (`owner`/`admin` only); `genStaff` uses `/my-profile` for their own schedule/days off.
2. **General Staff Navigation & Search**:
   - **Sidebar**: `Dashboard`, `Clinic` (`Reservations`, `Patients`, `Treatments` read-only), `Finance` (`Sales`, `Payment Methods` read-only), `Physical Asset` (`Stocks`, `Peripherals`), `Report` (Clinical, Patients, Inventory tabs — no Financial P&L ledger).
   - **Quick Add (`+`) & Global Search (`⌘K`)**: Align with `genStaff` permissions (Patients, Reservations, Bills/Sales, Treatments, Stocks, Peripherals; hide Add Doctor, Add Staff, Add Treatment, Clinic Accounts, Expenses, Purchases).
3. **General Staff Dashboard (`/dashboard` when `role === 'genStaff'`)**:
   - Reuse existing `Dashboard.tsx` layout: **hide owner financial row** (`CashflowOverviewCard` & `ExpensesChart`), keep `PatientsCard`, `PopularTreatmentsCard`, and `StockAvailabilityCard`.

---

### Phase 3 — Future Architectural Note: Patient Portal-Lite (DO NOT IMPLEMENT NOW)

Capture only as forward-compatibility guidance so Phase 0–2 decisions don't paint the codebase into a corner:

- **Strict isolation**: Patients must **not** be Better Auth `organization` `member`s and must **not** share `/_protected` clinic routes or staff tRPC procedures. When built, isolate under a dedicated `/portal` layout + patient-scoped procedures verifying `Patient.accountId`.
- **Start "Portal-Lite" (no password wall)**: Prioritize tokenized magic-link / OTP flows for (1) appointment confirmation & reschedule requests, (2) pre-visit digital intake (demographics, oral-hygiene habits, allergies), (3) read-only `Treatment Summary` + follow-up advice, and (4) downloadable PDF `Bill` receipts + online payment once ADR 0003's payment gateway is integrated.
- **Clinical boundary**: Never expose internal notes, `MedicalCheckupDraft`, `MedicalRecordDraft`, or internal bill comment threads to patients.
- **Schema heads-up**: `Patient.email` is currently `@unique` (`packages/domain/src/db/prisma/schema.prisma`), which blocks parent/guardian accounts managing multiple children under one email. Address household/dependent linking before introducing full patient login.

---

## 5. Key Files Map (Where to Look First)

### Backend (`packages/domain` & `packages/email`)

- Auth & roles:
  - `packages/domain/src/env.ts` (already has `PUBLIC_WEB_URL`)
  - `packages/domain/src/auth/auth-server.ts`
  - `packages/domain/src/auth/auth-client.ts`
  - `packages/domain/src/auth/db-operations/staffs.ts`
  - `packages/domain/src/auth/permissions/__common.ts`, `owner.ts`, `admin.ts`, `doctor.ts`, `genStaff.ts`
- Staff onboarding & self-queries:
  - `packages/domain/src/server/routes/staff/handlers/create-staff.ts`
  - `packages/domain/src/server/routes/staff/handlers/tie-staff-to-account.ts`
  - `packages/domain/src/server/routes/staff/handlers/db-operations/commands/tie-staff-to-account.command.ts`
  - `packages/domain/src/server/routes/staff/handlers/db-operations/queries/get-staff-patients.query.ts`
  - `packages/domain/src/server/routes/staff/handlers/db-operations/queries/get-staff-overview.query.ts`
  - `packages/domain/src/server/routes/staff/handlers/db-operations/queries/get-staff-appointments.query.ts`
- Existing access helpers (to unify):
  - `packages/domain/src/server/routes/assets/handlers/db-operations/queries/get-access.query.ts`
  - `packages/domain/src/server/routes/payment-methods/handlers/db-operations/queries/get-access.query.ts`
  - `packages/domain/src/server/routes/reports/handlers/db-operations/queries/get-report-access.query.ts`
  - `packages/domain/src/server/routes/search/handlers/db-operations/queries/get-search-access.query.ts`
- Dashboard, Reservations & Emails:
  - `packages/domain/src/server/routes/dashboard/handlers/get-overview.ts`
  - `packages/domain/src/server/routes/reservations/index.ts`, `handlers/create-reservation.ts`, `reschedule-reservation.ts`, `update-reservation-details.ts`, `get-medical-checkup.ts`
  - `packages/domain/src/server/common/lib/mailer.tsx`
  - `packages/email/src/templates/staff/staff-account-confirmation.ts`
  - `packages/email/src/templates/users/email-verification.ts`, `forgot-password.ts`, `organization-invitation.ts`
- Schema & Seed:
  - `packages/domain/src/db/prisma/schema.prisma`
  - `packages/domain/src/db/seed/default-account.ts`, `seed-clinic-catalog.ts`, `reset-organization.ts`

### Frontend (`apps/webapp`)

- Auth flows: `apps/webapp/src/features/auth/LoginForm.tsx`, `RegistrationForm.tsx`, `RegistrationFormFields.tsx`, `VerifyEmail.tsx`
- Shell & navigation: `apps/webapp/src/components/side-bar/AppSideBar.tsx`, `side-bar-menu.ts`, `apps/webapp/src/components/header/Header.tsx`, `global-actions.ts`, `GlobalSearchDialog.tsx`, `UserMenu.tsx`
- Feature surfaces:
  - `apps/webapp/src/features/dashboard/Dashboard.tsx`, `__helpers.ts`, `components/**`
  - `apps/webapp/src/features/reservations/Reservations.tsx`, `useReservationsCalendar.ts`, `checkup/**`
  - `apps/webapp/src/features/patients/PatientsList.tsx`, `PatientsTab.tsx`, `view/ViewPatient.tsx`
  - `apps/webapp/src/features/treatments/Treatments.tsx`, `__columns.tsx`, `view/**`
  - `apps/webapp/src/features/staff/view/**` (reuse cards for `/my-profile` & Doctor Dashboard)
  - `apps/webapp/src/features/sales/Sales.tsx`

---

## 6. Verification & Documentation Checklist (Required Before Done)

### Automated Checks

- `bun lint` (`oxlint` + `oxfmt --check`): **0 warnings, 0 errors**.
- `bun ts-compile`, `bun run build:server`, and `bun run --cwd apps/webapp build:dev`.
- Unit & integration tests (`bun test`):
  - `tieStaffToAccount` (awaits commit, rejects expired/accepted/mismatched invites).
  - Archived & `INACTIVE` staff blocked on both email sign-in and session creation.
  - Permission tests covering `owner`, `admin`, `doctor`, and `genStaff` across Finance, Billing, Clinical Records, Stocks, Peripherals, Staff, Treatments, Dashboard, and Reports (explicitly asserting **zero peso values** returned to `doctor`).
  - Bidirectional `Notification` tests: Doctor creates/reschedules/cancels → Owner/Admin notified; Admin/Staff creates/reschedules/cancels → assigned Doctor notified; actor never notified of own action; reassignment notifies both old and new Doctor; `finishReservation` does not emit reschedule notifications.
  - Frontend tests for `AppSideBar`, `global-actions` / `Header`, Doctor Dashboard (no Stock Availability, zero peso figures, `"Dr. <FirstName>"` greeting), My Patients / All Clinic Patients toggle (`?scope=mine|all` without colliding with `?tab=active|inactive`), `?doctorId=all` non-trapping filter, and Notifications bell/list.

### Live Playwright UI Checks (Desktop `1280×800` + Mobile `390×844`)

Verify with **0 console errors** across all 3 seeded roles (`owner`, `doctor`, `genStaff`):

1. **Doctor invite & login**: `/register?staffId=...&invitationId=...` (0 uncontrolled-input warnings, inviting clinic context shown) → verify → `/login` → `/dashboard`.
2. **Doctor workspace**: Sidebar shows only allowed items; Dashboard shows Today's Queue, Pending Drafts, Clinical Snapshot, License/Days-Off alerts (**zero peso values, no Stock Availability**); `/reservations` defaults to My Schedule and allows switching to All Dentists; `/patients` defaults to My Patients (`?scope=mine`) with working All Clinic Patients toggle (`?scope=all`) and Active/Inactive tabs intact; `/treatments` is read-only with **no prices**; `/my-profile` renders shifts/credentials; `/accounts`, `/sales`, `/expenses`, `/purchases`, `/payment-methods`, `/stocks`, `/peripherals`, `/staff-list` are cleanly blocked.
3. **Bidirectional notifications**: Log in as Doctor → create/reschedule a Reservation → switch to Owner/Admin → verify unread badge & notification click deep-links to `/reservations?date=...&reservationId=...`. Reverse: Owner/Admin reschedules Doctor's Reservation → switch to Doctor → verify unread badge & notification click opens the reservation.
4. **General Staff workspace**: Sidebar shows Reservations, Patients, Treatments (read-only), Sales, Payment Methods (read-only), Stocks, Peripherals, Reports; can issue & collect a `Bill`; cannot edit `Odontogram`/`Medical Checkup`, cannot view `/accounts` or transfer funds, cannot access `/expenses`, `/purchases`, or `/staff-list`.

### Required `AGENTS.md` Memory Captures (Inline During Implementation)

- Record an ADR in `docs/adr/` (next available number, with `**Affects**:` line) covering the **Role Permission Matrix & Bidirectional Reservation Notification** design decisions.
- Update `docs/features/auth/README.md` & `seams.md`, `docs/features/staff/README.md` & `seams.md`, `docs/features/reservations/seams.md`, and `docs/features/shared-ui/seams.md` with the new durable seams.
- Verify canonical terms in `docs/CONTEXT.md` (add only domain-unique terms if introduced; zero implementation details).
