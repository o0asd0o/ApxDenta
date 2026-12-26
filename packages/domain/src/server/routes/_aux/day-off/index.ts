import { requirePermission, router } from '@/server/trpc';

import * as createDayOff from './handlers/create-day-off';
import * as getAllDayoffs from './handlers/get-all-dayoffs';
import * as getDayOff from './handlers/get-day-off';
import * as getStaffDayOffs from './handlers/get-staff-day-offs';

const staffProcedure = requirePermission('staff');

const dayOff = router({
  createDayOff: staffProcedure
    .input(createDayOff.inputSchema)
    .mutation(createDayOff.handler),
  getStaffDayOffs: staffProcedure
    .input(getStaffDayOffs.inputSchema)
    .query(getStaffDayOffs.handler),
  getAllDayOffs: staffProcedure
    .input(getAllDayoffs.inputSchema)
    .query(getAllDayoffs.handler),
  getDayOff: staffProcedure
    .input(getDayOff.inputSchema)
    .query(getDayOff.handler),
});

export default dayOff;
