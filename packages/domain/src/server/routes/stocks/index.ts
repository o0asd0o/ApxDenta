import { requirePermission, router } from '@/server/trpc';

import * as cancelStockOrder from './handlers/cancel-stock-order';
import * as createStock from './handlers/create-stock';
import * as createStockOrder from './handlers/create-stock-order';
import * as getStock from './handlers/get-stock';
import * as getStockMetrics from './handlers/get-stock-metrics';
import * as getStockOrder from './handlers/get-stock-order';
import * as getStockOrders from './handlers/get-stock-orders';
import * as getStockVendors from './handlers/get-stock-vendors';
import * as getStocks from './handlers/get-stocks';
import * as markStockOrderSent from './handlers/mark-stock-order-sent';
import * as sendStockOrder from './handlers/send-stock-order';

const physicalAssetProcedure = requirePermission('physicalAsset');

const stocks = router({
  getStocks: physicalAssetProcedure
    .input(getStocks.inputSchema)
    .query(getStocks.handler),
  getStockMetrics: physicalAssetProcedure
    .input(getStockMetrics.inputSchema)
    .query(getStockMetrics.handler),
  getStock: physicalAssetProcedure
    .input(getStock.inputSchema)
    .query(getStock.handler),
  getStockVendors: physicalAssetProcedure
    .input(getStockVendors.inputSchema)
    .query(getStockVendors.handler),
  getStockOrder: physicalAssetProcedure
    .input(getStockOrder.inputSchema)
    .query(getStockOrder.handler),
  getStockOrders: physicalAssetProcedure
    .input(getStockOrders.inputSchema)
    .query(getStockOrders.handler),

  createStock: physicalAssetProcedure
    .input(createStock.inputSchema)
    .mutation(createStock.handler),
  createStockOrder: physicalAssetProcedure
    .input(createStockOrder.inputSchema)
    .mutation(createStockOrder.handler),
  sendStockOrder: physicalAssetProcedure
    .input(sendStockOrder.inputSchema)
    .mutation(sendStockOrder.handler),
  markStockOrderSent: physicalAssetProcedure
    .input(markStockOrderSent.inputSchema)
    .mutation(markStockOrderSent.handler),
  cancelStockOrder: physicalAssetProcedure
    .input(cancelStockOrder.inputSchema)
    .mutation(cancelStockOrder.handler),
});

export default stocks;
