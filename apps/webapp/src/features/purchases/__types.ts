import type {
  PurchaseCategory,
  PurchaseEquipmentCategory,
  PurchasePaymentFilter,
  PurchaseStatus,
  StockOrderStatus,
} from '@repo/schemas';

export type PurchaseVendorOption = {
  id: string;
  name: string;
  shortName: string;
  email: string;
};

export type PurchaseAccountOption = {
  id: string;
  name: string;
  color: string;
  icon: string;
  currentAmount: string;
};

export type PurchaseSummaryData = {
  totalSpend: number;
  generalSpend: number;
  stockOrdersSpend: number;
  equipmentSpend: number;
  paidSpend: number;
  unpaidSpend: number;
  totalRecords: number;
  generalCount: number;
  stockOrdersCount: number;
  equipmentCount: number;
  paidCount: number;
  unpaidCount: number;
  vendorCount: number;
  activeAccounts: PurchaseAccountOption[];
  vendors: PurchaseVendorOption[];
  canCreate: boolean;
  canUpdate: boolean;
};

export type PurchaseAttachment = {
  id: string;
  url: string;
  name: string;
  type: string;
};

export type PurchaseRow = {
  id: string;
  purchaseNumber: string;
  title: string;
  category: PurchaseCategory;
  amount: string;
  purchaseDate: Date;
  invoiceNumber: string | null;
  note: string | null;
  status: PurchaseStatus;
  paidAt: Date | null;
  paymentReference: string | null;
  vendorId: string | null;
  assetId: string | null;
  attachmentId: string | null;
  createdAt: Date;
  vendor: {
    id: string;
    name: string;
    shortName: string;
    email: string;
  } | null;
  account: {
    id: string;
    name: string;
    color: string;
    icon: string;
  } | null;
  attachment: PurchaseAttachment | null;
};

export type PurchaseStockOrderRow = {
  id: string;
  orderNumber: string;
  vendorId: string;
  status: StockOrderStatus;
  note: string | null;
  reviewedAt: Date | null;
  sentAt: Date | null;
  cancelledAt: Date | null;
  paidAt: Date | null;
  assetId: string | null;
  paymentReference: string | null;
  createdAt: Date;
  totalAmount: string | null;
  vendor: {
    id: string;
    name: string;
    shortName: string;
    email: string;
  } | null;
  account: {
    id: string;
    name: string;
    color: string;
    icon: string;
  } | null;
  items: Array<{
    id: string;
    stockName: string;
    quantity: number;
    unitCost: number;
  }>;
};

export type EquipmentPurchaseRow = {
  id: string;
  name: string;
  sku: string;
  category: PurchaseEquipmentCategory;
  invoiceNumber: string;
  purchaseDate: Date;
  price: number;
  quantity: number;
  totalCost: number;
  paidAt: Date | null;
  assetId: string | null;
  paymentReference: string | null;
  imageUrl: string | null;
  attachment: PurchaseAttachment | null;
  vendor: {
    id: string;
    name: string;
    shortName: string;
    email: string;
  } | null;
  account: {
    id: string;
    name: string;
    color: string;
    icon: string;
  } | null;
};

export type VendorRow = {
  id: string;
  name: string;
  shortName: string;
  contactPerson: string;
  contactNumber: string;
  email: string;
  address: string;
  createdAt: Date;
  purchaseCount: number;
  expenseCount: number;
  stockOrderCount: number;
  equipmentCount: number;
  totalSpend: number;
};

export type PurchaseFilterState = {
  search?: string;
  categoryIn?: PurchaseCategory[];
  statusIn?: PurchaseStatus[];
  vendorId?: string;
};

export type StockOrderFilterState = {
  search?: string;
  statusIn?: StockOrderStatus[];
  paymentState: PurchasePaymentFilter;
  vendorId?: string;
};

export type EquipmentFilterState = {
  search?: string;
  categoryIn?: PurchaseEquipmentCategory[];
  paymentState: PurchasePaymentFilter;
  vendorId?: string;
};

export type SettlementTarget = {
  kind: 'purchase' | 'stockOrder' | 'equipment';
  id: string;
  referenceNumber: string;
  title: string;
  amount: number;
};
