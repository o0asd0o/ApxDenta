import { DEFAULT_CASH_PRESETS, PAYMENT_METHOD_CURRENCY } from '@repo/schemas';
import type { Transaction } from 'kysely';

import {
  ensureDefaultExpenseCategories,
  resolveOrCreateExpenseCategory,
} from '../../server/routes/expenses/handlers/db-operations/_shared/expense-categories';
import { buildInitialRecurringSchedule } from '../../server/routes/expenses/handlers/db-operations/_shared/recurring-schedule';
import type { DB } from '../prisma/out/types';
import {
  ACCOUNT_TRANSFER_FIXTURES,
  BANK_PAYMENT_METHOD_FIXTURES,
  CLINIC_ACCOUNT_FIXTURES,
  EXPENSE_FIXTURES,
  PURCHASE_FIXTURES,
} from '../seeder-fixtures/finance';
import { RESERVATION_PLANS } from '../seeder-fixtures/reservations';
import { STOCK_ORDER_FIXTURES } from '../seeder-fixtures/stocks';
import type { SeededDemoAccount } from './default-account';
import type { ClinicCatalogResult } from './seed-clinic-catalog';
import type { ReferenceDataResult } from './seed-reference-data';
import {
  addMinutes,
  atLocalDateTime,
  daysAgo,
  formatDocumentNumber,
  hoursToMinutes,
  shiftToNonSunday,
} from './time';

export type OperationsAndFinanceResult = {
  clinicAccountCount: number;
  paymentMethodCount: number;
  reservationCount: number;
  medicalCheckupCount: number;
  billCount: number;
  stockOrderCount: number;
  expenseCount: number;
  purchaseCount: number;
  transferCount: number;
};

type IntervalSlot = {
  startTime: Date;
  endTime: Date;
};

type ResolvedPayment = {
  assetId: string;
  paymentMethodId: string | null;
  methodName: string;
  paymentType: 'CASH' | 'BANK_TRANSFER' | 'CREDIT_CARD';
};

const hasOverlap = (slots: IntervalSlot[], candidate: IntervalSlot): boolean =>
  slots.some(
    (slot) =>
      slot.startTime < candidate.endTime && slot.endTime > candidate.startTime,
  );

const formatMoney = (amount: number): string => amount.toFixed(2);

export const seedOperationsAndFinance = async (
  trx: Transaction<DB>,
  demoAccount: SeededDemoAccount,
  referenceData: ReferenceDataResult,
  catalog: ClinicCatalogResult,
  startedAt: Date,
): Promise<OperationsAndFinanceResult> => {
  const { organizationId, userId, userName } = demoAccount;

  const financeStaffId =
    catalog.staffIdsByKey.get('staff-bautista') ??
    catalog.staffIdsByKey.get('dr-mendoza') ??
    null;

  const accountIdsByName = new Map<string, string>();
  const accountBalancesById = new Map<string, number>();

  for (const account of CLINIC_ACCOUNT_FIXTURES) {
    const createdAt = daysAgo(startedAt, 180, 9, 0);

    const inserted = await trx
      .insertInto('Asset')
      .values({
        name: account.name,
        description: account.description,
        isDefault: account.isDefault,
        isActive: account.isActive,
        color: account.color,
        icon: account.icon,
        openingAmount: formatMoney(account.openingAmount),
        currentAmount: formatMoney(account.openingAmount),
        userId,
        staffId: financeStaffId,
        organizationId,
        createdAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    accountIdsByName.set(account.name, inserted.id);
    accountBalancesById.set(inserted.id, account.openingAmount);
  }

  const adjustBalance = (assetId: string, delta: number) => {
    const current = accountBalancesById.get(assetId) ?? 0;
    accountBalancesById.set(assetId, Number((current + delta).toFixed(2)));
  };

  const cashAccountId = accountIdsByName.get('Clinic Operating Cash');
  const bdoAccountId = accountIdsByName.get('BDO Clinic Business Checking');

  if (!cashAccountId || !bdoAccountId) {
    throw new Error('Required default clinic accounts were not created');
  }

  const cashMethod = await trx
    .insertInto('PaymentMethod')
    .values({
      organizationId,
      kind: 'CASH',
      name: 'Cash',
      isActive: true,
      currency: PAYMENT_METHOD_CURRENCY,
      assetId: cashAccountId,
      cashPresets: JSON.stringify([...DEFAULT_CASH_PRESETS]),
      userId,
      staffId: financeStaffId,
      createdAt: daysAgo(startedAt, 180, 9, 0),
      updatedAt: startedAt,
    })
    .returning(['id', 'name', 'assetId'])
    .executeTakeFirstOrThrow();

  const bankMethodsByKey = new Map<
    string,
    { id: string; name: string; assetId: string }
  >();

  for (const bankMethod of BANK_PAYMENT_METHOD_FIXTURES) {
    const linkedAssetId = accountIdsByName.get(bankMethod.linkedAccountName);

    if (!linkedAssetId) {
      throw new Error(
        `Unknown linked clinic account "${bankMethod.linkedAccountName}"`,
      );
    }

    const inserted = await trx
      .insertInto('PaymentMethod')
      .values({
        organizationId,
        kind: 'BANK_ACCOUNT',
        name: bankMethod.name,
        isActive: true,
        currency: PAYMENT_METHOD_CURRENCY,
        assetId: linkedAssetId,
        bankName: bankMethod.bankName,
        accountName: bankMethod.accountName,
        accountNumber: bankMethod.accountNumber,
        instructions: bankMethod.instructions,
        userId,
        staffId: financeStaffId,
        createdAt: daysAgo(startedAt, 175, 9, 0),
        updatedAt: startedAt,
      })
      .returning(['id', 'name'])
      .executeTakeFirstOrThrow();

    const key = bankMethod.bankName.includes('BDO') ? 'BDO' : 'BPI';
    bankMethodsByKey.set(key, {
      id: inserted.id,
      name: inserted.name,
      assetId: linkedAssetId,
    });
  }

  const scheduledSlotsBySet = new Map<string, IntervalSlot[]>();
  let reservationCount = 0;
  let medicalCheckupCount = 0;
  let billCount = 0;

  for (const plan of RESERVATION_PLANS) {
    const doctorId = catalog.staffIdsByKey.get(plan.doctorKey);
    const patientId = catalog.patientIdsByKey.get(plan.patientKey);
    const treatment = catalog.treatmentsByName.get(plan.treatmentName);

    const peripheralSetId = catalog.peripheralSetIdsByName.get(
      plan.peripheralSetName,
    );

    if (!doctorId || !patientId || !treatment || !peripheralSetId) {
      throw new Error(
        `Missing linked entity for reservation plan (${plan.doctorKey}, ${plan.patientKey}, ${plan.treatmentName}, ${plan.peripheralSetName})`,
      );
    }

    const effectiveDayOffset =
      plan.dayOffset === 0 ? 0 : shiftToNonSunday(startedAt, plan.dayOffset);

    const durationMinutes = hoursToMinutes(treatment.duration);

    let startTime = atLocalDateTime(
      startedAt,
      effectiveDayOffset,
      plan.hour,
      plan.minute,
    );

    let endTime = addMinutes(startTime, durationMinutes);

    const existingSlots = scheduledSlotsBySet.get(peripheralSetId) ?? [];

    while (hasOverlap(existingSlots, { startTime, endTime })) {
      startTime = addMinutes(startTime, 30);
      endTime = addMinutes(startTime, durationMinutes);
    }

    existingSlots.push({ startTime, endTime });
    scheduledSlotsBySet.set(peripheralSetId, existingSlots);

    const reservationCreatedAt =
      effectiveDayOffset <= 0
        ? addMinutes(startTime, -60 * 24 * 3)
        : daysAgo(startedAt, 2, 10, 0);

    const reservation = await trx
      .insertInto('Reservation')
      .values({
        note: plan.note,
        status: plan.status,
        staffId: doctorId,
        patientId,
        initialTreatmentId: treatment.id,
        organizationId,
        isArchived: false,
        duration: durationMinutes,
        startTime,
        endTime,
        peripheralSetId,
        createdAt: reservationCreatedAt,
        updatedAt: startedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    reservationCount += 1;

    if (plan.checkup) {
      const conditionId = referenceData.toothConditionIdsByCode.get(
        plan.checkup.toothConditionCode,
      );

      const checkup = await trx
        .insertInto('MedicalCheckup')
        .values({
          status: 'LATEST',
          bloodPressureMm: plan.checkup.bloodPressureMm,
          bloodPressureHg: plan.checkup.bloodPressureHg,
          particularSickness: plan.checkup.particularSickness,
          allergies: plan.checkup.allergies,
          occlusi: 'NORMAL',
          torusPalatinus: 'NO',
          torusMandibularis: 'NO',
          palatum: 'NO',
          diastema: 'None',
          anomalous: 'None',
          othersNotListed: plan.checkup.clinicalNote,
          reservationId: reservation.id,
          patientRefId: patientId,
          recordedAt: endTime,
          recordedById: userId,
          createdAt: startTime,
          updatedAt: endTime,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      medicalCheckupCount += 1;

      if (treatment.category === 'COSMETIC_SERVICE') {
        await trx
          .insertInto('CosmeticService')
          .values({
            condition: plan.checkup.clinicalNote,
            maxilla: true,
            mandible: true,
            treatmentId: treatment.id,
            approved: true,
            medicalCheckupId: checkup.id,
            organizationId,
          })
          .execute();
      } else if (conditionId) {
        await trx
          .insertInto('MedicalService')
          .values({
            toothNumber: plan.checkup.toothNumber,
            note: plan.checkup.clinicalNote,
            status: plan.status === 'DONE' ? 'DONE' : 'PENDING',
            approved: true,
            medicalCheckupId: checkup.id,
            treatmentId: treatment.id,
            toothConditionId: conditionId,
            organizationId,
          })
          .execute();
      }
    }

    if (plan.billing.kind === 'NONE') {
      continue;
    }

    const resolvePayment = (
      methodKey: 'CASH' | 'BDO' | 'BPI' | 'CARD',
    ): ResolvedPayment => {
      if (methodKey === 'CASH') {
        return {
          assetId: cashAccountId,
          paymentMethodId: cashMethod.id,
          methodName: cashMethod.name,
          paymentType: 'CASH',
        };
      }

      if (methodKey === 'CARD') {
        return {
          assetId: bdoAccountId,
          paymentMethodId: null,
          methodName: 'Credit card',
          paymentType: 'CREDIT_CARD',
        };
      }

      const bank = bankMethodsByKey.get(methodKey);

      if (!bank) {
        throw new Error(`Missing bank payment method "${methodKey}"`);
      }

      return {
        assetId: bank.assetId,
        paymentMethodId: bank.id,
        methodName: bank.name,
        paymentType: 'BANK_TRANSFER',
      };
    };

    if (plan.billing.kind === 'UNPAID_BOOKING_FEE') {
      await trx
        .insertInto('Bill')
        .values({
          reservationId: reservation.id,
          assetId: cashAccountId,
          billType: 'RESERVATION_FEE',
          amount: plan.billing.bookingFee,
          directCost: '0.00',
          status: 'UNPAID',
          items: null,
          createdAt: reservationCreatedAt,
        })
        .execute();

      billCount += 1;
      continue;
    }

    const payment = resolvePayment(plan.billing.paymentMethod);
    const bookingPaidAt = addMinutes(startTime, -15);

    const bookingBill = await trx
      .insertInto('Bill')
      .values({
        reservationId: reservation.id,
        assetId: payment.assetId,
        billType: 'RESERVATION_FEE',
        amount: plan.billing.bookingFee,
        directCost: '0.00',
        status: 'PAID',
        paidAt: bookingPaidAt,
        tendered: formatMoney(plan.billing.bookingFee),
        paymentMethodId: payment.paymentMethodId,
        methodName: payment.methodName,
        paymentType: payment.paymentType,
        items: null,
        createdAt: reservationCreatedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    adjustBalance(payment.assetId, plan.billing.bookingFee);
    billCount += 1;

    await trx
      .insertInto('BillHistory')
      .values({
        billId: bookingBill.id,
        organizationId,
        reservationId: reservation.id,
        staffId: financeStaffId,
        actorName: userName,
        type: 'PAYMENT',
        description: `Reservation booking fee settled via ${payment.methodName}.`,
        createdAt: bookingPaidAt,
      })
      .execute();

    const treatmentAmount = treatment.pricePerDuration;

    const treatmentDirectCost = Number(
      (treatmentAmount * plan.billing.directCostRatio).toFixed(2),
    );

    const treatmentItemsJson = JSON.stringify([
      {
        treatmentId: treatment.id,
        category: 'Treatment',
        name: treatment.name,
        quantity: 1,
        amount: formatMoney(treatmentAmount),
      },
    ]);

    if (plan.billing.kind === 'PARTIAL_UNPAID_TREATMENT') {
      await trx
        .insertInto('Bill')
        .values({
          reservationId: reservation.id,
          assetId: payment.assetId,
          billType: 'TREATMENT_FEE',
          amount: treatmentAmount,
          directCost: formatMoney(treatmentDirectCost),
          status: 'UNPAID',
          items: treatmentItemsJson,
          createdAt: endTime,
        })
        .execute();

      billCount += 1;
      continue;
    }

    const treatmentPaidAt = addMinutes(endTime, 15);

    const treatmentBill = await trx
      .insertInto('Bill')
      .values({
        reservationId: reservation.id,
        assetId: payment.assetId,
        billType: 'TREATMENT_FEE',
        amount: treatmentAmount,
        directCost: formatMoney(treatmentDirectCost),
        status: 'PAID',
        paidAt: treatmentPaidAt,
        tendered: formatMoney(treatmentAmount),
        paymentMethodId: payment.paymentMethodId,
        methodName: payment.methodName,
        paymentType: payment.paymentType,
        items: treatmentItemsJson,
        createdAt: endTime,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    adjustBalance(payment.assetId, treatmentAmount);
    billCount += 1;

    await trx
      .insertInto('BillHistory')
      .values({
        billId: treatmentBill.id,
        organizationId,
        reservationId: reservation.id,
        staffId: financeStaffId,
        actorName: userName,
        type: 'PAYMENT',
        description:
          plan.billing.comment ??
          `Treatment invoice settled via ${payment.methodName}.`,
        createdAt: treatmentPaidAt,
      })
      .execute();
  }

  let stockOrderCount = 0;

  for (const [index, order] of STOCK_ORDER_FIXTURES.entries()) {
    const vendorId = catalog.vendorIdsByShortName.get(order.vendorShortName);

    if (!vendorId) {
      throw new Error(
        `Unknown vendor "${order.vendorShortName}" in stock order fixture`,
      );
    }

    const createdAt = daysAgo(startedAt, order.createdDaysAgo, 10, 0);

    const reviewedAt =
      order.reviewedDaysAgo !== null
        ? daysAgo(startedAt, order.reviewedDaysAgo, 11, 0)
        : null;

    const sentAt =
      order.sentDaysAgo !== null
        ? daysAgo(startedAt, order.sentDaysAgo, 14, 0)
        : null;

    const paidAt =
      order.paidDaysAgo !== null
        ? daysAgo(startedAt, order.paidDaysAgo, 15, 0)
        : null;

    const cancelledAt =
      order.cancelledDaysAgo !== null
        ? daysAgo(startedAt, order.cancelledDaysAgo, 16, 0)
        : null;

    const assetId = order.accountName
      ? (accountIdsByName.get(order.accountName) ?? null)
      : null;

    const insertedOrder = await trx
      .insertInto('StockOrder')
      .values({
        orderNumber: formatDocumentNumber('STK', createdAt, index + 1),
        vendorId,
        organizationId,
        status: order.status,
        note: order.note,
        reviewedAt,
        sentAt,
        cancelledAt,
        paidAt,
        assetId,
        paidByUserId: paidAt ? userId : null,
        paidByStaffId: paidAt ? financeStaffId : null,
        paymentReference: order.paymentReference,
        createdAt,
        updatedAt: paidAt ?? sentAt ?? cancelledAt ?? reviewedAt ?? createdAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    stockOrderCount += 1;

    let orderTotal = 0;

    for (const item of order.items) {
      const stock = catalog.stocksBySku.get(item.stockSku);

      if (!stock) {
        throw new Error(`Unknown stock SKU "${item.stockSku}" in stock order`);
      }

      orderTotal += item.quantity * item.unitCost;

      await trx
        .insertInto('StockOrderItem')
        .values({
          orderId: insertedOrder.id,
          stockId: stock.id,
          stockName: stock.name,
          sku: stock.sku,
          category: stock.category,
          unit: stock.unit,
          quantity: item.quantity,
          unitCost: item.unitCost,
          createdAt,
          updatedAt: createdAt,
        })
        .execute();
    }

    if (paidAt && assetId) {
      adjustBalance(assetId, -orderTotal);
    }
  }

  await ensureDefaultExpenseCategories(trx, organizationId);

  let expenseCount = 0;

  for (const [index, expense] of EXPENSE_FIXTURES.entries()) {
    const expenseDate = daysAgo(startedAt, expense.expenseDaysAgo, 11, 0);

    const paidAt =
      expense.paidDaysAgo !== null
        ? daysAgo(startedAt, expense.paidDaysAgo, 14, 30)
        : null;

    const vendorId = expense.vendorShortName
      ? (catalog.vendorIdsByShortName.get(expense.vendorShortName) ?? null)
      : null;

    const assetId = expense.accountName
      ? (accountIdsByName.get(expense.accountName) ?? null)
      : null;

    const category = await resolveOrCreateExpenseCategory(
      trx,
      organizationId,
      expense.category,
    );

    await trx
      .insertInto('Expense')
      .values({
        expenseNumber: formatDocumentNumber('EXP', expenseDate, index + 1),
        title: expense.title,
        categoryId: category.id,
        amount: formatMoney(expense.amount),
        isAmountEstimated: false,
        expenseDate,
        invoiceNumber: formatDocumentNumber(
          expense.invoicePrefix,
          expenseDate,
          index + 1,
        ),
        note: expense.note,
        status: expense.status,
        paidAt,
        paymentReference: expense.paymentReference,
        vendorId,
        assetId,
        userId,
        staffId: financeStaffId,
        organizationId,
        createdAt: expenseDate,
        updatedAt: paidAt ?? expenseDate,
      })
      .execute();

    if (expense.status === 'PAID' && assetId) {
      adjustBalance(assetId, -expense.amount);
    }

    expenseCount += 1;
  }

  const rentCategory = await resolveOrCreateExpenseCategory(
    trx,
    organizationId,
    'RENT',
  );

  const utilitiesCategory = await resolveOrCreateExpenseCategory(
    trx,
    organizationId,
    'UTILITIES',
  );

  const nextMonthStart = new Date(
    Date.UTC(startedAt.getUTCFullYear(), startedAt.getUTCMonth() + 1, 1),
  );

  const nextMonthMid = new Date(
    Date.UTC(startedAt.getUTCFullYear(), startedAt.getUTCMonth() + 1, 15),
  );

  const leaseSchedule = buildInitialRecurringSchedule({
    startDate: nextMonthStart,
    generateDaysBefore: 5,
  });

  const utilitiesSchedule = buildInitialRecurringSchedule({
    startDate: nextMonthMid,
    generateDaysBefore: 5,
  });

  await trx
    .insertInto('RecurringExpense')
    .values([
      {
        title: 'Makati Clinic Suite Monthly Lease',
        categoryId: rentCategory.id,
        amountMode: 'FIXED',
        amount: formatMoney(95000),
        frequency: 'MONTHLY',
        interval: 1,
        anchorDay: leaseSchedule.anchorDay,
        startDate: leaseSchedule.startDateUtc,
        endDate: null,
        generateDaysBefore: 5,
        nextDueDate: leaseSchedule.nextDueDate,
        nextGenerateDate: leaseSchedule.nextGenerateDate,
        status: 'ACTIVE',
        note: 'Unit 402 Ayala Triangle Gardens base rent and CUSA dues.',
        vendorId: null,
        userId,
        staffId: financeStaffId,
        organizationId,
      },
      {
        title: 'Meralco Commercial Electricity & Water Utilities',
        categoryId: utilitiesCategory.id,
        amountMode: 'VARIABLE',
        amount: formatMoney(18500),
        frequency: 'MONTHLY',
        interval: 1,
        anchorDay: utilitiesSchedule.anchorDay,
        startDate: utilitiesSchedule.startDateUtc,
        endDate: null,
        generateDaysBefore: 5,
        nextDueDate: utilitiesSchedule.nextDueDate,
        nextGenerateDate: utilitiesSchedule.nextGenerateDate,
        status: 'ACTIVE',
        note: 'Estimated monthly commercial power and water bill; update once Meralco statement arrives.',
        vendorId: null,
        userId,
        staffId: financeStaffId,
        organizationId,
      },
    ])
    .execute();

  let purchaseCount = 0;

  for (const [index, purchase] of PURCHASE_FIXTURES.entries()) {
    const purchaseDate = daysAgo(startedAt, purchase.purchaseDaysAgo, 11, 0);

    const paidAt =
      purchase.paidDaysAgo !== null
        ? daysAgo(startedAt, purchase.paidDaysAgo, 14, 30)
        : null;

    const vendorId = purchase.vendorShortName
      ? (catalog.vendorIdsByShortName.get(purchase.vendorShortName) ?? null)
      : null;

    const assetId = purchase.accountName
      ? (accountIdsByName.get(purchase.accountName) ?? null)
      : null;

    await trx
      .insertInto('Purchase')
      .values({
        purchaseNumber: formatDocumentNumber('PUR', purchaseDate, index + 1),
        title: purchase.title,
        category: purchase.category,
        amount: formatMoney(purchase.amount),
        purchaseDate,
        invoiceNumber: formatDocumentNumber(
          purchase.invoicePrefix,
          purchaseDate,
          index + 1,
        ),
        note: purchase.note,
        status: purchase.status,
        paidAt,
        paymentReference: purchase.paymentReference,
        vendorId,
        assetId,
        userId,
        staffId: financeStaffId,
        organizationId,
        createdAt: purchaseDate,
        updatedAt: paidAt ?? purchaseDate,
      })
      .execute();

    if (purchase.status === 'PAID' && assetId) {
      adjustBalance(assetId, -purchase.amount);
    }

    purchaseCount += 1;
  }

  let transferCount = 0;

  for (const transfer of ACCOUNT_TRANSFER_FIXTURES) {
    const fromAssetId = accountIdsByName.get(transfer.fromAccountName);
    const toAssetId = accountIdsByName.get(transfer.toAccountName);

    if (!fromAssetId || !toAssetId) {
      throw new Error(
        `Missing clinic account for transfer "${transfer.fromAccountName}" -> "${transfer.toAccountName}"`,
      );
    }

    await trx
      .insertInto('AssetTransfer')
      .values({
        amount: formatMoney(transfer.amount),
        fromAssetId,
        toAssetId,
        note: transfer.note,
        staffId: financeStaffId,
        userId,
        organizationId,
        createdAt: daysAgo(startedAt, transfer.daysAgo, 16, 0),
      })
      .execute();

    adjustBalance(fromAssetId, -transfer.amount);
    adjustBalance(toAssetId, transfer.amount);
    transferCount += 1;
  }

  for (const [assetId, finalBalance] of accountBalancesById.entries()) {
    await trx
      .updateTable('Asset')
      .set({
        currentAmount: formatMoney(Math.max(finalBalance, 0)),
        updatedAt: startedAt,
      })
      .where('id', '=', assetId)
      .execute();
  }

  return {
    clinicAccountCount: accountIdsByName.size,
    paymentMethodCount: 1 + bankMethodsByKey.size,
    reservationCount,
    medicalCheckupCount,
    billCount,
    stockOrderCount,
    expenseCount,
    purchaseCount,
    transferCount,
  };
};
