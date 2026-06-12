import { protectedProcedure, router } from '@/server/trpc';
import * as getAvailablePeripheralSets from './handlers/get-available-peripheral-sets';
import * as getPeripheralSets from './handlers/get-peripheral-sets';

const peripherals = router({
  getPeripheralSets: protectedProcedure
    .input(getPeripheralSets.inputSchema)
    .query(getPeripheralSets.handler),
  getAvailablePeripheralSets: protectedProcedure
    .input(getAvailablePeripheralSets.inputSchema)
    .query(getAvailablePeripheralSets.handler),
});

export default peripherals;
