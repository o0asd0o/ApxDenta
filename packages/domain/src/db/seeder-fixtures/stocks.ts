import type {
  StockCategory,
  StockOrderStatus,
  StockStatus,
} from '../prisma/out/enums';

export type StockFixture = {
  name: string;
  category: StockCategory;
  sku: string;
  quantity: number;
  status: StockStatus;
  unit: string;
  unitPrice: number;
  vendorShortNames: string[];
};

export type StockOrderItemFixture = {
  stockSku: string;
  quantity: number;
  unitCost: number;
};

export type StockOrderFixture = {
  vendorShortName: string;
  status: StockOrderStatus;
  note: string;
  createdDaysAgo: number;
  reviewedDaysAgo: number | null;
  sentDaysAgo: number | null;
  paidDaysAgo: number | null;
  cancelledDaysAgo: number | null;
  accountName: string | null;
  paymentReference: string | null;
  items: StockOrderItemFixture[];
};

export const STOCK_FIXTURES: StockFixture[] = [
  {
    name: 'Mefenamic Acid 500mg Tablet (Dolfenal)',
    category: 'ANALGESIC',
    sku: 'STK-MEF-500',
    quantity: 160,
    status: 'IN_STOCK',
    unit: 'tablet',
    unitPrice: 20,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Ibuprofen 400mg Softgel Capsule (Advil)',
    category: 'ANTI_INFLAMMATORY',
    sku: 'STK-IBU-400',
    quantity: 140,
    status: 'IN_STOCK',
    unit: 'capsule',
    unitPrice: 12,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Paracetamol 500mg Tablet (Biogesic)',
    category: 'ANTIPYRETIC',
    sku: 'STK-PCM-500',
    quantity: 220,
    status: 'IN_STOCK',
    unit: 'tablet',
    unitPrice: 5.5,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Ketorolac Tromethamine 10mg Tablet',
    category: 'ANALGESIC',
    sku: 'STK-KET-010',
    quantity: 18,
    status: 'LOW_STOCK',
    unit: 'tablet',
    unitPrice: 38,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Amoxicillin 500mg Capsule (Amoxil)',
    category: 'ANTIBIOTIC',
    sku: 'STK-AMX-500',
    quantity: 180,
    status: 'IN_STOCK',
    unit: 'capsule',
    unitPrice: 16,
    vendorShortNames: ['PHILMED', 'RESMILE'],
  },
  {
    name: 'Amoxicillin + Clavulanic Acid 625mg Tablet (Augmentin)',
    category: 'ANTIBIOTIC',
    sku: 'STK-AMC-625',
    quantity: 96,
    status: 'IN_STOCK',
    unit: 'tablet',
    unitPrice: 68,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Clindamycin HCl 300mg Capsule (Dalacin C)',
    category: 'ANTIBIOTIC',
    sku: 'STK-CLN-300',
    quantity: 16,
    status: 'LOW_STOCK',
    unit: 'capsule',
    unitPrice: 55,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Metronidazole 500mg Tablet (Flagyl)',
    category: 'ANTIBACTERIAL',
    sku: 'STK-MTZ-500',
    quantity: 110,
    status: 'IN_STOCK',
    unit: 'tablet',
    unitPrice: 14,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Azithromycin 500mg Film-Coated Tablet',
    category: 'ANTIBIOTIC',
    sku: 'STK-AZM-500',
    quantity: 0,
    status: 'OUT_OF_STOCK',
    unit: 'tablet',
    unitPrice: 85,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Chlorhexidine Gluconate 0.12% Oral Rinse 250mL (Orahex)',
    category: 'ANTISEPTIC',
    sku: 'STK-CHX-250',
    quantity: 32,
    status: 'IN_STOCK',
    unit: 'bottle',
    unitPrice: 245,
    vendorShortNames: ['STERILCARE', 'RESMILE'],
  },
  {
    name: 'Povidone-Iodine 1% Oral Antiseptic Gargle 120mL (Betadine)',
    category: 'ANTISEPTIC',
    sku: 'STK-PVI-120',
    quantity: 28,
    status: 'IN_STOCK',
    unit: 'bottle',
    unitPrice: 155,
    vendorShortNames: ['STERILCARE', 'PHILMED'],
  },
  {
    name: 'Hexetidine 0.1% Antibacterial Mouthwash 250mL (Bactidol)',
    category: 'ANTIBACTERIAL',
    sku: 'STK-HEX-250',
    quantity: 7,
    status: 'LOW_STOCK',
    unit: 'bottle',
    unitPrice: 210,
    vendorShortNames: ['STERILCARE'],
  },
  {
    name: 'Dexamethasone 4mg Tablet',
    category: 'CORTISOSTEROID',
    sku: 'STK-DEX-004',
    quantity: 70,
    status: 'IN_STOCK',
    unit: 'tablet',
    unitPrice: 12,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Methylprednisolone 16mg Tablet (Medrol)',
    category: 'STEROID',
    sku: 'STK-MPR-016',
    quantity: 12,
    status: 'LOW_STOCK',
    unit: 'tablet',
    unitPrice: 48,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Nystatin 100,000 IU/mL Oral Suspension 30mL',
    category: 'ANTIFUNGAL',
    sku: 'STK-NYS-030',
    quantity: 14,
    status: 'IN_STOCK',
    unit: 'bottle',
    unitPrice: 310,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Acyclovir 400mg Tablet',
    category: 'ANTIVIRAL',
    sku: 'STK-ACY-400',
    quantity: 45,
    status: 'IN_STOCK',
    unit: 'tablet',
    unitPrice: 32,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Cetirizine Dihydrochloride 10mg Tablet',
    category: 'ANTIHISTAMINE',
    sku: 'STK-CET-010',
    quantity: 90,
    status: 'IN_STOCK',
    unit: 'tablet',
    unitPrice: 15,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Eperisone HCl 50mg Tablet (Myonal)',
    category: 'MUSCLE_RELAXANT',
    sku: 'STK-EPE-050',
    quantity: 15,
    status: 'LOW_STOCK',
    unit: 'tablet',
    unitPrice: 28,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Midazolam 7.5mg Pre-Op Sedation Tablet',
    category: 'SEDATIVE',
    sku: 'STK-MDZ-007',
    quantity: 0,
    status: 'OUT_OF_STOCK',
    unit: 'tablet',
    unitPrice: 65,
    vendorShortNames: ['PHILMED'],
  },
  {
    name: 'Ascorbic Acid + Zinc 500mg/10mg Capsule',
    category: 'VITAMIN',
    sku: 'STK-VIT-500',
    quantity: 150,
    status: 'IN_STOCK',
    unit: 'capsule',
    unitPrice: 9.5,
    vendorShortNames: ['PHILMED', 'RESMILE'],
  },
  {
    name: 'Omeprazole 20mg Delayed-Release Capsule',
    category: 'ANTIACID',
    sku: 'STK-OME-020',
    quantity: 80,
    status: 'IN_STOCK',
    unit: 'capsule',
    unitPrice: 18,
    vendorShortNames: ['PHILMED'],
  },
];

export const STOCK_ORDER_FIXTURES: StockOrderFixture[] = [
  {
    vendorShortName: 'PHILMED',
    status: 'SENT',
    note: 'Monthly surgical and post-op pharmacy restock (delivered & settled).',
    createdDaysAgo: 28,
    reviewedDaysAgo: 28,
    sentDaysAgo: 27,
    paidDaysAgo: 25,
    cancelledDaysAgo: null,
    accountName: 'BDO Clinic Business Checking',
    paymentReference: 'BDO-PO-2026-011',
    items: [
      { stockSku: 'STK-MEF-500', quantity: 200, unitCost: 16.5 },
      { stockSku: 'STK-AMX-500', quantity: 200, unitCost: 13 },
      { stockSku: 'STK-AMC-625', quantity: 100, unitCost: 58 },
      { stockSku: 'STK-IBU-400', quantity: 150, unitCost: 10 },
    ],
  },
  {
    vendorShortName: 'STERILCARE',
    status: 'SENT',
    note: 'Pre-procedural oral antiseptic replenishment for operatories 1 to 3.',
    createdDaysAgo: 11,
    reviewedDaysAgo: 11,
    sentDaysAgo: 10,
    paidDaysAgo: null,
    cancelledDaysAgo: null,
    accountName: null,
    paymentReference: null,
    items: [
      { stockSku: 'STK-CHX-250', quantity: 24, unitCost: 215 },
      { stockSku: 'STK-PVI-120', quantity: 20, unitCost: 135 },
      { stockSku: 'STK-HEX-250', quantity: 18, unitCost: 185 },
    ],
  },
  {
    vendorShortName: 'PHILMED',
    status: 'REVIEWED',
    note: 'Urgent refill for out-of-stock antibiotics and low-stock analgesics.',
    createdDaysAgo: 2,
    reviewedDaysAgo: 2,
    sentDaysAgo: null,
    paidDaysAgo: null,
    cancelledDaysAgo: null,
    accountName: null,
    paymentReference: null,
    items: [
      { stockSku: 'STK-AZM-500', quantity: 60, unitCost: 74 },
      { stockSku: 'STK-CLN-300', quantity: 80, unitCost: 47 },
      { stockSku: 'STK-KET-010', quantity: 50, unitCost: 33 },
      { stockSku: 'STK-MPR-016', quantity: 40, unitCost: 42 },
    ],
  },
  {
    vendorShortName: 'RESMILE',
    status: 'CANCELLED',
    note: 'Duplicate antiseptics requisition superseded by SterilCare direct quote.',
    createdDaysAgo: 19,
    reviewedDaysAgo: 19,
    sentDaysAgo: null,
    paidDaysAgo: null,
    cancelledDaysAgo: 18,
    accountName: null,
    paymentReference: null,
    items: [
      { stockSku: 'STK-CHX-250', quantity: 15, unitCost: 230 },
      { stockSku: 'STK-VIT-500', quantity: 100, unitCost: 8.5 },
    ],
  },
];
