import type { Transaction } from 'kysely';

import type { DB } from '../prisma/out/types';
import {
  MEDICAL_COMPONENT_FIXTURES,
  TREATMENT_FIXTURES,
} from '../seeder-fixtures/dental-treatments';
import {
  PATIENT_FIXTURES,
  TREATMENT_FEEDBACK_FIXTURES,
} from '../seeder-fixtures/patients';
import {
  PERIPHERAL_FIXTURES,
  PERIPHERAL_SET_FIXTURES,
} from '../seeder-fixtures/peripheral-sets';
import { STAFF_FIXTURES } from '../seeder-fixtures/staff';
import { STOCK_FIXTURES } from '../seeder-fixtures/stocks';
import { VENDOR_FIXTURES } from '../seeder-fixtures/vendors';
import {
  OWNER_DEMO_STAFF_KEY,
  type SeededDemoAccount,
  type SeededDemoStaffAccount,
} from './default-account';
import type { ReferenceDataResult } from './seed-reference-data';
import {
  daysAgo,
  formatCompactDate,
  monthsAgo,
  monthsFromNow,
  yearsAgo,
} from './time';

export type SeededTreatmentInfo = {
  id: string;
  name: string;
  category: 'MEDICAL_SERVICE' | 'COSMETIC_SERVICE';
  duration: number;
  pricePerDuration: number;
};

export type SeededStockInfo = {
  id: string;
  sku: string;
  name: string;
  category: (typeof STOCK_FIXTURES)[number]['category'];
  unit: string;
  unitPrice: number;
};

export type ClinicCatalogResult = {
  vendorIdsByShortName: Map<string, string>;
  medicalComponentIdsByName: Map<string, string>;
  treatmentsByName: Map<string, SeededTreatmentInfo>;
  peripheralSetIdsByName: Map<string, string>;
  peripheralIdsBySku: Map<string, string>;
  peripheralUnitCount: number;
  stocksBySku: Map<string, SeededStockInfo>;
  staffIdsByKey: Map<string, string>;
  patientIdsByKey: Map<string, string>;
  ratingCount: number;
  reviewCount: number;
};

export const seedClinicCatalog = async (
  trx: Transaction<DB>,
  demoAccount: SeededDemoAccount,
  referenceData: ReferenceDataResult,
  startedAt: Date,
  demoStaffAccounts: readonly SeededDemoStaffAccount[] = [],
): Promise<ClinicCatalogResult> => {
  const { organizationId } = demoAccount;

  const vendorIdsByShortName = new Map<string, string>();

  for (const [index, vendor] of VENDOR_FIXTURES.entries()) {
    const createdAt = monthsAgo(startedAt, 18 - index * 2);

    const inserted = await trx
      .insertInto('Vendor')
      .values({
        name: vendor.name,
        shortName: vendor.shortName,
        contactPerson: vendor.contactPerson,
        contactNumber: vendor.contactNumber,
        email: vendor.email,
        address: vendor.address,
        lat: vendor.lat,
        long: vendor.long,
        organizationId,
        createdAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    vendorIdsByShortName.set(vendor.shortName, inserted.id);
  }

  const medicalComponentIdsByName = new Map<string, string>();

  for (const component of MEDICAL_COMPONENT_FIXTURES) {
    const createdAt = monthsAgo(startedAt, 10);

    const inserted = await trx
      .insertInto('MedicalComponent')
      .values({
        name: component.name,
        price: component.price,
        organizationId,
        createdAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    medicalComponentIdsByName.set(component.name, inserted.id);
  }

  const treatmentsByName = new Map<string, SeededTreatmentInfo>();

  for (const treatment of TREATMENT_FIXTURES) {
    const createdAt = monthsAgo(startedAt, 9);

    const inserted = await trx
      .insertInto('Treatment')
      .values({
        name: treatment.name,
        category: treatment.category,
        description: treatment.description,
        visitType: treatment.visitType,
        duration: treatment.duration,
        pricePerDuration: treatment.pricePerDuration,
        status: treatment.status,
        unit: treatment.unit,
        organizationId,
        isArchived: false,
        createdAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    treatmentsByName.set(treatment.name, {
      id: inserted.id,
      name: treatment.name,
      category: treatment.category,
      duration: treatment.duration,
      pricePerDuration: treatment.pricePerDuration,
    });

    for (const componentLink of treatment.components) {
      const medicalComponentId = medicalComponentIdsByName.get(
        componentLink.componentName,
      );

      if (!medicalComponentId) {
        throw new Error(
          `Unknown medical component "${componentLink.componentName}" in treatment "${treatment.name}"`,
        );
      }

      await trx
        .insertInto('TreatmentComponent')
        .values({
          treatmentId: inserted.id,
          medicalComponentId,
          quantity: componentLink.quantity,
          free: componentLink.free,
          freeUpTo: componentLink.freeUpTo,
          createdAt,
          updatedAt: startedAt,
        })
        .execute();
    }
  }

  for (const treatment of TREATMENT_FIXTURES) {
    if (!treatment.visits || treatment.visits.length === 0) {
      continue;
    }

    const parent = treatmentsByName.get(treatment.name);

    if (!parent) {
      continue;
    }

    for (const visit of treatment.visits) {
      const visitTreatment = treatmentsByName.get(visit.visitTreatmentName);

      if (!visitTreatment) {
        throw new Error(
          `Unknown visit treatment "${visit.visitTreatmentName}" in "${treatment.name}"`,
        );
      }

      await trx
        .insertInto('TreatmentVisit')
        .values({
          treatmentId: parent.id,
          sequence: visit.sequence,
          gracePeriod: visit.gracePeriod,
          gracePeriodUnit: visit.gracePeriodUnit,
          visitTreatmentId: visitTreatment.id,
        })
        .execute();
    }
  }

  const accountIdsByStaffKey = new Map<string, string>([
    [OWNER_DEMO_STAFF_KEY, demoAccount.accountId],
  ]);

  for (const demoStaffAccount of demoStaffAccounts) {
    accountIdsByStaffKey.set(
      demoStaffAccount.staffKey,
      demoStaffAccount.accountId,
    );
  }

  const staffIdsByKey = new Map<string, string>();

  for (const staff of STAFF_FIXTURES) {
    const joinedAt = monthsAgo(startedAt, staff.joinedMonthsAgo);

    const specialistsRecordId = staff.specialistCode
      ? (referenceData.specialistIdsByCode.get(staff.specialistCode) ?? null)
      : null;

    const inserted = await trx
      .insertInto('Staff')
      .values({
        type: staff.type,
        accountId: accountIdsByStaffKey.get(staff.key) ?? null,
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        contactNumber: staff.contactNumber,
        address: staff.address,
        position: staff.position,
        specialistsRecordId,
        employmentType: staff.employmentType,
        status: staff.status,
        emergencyContactName: staff.emergencyContactName,
        emergencyContactNumber: staff.emergencyContactNumber,
        emergencyContactRelation: staff.emergencyContactRelation,
        organizationId,
        isArchived: false,
        createdAt: joinedAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    staffIdsByKey.set(staff.key, inserted.id);

    for (const day of staff.workDays) {
      await trx
        .insertInto('WorkSchedule')
        .values({
          day,
          staffId: inserted.id,
          from: staff.shiftFrom,
          to: staff.shiftTo,
          createdAt: joinedAt,
          updatedAt: startedAt,
        })
        .execute();
    }

    for (const cert of staff.certifications) {
      await trx
        .insertInto('StaffCertification')
        .values({
          staffId: inserted.id,
          name: cert.name,
          issuer: cert.issuer,
          issueDate: monthsAgo(startedAt, cert.issuedMonthsAgo),
          expiryDate:
            cert.expiresMonthsFromNow !== null
              ? monthsFromNow(startedAt, cert.expiresMonthsFromNow)
              : null,
          credentialId: cert.credentialId,
          createdAt: joinedAt,
          updatedAt: startedAt,
        })
        .execute();
    }

    for (const edu of staff.educations) {
      await trx
        .insertInto('StaffEducation')
        .values({
          staffId: inserted.id,
          institution: edu.institution,
          degree: edu.degree,
          field: edu.field,
          startDate: yearsAgo(startedAt, edu.startedYearsAgo),
          endDate: yearsAgo(startedAt, edu.endedYearsAgo),
          isCurrent: false,
          createdAt: joinedAt,
          updatedAt: startedAt,
        })
        .execute();
    }

    for (const treatmentName of staff.assignedTreatmentNames) {
      const treatment = treatmentsByName.get(treatmentName);

      if (!treatment) {
        throw new Error(
          `Unknown assigned treatment "${treatmentName}" for staff "${staff.key}"`,
        );
      }

      await trx
        .insertInto('_StaffAssignedTreatment')
        .values({
          A: inserted.id,
          B: treatment.id,
        })
        .execute();
    }

    for (const holidayId of referenceData.holidayIds) {
      await trx
        .insertInto('_StaffDayOff')
        .values({
          A: holidayId,
          B: inserted.id,
        })
        .execute();
    }
  }

  for (const demoStaffAccount of demoStaffAccounts) {
    if (!staffIdsByKey.has(demoStaffAccount.staffKey)) {
      throw new Error(
        `Unknown staff key "${demoStaffAccount.staffKey}" for demo account "${demoStaffAccount.email}"`,
      );
    }
  }

  const leadDoctorId = staffIdsByKey.get(OWNER_DEMO_STAFF_KEY) ?? null;

  const peripheralSetIdsByName = new Map<string, string>();
  const roomIdsBySetName = new Map<string, string>();

  for (const fixture of PERIPHERAL_SET_FIXTURES) {
    const createdAt = monthsAgo(startedAt, 18);

    const room = await trx
      .insertInto('Room')
      .values({
        name: fixture.name,
        description: fixture.description,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    const peripheralSet = await trx
      .insertInto('PeripheralSet')
      .values({
        name: fixture.name,
        description: fixture.description,
        isActive: true,
        organizationId,
        createdAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    roomIdsBySetName.set(fixture.name, room.id);
    peripheralSetIdsByName.set(fixture.name, peripheralSet.id);
  }

  const peripheralIdsBySku = new Map<string, string>();
  let peripheralUnitCount = 0;

  for (const [index, peripheral] of PERIPHERAL_FIXTURES.entries()) {
    const vendorId = vendorIdsByShortName.get(peripheral.vendorShortName);

    if (!vendorId) {
      throw new Error(
        `Unknown vendor "${peripheral.vendorShortName}" for peripheral "${peripheral.sku}"`,
      );
    }

    const purchaseDate = monthsAgo(startedAt, peripheral.purchasedMonthsAgo);

    const firstAssignedSet = peripheral.units.find(
      (unit) => unit.assignedSetName !== null,
    )?.assignedSetName;

    const roomId = firstAssignedSet
      ? (roomIdsBySetName.get(firstAssignedSet) ?? null)
      : null;

    const invoiceNumber = `${peripheral.invoicePrefix}-${formatCompactDate(purchaseDate)}-${String(index + 1).padStart(2, '0')}`;

    const createdPeripheral = await trx
      .insertInto('Peripheral')
      .values({
        name: peripheral.name,
        category: peripheral.category,
        sku: peripheral.sku,
        barcode: peripheral.barcode,
        series: peripheral.series,
        description: peripheral.description,
        tags: peripheral.tags,
        weight: peripheral.weight,
        purchaseDate,
        invoiceNumber,
        price: peripheral.price,
        quantity: peripheral.units.length,
        vendorId,
        roomId,
        staffId: leadDoctorId,
        organizationId,
        isActive: true,
        createdAt: purchaseDate,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    peripheralIdsBySku.set(peripheral.sku, createdPeripheral.id);

    for (const unit of peripheral.units) {
      const peripheralSetId = unit.assignedSetName
        ? (peripheralSetIdsByName.get(unit.assignedSetName) ?? null)
        : null;

      await trx
        .insertInto('PeripheralUnit')
        .values({
          organizationId,
          peripheralId: createdPeripheral.id,
          peripheralSetId,
          identifier: unit.identifier,
          serialNumber: unit.serialNumber,
          barcode: unit.barcode,
          isActive: unit.lifecycleStatus !== 'ARCHIVED',
          lifecycleStatus: unit.lifecycleStatus,
          createdAt: purchaseDate,
          updatedAt: startedAt,
        })
        .execute();

      peripheralUnitCount += 1;
    }
  }

  for (const treatment of TREATMENT_FIXTURES) {
    const treatmentInfo = treatmentsByName.get(treatment.name);

    if (!treatmentInfo) {
      continue;
    }

    for (const setName of treatment.compatibleSetNames) {
      const peripheralSetId = peripheralSetIdsByName.get(setName);

      if (!peripheralSetId) {
        throw new Error(
          `Unknown peripheral set "${setName}" for treatment "${treatment.name}"`,
        );
      }

      await trx
        .insertInto('_TreatmentPeripheralSets')
        .values({
          A: peripheralSetId,
          B: treatmentInfo.id,
        })
        .execute();
    }
  }

  const stocksBySku = new Map<string, SeededStockInfo>();

  for (const [index, stock] of STOCK_FIXTURES.entries()) {
    const createdAt = daysAgo(startedAt, 90 - index * 3, 9, 0);

    const createdStock = await trx
      .insertInto('Stock')
      .values({
        name: stock.name,
        category: stock.category,
        sku: stock.sku,
        quantity: stock.quantity,
        status: stock.status,
        unit: stock.unit,
        unitPrice: stock.unitPrice,
        organizationId,
        createdAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    stocksBySku.set(stock.sku, {
      id: createdStock.id,
      sku: stock.sku,
      name: stock.name,
      category: stock.category,
      unit: stock.unit,
      unitPrice: stock.unitPrice,
    });

    for (const shortName of stock.vendorShortNames) {
      const vendorId = vendorIdsByShortName.get(shortName);

      if (!vendorId) {
        throw new Error(
          `Unknown vendor "${shortName}" for stock "${stock.sku}"`,
        );
      }

      await trx
        .insertInto('_VendorStock')
        .values({
          A: createdStock.id,
          B: vendorId,
        })
        .execute();
    }
  }

  const patientIdsByKey = new Map<string, string>();

  for (const patient of PATIENT_FIXTURES) {
    const createdAt = daysAgo(startedAt, patient.registeredDaysAgo, 10, 0);

    const inserted = await trx
      .insertInto('Patient')
      .values({
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
        phoneNumber: patient.phoneNumber,
        address: patient.address,
        age: patient.age,
        gender: patient.gender,
        status: patient.status,
        dentalCareStart: patient.dentalCareStart,
        lastDentalVisit: patient.lastDentalVisit,
        oralHygieneDuration: patient.oralHygieneDuration,
        washTeethFrequency: patient.washTeethFrequency,
        changeToothBrushFrequency: patient.changeToothBrushFrequency,
        usingDentalFloss: patient.usingDentalFloss,
        usingMouthWash: patient.usingMouthWash,
        organizationId,
        createdAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    patientIdsByKey.set(patient.key, inserted.id);

    if (['pat-alvarez', 'pat-tan'].includes(patient.key))
      await trx
        .insertInto('PortalAccess')
        .values({
          patientId: inserted.id,
          organizationId: demoAccount.organizationId,
          email: patient.email.toLowerCase(),
        })
        .execute();
  }

  let ratingCount = 0;
  let reviewCount = 0;

  for (const feedback of TREATMENT_FEEDBACK_FIXTURES) {
    const treatment = treatmentsByName.get(feedback.treatmentName);

    if (!treatment) {
      continue;
    }

    const createdAt = daysAgo(startedAt, feedback.daysAgo, 16, 0);

    await trx
      .insertInto('Rating')
      .values({
        treatmentId: treatment.id,
        rate: feedback.rate,
        remark: feedback.remark,
        createdAt,
      })
      .execute();

    ratingCount += 1;

    await trx
      .insertInto('Review')
      .values({
        treatmentId: treatment.id,
        description: feedback.review,
        createdAt,
        updatedAt: createdAt,
      })
      .execute();

    reviewCount += 1;
  }

  return {
    vendorIdsByShortName,
    medicalComponentIdsByName,
    treatmentsByName,
    peripheralSetIdsByName,
    peripheralIdsBySku,
    peripheralUnitCount,
    stocksBySku,
    staffIdsByKey,
    patientIdsByKey,
    ratingCount,
    reviewCount,
  };
};
