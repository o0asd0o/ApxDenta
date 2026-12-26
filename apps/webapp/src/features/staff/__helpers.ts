import type { StaffStatus, StaffType, WorkingDay } from '@repo/domain/db';
import type { DayOffsFormType, StaffInfoFormType } from '@repo/schemas';

import type { DayOffType } from '@/components/AddOffDay';
import { slugify } from '@/lib/utils';

export const extractSpecialistIdFromValue = (staffInfo?: StaffInfoFormType) => {
  return staffInfo?.specialistId.split('--')[0] as string;
};

export const EMPLOYEE_STATUS: { value: StaffStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'TERMINATED', label: 'Terminated' },
  { value: 'RESIGNED', label: 'Resigned' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

export const EMPLOYEE_WORKDAYS: { label: string; value: WorkingDay }[] = [
  { label: 'Monday', value: 'MONDAY' },
  { label: 'Tuesday', value: 'TUESDAY' },
  { label: 'Wednesday', value: 'WEDNESDAY' },
  { label: 'Thursday', value: 'THURSDAY' },
  { label: 'Friday', value: 'FRIDAY' },
  { label: 'Saturday', value: 'SATURDAY' },
  { label: 'Sunday', value: 'SUNDAY' },
];

export const getStaffRoleLabel = (staff: {
  type?: StaffType | null;
  specialist?: { title?: string | null } | null;
  specialistRecord?: { title?: string | null } | null;
}): string => {
  const specialistTitle =
    staff.specialist?.title?.trim() || staff.specialistRecord?.title?.trim();

  if (specialistTitle) {
    return specialistTitle;
  }

  return staff.type === 'DOCTOR' ? 'Doctor' : 'General Staff';
};

export const canInviteStaff = (staff: {
  accountId?: string | null;
  email?: string | null;
  status?: StaffStatus | null;
  isArchived?: boolean | null;
}) => {
  return (
    !staff.accountId &&
    !staff.isArchived &&
    Boolean(staff.email?.trim()) &&
    staff.status === 'ACTIVE'
  );
};

export const getExcludedAdditionalDayOffs = (
  additionalDayOffs: DayOffType[],
  formDayOffs: DayOffsFormType['dayOffs'],
) => {
  const additionalDayOffSlugs = additionalDayOffs.map((dayOff) =>
    slugify(dayOff.name),
  );

  const dayOffs = formDayOffs.filter(
    (item) => !additionalDayOffSlugs.includes(item),
  );

  return dayOffs;
};
