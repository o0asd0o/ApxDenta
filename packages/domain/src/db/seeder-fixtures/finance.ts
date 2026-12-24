import type {
  ExpenseCategory,
  ExpenseStatus,
  PurchaseCategory,
  PurchaseStatus,
} from '../prisma/out/enums';

export type ClinicAccountFixture = {
  name: string;
  description: string;
  isDefault: boolean;
  isActive: boolean;
  color: string;
  icon: string;
  openingAmount: number;
};

export type BankPaymentMethodFixture = {
  name: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  linkedAccountName: string;
};

export type AccountTransferFixture = {
  fromAccountName: string;
  toAccountName: string;
  amount: number;
  note: string;
  daysAgo: number;
};

export type ExpenseFixture = {
  title: string;
  category: ExpenseCategory;
  amount: number;
  status: ExpenseStatus;
  expenseDaysAgo: number;
  paidDaysAgo: number | null;
  invoicePrefix: string;
  note: string;
  vendorShortName: string | null;
  accountName: string | null;
  paymentReference: string | null;
};

export type PurchaseFixture = {
  title: string;
  category: PurchaseCategory;
  amount: number;
  status: PurchaseStatus;
  purchaseDaysAgo: number;
  paidDaysAgo: number | null;
  invoicePrefix: string;
  note: string;
  vendorShortName: string | null;
  accountName: string | null;
  paymentReference: string | null;
};

export const CLINIC_ACCOUNT_FIXTURES: ClinicAccountFixture[] = [
  {
    name: 'Clinic Operating Cash',
    description:
      'Front desk cash drawer and petty cash fund for walk-in cash settlements.',
    isDefault: true,
    isActive: true,
    color: 'mint',
    icon: 'cash',
    openingAmount: 150000,
  },
  {
    name: 'BDO Clinic Business Checking',
    description:
      'Primary corporate checking account for patient bank transfers, lab fees, and supplier payouts.',
    isDefault: false,
    isActive: true,
    color: 'blue',
    icon: 'bank',
    openingAmount: 650000,
  },
  {
    name: 'GCash & Maya Clinic Wallet',
    description:
      'Digital e-wallet settlement balance for QRPh and instant mobile transfers.',
    isDefault: false,
    isActive: true,
    color: 'violet',
    icon: 'wallet',
    openingAmount: 120000,
  },
  {
    name: 'Equipment & Reserve Fund',
    description:
      'Dedicated capital reserve for autoclave servicing, CAD/CAM upgrades, and operatory expansion.',
    isDefault: false,
    isActive: true,
    color: 'slate',
    icon: 'building',
    openingAmount: 350000,
  },
];

export const BANK_PAYMENT_METHOD_FIXTURES: BankPaymentMethodFixture[] = [
  {
    name: 'BDO Corporate Transfer',
    bankName: 'BDO Unibank',
    accountName: 'ApxDenta Dental Studio Inc.',
    accountNumber: '0048-9210-4418',
    instructions:
      'Send InstaPay or PESONet transfer and present the reference number at reception.',
    linkedAccountName: 'BDO Clinic Business Checking',
  },
  {
    name: 'BPI Clinic QR / Transfer',
    bankName: 'Bank of the Philippine Islands',
    accountName: 'ApxDenta Dental Studio Inc.',
    accountNumber: '3191-0842-77',
    instructions:
      'Scan the front-desk BPI QRPh standee and include the patient surname in remarks.',
    linkedAccountName: 'BDO Clinic Business Checking',
  },
];

export const ACCOUNT_TRANSFER_FIXTURES: AccountTransferFixture[] = [
  {
    fromAccountName: 'Clinic Operating Cash',
    toAccountName: 'BDO Clinic Business Checking',
    amount: 45000,
    note: 'Bi-weekly cash drawer bank deposit.',
    daysAgo: 21,
  },
  {
    fromAccountName: 'BDO Clinic Business Checking',
    toAccountName: 'Equipment & Reserve Fund',
    amount: 60000,
    note: 'Monthly capital reserve allocation for imaging sensor warranty.',
    daysAgo: 14,
  },
  {
    fromAccountName: 'GCash & Maya Clinic Wallet',
    toAccountName: 'BDO Clinic Business Checking',
    amount: 28000,
    note: 'Swept QRPh e-wallet receipts to primary checking account.',
    daysAgo: 5,
  },
];

export const EXPENSE_FIXTURES: ExpenseFixture[] = [
  {
    title: 'Makati Clinic Suite Monthly Lease (Prior Month)',
    category: 'RENT',
    amount: 95000,
    status: 'PAID',
    expenseDaysAgo: 40,
    paidDaysAgo: 39,
    invoicePrefix: 'LEASE',
    note: 'Unit 402 Ayala Triangle Gardens base rent and CUSA dues.',
    vendorShortName: null,
    accountName: 'BDO Clinic Business Checking',
    paymentReference: 'BDO-RENT-01',
  },
  {
    title: 'Meralco Commercial Electricity & Water Utilities',
    category: 'UTILITIES',
    amount: 18450,
    status: 'PAID',
    expenseDaysAgo: 32,
    paidDaysAgo: 31,
    invoicePrefix: 'UTIL',
    note: 'Commercial clinic power covering air conditioning, autoclave, and compressors.',
    vendorShortName: null,
    accountName: 'BDO Clinic Business Checking',
    paymentReference: 'BDO-UTIL-01',
  },
  {
    title: 'CAD/CAM Zirconia Crown & E-max Veneer Lab Fabrication',
    category: 'LAB_FEES',
    amount: 26800,
    status: 'PAID',
    expenseDaysAgo: 24,
    paidDaysAgo: 23,
    invoicePrefix: 'LAB',
    note: 'Prosthodontic ceramic lab batch for 2 zirconia crowns and 2 E-max veneers.',
    vendorShortName: 'MDDS',
    accountName: 'BDO Clinic Business Checking',
    paymentReference: 'BDO-LAB-01',
  },
  {
    title: 'Makati Clinic Suite Monthly Lease (Current Month)',
    category: 'RENT',
    amount: 95000,
    status: 'PAID',
    expenseDaysAgo: 10,
    paidDaysAgo: 9,
    invoicePrefix: 'LEASE',
    note: 'Current billing period clinic suite lease and building dues.',
    vendorShortName: null,
    accountName: 'BDO Clinic Business Checking',
    paymentReference: 'BDO-RENT-02',
  },
  {
    title: 'Tuttnauer Autoclave & Air Compressor Preventive Calibration',
    category: 'MAINTENANCE',
    amount: 12500,
    status: 'PAID',
    expenseDaysAgo: 7,
    paidDaysAgo: 6,
    invoicePrefix: 'MNT',
    note: 'Quarterly spore test validation, gasket replacement, and compressor filter service.',
    vendorShortName: 'STERILCARE',
    accountName: 'Clinic Operating Cash',
    paymentReference: 'CASH-MNT-01',
  },
  {
    title: 'Digital Radiography Cloud Backup & Clinic Software License',
    category: 'SOFTWARE',
    amount: 8900,
    status: 'PAID',
    expenseDaysAgo: 5,
    paidDaysAgo: 5,
    invoicePrefix: 'SW',
    note: 'Monthly imaging cloud archive, SMS appointment reminders, and productivity suite.',
    vendorShortName: 'MDDS',
    accountName: 'GCash & Maya Clinic Wallet',
    paymentReference: 'GCASH-SW-01',
  },
  {
    title: 'Local Dental Search & Social Media Awareness Campaign',
    category: 'MARKETING',
    amount: 11200,
    status: 'UNPAID',
    expenseDaysAgo: 3,
    paidDaysAgo: null,
    invoicePrefix: 'MKT',
    note: 'Makati & BGC teeth whitening and clear aligner seasonal campaign invoice.',
    vendorShortName: null,
    accountName: null,
    paymentReference: null,
  },
];

export const PURCHASE_FIXTURES: PurchaseFixture[] = [
  {
    title: 'Chairside Restorative & Endodontic Consumables Batch',
    category: 'SUPPLIES',
    amount: 21400,
    status: 'PAID',
    purchaseDaysAgo: 18,
    paidDaysAgo: 17,
    invoicePrefix: 'SUP',
    note: 'Filtek Z250 XT composite syringes, ProTaper Gold files, and Lidocaine carpules.',
    vendorShortName: 'RESMILE',
    accountName: 'BDO Clinic Business Checking',
    paymentReference: 'BDO-SUP-01',
  },
  {
    title: 'Reception Thermal Receipt Paper & Patient Care Kits',
    category: 'OFFICE',
    amount: 4850,
    status: 'UNPAID',
    purchaseDaysAgo: 1,
    paidDaysAgo: null,
    invoicePrefix: 'OFF',
    note: 'Branded post-op toothbrush kits, gauze pouches, and billing thermal rolls.',
    vendorShortName: 'ALPHADENT',
    accountName: null,
    paymentReference: null,
  },
  {
    title: 'Cancelled Additional Curing Light Sleeves Order',
    category: 'SUPPLIES',
    amount: 3200,
    status: 'CANCELLED',
    purchaseDaysAgo: 15,
    paidDaysAgo: null,
    invoicePrefix: 'SUP',
    note: 'Cancelled after vendor bundled protective sleeves with main consumable delivery.',
    vendorShortName: 'RESMILE',
    accountName: null,
    paymentReference: null,
  },
];
