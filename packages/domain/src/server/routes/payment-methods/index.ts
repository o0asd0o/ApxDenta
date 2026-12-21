import * as errors from '@/server/common/errors';
import { protectedProcedure, router } from '@/server/trpc';

import * as createBankAccount from './handlers/create-bank-account';
import * as deletePaymentMethod from './handlers/delete-payment-method';
import * as getAllPaymentMethods from './handlers/get-all-payment-methods';
import * as setPaymentMethodActive from './handlers/set-payment-method-active';
import * as updateBankAccount from './handlers/update-bank-account';
import * as updateCashPaymentMethod from './handlers/update-cash-payment-method';

const paymentMethodProcedure = protectedProcedure.use(async ({ next }) => {
  const result = await next();

  if (!result.ok && result.error.code === 'INTERNAL_SERVER_ERROR') {
    console.error('Payment method operation failed', result.error.cause);
    throw errors.serverError(
      'Could not complete the payment method operation.',
    );
  }

  return result;
});

export default router({
  getAllPaymentMethods: paymentMethodProcedure
    .input(getAllPaymentMethods.inputSchema)
    .query(getAllPaymentMethods.handler),
  updateCashPaymentMethod: paymentMethodProcedure
    .input(updateCashPaymentMethod.inputSchema)
    .mutation(updateCashPaymentMethod.handler),
  createBankAccount: paymentMethodProcedure
    .input(createBankAccount.inputSchema)
    .mutation(createBankAccount.handler),
  updateBankAccount: paymentMethodProcedure
    .input(updateBankAccount.inputSchema)
    .mutation(updateBankAccount.handler),
  setPaymentMethodActive: paymentMethodProcedure
    .input(setPaymentMethodActive.inputSchema)
    .mutation(setPaymentMethodActive.handler),
  deletePaymentMethod: paymentMethodProcedure
    .input(deletePaymentMethod.inputSchema)
    .mutation(deletePaymentMethod.handler),
});
