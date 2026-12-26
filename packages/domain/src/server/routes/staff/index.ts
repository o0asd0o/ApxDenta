import {
  requirePermission,
  protectedProcedure,
  publicProcedure,
  router,
} from '../../trpc';
import * as archiveStaffInfo from './handlers/archive-staff';
import * as createStaff from './handlers/create-staff';
import * as getAllStaffs from './handlers/get-all-staffs';
import * as getInvitedStaff from './handlers/get-invited-staff';
import * as getMyProfile from './handlers/get-my-profile';
import * as getStaff from './handlers/get-staff';
import * as getStaffAppointments from './handlers/get-staff-appointments';
import * as getStaffDaysOff from './handlers/get-staff-days-off';
import * as getStaffInviteLink from './handlers/get-staff-invite-link';
import * as getStaffOverview from './handlers/get-staff-overview';
import * as getStaffPatients from './handlers/get-staff-patients';
import * as getStaffServices from './handlers/get-staff-services';
import * as getStaffWorkingHours from './handlers/get-staff-working-hours';
import * as getTotalStaffs from './handlers/get-total-staffs';
import * as getViewerContext from './handlers/get-viewer-context';
import * as resendStaffInvitation from './handlers/resend-staff-invitation';
import * as tieStaffToAccount from './handlers/tie-staff-to-account';
import * as updateStaffInfo from './handlers/update-staff-info';

const staffProcedure = requirePermission('staff');

const staffs = router({
  getMyProfile: protectedProcedure.query(getMyProfile.handler),
  getViewerContext: protectedProcedure.query(getViewerContext.handler),
  createStaff: staffProcedure
    .input(createStaff.inputSchema)
    .mutation(createStaff.handler),
  getAllStaffs: staffProcedure
    .input(getAllStaffs.inputSchema)
    .query(getAllStaffs.handler),
  getTotalStaffs: staffProcedure
    .input(getTotalStaffs.inputSchema)
    .query(getTotalStaffs.handler),
  getStaff: staffProcedure.input(getStaff.inputSchema).query(getStaff.handler),
  getStaffServices: staffProcedure
    .input(getStaffServices.inputSchema)
    .query(getStaffServices.handler),
  getStaffWorkingHours: staffProcedure
    .input(getStaffWorkingHours.inputSchema)
    .query(getStaffWorkingHours.handler),
  getStaffDaysOff: staffProcedure
    .input(getStaffDaysOff.inputSchema)
    .query(getStaffDaysOff.handler),
  getStaffOverview: staffProcedure
    .input(getStaffOverview.inputSchema)
    .query(getStaffOverview.handler),
  getStaffAppointments: staffProcedure
    .input(getStaffAppointments.inputSchema)
    .query(getStaffAppointments.handler),
  getStaffPatients: staffProcedure
    .input(getStaffPatients.inputSchema)
    .query(getStaffPatients.handler),
  updateStaffInfo: staffProcedure
    .input(updateStaffInfo.inputSchema)
    .mutation(updateStaffInfo.handler),
  archiveStaffInfo: staffProcedure
    .input(archiveStaffInfo.inputSchema)
    .mutation(archiveStaffInfo.handler),
  resendStaffInvitation: staffProcedure
    .input(resendStaffInvitation.inputSchema)
    .mutation(resendStaffInvitation.handler),
  getStaffInviteLink: staffProcedure
    .input(getStaffInviteLink.inputSchema)
    .mutation(getStaffInviteLink.handler),
  getInvitedStaff: publicProcedure
    .input(getInvitedStaff.inputSchema)
    .query(getInvitedStaff.handler),
  tieStaffToAccount: publicProcedure
    .input(tieStaffToAccount.inputSchema)
    .mutation(tieStaffToAccount.handler),
});

export default staffs;
