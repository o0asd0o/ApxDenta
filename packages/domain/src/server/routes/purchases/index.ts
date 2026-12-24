import * as errors from '@/server/common/errors';
import { protectedProcedure, router } from '@/server/trpc';

import * as cancelPurchase from './handlers/cancel-purchase';
import * as createPurchase from './handlers/create-purchase';
import * as createVendor from './handlers/create-vendor';
import * as deleteVendor from './handlers/delete-vendor';
import * as getEquipmentPurchases from './handlers/get-equipment-purchases';
import * as getPurchase from './handlers/get-purchase';
import * as getPurchases from './handlers/get-purchases';
import * as getStockOrders from './handlers/get-stock-orders';
import * as getSummary from './handlers/get-summary';
import * as getVendors from './handlers/get-vendors';
import * as payEquipmentPurchase from './handlers/pay-equipment-purchase';
import * as payPurchase from './handlers/pay-purchase';
import * as payStockOrder from './handlers/pay-stock-order';
import * as updatePurchase from './handlers/update-purchase';
import * as updateVendor from './handlers/update-vendor';

const purchaseProcedure = protectedProcedure.use(async ({ next }) => {
  const result = await next();

  if (!result.ok && result.error.code === 'INTERNAL_SERVER_ERROR') {
    console.error('Purchase operation failed', result.error.cause);
    throw errors.serverError('Could not complete the purchase operation.');
  }

  return result;
});

export default router({
  getSummary: purchaseProcedure
    .input(getSummary.inputSchema)
    .query(getSummary.handler),
  getPurchases: purchaseProcedure
    .input(getPurchases.inputSchema)
    .query(getPurchases.handler),
  getPurchase: purchaseProcedure
    .input(getPurchase.inputSchema)
    .query(getPurchase.handler),
  createPurchase: purchaseProcedure
    .input(createPurchase.inputSchema)
    .mutation(createPurchase.handler),
  updatePurchase: purchaseProcedure
    .input(updatePurchase.inputSchema)
    .mutation(updatePurchase.handler),
  payPurchase: purchaseProcedure
    .input(payPurchase.inputSchema)
    .mutation(payPurchase.handler),
  cancelPurchase: purchaseProcedure
    .input(cancelPurchase.inputSchema)
    .mutation(cancelPurchase.handler),
  getStockOrders: purchaseProcedure
    .input(getStockOrders.inputSchema)
    .query(getStockOrders.handler),
  payStockOrder: purchaseProcedure
    .input(payStockOrder.inputSchema)
    .mutation(payStockOrder.handler),
  getEquipmentPurchases: purchaseProcedure
    .input(getEquipmentPurchases.inputSchema)
    .query(getEquipmentPurchases.handler),
  payEquipmentPurchase: purchaseProcedure
    .input(payEquipmentPurchase.inputSchema)
    .mutation(payEquipmentPurchase.handler),
  getVendors: purchaseProcedure
    .input(getVendors.inputSchema)
    .query(getVendors.handler),
  createVendor: purchaseProcedure
    .input(createVendor.inputSchema)
    .mutation(createVendor.handler),
  updateVendor: purchaseProcedure
    .input(updateVendor.inputSchema)
    .mutation(updateVendor.handler),
  deleteVendor: purchaseProcedure
    .input(deleteVendor.inputSchema)
    .mutation(deleteVendor.handler),
});
