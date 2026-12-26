import {
  formatReportCurrency,
  formatReportPercent,
  numberCell,
  type ReportCell,
  type ReportColumn,
  type ReportDocument,
  textCell,
} from '@repo/domain/reports';

import {
  BILL_TYPE_LABELS,
  CERT_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  formatEnumLabel,
  formatShortDate,
  formatShortDateTime,
  lookupExpenseCategoryMeta,
  lookupText,
  PATIENT_STATUS_LABELS,
  PERIPHERAL_CATEGORY_LABELS,
  RESERVATION_STATUS_LABELS,
  STOCK_STATUS_LABELS,
  TREATMENT_CATEGORY_LABELS,
} from './__helpers';
import type {
  ClinicalReportData,
  FinancialReportData,
  InventoryReportData,
  PatientsReportData,
  ProvidersReportData,
} from './__types';

export const buildClinicalReportDocument = (
  data: ClinicalReportData,
  periodLabel: string,
  generatedAt: Date,
  allowFinance = true,
): ReportDocument => {
  const includeFinance = data.canViewFinance && allowFinance;

  const treatmentColumns: ReportColumn[] = [
    { header: 'Treatment', width: 26 },
    { header: 'Category', width: 12 },
    { header: 'Visits', format: 'number', width: 9 },
    { header: 'Completed', format: 'number', width: 10 },
    { header: 'Completion', format: 'percent', width: 11 },
    { header: 'Proposed', format: 'number', width: 10 },
    { header: 'Acceptance', format: 'percent', width: 11 },
    { header: 'Avg Rating', format: 'number', width: 10 },
  ];

  if (includeFinance) {
    treatmentColumns.push(
      { header: 'Billed (PHP)', format: 'currency', width: 15 },
      { header: 'Collected (PHP)', format: 'currency', width: 15 },
    );
  }

  return {
    tab: 'clinical',
    title: 'Clinical & Treatments Report',
    subtitle:
      'Reservation outcomes, treatment production, and diagnosed tooth conditions',
    clinicName: data.clinic.name,
    clinicAddress: data.clinic.address,
    periodLabel,
    generatedAt,
    metrics: [
      {
        label: 'Total Reservations',
        value: data.summary.totalReservations.toLocaleString(),
        detail: `${data.summary.completedReservations} completed, ${data.summary.activeReservations} active`,
      },
      {
        label: 'Completion Rate',
        value: formatReportPercent(data.summary.completionRate),
        detail: `${data.summary.cancelledReservations} cancelled, ${data.summary.noShowReservations} no-show`,
      },
      {
        label: 'Case Acceptance',
        value: formatReportPercent(data.summary.caseAcceptanceRate),
        detail: `${data.summary.approvedServices} of ${data.summary.proposedServices} proposed services`,
      },
      {
        label: 'No-Show & Cancel Rate',
        value: formatReportPercent(data.summary.noShowCancelRate),
        detail: `${data.summary.cancelledReservations} cancelled, ${data.summary.noShowReservations} no-show`,
      },
    ],
    sections: [
      {
        title: 'Treatment Production & Case Acceptance',
        sheetName: 'Treatment Production',
        columns: treatmentColumns,
        rows: data.treatments.map((item) => {
          const cells: ReportCell[] = [
            textCell(item.name),
            textCell(lookupText(TREATMENT_CATEGORY_LABELS, item.category)),
            numberCell(item.totalVisits),
            numberCell(item.completedVisits),
            numberCell(item.completionRate),
            numberCell(item.proposedServices),
            item.proposedServices > 0
              ? numberCell(item.acceptanceRate)
              : { kind: 'empty' },
            numberCell(item.averageRating),
          ];

          if (includeFinance) {
            cells.push(
              numberCell(item.billedTotal),
              numberCell(item.collectedTotal),
            );
          }

          return cells;
        }),
        emptyMessage: 'No treatments booked in this reporting period.',
      },
      {
        title: 'Diagnosed Tooth Conditions',
        sheetName: 'Tooth Conditions',
        columns: [
          { header: 'Code', width: 10 },
          { header: 'Condition', width: 28 },
          { header: 'Cases', format: 'number', width: 10 },
          { header: 'Approved', format: 'number', width: 10 },
          { header: 'Completed', format: 'number', width: 10 },
          { header: 'Share', format: 'percent', width: 12 },
        ],
        rows: data.toothConditions.map((item) => [
          textCell(item.code),
          textCell(item.name),
          numberCell(item.totalCases),
          numberCell(item.approvedCases),
          numberCell(item.completedCases),
          numberCell(item.sharePercent),
        ]),
        emptyMessage: 'No tooth conditions diagnosed in this reporting period.',
      },
      {
        title: 'Clinical Encounters Log',
        sheetName: 'Clinical Encounters',
        columns: [
          { header: 'Date & Time', width: 20 },
          { header: 'Patient', width: 22 },
          { header: 'Doctor', width: 22 },
          { header: 'Treatment', width: 24 },
          { header: 'PeripheralSet', width: 20 },
          { header: 'Status', width: 12 },
          { header: 'Checkup', width: 10 },
        ],
        rows: data.recentEncounters.map((row) => [
          textCell(formatShortDateTime(row.startTime)),
          textCell(row.patientName),
          textCell(row.doctorName),
          textCell(row.treatmentName),
          textCell(row.peripheralSetName ?? 'Unassigned'),
          textCell(lookupText(RESERVATION_STATUS_LABELS, row.status)),
          textCell(
            row.hasRecord ? 'Recorded' : row.hasCheckup ? 'Checkup' : 'None',
          ),
        ]),
        emptyMessage:
          'No clinical encounters recorded in this reporting period.',
      },
    ],
  };
};

export const buildPatientsReportDocument = (
  data: PatientsReportData,
  periodLabel: string,
  generatedAt: Date,
): ReportDocument => ({
  tab: 'patients',
  title: 'Patients & Oral Health Report',
  subtitle:
    'Patient census, medical risk alerts, oral hygiene profile, and recall status',
  clinicName: data.clinic.name,
  clinicAddress: data.clinic.address,
  periodLabel,
  generatedAt,
  metrics: [
    {
      label: 'Total Patients',
      value: data.summary.totalPatients.toLocaleString(),
      detail: `${data.summary.activeStatusCount} active, ${data.summary.newStatusCount} new, ${data.summary.inactiveStatusCount} inactive`,
    },
    {
      label: 'New in Period',
      value: data.summary.newPatientsInPeriod.toLocaleString(),
      detail: `${data.summary.returningPatientsInPeriod} returning patients seen`,
    },
    {
      label: 'Medical Risk Alerts',
      value: data.summary.patientsWithAnyRiskAlert.toLocaleString(),
      detail: `${data.summary.patientsWithAllergies} allergies, ${data.summary.patientsWithConditions} conditions, ${data.summary.patientsWithElevatedBp} elevated BP`,
    },
    {
      label: 'Recall Needed',
      value: data.summary.overdueRecallCount.toLocaleString(),
      detail: `Flossing ${formatReportPercent(data.oralHygiene.flossingRate)}, Brushing 2x+ ${formatReportPercent(data.oralHygiene.brushingTwiceDailyRate)}`,
    },
  ],
  sections: [
    {
      title: 'Patient Clinical & Recall Registry',
      sheetName: 'Patient Registry',
      columns: [
        { header: 'Patient', width: 22 },
        { header: 'Age', format: 'number', width: 8 },
        { header: 'Gender', width: 10 },
        { header: 'Status', width: 10 },
        { header: 'Period Visits', format: 'number', width: 12 },
        { header: 'Last Visit', width: 14 },
        { header: 'Latest BP', width: 12 },
        { header: 'Allergies & Conditions', width: 28 },
        { header: 'Pending Work', format: 'number', width: 12 },
        { header: 'Recall Due', width: 12 },
      ],
      rows: data.patients.map((patient) => {
        const flags = [...patient.allergies, ...patient.conditions].join(', ');

        return [
          textCell(patient.name),
          numberCell(patient.age),
          textCell(patient.gender === 'MALE' ? 'Male' : 'Female'),
          textCell(lookupText(PATIENT_STATUS_LABELS, patient.status)),
          numberCell(patient.visitsInPeriod),
          textCell(formatShortDate(patient.lastVisitAt)),
          textCell(patient.latestBp ?? 'Not recorded'),
          textCell(flags || 'None documented'),
          numberCell(patient.pendingServicesCount),
          textCell(patient.needsRecall ? 'Yes' : 'No'),
        ];
      }),
      emptyMessage: 'No patients registered in this organization.',
    },
    {
      title: 'Documented Allergies & Systemic Conditions',
      sheetName: 'Medical Alerts',
      columns: [
        { header: 'Category', width: 18 },
        { header: 'Finding', width: 28 },
        { header: 'Patients', format: 'number', width: 12 },
      ],
      rows: [
        ...data.medicalAlerts.topAllergies.map((item) => [
          textCell('Allergy'),
          textCell(item.label),
          numberCell(item.count),
        ]),
        ...data.medicalAlerts.topConditions.map((item) => [
          textCell('Systemic Condition'),
          textCell(item.label),
          numberCell(item.count),
        ]),
      ],
      emptyMessage: 'No allergies or systemic conditions recorded on checkups.',
    },
    {
      title: 'Demographics by Age Group',
      sheetName: 'Demographics',
      columns: [
        { header: 'Age Group', width: 14 },
        { header: 'Male', format: 'number', width: 10 },
        { header: 'Female', format: 'number', width: 10 },
        { header: 'Total', format: 'number', width: 10 },
      ],
      rows: data.demographics.ageGroups.map((row) => [
        textCell(row.group),
        numberCell(row.male),
        numberCell(row.female),
        numberCell(row.total),
      ]),
    },
  ],
});

export const buildProvidersReportDocument = (
  data: ProvidersReportData,
  periodLabel: string,
  generatedAt: Date,
  allowFinance = true,
): ReportDocument => {
  const includeFinance = data.canViewFinance && allowFinance;

  const doctorColumns: ReportColumn[] = [
    { header: 'Doctor', width: 22 },
    { header: 'Specialty', width: 20 },
    { header: 'Employment', width: 12 },
    { header: 'Visits', format: 'number', width: 9 },
    { header: 'Completed', format: 'number', width: 10 },
    { header: 'Completion', format: 'percent', width: 11 },
    { header: 'Chair Hours', format: 'number', width: 11 },
    { header: 'Checkups', format: 'number', width: 10 },
    { header: 'Acceptance', format: 'percent', width: 11 },
  ];

  if (includeFinance) {
    doctorColumns.push(
      {
        header: 'Billed / Chair Hr (PHP)',
        format: 'currency',
        width: 16,
      },
      {
        header: 'Billed (PHP)',
        format: 'currency',
        width: 15,
      },
    );
  }

  return {
    tab: 'providers',
    title: 'Providers & Operatories Report',
    subtitle:
      'Doctor productivity, PeripheralSet workload share, and staff certification compliance',
    clinicName: data.clinic.name,
    clinicAddress: data.clinic.address,
    periodLabel,
    generatedAt,
    metrics: [
      {
        label: 'Active Doctors',
        value: `${data.summary.activeDoctorsCount} / ${data.summary.totalDoctorsCount}`,
        detail: `${data.summary.totalDoctorVisits} scheduled visits in period`,
      },
      {
        label: 'Total Chair Hours',
        value: `${data.summary.totalChairHours} hrs`,
        detail: `${formatReportPercent(data.summary.doctorCompletionRate)} visit completion rate`,
      },
      includeFinance
        ? {
            label: 'Billed / Chair Hr',
            value:
              data.summary.averageBilledPerChairHour !== null
                ? formatReportCurrency(data.summary.averageBilledPerChairHour)
                : 'N/A',
            detail: `${data.summary.activePeripheralSetsCount} active PeripheralSets`,
          }
        : {
            label: 'Avg Visits / Doctor',
            value: data.summary.averageVisitsPerDoctor.toFixed(1),
            detail: `${data.summary.activePeripheralSetsCount} active PeripheralSets`,
          },
      {
        label: 'Certification Alerts',
        value: String(
          data.summary.expiredCertificationsCount +
            data.summary.expiringSoonCertificationsCount,
        ),
        detail: `${data.summary.expiredCertificationsCount} expired, ${data.summary.expiringSoonCertificationsCount} expiring within 60 days`,
      },
    ],
    sections: [
      {
        title: 'Doctor Productivity',
        sheetName: 'Doctor Productivity',
        columns: doctorColumns,
        rows: data.doctors.map((doctor) => {
          const cells: ReportCell[] = [
            textCell(doctor.name),
            textCell(doctor.specialty),
            textCell(lookupText(EMPLOYMENT_TYPE_LABELS, doctor.employmentType)),
            numberCell(doctor.totalVisits),
            numberCell(doctor.completedVisits),
            numberCell(doctor.completionRate),
            numberCell(doctor.chairHours),
            numberCell(doctor.checkupsCount),
            doctor.proposedServices > 0
              ? numberCell(doctor.acceptanceRate)
              : { kind: 'empty' },
          ];

          if (includeFinance) {
            cells.push(
              doctor.billedPerChairHour !== null
                ? numberCell(doctor.billedPerChairHour)
                : { kind: 'empty' },
              numberCell(doctor.billedTotal),
            );
          }

          return cells;
        }),
        emptyMessage: 'No doctors found in this organization.',
      },
      {
        title: 'PeripheralSet Utilization',
        sheetName: 'Operatory Utilization',
        columns: [
          { header: 'PeripheralSet', width: 26 },
          { header: 'Status', width: 12 },
          { header: 'Assigned Units', format: 'number', width: 14 },
          { header: 'Visits', format: 'number', width: 10 },
          { header: 'Completed', format: 'number', width: 12 },
          { header: 'Booked Hours', format: 'number', width: 13 },
          { header: 'Utilization Share', format: 'percent', width: 15 },
        ],
        rows: data.peripheralSets.map((set) => [
          textCell(set.name),
          textCell(set.isActive ? 'Active' : 'Inactive'),
          numberCell(set.assignedUnitsCount),
          numberCell(set.totalVisits),
          numberCell(set.completedVisits),
          numberCell(set.bookedHours),
          numberCell(set.utilizationShare),
        ]),
        emptyMessage: 'No PeripheralSets configured yet.',
      },
      {
        title: 'Staff Certification Compliance',
        sheetName: 'Certifications',
        columns: [
          { header: 'Staff Member', width: 22 },
          { header: 'Certification', width: 24 },
          { header: 'Issuer', width: 20 },
          { header: 'Credential ID', width: 16 },
          { header: 'Expiry Date', width: 14 },
          { header: 'Status', width: 14 },
        ],
        rows: data.certifications.map((cert) => [
          textCell(cert.staffName),
          textCell(cert.name),
          textCell(cert.issuer),
          textCell(cert.credentialId ?? 'N/A'),
          textCell(formatShortDate(cert.expiryDate)),
          textCell(lookupText(CERT_STATUS_LABELS, cert.complianceStatus)),
        ]),
        emptyMessage: 'No staff certifications on file.',
      },
    ],
  };
};

export const buildFinancialReportDocument = (
  data: FinancialReportData,
  periodLabel: string,
  generatedAt: Date,
): ReportDocument => ({
  tab: 'financial',
  title: 'Financial & Billing Report',
  subtitle:
    'Revenue collections, unpaid balance due, operating expenses, and clinic account balances',
  clinicName: data.clinic.name,
  clinicAddress: data.clinic.address,
  periodLabel,
  generatedAt,
  metrics: [
    {
      label: 'Collected Revenue',
      value: formatReportCurrency(data.summary.collectedRevenue),
      detail: `${data.summary.paidBillsCount} paid (${formatReportPercent(data.summary.collectionRatio)} collected)`,
    },
    {
      label: 'Total Balance Due',
      value: formatReportCurrency(data.summary.totalBalanceDue),
      detail: `${data.summary.totalUnpaidBillsCount} open unpaid bills`,
    },
    {
      label: 'Total Expenses',
      value: formatReportCurrency(data.summary.totalExpenses),
      detail: `Net cashflow ${formatReportCurrency(data.summary.netCashflow)}`,
    },
    {
      label: 'Gross Profit',
      value:
        data.summary.grossProfit !== null
          ? formatReportCurrency(data.summary.grossProfit)
          : 'Unavailable',
      detail:
        data.summary.grossProfit !== null
          ? `Liquid balance ${formatReportCurrency(data.summary.totalLiquidBalance)}`
          : 'Requires direct costs on all paid bills',
    },
  ],
  sections: [
    {
      title: 'Balance Due Aging (A/R)',
      sheetName: 'Balance Due Aging',
      columns: [
        { header: 'Aging Bracket', width: 18 },
        { header: 'Unpaid Bills', format: 'number', width: 14 },
        { header: 'Amount Due (PHP)', format: 'currency', width: 18 },
        { header: 'Share', format: 'percent', width: 12 },
      ],
      rows: data.agingBuckets.map((bucket) => [
        textCell(bucket.label),
        numberCell(bucket.count),
        numberCell(bucket.amount),
        numberCell(bucket.sharePercent),
      ]),
      emptyMessage: 'No unpaid bills outstanding.',
    },
    {
      title: 'Billing & Collections Ledger',
      sheetName: 'Billing Ledger',
      columns: [
        { header: 'Bill #', format: 'number', width: 10 },
        { header: 'Date', width: 14 },
        { header: 'Patient', width: 20 },
        { header: 'Doctor', width: 20 },
        { header: 'Bill Type', width: 14 },
        { header: 'Payment Method', width: 16 },
        { header: 'Clinic Account', width: 18 },
        { header: 'Amount (PHP)', format: 'currency', width: 15 },
        { header: 'Direct Cost', format: 'currency', width: 14 },
        { header: 'Status', width: 10 },
      ],
      rows: data.ledger.map((row) => [
        numberCell(row.id),
        textCell(formatShortDate(row.date)),
        textCell(row.patientName),
        textCell(row.doctorName),
        textCell(lookupText(BILL_TYPE_LABELS, row.billType)),
        textCell(row.paymentMethod),
        textCell(row.accountName),
        numberCell(row.amount),
        numberCell(row.directCost),
        textCell(row.status === 'PAID' ? 'Paid' : 'Unpaid'),
      ]),
      emptyMessage: 'No bills issued or settled in this reporting period.',
    },
    {
      title: 'Clinic Accounts Summary',
      sheetName: 'Clinic Accounts',
      columns: [
        { header: 'Clinic Account', width: 24 },
        { header: 'Status', width: 10 },
        { header: 'Period Inflow', format: 'currency', width: 16 },
        { header: 'Period Outflow', format: 'currency', width: 16 },
        { header: 'Current Balance', format: 'currency', width: 16 },
      ],
      rows: data.accounts.map((account) => [
        textCell(account.name),
        textCell(account.isActive ? 'Active' : 'Inactive'),
        numberCell(account.periodInflow),
        numberCell(account.periodOutflow),
        numberCell(account.currentAmount),
      ]),
      emptyMessage: 'No clinic accounts configured.',
    },
    {
      title: 'Payment Methods & Expense Breakdown',
      sheetName: 'Methods & Expenses',
      columns: [
        { header: 'Section', width: 18 },
        { header: 'Category / Method', width: 26 },
        { header: 'Amount (PHP)', format: 'currency', width: 16 },
        { header: 'Share', format: 'percent', width: 12 },
      ],
      rows: [
        ...data.paymentMethods.map((item) => [
          textCell('Payment Method'),
          textCell(item.method),
          numberCell(item.total),
          numberCell(item.sharePercent),
        ]),
        ...data.expenseBreakdown.map((item) => [
          textCell('Operating Expense'),
          textCell(
            item.label ||
              lookupExpenseCategoryMeta(item.category)?.label ||
              formatEnumLabel(item.category),
          ),
          numberCell(item.amount),
          numberCell(item.percentage),
        ]),
      ],
      emptyMessage: 'No payment methods or expenses recorded in this period.',
    },
  ],
});

export const buildInventoryReportDocument = (
  data: InventoryReportData,
  periodLabel: string,
  generatedAt: Date,
): ReportDocument => ({
  tab: 'inventory',
  title: 'Supplies & Physical Assets Report',
  subtitle:
    'Clinical stock valuation, reorder alerts, medical record consumption, and equipment registry',
  clinicName: data.clinic.name,
  clinicAddress: data.clinic.address,
  periodLabel,
  generatedAt,
  metrics: [
    {
      label: 'Physical Asset Value',
      value: formatReportCurrency(data.summary.totalPhysicalAssetValue),
      detail: `Stocks ${formatReportCurrency(data.summary.stockValue)}, Peripherals ${formatReportCurrency(data.summary.peripheralValue)}`,
    },
    {
      label: 'Clinical Stock SKUs',
      value: data.summary.totalStockSkus.toLocaleString(),
      detail: `${data.summary.inStockCount} in stock, ${data.summary.lowStockCount} low, ${data.summary.outOfStockCount} out`,
    },
    {
      label: 'Stock Orders Spend',
      value: formatReportCurrency(data.summary.stockOrdersSpend),
      detail:
        data.summary.supplyCostRatio !== null
          ? `${data.summary.stockOrdersCount} orders (${formatReportPercent(data.summary.supplyCostRatio)} of revenue)`
          : `${data.summary.stockOrdersCount} non-cancelled orders in period`,
    },
    {
      label: 'Peripheral Units',
      value: data.summary.totalPeripheralUnits.toLocaleString(),
      detail: `${data.summary.assignedPeripheralUnits} assigned, ${data.summary.sparePeripheralUnits} spare, ${data.summary.draftPeripheralUnits} draft`,
    },
  ],
  sections: [
    {
      title: 'Clinical Stock Inventory & Reorder Status',
      sheetName: 'Stock Inventory',
      columns: [
        { header: 'SKU', width: 14 },
        { header: 'Item Name', width: 26 },
        { header: 'Category', width: 20 },
        { header: 'Status', width: 12 },
        { header: 'Qty', format: 'number', width: 10 },
        { header: 'Unit Price', format: 'currency', width: 14 },
        { header: 'Total Value', format: 'currency', width: 15 },
        { header: 'Vendors', width: 22 },
      ],
      rows: data.stocks.map((item) => [
        textCell(item.sku),
        textCell(item.name),
        textCell(formatEnumLabel(item.category)),
        textCell(lookupText(STOCK_STATUS_LABELS, item.status)),
        numberCell(item.quantity),
        numberCell(item.unitPrice),
        numberCell(item.totalValue),
        textCell(item.vendors.join(', ') || 'Unassigned'),
      ]),
      emptyMessage: 'No clinical stock items in inventory.',
    },
    {
      title: 'Recorded Clinical Consumption (Medical Records)',
      sheetName: 'Clinical Usage',
      columns: [
        { header: 'Type', width: 14 },
        { header: 'Component / Medicine', width: 28 },
        { header: 'Visits Used', format: 'number', width: 12 },
        { header: 'Total Qty Used', format: 'number', width: 14 },
      ],
      rows: data.clinicalUsage.map((item) => [
        textCell(item.itemType === 'MEDICINE' ? 'Medicine' : 'Component'),
        textCell(item.name),
        numberCell(item.visitCount),
        numberCell(item.totalQuantity),
      ]),
      emptyMessage:
        'No clinical supplies recorded in completed Medical Records for this period.',
    },
    {
      title: 'Peripheral Equipment Registry',
      sheetName: 'Peripherals',
      columns: [
        { header: 'SKU', width: 14 },
        { header: 'Peripheral', width: 26 },
        { header: 'Category', width: 20 },
        { header: 'Vendor', width: 18 },
        { header: 'Qty', format: 'number', width: 8 },
        { header: 'Assigned Units', format: 'number', width: 13 },
        { header: 'Spare Units', format: 'number', width: 12 },
        { header: 'Total Value', format: 'currency', width: 15 },
      ],
      rows: data.peripherals.map((item) => [
        textCell(item.sku),
        textCell(item.name),
        textCell(lookupText(PERIPHERAL_CATEGORY_LABELS, item.category)),
        textCell(item.vendorName),
        numberCell(item.quantity),
        numberCell(item.assignedUnits),
        numberCell(item.spareUnits),
        numberCell(item.totalValue),
      ]),
      emptyMessage: 'No active peripheral equipment recorded.',
    },
  ],
});
