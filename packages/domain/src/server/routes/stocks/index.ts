import { protectedProcedure, router } from '@/server/trpc';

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

const stocks = router({
  getStocks: protectedProcedure
    .input(getStocks.inputSchema)
    .query(getStocks.handler),
  getStockMetrics: protectedProcedure
    .input(getStockMetrics.inputSchema)
    .query(getStockMetrics.handler),
  getStock: protectedProcedure
    .input(getStock.inputSchema)
    .query(getStock.handler),
  getStockVendors: protectedProcedure
    .input(getStockVendors.inputSchema)
    .query(getStockVendors.handler),
  getStockOrder: protectedProcedure
    .input(getStockOrder.inputSchema)
    .query(getStockOrder.handler),
  getStockOrders: protectedProcedure
    .input(getStockOrders.inputSchema)
    .query(getStockOrders.handler),

  createStock: protectedProcedure
    .input(createStock.inputSchema)
    .mutation(createStock.handler),
  createStockOrder: protectedProcedure
    .input(createStockOrder.inputSchema)
    .mutation(createStockOrder.handler),
  sendStockOrder: protectedProcedure
    .input(sendStockOrder.inputSchema)
    .mutation(sendStockOrder.handler),
  markStockOrderSent: protectedProcedure
    .input(markStockOrderSent.inputSchema)
    .mutation(markStockOrderSent.handler),
  cancelStockOrder: protectedProcedure
    .input(cancelStockOrder.inputSchema)
    .mutation(cancelStockOrder.handler),
});

export default stocks;
