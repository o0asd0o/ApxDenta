import { requirePermission, router } from '@/server/trpc';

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

const physicalAssetProcedure = requirePermission('physicalAsset');

const peripherals = router({
  getPeripheralProducts: physicalAssetProcedure
    .input(getPeripheralProducts.inputSchema)
    .query(getPeripheralProducts.handler),
  getPeripheralProduct: physicalAssetProcedure
    .input(getPeripheralProduct.inputSchema)
    .query(getPeripheralProduct.handler),
  getPeripheralProductSummary: physicalAssetProcedure
    .input(getPeripheralProductSummary.inputSchema)
    .query(getPeripheralProductSummary.handler),
  getPeripheralProductView: physicalAssetProcedure
    .input(getPeripheralProductView.inputSchema)
    .query(getPeripheralProductView.handler),
  getPeripheralSets: physicalAssetProcedure
    .input(getPeripheralSets.inputSchema)
    .query(getPeripheralSets.handler),
  getAvailablePeripheralSets: physicalAssetProcedure
    .input(getAvailablePeripheralSets.inputSchema)
    .query(getAvailablePeripheralSets.handler),
  getAssignablePeripheralUnits: physicalAssetProcedure
    .input(getAssignablePeripheralUnits.inputSchema)
    .query(getAssignablePeripheralUnits.handler),
  getManagedPeripheralSets: physicalAssetProcedure
    .input(getManagedPeripheralSets.inputSchema)
    .query(getManagedPeripheralSets.handler),
  getManagedPeripheralSet: physicalAssetProcedure
    .input(getManagedPeripheralSet.inputSchema)
    .query(getManagedPeripheralSet.handler),

  createPeripheralProduct: physicalAssetProcedure
    .input(createPeripheralProduct.inputSchema)
    .mutation(createPeripheralProduct.handler),
  updatePeripheralProduct: physicalAssetProcedure
    .input(updatePeripheralProduct.inputSchema)
    .mutation(updatePeripheralProduct.handler),
  archivePeripheralProduct: physicalAssetProcedure
    .input(archivePeripheralProduct.inputSchema)
    .mutation(archivePeripheralProduct.handler),
  archivePeripheralProducts: physicalAssetProcedure
    .input(archivePeripheralProducts.inputSchema)
    .mutation(archivePeripheralProducts.handler),
  createPeripheralSet: physicalAssetProcedure
    .input(createPeripheralSet.inputSchema)
    .mutation(createPeripheralSet.handler),
  updatePeripheralSet: physicalAssetProcedure
    .input(updatePeripheralSet.inputSchema)
    .mutation(updatePeripheralSet.handler),
  archivePeripheralSet: physicalAssetProcedure
    .input(archivePeripheralSet.inputSchema)
    .mutation(archivePeripheralSet.handler),
  archivePeripheralSets: physicalAssetProcedure
    .input(archivePeripheralSets.inputSchema)
    .mutation(archivePeripheralSets.handler),

  archivePeripheralUnit: physicalAssetProcedure
    .input(archivePeripheralUnit.inputSchema)
    .mutation(archivePeripheralUnit.handler),
  archivePeripheralUnits: physicalAssetProcedure
    .input(archivePeripheralUnits.inputSchema)
    .mutation(archivePeripheralUnits.handler),
  assignPeripheralUnitToSet: physicalAssetProcedure
    .input(assignPeripheralUnitToSet.inputSchema)
    .mutation(assignPeripheralUnitToSet.handler),
  unassignPeripheralUnit: physicalAssetProcedure
    .input(unassignPeripheralUnit.inputSchema)
    .mutation(unassignPeripheralUnit.handler),
});

export default peripherals;
