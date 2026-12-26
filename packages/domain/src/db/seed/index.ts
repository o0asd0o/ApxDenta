import type { DatabaseInstance } from '../client';
import {
  DEFAULT_DEMO_ACCOUNT,
  DEMO_STAFF_ACCOUNTS,
  ensureDefaultDemoAccount,
  ensureDemoStaffAccounts,
  type SeededDemoAccount,
  type SeededDemoStaffAccount,
} from './default-account';
import { resetOrganizationData } from './reset-organization';
import { seedClinicCatalog } from './seed-clinic-catalog';
import { seedOperationsAndFinance } from './seed-operations-and-finance';
import { seedReferenceData } from './seed-reference-data';

export type RunSeedOptions = {
  startedAt?: Date;
};

export type SeedSummary = {
  startedAt: Date;
  demoAccount: SeededDemoAccount;
  demoStaffAccounts: SeededDemoStaffAccount[];
  counts: {
    specialists: number;
    toothConditions: number;
    holidays: number;
    vendors: number;
    medicalComponents: number;
    treatments: number;
    peripheralSets: number;
    peripherals: number;
    peripheralUnits: number;
    stocks: number;
    stockOrders: number;
    staff: number;
    patients: number;
    ratings: number;
    reviews: number;
    clinicAccounts: number;
    paymentMethods: number;
    reservations: number;
    medicalCheckups: number;
    bills: number;
    expenses: number;
    purchases: number;
    transfers: number;
  };
};

export const runSeed = async (
  db: DatabaseInstance,
  options?: RunSeedOptions,
): Promise<SeedSummary> => {
  const startedAt = options?.startedAt ?? new Date();
  const demoAccount = await ensureDefaultDemoAccount(db, startedAt);

  const demoStaffAccounts = await ensureDemoStaffAccounts(
    db,
    demoAccount.organizationId,
    startedAt,
  );

  const counts = await db.transaction().execute(async (trx) => {
    await resetOrganizationData(trx, demoAccount.organizationId);

    const referenceData = await seedReferenceData(trx, startedAt);

    const catalog = await seedClinicCatalog(
      trx,
      demoAccount,
      referenceData,
      startedAt,
      demoStaffAccounts,
    );

    const operations = await seedOperationsAndFinance(
      trx,
      demoAccount,
      referenceData,
      catalog,
      startedAt,
    );

    return {
      specialists: referenceData.specialistIdsByCode.size,
      toothConditions: referenceData.toothConditionIdsByCode.size,
      holidays: referenceData.holidayIds.length,
      vendors: catalog.vendorIdsByShortName.size,
      medicalComponents: catalog.medicalComponentIdsByName.size,
      treatments: catalog.treatmentsByName.size,
      peripheralSets: catalog.peripheralSetIdsByName.size,
      peripherals: catalog.peripheralIdsBySku.size,
      peripheralUnits: catalog.peripheralUnitCount,
      stocks: catalog.stocksBySku.size,
      stockOrders: operations.stockOrderCount,
      staff: catalog.staffIdsByKey.size,
      patients: catalog.patientIdsByKey.size,
      ratings: catalog.ratingCount,
      reviews: catalog.reviewCount,
      clinicAccounts: operations.clinicAccountCount,
      paymentMethods: operations.paymentMethodCount,
      reservations: operations.reservationCount,
      medicalCheckups: operations.medicalCheckupCount,
      bills: operations.billCount,
      expenses: operations.expenseCount,
      purchases: operations.purchaseCount,
      transfers: operations.transferCount,
    };
  });

  return {
    startedAt,
    demoAccount,
    demoStaffAccounts,
    counts,
  };
};

export { DEFAULT_DEMO_ACCOUNT, DEMO_STAFF_ACCOUNTS };
