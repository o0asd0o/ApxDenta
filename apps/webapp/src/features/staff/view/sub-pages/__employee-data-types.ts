import type { EmploymentType, StaffStatus, StaffType } from '@repo/domain/db';

export type StaffData = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  address?: string | null;
  emergencyContactName?: string | null;
  emergencyContactRelation?: string | null;
  emergencyContactPhone?: string | null;
  employmentType: EmploymentType;
  status: StaffStatus;
  type?: StaffType;
  createdAt: Date;
  specialist?: { title: string; code: string } | null;
};

export type WorkSchedule = {
  day: string;
  from: Date;
  to: Date;
};

export type DayOff = {
  id: string;
  name: string;
  from: Date;
  to: Date | null;
  repeat: boolean | null;
  isDefault: boolean | null;
};

export type Service = {
  id: string;
  name: string;
};

export type EmployeeOverviewStats = {
  totalAppointments: number;
  activePatients: number;
  weeklyWorkingHours: number;
  averageRating: number;
  completionRate: number;
};

export type ScheduleDay = {
  day: string;
  schedule?: WorkSchedule;
  active: boolean;
};
