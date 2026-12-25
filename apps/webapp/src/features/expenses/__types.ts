import type {
  ExpenseStatus,
  RecurringExpenseAmountMode,
  RecurringExpenseFrequency,
  RecurringExpenseStatus,
} from '@repo/schemas';

export type ExpenseCategoryOption = {
  id: string;
  name: string;
  color: string;
  slug: string | null;
};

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
  pendingAmountCount: number;
  activeRecurringCount: number;
  totalRecurringCount: number;
  categories: ExpenseCategoryOption[];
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
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  amount: string | null;
  isAmountEstimated: boolean;
  expenseDate: Date;
  invoiceNumber: string | null;
  note: string | null;
  status: ExpenseStatus;
  paidAt: Date | null;
  paymentReference: string | null;
  vendorId: string | null;
  assetId: string | null;
  attachmentId: string | null;
  recurringExpenseId: string | null;
  scheduledForDate: Date | null;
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
  recurringExpense: {
    id: string;
    frequency: RecurringExpenseFrequency;
    interval: number;
    status: RecurringExpenseStatus;
  } | null;
};

export type RecurringExpenseRow = {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  amountMode: RecurringExpenseAmountMode;
  amount: string | null;
  frequency: RecurringExpenseFrequency;
  interval: number;
  startDate: Date;
  endDate: Date | null;
  generateDaysBefore: number;
  nextDueDate: Date;
  nextGenerateDate: Date;
  lastGeneratedAt: Date | null;
  status: RecurringExpenseStatus;
  note: string | null;
  vendorId: string | null;
  createdAt: Date;
  vendor: {
    id: string;
    name: string;
    shortName: string;
    email: string;
  } | null;
};

export type ExpenseFilterState = {
  search?: string;
  categoryIdIn?: string[];
  statusIn?: ExpenseStatus[];
  vendorId?: string;
};
