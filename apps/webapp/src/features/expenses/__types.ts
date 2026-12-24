import type { ExpenseCategory, ExpenseStatus } from '@repo/schemas';

export type ExpenseVendorOption = {
  id: string;
  name: string;
  shortName: string;
  email: string;
};

export type ExpenseAccountOption = {
  id: string;
  name: string;
  color: string;
  icon: string;
  currentAmount: string;
};

export type ExpenseSummaryData = {
  totalExpenses: number;
  paidExpenses: number;
  unpaidExpenses: number;
  totalRecords: number;
  paidCount: number;
  unpaidCount: number;
  activeAccounts: ExpenseAccountOption[];
  vendors: ExpenseVendorOption[];
  canCreate: boolean;
  canUpdate: boolean;
};

export type ExpenseAttachment = {
  id: string;
  url: string;
  name: string;
  type: string;
};

export type ExpenseRow = {
  id: string;
  expenseNumber: string;
  title: string;
  category: ExpenseCategory;
  amount: string;
  expenseDate: Date;
  invoiceNumber: string | null;
  note: string | null;
  status: ExpenseStatus;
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
  attachment: ExpenseAttachment | null;
};

export type ExpenseFilterState = {
  search?: string;
  categoryIn?: ExpenseCategory[];
  statusIn?: ExpenseStatus[];
  vendorId?: string;
};
