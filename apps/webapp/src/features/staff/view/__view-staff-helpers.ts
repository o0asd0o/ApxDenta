import type { StaffStatus, StaffType } from '@repo/domain/db';

export type ViewStaffDetails = {
  firstName: string;
  lastName: string;
  type: StaffType;
  accountId?: string | null;
  email?: string | null;
  contactNumber: string;
  avatar: { url: string } | null;
  status?: StaffStatus | null;
  specialist?: { title: string; code: string } | null;
  createdAt: Date;
  updatedAt: Date;
  isArchived?: boolean | null;
};

export const buildArchiveStaff = (staffId: string, staff: ViewStaffDetails) => {
  const staffForArchive = {
    id: staffId,
    firstName: staff.firstName,
    lastName: staff.lastName,
    email: staff.email,
    contactNumber: staff.contactNumber,
    avatar: staff.avatar,
    status: staff.status,
    specialist: staff.specialist || null,
    specialistRecord: staff.specialist || null,
    createdAt: staff.createdAt,
    updatedAt: staff.updatedAt,
    workSchedules: [],
    assignedServices: [],
    isArchived: staff.isArchived || false,
  };

  return staffForArchive as never;
};
