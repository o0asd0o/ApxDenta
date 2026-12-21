export type OverviewStats = {
  totalAppointments: number;
  activePatients: number;
  weeklyWorkingHours: number;
  averageRating: number;
  completionRate: number;
};

export type RecentActivity = {
  id: string;
  type: 'appointment' | 'review';
  description: string;
  time: Date;
  status: 'completed' | 'scheduled' | 'cancelled';
};

export type Certification = {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate: Date | null;
  credentialId: string | null;
  credentialUrl: string | null;
};

export type Education = {
  id: string;
  institution: string;
  degree: string;
  field: string | null;
  startDate: Date | null;
  endDate: Date | null;
  isCurrent: boolean | null;
};
