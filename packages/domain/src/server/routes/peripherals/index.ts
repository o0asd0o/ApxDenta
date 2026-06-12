import { protectedProcedure, router } from '@/server/trpc';
import * as archivePeripheralProduct from './handlers/archive-peripheral-product';
import * as archivePeripheralProducts from './handlers/archive-peripheral-products';
import * as archivePeripheralUnit from './handlers/archive-peripheral-unit';
import * as archivePeripheralUnits from './handlers/archive-peripheral-units';
import * as assignPeripheralUnitToSet from './handlers/assign-peripheral-unit-to-set';
import * as createPeripheralProduct from './handlers/create-peripheral-product';
import * as getAvailablePeripheralSets from './handlers/get-available-peripheral-sets';
import * as getPeripheralProduct from './handlers/get-peripheral-product';
import * as getPeripheralProducts from './handlers/get-peripheral-products';
import * as getPeripheralSets from './handlers/get-peripheral-sets';
import * as unassignPeripheralUnit from './handlers/unassign-peripheral-unit';
import * as updatePeripheralProduct from './handlers/update-peripheral-product';

const peripherals = router({
  // ---- Queries ---------------------------------------------------------
  getPeripheralProducts: protectedProcedure
    .input(getPeripheralProducts.inputSchema)
    .query(getPeripheralProducts.handler),
  getPeripheralProduct: protectedProcedure
    .input(getPeripheralProduct.inputSchema)
    .query(getPeripheralProduct.handler),
  getPeripheralSets: protectedProcedure
    .input(getPeripheralSets.inputSchema)
    .query(getPeripheralSets.handler),
  getAvailablePeripheralSets: protectedProcedure
    .input(getAvailablePeripheralSets.inputSchema)
    .query(getAvailablePeripheralSets.handler),

  // ---- Inventory product mutations ------------------------------------
  createPeripheralProduct: protectedProcedure
    .input(createPeripheralProduct.inputSchema)
    .mutation(createPeripheralProduct.handler),
  updatePeripheralProduct: protectedProcedure
    .input(updatePeripheralProduct.inputSchema)
    .mutation(updatePeripheralProduct.handler),
  archivePeripheralProduct: protectedProcedure
    .input(archivePeripheralProduct.inputSchema)
    .mutation(archivePeripheralProduct.handler),
  archivePeripheralProducts: protectedProcedure
    .input(archivePeripheralProducts.inputSchema)
    .mutation(archivePeripheralProducts.handler),

  // ---- Inventory unit mutations ---------------------------------------
  archivePeripheralUnit: protectedProcedure
    .input(archivePeripheralUnit.inputSchema)
    .mutation(archivePeripheralUnit.handler),
  archivePeripheralUnits: protectedProcedure
    .input(archivePeripheralUnits.inputSchema)
    .mutation(archivePeripheralUnits.handler),
  assignPeripheralUnitToSet: protectedProcedure
    .input(assignPeripheralUnitToSet.inputSchema)
    .mutation(assignPeripheralUnitToSet.handler),
  unassignPeripheralUnit: protectedProcedure
    .input(unassignPeripheralUnit.inputSchema)
    .mutation(unassignPeripheralUnit.handler),
});

export default peripherals;
