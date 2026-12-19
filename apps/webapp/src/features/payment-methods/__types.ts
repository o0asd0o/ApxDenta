import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';

export type PaymentMethodsResponse =
  inferRouterOutputs<AppRouter>['paymentMethods']['getAllPaymentMethods']['data'];

export type CashPaymentMethod = PaymentMethodsResponse['cash'];

export type BankAccountPaymentMethod =
  PaymentMethodsResponse['bankAccounts'][number];

export type AvailableClinicAccount =
  PaymentMethodsResponse['availableAccounts'][number];

export type LinkedClinicAccount = NonNullable<
  CashPaymentMethod['linkedAccount']
>;

export type PaymentMethodPanel =
  | { kind: 'edit-cash' }
  | { kind: 'bank-form'; account?: BankAccountPaymentMethod }
  | { kind: 'delete-bank'; account: BankAccountPaymentMethod };

export type PaymentMethodActions = {
  canManage: boolean;
  changingId?: string;
  open: (panel: PaymentMethodPanel) => void;
  toggleActive: (
    account: BankAccountPaymentMethod,
    nextActive: boolean,
  ) => void;
};
