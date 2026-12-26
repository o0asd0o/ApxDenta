import {
  assetColors,
  assetIcons,
  createStockSchema,
  peripheralUnitIdentifierSchema,
} from '@repo/schemas';
import { describe, expect, it } from 'vitest';

import {
  MEDICAL_COMPONENT_FIXTURES,
  TREATMENT_FIXTURES,
} from '../seeder-fixtures/dental-treatments';
import {
  ACCOUNT_TRANSFER_FIXTURES,
  BANK_PAYMENT_METHOD_FIXTURES,
  CLINIC_ACCOUNT_FIXTURES,
  EXPENSE_FIXTURES,
  PURCHASE_FIXTURES,
} from '../seeder-fixtures/finance';
import {
  PATIENT_FIXTURES,
  TREATMENT_FEEDBACK_FIXTURES,
} from '../seeder-fixtures/patients';
import {
  PERIPHERAL_FIXTURES,
  PERIPHERAL_SET_FIXTURES,
} from '../seeder-fixtures/peripheral-sets';
import { buildPhHolidaysForYear } from '../seeder-fixtures/ph-holidays';
import { RESERVATION_PLANS } from '../seeder-fixtures/reservations';
import { specialistRecords } from '../seeder-fixtures/specialist-records';
import { STAFF_FIXTURES } from '../seeder-fixtures/staff';
import {
  STOCK_FIXTURES,
  STOCK_ORDER_FIXTURES,
} from '../seeder-fixtures/stocks';
import { TOOTH_CONDITION_FIXTURES } from '../seeder-fixtures/tooth-conditions';
import { VENDOR_FIXTURES } from '../seeder-fixtures/vendors';
import {
  DEFAULT_DEMO_ACCOUNT,
  DEMO_STAFF_ACCOUNTS,
  OWNER_DEMO_STAFF_KEY,
} from './default-account';
import {
  addMinutes,
  atLocalDateTime,
  daysAgo,
  daysFromNow,
  formatDocumentNumber,
  hoursToMinutes,
  shiftToNonSunday,
} from './time';

describe('backend seeder configuration and time anchoring', () => {
  it('preserves the default demo credentials', () => {
    expect(DEFAULT_DEMO_ACCOUNT.email).toBe('demo@gmail.com');
    expect(DEFAULT_DEMO_ACCOUNT.password).toBe('demopassword123!');
  });

  it('configures linked doctor and genStaff demo accounts against active staff fixtures', () => {
    const staffByKey = new Map(
      STAFF_FIXTURES.map((staff) => [staff.key, staff]),
    );

    const doctorAccount = DEMO_STAFF_ACCOUNTS.find(
      (account) => account.role === 'doctor',
    );

    const genStaffAccount = DEMO_STAFF_ACCOUNTS.find(
      (account) => account.role === 'genStaff',
    );

    expect(doctorAccount).toMatchObject({
      staffKey: 'dr-santos',
      email: 'doctor@apxdenta.demo',
      password: 'demopassword123!',
      role: 'doctor',
    });

    expect(genStaffAccount).toMatchObject({
      staffKey: 'staff-ramos',
      email: 'staff@apxdenta.demo',
      password: 'demopassword123!',
      role: 'genStaff',
    });

    const seenEmails = new Set<string>([DEFAULT_DEMO_ACCOUNT.email]);
    const seenStaffKeys = new Set<string>([OWNER_DEMO_STAFF_KEY]);

    for (const demoStaffAccount of DEMO_STAFF_ACCOUNTS) {
      expect(seenEmails.has(demoStaffAccount.email)).toBe(false);
      expect(seenStaffKeys.has(demoStaffAccount.staffKey)).toBe(false);
      seenEmails.add(demoStaffAccount.email);
      seenStaffKeys.add(demoStaffAccount.staffKey);

      const staffFixture = staffByKey.get(demoStaffAccount.staffKey);
      expect(staffFixture).toBeDefined();
      expect(staffFixture?.status).toBe('ACTIVE');

      expect(staffFixture?.type).toBe(
        demoStaffAccount.role === 'doctor' ? 'DOCTOR' : 'STAFF',
      );
    }
  });

  it('adjusts Philippine holidays dynamically to the seed year', () => {
    const holidays2026 = buildPhHolidaysForYear(2026);
    const holidays2028 = buildPhHolidaysForYear(2028);

    expect(holidays2026.every((h) => h.from.getUTCFullYear() === 2026)).toBe(
      true,
    );
    expect(holidays2028.every((h) => h.from.getUTCFullYear() === 2028)).toBe(
      true,
    );

    const heroes2026 = holidays2026.find(
      (h) => h.name === 'National Heroes Day',
    );

    const goodFriday2026 = holidays2026.find((h) => h.name === 'Good Friday');

    expect(heroes2026?.from.toISOString().slice(0, 10)).toBe('2026-08-31');
    expect(goodFriday2026?.from.toISOString().slice(0, 10)).toBe('2026-04-03');
  });

  it('anchors relative dates and document numbers to startedAt', () => {
    const anchorA = new Date(2026, 11, 24, 9, 45, 0);
    const anchorB = new Date(2027, 2, 15, 14, 0, 0);

    expect(daysAgo(anchorA, 5).getFullYear()).toBe(2026);
    expect(daysFromNow(anchorA, 3).getDate()).toBe(27);
    expect(daysAgo(anchorB, 5).getFullYear()).toBe(2027);
    expect(formatDocumentNumber('STK', anchorA, 1)).toBe('STK-20261224-0001');
    expect(formatDocumentNumber('PUR', anchorB, 12)).toBe('PUR-20270315-0012');

    const sundayAnchor = new Date(2026, 11, 27, 9, 0, 0);
    const shifted = shiftToNonSunday(sundayAnchor, 0);
    expect(atLocalDateTime(sundayAnchor, shifted, 9, 0).getDay()).not.toBe(0);
  });
});

describe('researched clinic fixture referential integrity', () => {
  const vendorShortNames = new Set(VENDOR_FIXTURES.map((v) => v.shortName));
  const componentNames = new Set(MEDICAL_COMPONENT_FIXTURES.map((c) => c.name));

  const peripheralSetNames = new Set(
    PERIPHERAL_SET_FIXTURES.map((s) => s.name),
  );

  const treatmentNames = new Set(TREATMENT_FIXTURES.map((t) => t.name));
  const specialistCodes = new Set(specialistRecords.map((s) => s.code));

  const toothConditionCodes = new Set(
    TOOTH_CONDITION_FIXTURES.map((c) => c.code),
  );

  const clinicAccountNames = new Set(
    CLINIC_ACCOUNT_FIXTURES.map((account) => account.name),
  );

  it('validates treatments, components, visits, and peripheral set compatibility', () => {
    expect(TREATMENT_FIXTURES.length).toBeGreaterThanOrEqual(20);

    for (const treatment of TREATMENT_FIXTURES) {
      expect(treatment.duration).toBeGreaterThan(0);
      expect(treatment.pricePerDuration).toBeGreaterThan(0);
      expect(treatment.compatibleSetNames.length).toBeGreaterThan(0);

      for (const setName of treatment.compatibleSetNames) {
        expect(peripheralSetNames.has(setName)).toBe(true);
      }

      for (const link of treatment.components) {
        expect(componentNames.has(link.componentName)).toBe(true);
      }

      for (const visit of treatment.visits ?? []) {
        expect(treatmentNames.has(visit.visitTreatmentName)).toBe(true);
      }
    }
  });

  it('validates stocks against createStockSchema and links valid vendors and orders', () => {
    const skus = new Set<string>();

    for (const stock of STOCK_FIXTURES) {
      expect(skus.has(stock.sku)).toBe(false);
      skus.add(stock.sku);

      const parsed = createStockSchema.safeParse({
        name: stock.name,
        category: stock.category,
        sku: stock.sku,
        quantity: stock.quantity,
        status: stock.status,
        unit: stock.unit,
        unitPrice: stock.unitPrice,
        vendorIds: [],
      });

      expect(parsed.success).toBe(true);

      for (const vendorShortName of stock.vendorShortNames) {
        expect(vendorShortNames.has(vendorShortName)).toBe(true);
      }
    }

    expect(STOCK_FIXTURES.some((s) => s.status === 'IN_STOCK')).toBe(true);
    expect(STOCK_FIXTURES.some((s) => s.status === 'LOW_STOCK')).toBe(true);
    expect(STOCK_FIXTURES.some((s) => s.status === 'OUT_OF_STOCK')).toBe(true);

    for (const order of STOCK_ORDER_FIXTURES) {
      expect(vendorShortNames.has(order.vendorShortName)).toBe(true);

      if (order.accountName) {
        expect(clinicAccountNames.has(order.accountName)).toBe(true);
      }

      for (const item of order.items) {
        expect(skus.has(item.stockSku)).toBe(true);
      }
    }
  });

  it('validates peripherals and peripheral units including assigned, spare, and draft units', () => {
    const skus = new Set<string>();
    let assignedCount = 0;
    let unassignedActiveCount = 0;
    let draftCount = 0;

    for (const peripheral of PERIPHERAL_FIXTURES) {
      expect(skus.has(peripheral.sku)).toBe(false);
      skus.add(peripheral.sku);
      expect(vendorShortNames.has(peripheral.vendorShortName)).toBe(true);
      expect(peripheral.price).toBeGreaterThan(0);
      expect(peripheral.weight).toBeGreaterThan(0);
      expect(peripheral.units.length).toBeGreaterThan(0);

      const unitIdentifiers = new Set<string>();

      for (const unit of peripheral.units) {
        expect(
          peripheralUnitIdentifierSchema.safeParse(unit.identifier).success,
        ).toBe(true);
        expect(unitIdentifiers.has(unit.identifier)).toBe(false);
        unitIdentifiers.add(unit.identifier);

        if (unit.assignedSetName) {
          expect(peripheralSetNames.has(unit.assignedSetName)).toBe(true);
          assignedCount += 1;
        } else if (unit.lifecycleStatus === 'ACTIVE') {
          unassignedActiveCount += 1;
        }

        if (unit.lifecycleStatus === 'DRAFT') {
          draftCount += 1;
        }
      }
    }

    expect(assignedCount).toBeGreaterThan(0);
    expect(unassignedActiveCount).toBeGreaterThan(0);
    expect(draftCount).toBeGreaterThan(0);
  });

  it('validates staff, patients, feedback, finance, and non-overlapping reservation plans', () => {
    const staffKeys = new Set<string>();
    const activeDoctorKeys = new Set<string>();

    for (const staff of STAFF_FIXTURES) {
      expect(staffKeys.has(staff.key)).toBe(false);
      staffKeys.add(staff.key);

      if (staff.specialistCode) {
        expect(specialistCodes.has(staff.specialistCode)).toBe(true);
      }

      for (const treatmentName of staff.assignedTreatmentNames) {
        expect(treatmentNames.has(treatmentName)).toBe(true);
      }

      if (staff.type === 'DOCTOR' && staff.status === 'ACTIVE') {
        activeDoctorKeys.add(staff.key);
      }
    }

    const patientKeys = new Set<string>();
    const patientEmails = new Set<string>();

    for (const patient of PATIENT_FIXTURES) {
      expect(patientKeys.has(patient.key)).toBe(false);
      expect(patientEmails.has(patient.email)).toBe(false);
      patientKeys.add(patient.key);
      patientEmails.add(patient.email);
    }

    for (const feedback of TREATMENT_FEEDBACK_FIXTURES) {
      expect(treatmentNames.has(feedback.treatmentName)).toBe(true);
    }

    const validColors = new Set<string>(assetColors);
    const validIcons = new Set<string>(assetIcons);

    for (const account of CLINIC_ACCOUNT_FIXTURES) {
      expect(validColors.has(account.color)).toBe(true);
      expect(validIcons.has(account.icon)).toBe(true);
    }

    for (const method of BANK_PAYMENT_METHOD_FIXTURES) {
      expect(clinicAccountNames.has(method.linkedAccountName)).toBe(true);
    }

    for (const transfer of ACCOUNT_TRANSFER_FIXTURES) {
      expect(clinicAccountNames.has(transfer.fromAccountName)).toBe(true);
      expect(clinicAccountNames.has(transfer.toAccountName)).toBe(true);
      expect(transfer.fromAccountName).not.toBe(transfer.toAccountName);
    }

    for (const expense of EXPENSE_FIXTURES) {
      if (expense.vendorShortName) {
        expect(vendorShortNames.has(expense.vendorShortName)).toBe(true);
      }

      if (expense.accountName) {
        expect(clinicAccountNames.has(expense.accountName)).toBe(true);
      }
    }

    for (const purchase of PURCHASE_FIXTURES) {
      if (purchase.vendorShortName) {
        expect(vendorShortNames.has(purchase.vendorShortName)).toBe(true);
      }

      if (purchase.accountName) {
        expect(clinicAccountNames.has(purchase.accountName)).toBe(true);
      }
    }

    const treatmentByName = new Map(TREATMENT_FIXTURES.map((t) => [t.name, t]));
    const anchor = new Date(2026, 11, 24, 9, 45, 0);
    const slotsBySet = new Map<string, Array<{ start: Date; end: Date }>>();

    for (const plan of RESERVATION_PLANS) {
      expect(activeDoctorKeys.has(plan.doctorKey)).toBe(true);
      expect(patientKeys.has(plan.patientKey)).toBe(true);

      const treatment = treatmentByName.get(plan.treatmentName);
      expect(treatment).toBeDefined();
      expect(
        treatment?.compatibleSetNames.includes(plan.peripheralSetName),
      ).toBe(true);

      if (plan.checkup) {
        expect(toothConditionCodes.has(plan.checkup.toothConditionCode)).toBe(
          true,
        );
      }

      const dayOffset =
        plan.dayOffset === 0 ? 0 : shiftToNonSunday(anchor, plan.dayOffset);

      const start = atLocalDateTime(anchor, dayOffset, plan.hour, plan.minute);
      const end = addMinutes(start, hoursToMinutes(treatment?.duration ?? 1));
      const existing = slotsBySet.get(plan.peripheralSetName) ?? [];

      const overlaps = existing.some(
        (slot) => slot.start < end && slot.end > start,
      );

      expect(overlaps).toBe(false);

      existing.push({ start, end });
      slotsBySet.set(plan.peripheralSetName, existing);
    }
  });
});
