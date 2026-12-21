import * as errors from '@/server/common/errors';
import { protectedProcedure, router } from '@/server/trpc';

import * as createAsset from './handlers/create-assets';
import * as getAllAssets from './handlers/get-all-assets';
import * as getAsset from './handlers/get-asset';
import * as setAssetActive from './handlers/set-asset-active';
import * as transferAsset from './handlers/transfer-asset';
import * as updateAsset from './handlers/update-asset';

const accountProcedure = protectedProcedure.use(async ({ next }) => {
  const result = await next();

  if (!result.ok && result.error.code === 'INTERNAL_SERVER_ERROR') {
    console.error('Account operation failed', result.error.cause);
    throw errors.serverError('Could not complete the account operation.');
  }

  return result;
});

export default router({
  createAsset: accountProcedure
    .input(createAsset.inputSchema)
    .mutation(createAsset.handler),
  getAllAssets: accountProcedure
    .input(getAllAssets.inputSchema)
    .query(getAllAssets.handler),
  getAsset: accountProcedure
    .input(getAsset.inputSchema)
    .query(getAsset.handler),
  updateAsset: accountProcedure
    .input(updateAsset.inputSchema)
    .mutation(updateAsset.handler),
  setAssetActive: accountProcedure
    .input(setAssetActive.inputSchema)
    .mutation(setAssetActive.handler),
  transferAsset: accountProcedure
    .input(transferAsset.inputSchema)
    .mutation(transferAsset.handler),
});
