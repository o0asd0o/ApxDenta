import type { PaginationState } from '@/components/__types';
import type { SortingState } from '@tanstack/react-table';
import type React from 'react';

/**
 * Row shape rendered in the Peripheral Sets list. Mirrors the decorated
 * payload returned by `peripherals.getManagedPeripheralSets`. The list
 * query does not return per-unit rows; per-unit details are only
 * hydrated on the detail view (`getManagedPeripheralSet`) as
 * `assignedUnits` / `groupedAssignedUnits`. The two count columns are
 * nullable because kysely's `countAll` returns `number | null`.
 */
export type PeripheralSetColumnType = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  organizationId: string | null;
  createdAt: Date;
  updatedAt: Date;
  assignedUnitCount: number | null;
  reservationCount: number | null;
};

/**
 * Detail shape for the edit page. Mirrors the decorated payload returned
 * by `peripherals.getManagedPeripheralSet`. The `assignedUnits` array
 * contains the units currently assigned to this set, joined with their
 * parent peripheral metadata.
 */
export type PeripheralSetDetailAssignedUnit = {
  id: string;
  identifier: string;
  serialNumber: string | null;
  barcode: string | null;
  isActive: boolean;
  lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  createdAt: Date;
  updatedAt: Date;
  peripheralId: string;
  peripheralName: string;
  peripheralSku: string;
  peripheralCategory: string;
  peripheralIsActive: boolean;
};

export type PeripheralSetDetailType = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  organizationId: string | null;
  createdAt: Date;
  updatedAt: Date;
  assignedUnits: PeripheralSetDetailAssignedUnit[];
  assignedUnitCount: number;
  reservationCount: number;
};

export type PeripheralSetFilterType = {
  search?: string;
  isActive?: boolean;
};

export type PeripheralSetLayoutProps = {
  filters: PeripheralSetFilterType;
  pagination: PaginationState;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
};
