import { protectedProcedure, router } from '@/server/trpc';
import * as archivePeripheralProduct from './handlers/archive-peripheral-product';
import * as archivePeripheralProducts from './handlers/archive-peripheral-products';
import * as archivePeripheralSet from './handlers/archive-peripheral-set';
import * as archivePeripheralSets from './handlers/archive-peripheral-sets';
import * as archivePeripheralUnit from './handlers/archive-peripheral-unit';
import * as archivePeripheralUnits from './handlers/archive-peripheral-units';
import * as assignPeripheralUnitToSet from './handlers/assign-peripheral-unit-to-set';
import * as createPeripheralProduct from './handlers/create-peripheral-product';
import * as createPeripheralSet from './handlers/create-peripheral-set';
import * as getAssignablePeripheralUnits from './handlers/get-assignable-peripheral-units';
import * as getAvailablePeripheralSets from './handlers/get-available-peripheral-sets';
import * as getManagedPeripheralSet from './handlers/get-managed-peripheral-set';
import * as getManagedPeripheralSets from './handlers/get-managed-peripheral-sets';
import * as getPeripheralProduct from './handlers/get-peripheral-product';
import * as getPeripheralProductSummary from './handlers/get-peripheral-product-summary';
import * as getPeripheralProductView from './handlers/get-peripheral-product-view';
import * as getPeripheralProducts from './handlers/get-peripheral-products';
import * as getPeripheralSets from './handlers/get-peripheral-sets';
import * as unassignPeripheralUnit from './handlers/unassign-peripheral-unit';
import * as updatePeripheralProduct from './handlers/update-peripheral-product';
import * as updatePeripheralSet from './handlers/update-peripheral-set';

const peripherals = router({
  // ---- Queries ---------------------------------------------------------
  getPeripheralProducts: protectedProcedure
    .input(getPeripheralProducts.inputSchema)
    .query(getPeripheralProducts.handler),
  getPeripheralProduct: protectedProcedure
    .input(getPeripheralProduct.inputSchema)
    .query(getPeripheralProduct.handler),
  getPeripheralProductSummary: protectedProcedure
    .input(getPeripheralProductSummary.inputSchema)
    .query(getPeripheralProductSummary.handler),
  getPeripheralProductView: protectedProcedure
    .input(getPeripheralProductView.inputSchema)
    .query(getPeripheralProductView.handler),
  getPeripheralSets: protectedProcedure
    .input(getPeripheralSets.inputSchema)
    .query(getPeripheralSets.handler),
  getAvailablePeripheralSets: protectedProcedure
    .input(getAvailablePeripheralSets.inputSchema)
    .query(getAvailablePeripheralSets.handler),
  getAssignablePeripheralUnits: protectedProcedure
    .input(getAssignablePeripheralUnits.inputSchema)
    .query(getAssignablePeripheralUnits.handler),
  getManagedPeripheralSets: protectedProcedure
    .input(getManagedPeripheralSets.inputSchema)
    .query(getManagedPeripheralSets.handler),
  getManagedPeripheralSet: protectedProcedure
    .input(getManagedPeripheralSet.inputSchema)
    .query(getManagedPeripheralSet.handler),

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
  createPeripheralSet: protectedProcedure
    .input(createPeripheralSet.inputSchema)
    .mutation(createPeripheralSet.handler),
  updatePeripheralSet: protectedProcedure
    .input(updatePeripheralSet.inputSchema)
    .mutation(updatePeripheralSet.handler),
  archivePeripheralSet: protectedProcedure
    .input(archivePeripheralSet.inputSchema)
    .mutation(archivePeripheralSet.handler),
  archivePeripheralSets: protectedProcedure
    .input(archivePeripheralSets.inputSchema)
    .mutation(archivePeripheralSets.handler),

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
