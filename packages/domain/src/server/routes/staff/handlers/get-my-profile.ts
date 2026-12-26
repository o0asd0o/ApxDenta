import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getStaffDaysOff } from './db-operations/queries/get-staff-days-off.query';
import {
  getStaffCertifications,
  getStaffEducations,
} from './db-operations/queries/get-staff-overview.query';
import { getStaffServices } from './db-operations/queries/get-staff-services.query';
import { getStaffById } from './db-operations/queries/get-staff.query';
import { getStaffWorkingHours } from './db-operations/queries/get-working-hours.query';

export const handler = async ({ ctx }: HandlerType<void>) => {
  const { staffId, staffType, organizationId } = await getViewer(ctx);

  if (!staffId) throw errors.forbidden();
  const { db } = ctx;

  const [
    staff,
    { workSchedules },
    { daysOff },
    services,
    certifications,
    educations,
  ] = await Promise.all([
    getStaffById(db, staffId, organizationId),
    getStaffWorkingHours(db, staffId),
    getStaffDaysOff(db, staffId),
    staffType === 'DOCTOR' ? getStaffServices(db, staffId) : undefined,
    getStaffCertifications(db, staffId),
    getStaffEducations(db, staffId),
  ]);

  if (staff.status !== 'ACTIVE' || staff.isArchived) throw errors.forbidden();

  return {
    status: 'SUCCESS' as const,
    count: 1,
    endCursor: null,
    data: {
      staff: {
        ...staff,
        email: staff.email ?? ctx.session?.user.email ?? '',
        status: staff.status,
        emergencyContactPhone: staff.emergencyContactNumber,
      },
      workSchedules,
      daysOff,
      assignedServices: services?.assignedServices,
      certifications,
      educations,
    },
  };
};
