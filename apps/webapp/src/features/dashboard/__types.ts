import type { ReservationStatus } from '@repo/domain/db';
import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';

type DashboardOutputs = inferRouterOutputs<AppRouter>['dashboard'];

export type DashboardOverview = DashboardOutputs['getOverview']['data'];

export type DashboardFinance = NonNullable<DashboardOverview['finance']>;

export type DashboardGranularity = DashboardFinance['granularity'];

export type DashboardCashflow = DashboardFinance['cashflow'];

export type DashboardIncomeExpense = DashboardFinance['incomeExpense'];

export type DashboardExpenses = DashboardFinance['expenses'];

export type DashboardExpenseCategory =
  DashboardExpenses['breakdown'][number]['category'];

export type DashboardPatients = NonNullable<DashboardOverview['patients']>;

export type DashboardPopularTreatment =
  DashboardOverview['popularTreatments'][number];

export type DashboardStockAvailability = NonNullable<
  DashboardOverview['stockAvailability']
>;

export type DoctorQueueItem = {
  reservationId: string;
  startTime: Date | string;
  endTime: Date | string;
  duration: number;
  status: ReservationStatus;
  patientId: string;
  patientFirstName: string;
  patientLastName: string;
  patientAvatarUrl: string | null;
  treatmentId: string;
  treatmentName: string;
  peripheralSetName: string | null;
  hasCheckup: boolean;
  hasCheckupDraft: boolean;
  hasRecord: boolean;
  hasRecordDraft: boolean;
  allergies: string[];
  particularSickness: string[];
};

export type DoctorPendingDocKind =
  | 'checkup_draft'
  | 'record_draft'
  | 'missing_record';

export type DoctorPendingDocResume = 'checkup' | 'record';

export type DoctorPendingDocItem = {
  reservationId: string;
  startTime: Date | string;
  endTime: Date | string;
  reservationStatus: ReservationStatus;
  patientId: string;
  patientFirstName: string;
  patientLastName: string;
  patientAvatarUrl: string | null;
  treatmentName: string;
  kind: DoctorPendingDocKind;
  resume: DoctorPendingDocResume;
};

export type DoctorClinicalSnapshot = {
  totalVisits: number;
  completedVisits: number;
  uniquePatientsSeen: number;
  completionRate: number;
  caseAcceptanceRate: number;
  approvedServicesCount: number;
  proposedServicesCount: number;
  cancelledCount: number;
  noShowCount: number;
  cancelledOrNoShowCount: number;
};

export type DoctorUpcomingDayOff = {
  id: string;
  name: string;
  from: Date | string;
  to: Date | string | null;
  repeat: boolean;
};

export type DoctorCertificationAlertStatus = 'EXPIRED' | 'EXPIRING_SOON';

export type DoctorCertificationAlert = {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date | string;
  expiryDate: Date | string;
  credentialId: string | null;
  credentialUrl: string | null;
  status: DoctorCertificationAlertStatus;
  daysUntilExpiry: number;
};

export type DashboardDoctorOverview = {
  hasLinkedStaff: boolean;
  todayQueue: DoctorQueueItem[];
  pendingDocumentation: {
    totalCount: number;
    items: DoctorPendingDocItem[];
  };
  clinicalSnapshot: DoctorClinicalSnapshot;
  upcomingDaysOff: DoctorUpcomingDayOff[];
  certificationAlerts: DoctorCertificationAlert[];
};
