import type { SortingState } from '@tanstack/react-table';
import type React from 'react';

import type { PaginationState } from '@/components/__types';

export type PatientScope = 'mine' | 'all';

export type PatientFilterType = {
  search?: string;
};

export type LayoutProps = {
  isActive: boolean;
  scope: PatientScope;
  filters: PatientFilterType;
  pagination: PaginationState;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
};

export type PatientForDelete = {
  id: string;
  name: string;
  avatar: string | null;
};

export type PatientSafetyAlerts = {
  allergies: string[];
  particularSickness: string[];
};

export type PatientColumnType = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  avatar?: {
    url: string;
  } | null;
  address: string;
  createdAt: Date;
  lastReservation: {
    createdAt: Date;
    initialTreatmentId: string;
    id: string;
  } | null;
  lastTreatment: {
    name: string;
    id: string;
  } | null;
  lastVisit?: Date | null;
  nextAppointment?: Date | null;
  totalTreatments?: number | null;
  completedTreatments?: number | null;
  safetyAlerts?: PatientSafetyAlerts | null;
};
